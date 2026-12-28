import test from "node:test";
import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { spawn } from "node:child_process";

process.env.SARVAM_API_KEY = "test-only-sentinel";

const forge = await import("../src/lib/forge-data.ts");
const sarvam = await import("../src/lib/sarvam.ts");
const access = await import("../src/lib/judge-access.ts");
const { tracks } = await import("../habitforge.mjs");

async function walkFiles(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const e of entries) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) files.push(...(await walkFiles(full)));
    else files.push(full);
  }
  return files;
}

test("client components and public directory contain no API key or NEXT_PUBLIC secrets", async () => {
  const srcFiles = await walkFiles(path.join(process.cwd(), "src"));
  for (const file of srcFiles) {
    const content = await readFile(file, "utf8");
    assert.ok(!content.includes("test-only-sentinel"), `Found sentinel in ${file}`);
    assert.ok(!content.includes("NEXT_PUBLIC_SARVAM"), `Found NEXT_PUBLIC_SARVAM in ${file}`);
    if (content.includes('"use client"') || content.includes("'use client'")) {
      assert.ok(!content.includes("SARVAM_API_KEY"), `Client file references SARVAM_API_KEY: ${file}`);
    }
  }
  const gitignore = await readFile(path.join(process.cwd(), ".gitignore"), "utf8");
  assert.ok(gitignore.includes(".env"));
  assert.ok(gitignore.includes(".next/"));
});

test("sarvam server helper rejects cross-origin POST and huge payloads", async () => {
  const badOriginReq = new Request("http://127.0.0.1:3000/api/comeback/scan", {
    method: "POST",
    headers: {
      host: "127.0.0.1:3000",
      origin: "https://invalid.example",
    },
  });
  assert.throws(() => sarvam.assertSameOrigin(badOriginReq), { status: 403 });

  const hugeReq = new Request("http://127.0.0.1:3000/api/comeback/scan", {
    method: "POST",
    headers: { "content-length": "999999" },
    body: "{}",
  });
  await assert.rejects(() => sarvam.readLimitedJson(hugeReq, 32000), { status: 413 });
});

test("sarvam Prism, Dictate, Saaras, and 105B helpers handle mocked responses", async (t) => {
  const realFetch = globalThis.fetch;
  const seen = [];
  t.mock.method(globalThis, "fetch", async (endpoint, opt) => {
    if (!String(endpoint).startsWith("https://api.sarvam.ai/")) {
      return realFetch(endpoint, opt);
    }
    assert.equal(opt.headers["api-subscription-key"], "test-only-sentinel");
    seen.push(String(endpoint).split("/").at(-1));
    if (String(endpoint).endsWith("/completions")) {
      return Response.json({
        choices: [
          {
            message: {
              content: JSON.stringify({
                topics: Array(5).fill({ title: "Arrays", task: "Trace two pointers" }),
              }),
            },
          },
        ],
      });
    }
    const body = JSON.parse(opt.body);
    const answers = {};
    for (const k of Object.keys(body.questions)) {
      answers[k] = k.endsWith("state")
        ? { type: "choice", choice: "rusty", probabilities: { solid: 0.25, rusty: 0.65, faded: 0.1 } }
        : { type: "score", score: 2.2 };
    }
    return Response.json({ model: "sarvam-prism", answers });
  });

  const singleReq = new Request("http://127.0.0.1:3000/api/comeback/scan-turn", {
    method: "POST",
    headers: { "content-type": "application/json", host: "127.0.0.1:3000", origin: "http://127.0.0.1:3000" },
    body: JSON.stringify({ track: "dsa", topic: "bst", answer: "Go left if smaller." }),
  });
  const singleRes = await sarvam.handlePrismScanRequest(singleReq, true);
  assert.equal(singleRes.status, 200);
  const singleJson = await singleRes.json();
  assert.equal(singleJson.results.length, 1);
  assert.equal(singleJson.results[0].state, "rusty");

  const fullReq = new Request("http://127.0.0.1:3000/api/comeback/scan", {
    method: "POST",
    headers: { "content-type": "application/json", host: "127.0.0.1:3000", origin: "http://127.0.0.1:3000" },
    body: JSON.stringify({
      track: "german",
      answers: Object.fromEntries(tracks.german.topics.map((topic) => [topic.id, topic.example])),
    }),
  });
  const fullRes = await sarvam.handlePrismScanRequest(fullReq, false);
  assert.equal(fullRes.status, 200);
  assert.equal((await fullRes.json()).results.length, 3);

  const plan = await sarvam.generateGoalPlan("Learn DSA trees", "test-only-sentinel");
  assert.equal(plan.length, 5);
  assert.deepEqual(seen, ["systemone", "systemone", "completions"]);
});

