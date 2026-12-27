import {test} from "node:test";
import assert from "node:assert/strict";
import {fitDay,emptyJournal,dayEntries,shift,put,summary,settle,conflicts,insight} from "../src/lib/day.ts";
import {coach} from "../src/lib/day-coach.ts";

const date="2026-12-31";
const habit={id:"a",title:"Read",time:"18:00",minutes:15,from:date,until:"2027-01-03"};
const journal={...emptyJournal,habits:[habit]};
const [item]=dayEntries(journal,date);

test("daily habits keep independent history and stop on the requested date",()=>{
  const j=put(journal,{...item,done:true,seconds:130});
  assert.equal(shift(date,1),"2027-01-01");
  assert.deepEqual(summary(dayEntries(j,date)),{count:1,planned:15,seconds:130,skipped:0,done:1});
  assert.equal(dayEntries(j,shift(date,1))[0].done,false);
  assert.equal(dayEntries(j,shift(date,-1)).length,0);
  assert.equal(dayEntries(j,habit.until).length,0);
});

test("paused sessions resume without counting idle time or crediting twice after reload",()=>{
  const started=new Date(date+"T23:59:00").getTime();
  const paused=settle({...journal,timer:{date,id:"a",started,left:120}},started+30000,"pause");
  assert.equal(paused.timer.left,90);
  assert.equal(settle(paused,started+400000,"tick"),paused);
  const resumed={...paused,timer:{...paused.timer,started:started+60000}};
  const done=settle(JSON.parse(JSON.stringify(resumed)),started+500000,"tick");
  assert.equal(done.timer,undefined);
  assert.equal(dayEntries(done,date)[0].seconds,120);
  assert.equal(dayEntries(done,shift(date,1))[0].seconds,0);
  assert.equal(settle(done,started+600000,"stop"),done);
  assert.equal(dayEntries(settle(resumed,started+70000,"stop"),date)[0].seconds,40);
});

test("insights require repeated skips and ignore future dates",()=>{
  let j=put(journal,{...item,skipped:true});
  j=put(j,{...item,date:shift(date,1),skipped:true});
  assert.doesNotMatch(insight(j,date),/2 times/);
  assert.match(insight(j,shift(date,1)),/2 times/);
});
test("scheduling permits adjacent blocks but catches overlap and crossing midnight",()=>{
  assert.ok(!conflicts([habit,{...habit,time:"18:15"}]));
  assert.ok(conflicts([habit,{...habit,time:"18:14"}]));
  assert.ok(conflicts([{...habit,time:"23:55"}]));
});

function req(payload,host="127.0.0.1"){
  return new Request("https://"+host+"/api/day",{method:"POST",body:JSON.stringify(payload)});
}
const plan={mode:"plan",brief:"Read a book",energy:"Low"};
process.env.SARVAM_API_KEY="test-only-sentinel";
test("coach fails closed and rejects malformed inputs before generation",async t=>{
  delete process.env.HF_JUDGE_CODE;
  t.mock.method(globalThis,"fetch",()=>assert.fail("unexpected network"));
  await assert.rejects(coach(req(plan,"example.org")),{status:503});
  await assert.rejects(coach(req({...plan,brief:" "})),{status:400});
  await assert.rejects(coach(req({...plan,mode:"reflect",stats:[1,2,3,0,0],language:"en-IN"})),{status:400});
});
test("coach validates schedule and discards extra fields",async t=>{
  let tasks=[habit];
  t.mock.method(globalThis,"fetch",async()=>Response.json({choices:[{message:{content:JSON.stringify({tasks})}}]}));
  assert.deepEqual(await (await coach(req(plan))).json(),{tasks:[{title:"Read",time:"18:00",minutes:15}]});
  tasks=[habit,habit];
  await assert.rejects(coach(req(plan)),{status:502});
  tasks=[{...habit,time:"28:01"}];
  await assert.rejects(coach(req(plan)),{status:502});
});
test("recap shares only totals and energy, uses the requested voice language",async t=>{
  const wav=Buffer.alloc(96);wav.write("RIFF");wav.write("WAVE",8);
  t.mock.method(globalThis,"fetch",async(url,init)=>{
    assert.ok(!init.body.includes("private note"));
    if(url.endsWith("/text-to-speech")){
      assert.equal(JSON.parse(init.body).language_code,"ta-IN");
      return Response.json({audios:[wav.toString("base64")]});
    }
    return Response.json({choices:[{message:{content:JSON.stringify({reflection:"நன்று"})}}]});
  });
  const result=await coach(req({mode:"reflect",energy:"Low",language:"ta-IN",stats:[1,1,0,10,8],note:"private note"}));
  assert.equal((await result.json()).text,"நன்று");
});

test("local schedule fits around fixed blocks and leaves overflowing tasks unscheduled",()=>{
  const fixed={...item,time:"09:15",minutes:60};
  const flexible={...item,time:"",id:"b"};
  const rows=[fixed,flexible,{...flexible,id:"c"},{...flexible,id:"d",minutes:900}];
  assert.deepEqual(fitDay(rows,540).map(x=>x.time),["09:00","10:15"]);
  assert.equal(flexible.time,"");
});
