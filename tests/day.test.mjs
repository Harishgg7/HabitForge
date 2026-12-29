import {test} from "node:test";
import assert from "node:assert/strict";
import {weekReport,startFocus,finishFocus,readJournal,weekOf,dayPeriod,fitDay,emptyJournal,dayEntries,shift,put,summary,settle,conflicts,insight} from "../src/lib/day.ts";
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

test("planner shows a Monday week across the year boundary and groups flexible activities last",()=>{
  assert.deepEqual(weekOf(""),[]);
  assert.deepEqual(weekOf("2027-01-03"),Array.from({length:7},(_,i)=>shift("2026-12-28",i)));
  assert.equal(weekOf("2027-01-04")[0],"2027-01-04");
  assert.deepEqual(["11:59","12:00","16:59","17:00",""].map(dayPeriod),
    ["Morning","Afternoon","Afternoon","Evening","Any time"]);
});

test("a repeated first step stays local to its habit and can be overridden for a day",()=>{
  const j={...emptyJournal,habits:[{...habit,firstStep:"Open the book"}]};
  const changed=put(j,{...dayEntries(j,date)[0],firstStep:"Find page 10"});
  assert.equal(dayEntries(changed,date)[0].firstStep,"Find page 10");
  assert.equal(dayEntries(changed,shift(date,1))[0].firstStep,"Open the book");
});

test("quick start, reload, finish and log preserve task completion semantics",()=>{
  const start=new Date(date+"T11:00:00").getTime();
  const pending=startFocus(emptyJournal,item,120,start,"Overwhelmed");
  assert.equal(startFocus(pending,item,120,start),pending);
  assert.equal(startFocus(emptyJournal,item,0,start),emptyJournal);
  const paused=settle(pending,start+15000,"pause");
  const saved=readJournal(JSON.stringify(paused));
  assert.equal(saved.timer.length,120);
  assert.equal(saved.timer.left,105);
  const logged=finishFocus(saved,start+90000,false);
  assert.equal(logged.entries[0].seconds,15);
  assert.equal(logged.entries[0].done,false);
  const finished=finishFocus(pending,start+25000,true);
  assert.equal(finished.entries[0].done,true);
  assert.equal(finished.entries[0].reason,"Overwhelmed");
  assert.equal(finishFocus(finished,start+45000,true).entries[0].seconds,25);
  assert.equal(startFocus(emptyJournal,item,120,start+86400000),emptyJournal);
});

test("old journals are readable while broken records cannot overwrite a saved day",()=>{
  const legacy={...journal,entries:[item],timer:{id:item.id,date,started:null,left:30}};
  assert.deepEqual(readJournal(JSON.stringify(legacy)),legacy);
  for(const malformed of [{entries:[null]}, {checkins:{a:null}}, {timer:{...legacy.timer,id:"missing"}}]){
    assert.throws(()=>readJournal(JSON.stringify({...legacy,...malformed})));
  }
});

test("expired rescue logs its full duration exactly once and leaves completion to the user",()=>{
  const start=new Date(date+"T11:00:00").getTime();
  const session=startFocus(emptyJournal,item,120,start);
  const restored=readJournal(JSON.stringify(session));
  const expired=settle(restored,start+125000,"tick");
  assert.equal(expired.timer,undefined);
  assert.equal(expired.entries[0].seconds,120);
  assert.equal(expired.entries[0].done,false);
  const extended=startFocus(expired,expired.entries[0],300,start+130000);
  assert.equal(extended.timer.length,300);
  const done=finishFocus(extended,start+140000,true);
  assert.equal(done.entries[0].seconds,130);
  assert.equal(done.entries[0].done,true);
});

test("weekly report credits attempts even without a win and never duplicates time across midnight",()=>{
  const midnight=new Date(date+"T23:59:29").getTime();
  const active=startFocus(journal,item,120,midnight+1000);
  const end=shift(date,1);
  const report=weekReport(active,end,midnight+61000);
  assert.equal(report.seconds,60);
  assert.equal(report.done,0);
  assert.equal(report.activeDays,1);
  assert.equal(report.days[5].seconds,60);
  assert.equal(report.days[6].seconds,0);
  assert.equal(report.days[6].count,1);
  assert.equal(weekReport(settle(active,midnight+61000,"pause"),end,midnight+71000).seconds,60);
  const completed=finishFocus(active,midnight+91000,true);
  assert.equal(weekReport(completed,end,midnight+92000).done,1);
  assert.equal(weekReport(completed,shift(date,7),midnight+92000).seconds,0);
  assert.equal(weekReport(emptyJournal,end,midnight+92000).activeDays,0);
});

test("scheduled practice survives reload and repetition without adding time or completion",()=>{
  const linked={...habit,practiceId:"cafe-order"};
  const restored=readJournal(JSON.stringify({...emptyJournal,habits:[linked]}));
  const [tomorrow]=dayEntries(restored,shift(date,1));
  assert.equal(tomorrow.practiceId,"cafe-order");
  assert.equal(tomorrow.done,false);
  assert.equal(tomorrow.seconds,0);
  assert.throws(()=>readJournal(JSON.stringify({...emptyJournal,habits:[{...habit,practiceId:123}]})));
});