test("audio refresher validates topics and uses Mayura then Bulbul only when needed", async t => {
  const seen = [];
  const wave = Buffer.alloc(64);
  wave.write("RIFF", 0); wave.write("WAVE", 8);
  t.mock.method(globalThis, "fetch", async (path, opt) => {
    const payload = JSON.parse(opt.body);
    seen.push({ path, payload });
    assert.equal(opt.headers["api-subscription-key"], "test-only-sentinel");
    if (String(path).endsWith("/translate")) return Response.json({ translated_text: "Translated notes" });
    return Response.json({ audios: [wave.toString("base64")] });
  });
  const make = (topics, language) => new Request("http://127.0.0.1:3000/api/comeback/refresher", {method: "POST", headers: {host: "127.0.0.1:3000", origin: "http://127.0.0.1:3000", "content-type": "application/json"}, body: JSON.stringify({topics, language})});
  await assert.rejects(() => sarvam.handleAudioRefresher(make(["unknown"], "en-IN")), {status: 400});
  await assert.rejects(() => sarvam.handleAudioRefresher(make(["bst", "bst"], "en-IN")), {status: 400});
  await assert.rejects(() => sarvam.handleAudioRefresher(make(["bst"], "invalid")), {status: 400});
  assert.equal(seen.length, 0);
  const en = await (await sarvam.handleAudioRefresher(make(["bst"], "en-IN"))).json();
  assert.equal(en.model, "bulbul:v3"); assert.equal(en.translationModel, null);
  assert.equal(seen[0].payload.language_code, "en-IN");
  for (const language of ["ta-IN", "hi-IN", "te-IN", "kn-IN", "ml-IN"]) {
    const out = await (await sarvam.handleAudioRefresher(make(["bst", "graphs"], language))).json();
    assert.equal(out.translationModel, "mayura:v1"); assert.equal(out.text, "Translated notes");
    assert.equal(seen.at(-2).payload.target_language_code, language);
    assert.equal(seen.at(-1).payload.language_code, language);
    assert.equal(seen.at(-1).payload.text, "Translated notes");
    assert.equal(out.audio, wave.toString("base64"));
  }
});

test("hosted judge access fails closed, signs sessions, reserves shared quota atomically", async t => {
  const env = {HF_JUDGE_CODE:"fixture-only-judge-code", HF_SESSION_SECRET:"fixture-only-signing-secret-32-characters", UPSTASH_REDIS_REST_URL:"https://fixture.upstash.io", UPSTASH_REDIS_REST_TOKEN:"fixture-quota-token"};
  const old = Object.fromEntries(Object.keys(env).map(k=>[k,process.env[k]]));
  t.after(()=>{for(const [k,v] of Object.entries(old)) {if(v===undefined)delete process.env[k];else process.env[k]=v;}});
  for(const k of Object.keys(env)) delete process.env[k];
  const req = new Request("https://habitforge.example/api/comeback/scan");
  assert.equal(access.judgeStatus(req).accessReady,false);
  await assert.rejects(()=>access.reserveJudgeUnits(req,1),{status:503});
  Object.assign(process.env,env);
  await assert.rejects(()=>access.reserveJudgeUnits(req,1),{status:401});
  assert.throws(()=>access.unlockJudge(req,"incorrect"),{status:401});
  const cookie=access.unlockJudge(req,env.HF_JUDGE_CODE).headers.get("set-cookie");
  assert.match(cookie,/HttpOnly/);assert.match(cookie,/Secure/);
  const signed = new Request(req.url,{headers:{cookie:cookie.split(";")[0]}});
  assert.equal(access.judgeStatus(signed).authorized,true);
  const forged=new Request(req.url,{headers:{cookie:cookie.split(";")[0]+"x"}});
  await assert.rejects(()=>access.reserveJudgeUnits(forged,1),{status:401});
  let result=1;
  const mock=t.mock.method(globalThis,"fetch",async (url,opts)=>{
    assert.equal(url,env.UPSTASH_REDIS_REST_URL); const data=JSON.parse(opts.body);assert.equal(data[0],"EVAL");assert.equal(data[2],2);assert.equal(data[3],"habitforge:judge:global:v1");assert.equal(data[5],2);return Response.json({result});
  });
  await access.reserveJudgeUnits(signed,2);result=0;
  await assert.rejects(()=>access.reserveJudgeUnits(signed,2),{status:429});
  result=null;await assert.rejects(()=>access.reserveJudgeUnits(signed,2),{status:503});assert.equal(mock.mock.callCount(),3);
});

