import test from "node:test";
import assert from "node:assert/strict";
import { makeCards } from "../src/lib/notes.ts";
import { parseNotes, preflightPdf } from "../src/lib/doc-ai.ts";
import { createInitialState, nextPractice, applyQuestCompletion, applyPrismResults, computeDashboardMetrics } from "../src/lib/forge-data.ts";

test("a new visitor can reach all six questions without a scan",()=>{
  let state = createInitialState();
  assert.equal(state.streak,0);
  assert.equal(computeDashboardMetrics(state).weeklyDurationLabel,"0 days");
  for(const track of ["german","dsa"]) {
    for(let i=0;i<3;i++){
      const next = nextPractice(track,state.wins);
      assert.equal(next.trackId,track);
      assert.ok(!state.wins.includes(next.id));
      state=applyQuestCompletion(state,next.id);
    }
  }
  assert.equal(state.streak,1);
  assert.equal(computeDashboardMetrics(state).xp,180);
  assert.equal(computeDashboardMetrics(state).weeklyDurationLabel,"1 day");
});

test("sample results never replace personal results or award practice",()=>{
  const state=applyPrismResults(createInitialState(),[{id:"bst"}],false);
  assert.equal(applyPrismResults(state,[{id:"graphs"}],true),state);
  assert.equal(state.streak,1);
});

test("notes make bounded local recall cards with the original wording",()=>{
  assert.deepEqual(makeCards("Queue: First in, first out\nQueue: First in, first out"),[{prompt:"Queue",answer:"First in, first out"}]);
  assert.equal(makeCards("Guten Morgen means good morning.")[0].answer,"morning");
  assert.equal(makeCards("  ").length,0);
  assert.equal(makeCards(Array.from({length:20},(_,i)=>"Item "+i+": definition").join("\n")).length,12);
});

const pdf = "%PDF-1.4\n/Type /Pages /Count 1\n/Type /Page\n%%EOF";
const request = (body,host="127.0.0.1")=>new Request("https://"+host+"/api/notes",{method:"POST",body,headers:{"Content-Type":"application/pdf"}});
test("PDF upload rejects invalid, oversized, ambiguous and unapproved requests",async()=>{
  for(const content of ["hello",pdf.replace("1\n/Type","5\n/Type"),pdf.replace("%%EOF","/Encrypt %%EOF"),pdf.replace("%%EOF","/ObjStm %%EOF"),pdf.replace("Count 1","Count 4 /Type/Page /Type/Page /Type/Page")]){
    assert.throws(()=>preflightPdf(Buffer.from(content)),{status:400});
  }
  await assert.rejects(parseNotes(request("X".repeat(2097153))),{status:413});
  process.env.SARVAM_API_KEY="test-only-sentinel";
  delete process.env.HF_JUDGE_CODE;
  await assert.rejects(parseNotes(request(pdf,"example.org")),{status:503});
});

test("Document AI sends one PDF, reads a completed job and returns text only",async t=>{
  process.env.SARVAM_API_KEY="test-only-sentinel";
  const responses=[{job_id:"test_123",status:"pending"},{status:"completed"},{job_id:"test_123",documents:[{pages:[{blocks:[{text:"Queue: FIFO"}]}]}]}];
  const paths=["parse","test_123/status","test_123/results"];
  t.mock.method(globalThis,"fetch",async (url,init)=>{
    assert.equal(url,"https://api.sarvam.ai/doc-ai/v1/job/"+paths.shift());
    if(init.body) assert.equal(init.body.get("file").name,"notes.pdf");
    return Response.json(responses.shift());
  });
  const response=await parseNotes(request(pdf));
  assert.deepEqual(await response.json(),{text:"Queue: FIFO",truncated:false});
  assert.equal(response.headers.get("cache-control"),"no-store");
});