test("weekly recap counts only dated actual practice and personal scans",()=>{
  const now=new Date("2026-12-27T12:00:00");
  let state=forge.createInitialState("2026-12-27");
  state=forge.applyQuestCompletion(state,"traversal",30,now);
  state=forge.applyPrismResults(state,[],true,now);
  state=forge.applyPrismResults(state,[],false,now);
  assert.deepEqual(forge.weeklyActivity(state,now),{activeDays:1,quests:1,scans:1,shield:false});
  assert.deepEqual(forge.weeklyActivity(state,new Date("2027-01-04T12:00:00")),{activeDays:0,quests:0,scans:0,shield:false});
});

test("forge state handles quests, XP, Exam Shield freeze, Prism gauges, and Demo Showcase", () => {
  const day1 = new Date("2026-12-26T10:00:00");
  let state = forge.createInitialState("2026-12-26");
  assert.equal(forge.computeLiveXp(state), 0);

  state = forge.applyQuestCompletion(state, "traversal", 30, day1);
  assert.equal(forge.computeLiveXp(state), 30);
  // Re-playing same quest does not double-count first-clear XP
  state = forge.applyQuestCompletion(state, "traversal", 30, day1);
  assert.equal(forge.computeLiveXp(state), 30);

  // Exam Shield protects streak across a multi-day gap
  state = { ...forge.toggleExamShieldState(state, "Exams"), streak: 5 };
  const afterGap = forge.syncDailyWindow(state, "2026-12-30");
  assert.equal(afterGap.streak, 5);
  assert.equal(afterGap.examShield, true);

  // Applying live Prism results updates calibrated radial percentages
  state = forge.applyPrismResults(
    afterGap,
    [
      {
        id: "traversal",
        name: "Tree traversals",
        state: "faded",
        probabilities: { solid: 0.1, rusty: 0.2, faded: 0.7 },
        score: 0.8,
        confidence: 0.7,
        refresher: "Refresher",
        warmup: "Warmup",
      },
    ],
    false,
    day1
  );
  const liveMetrics = forge.computeDashboardMetrics(state, day1);
  assert.equal(liveMetrics.isDemo, false);
  assert.equal(liveMetrics.fadedPct, 70);
  assert.equal(liveMetrics.xp, 50);

  const demoMetrics = forge.computeDashboardMetrics({ ...state, demoShowcase: true }, day1);
  assert.equal(demoMetrics.isDemo, true);
  assert.equal(demoMetrics.xp, 1920);
  assert.equal(demoMetrics.solidPct, 92);

  for (const track of Object.values(tracks)) {
    for (const topic of track.topics) {
      assert.ok(forge.QUEST_BANK[topic.id], `Missing quest bank entry for ${topic.id}`);
    }
  }
});

test("built Next.js app serves dashboard, /api/status, /api/tracks, and blocks cross-origin scan POST", async () => {
  const port = 4391;
  const child = spawn(
    process.execPath,
    [path.join(process.cwd(), "node_modules/next/dist/bin/next"), "start", "-H", "127.0.0.1", "-p", String(port)],
    {
      env: { ...process.env, KAIRO_TEST_DB:"1", SARVAM_API_KEY: "test-only-sentinel" },
      stdio: ["ignore", "pipe", "pipe"],
    }
  );
  try {
    const base = `http://127.0.0.1:${port}`;
    let ready = false;
    for (let i = 0; i < 30; i++) {
      try {
        const res = await fetch(`${base}/api/status`);
        if (res.ok) {
          ready = true;
          break;
        }
      } catch {}
      await new Promise((r) => setTimeout(r, 250));
    }
    assert.equal(ready, true, "Next.js server did not become ready in time");

    const postAccount=(body,cookie="",origin=base)=>fetch(base+"/api/account",{
      method:"POST",headers:{"Content-Type":"application/json",origin,cookie},body:JSON.stringify(body)
    });
    assert.equal((await postAccount({action:"session"},"","https://other.invalid")).status,403);
    const login=await postAccount({action:"register",name:"check",password:"temporary fixture only"});
    assert.equal(login.status,200);
    const header=login.headers.getSetCookie().find(value=>value.startsWith("kairo_account_v1="));
    assert.ok(header.includes("Path=/api/account"));
    assert.match(header,/HttpOnly/i);
    assert.match(header,/SameSite=strict/i);
    const cookie=header.split(";")[0];
    const profile=(await (await postAccount({action:"session"},cookie)).json()).profile;
    const staleLogin=await postAccount({action:"login",name:"check",password:"temporary fixture only"},cookie);
    assert.equal(staleLogin.status,409);
    assert.equal((await staleLogin.json()).reason,"active-session");
    assert.equal(staleLogin.headers.get("set-cookie"),null);
    assert.equal((await postAccount({action:"logout"})).status,401);
    assert.equal((await postAccount({action:"logout",binding:"stale"},cookie)).status,401);
    assert.equal(profile.name,"check");
    assert.ok(!("verifier" in profile));
    const snapshot={action:"save",binding:profile.binding,revision:0,journal:JSON.stringify({entries:[],habits:[],checkins:{}}),skills:null};
    assert.equal((await postAccount(snapshot)).status,401);
    assert.equal((await postAccount({...snapshot,journal:"{}"},cookie)).status,400);
    assert.equal((await postAccount(snapshot,cookie)).status,200);
    assert.equal((await postAccount(snapshot,cookie)).status,200);
    assert.equal((await postAccount({...snapshot,journal:null},cookie)).status,409);
    assert.equal((await postAccount({action:"logout",binding:profile.binding},cookie)).status,200);
    assert.equal((await postAccount(snapshot,cookie)).status,401);

    const homeRes = await fetch(base);
    assert.equal(homeRes.status, 200);
    const html = await homeRes.text();
    assert.ok(html.includes("Kairo | The right moment is now"));
    assert.ok(!html.includes(">HabitForge<"));
    assert.ok(html.includes("Kairo Rewind"));
    assert.ok(html.includes("Add activity"));
    const navigation = html.slice(html.indexOf('<nav aria-label="Main"'),html.indexOf('</nav>'));
    for (const label of ["My day","Practise a skill","German &amp; coding","Progress"]) {
      assert.ok(navigation.includes(label),label);
    }
    assert.ok(html.includes("Quick guide"));
    assert.ok(html.includes('class="focus-panel"'));
    assert.ok(html.includes('aria-label="Week"'));
    assert.ok(html.includes("Opening your day"));
    assert.ok(html.includes("Day review &amp; progress"));
    assert.ok(html.includes("Schedule"));
    assert.ok(!html.includes("Draft portfolio intro"));
    const styles = await readFile("src/app/globals.css", "utf8");
    assert.match(styles, /prefers-reduced-motion: reduce/);
    assert.ok(!html.includes('placeholder="Access code"'));
    assert.ok(!html.includes("test-only-sentinel"));

    const statusJson = await (await fetch(`${base}/api/status`)).json();
    assert.equal(statusJson.configured, true);
    assert.equal(statusJson.model, "sarvam-prism");

    const tracksJson = await (await fetch(`${base}/api/tracks`)).json();
    assert.ok(tracksJson.dsa && tracksJson.german);
    assert.equal(tracksJson.dsa.topics[0].reference, undefined);

    const guardRes = await fetch(`${base}/api/comeback/scan`, {
      method: "POST",
      headers: { origin: "https://invalid.example", "content-type": "application/json" },
      body: "{}",
    });
    assert.equal(guardRes.status, 403);
  } finally {
    child.kill();
  }
});
