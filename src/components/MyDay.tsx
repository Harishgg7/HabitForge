"use client";

import {useAccount} from "./Account";
import {useImperativeHandle,type Ref} from "react";
import {QUEST_BANK} from "@/lib/forge-data";
import {Fragment,useEffect,useState,useRef, type ReactNode} from "react";
import {BookOpen, Footprints, Laptop, Check, ChevronLeft, ChevronRight, Ellipsis, Play, Plus, Sparkles, Timer} from "lucide-react";
import {DayLandscape} from "./DayLandscape";
import {ScanMic} from "./ScanMic";
import {weekReport,readJournal,startFocus,finishFocus,validPlan,weekOf,dayPeriod,fitDay,dateKey,shift,dayEntries,put,elapsed,settle,summary,insight,rescue,conflicts,emptyJournal,
  type Journal,type Entry,type Plan} from "@/lib/day";
import "./my-day.css";

const KEY="habitforge-journal-v1";
const examples=[
  {title:"Take a walk",firstStep:"Put on your shoes and step outside.",minutes:10,Icon:Footprints},
  {title:"Work on a project",firstStep:"Open the file and write one rough sentence.",minutes:25,Icon:Laptop},
  {title:"Read a book",firstStep:"Read just the first paragraph.",minutes:15,Icon:BookOpen}
];
const blank={title:"",time:"",minutes:15};
function duration(seconds:number){
  const m=Math.floor(seconds/60);
  if(seconds<60)return seconds?seconds+"s":"0m";
  return (m>=60?Math.floor(m/60)+"h ":"")+(m%60)+"m"+(seconds%60?" "+seconds%60+"s":"");
}
function makeEntry(p:Plan,date:string):Entry{
  return {...p,title:p.title.trim(),id:crypto.randomUUID(),date,seconds:0,done:false,skipped:false};
}
async function ask(input:object){
  const response=await fetch("/api/day",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(input),signal:AbortSignal.timeout(45000)})
    .catch(()=>{throw Error("Couldn’t reach Sarvam. Check your connection or continue manually.");});
  const data=await response.json().catch(()=>null);
  if(!data)throw Error("The coach returned an unreadable response. Try again later.");
  if(!response.ok) throw Error(data.error || "Try again later.");
  return data;
}

export type DayActions={planPractice:(id:string)=>string};
export function MyDay({planner,onPractice,weekly,onReturn,live,offline,retry,access,onFocusStatus}:{planner:Ref<DayActions>;onPractice:(id:string)=>void;weekly:boolean;onReturn:()=>void;onFocusStatus:(label:string)=>void;live:boolean;offline:boolean;retry:()=>Promise<void>;access:ReactNode}){
  const {store,name:accountName}=useAccount();
  const [reportDate,pickDate]=useState("");
  const [journal,set]=useState<Journal>(emptyJournal);
  const [quick,setQuick]=useState("");
  const [retrying,setRetrying]=useState(false);
  const [review,showReview]=useState(false);
  const reviewRef=useRef<HTMLElement>(null);
  const [ready,readySet]=useState(false);
  const [storageError,warn]=useState(false);
  const [now,update]=useState(0);
  const [selected,select]=useState("");
  const today=now?dateKey(new Date(now)):"";
  const [edit,change]=useState<Entry|null>(null);
  const original=useRef<string|undefined>(undefined);
  const date=edit?.date||selected||today;
  const items=dayEntries(journal,date);
  const timer=journal.timer;
  const active=timer && dayEntries(journal,timer.date).find(x=>x.id===timer.id);
  const spent=timer?elapsed(timer,now):0;
  const left=timer?timer.left-spent:0;
  const checkin=journal.checkins[date]||{energy:"Steady",note:""};

  const [repeat,repeatSet]=useState(false);
  const [target,choose]=useState("");
  const [reason,why]=useState<keyof typeof rescue>();
  const [message,say]=useState("");
  const [finished,setFinished]=useState<{date:string;id:string}|null>(null);
  const editorRef=useRef<HTMLFormElement>(null);
  const planRef=useRef<HTMLDivElement>(null);
  const [planning,planMode]=useState(false);
  const activeEdit=edit?.id;
  useEffect(()=>{
    const panel=activeEdit?editorRef.current:planning?planRef.current:null;
    if(!panel)return;
    const frame=requestAnimationFrame(()=>panel.scrollIntoView({block:"start"}));
    return ()=>cancelAnimationFrame(frame);
  },[activeEdit,planning]);
  const [fit,setFit]=useState<Entry[]>([]);
  const [brief,describe]=useState("");
  const [draft,preview]=useState<Plan[]>([]);
  const [busy,wait]=useState("");
  const [language,lang]=useState("en-IN");
  const [report,reportSet]=useState<{text:string;audio:string}|null>(null);
  const [error,fail]=useState("");

  useEffect(()=>{
    try{
      const saved=store.getItem(KEY);
      if(saved!==null){
        const restored=readJournal(saved);
        const settled=settle(restored,Date.now(),"tick");
        if(restored.timer&&!settled.timer)setFinished(restored.timer);
        set(settled);
      }
    }catch{warn(true);}
    update(Date.now());readySet(true);
    function sync(e:StorageEvent){
      if(e.key!==KEY&&e.key!==null)return;
      try{
        const raw=store.getItem(KEY);
        set(raw?settle(readJournal(raw),Date.now(),"tick"):emptyJournal);
        say("Updated from another tab. Your open draft is still here.");
      }catch{warn(true);}
    }
    if(accountName)return;
    window.addEventListener("storage",sync);
    return ()=>window.removeEventListener("storage",sync);
  },[]);
  useEffect(()=>{
    if(ready && !storageError) try{
      const raw=JSON.stringify(journal);
      if(store.getItem(KEY)!==raw) store.setItem(KEY,raw);
    }catch{warn(true);}
  },[journal,ready,storageError]);
  useEffect(()=>{
    const tick=()=>{
      const n=Date.now();
      if(timer&&elapsed(timer,n)===timer.left)setFinished(timer);
      update(n);set(j=>settle(j,n,"tick"));
    };
    const id=setInterval(tick,timer?1000:15000);
    window.addEventListener("focus",tick);
    return ()=>{clearInterval(id);window.removeEventListener("focus",tick);};
  },[timer]);

  const total=summary(items);
  const actual=total.seconds+(timer?.date===date?spent:0);
  const open=items.filter(x=>!x.done&&!x.skipped);
  const completedSession=finished?.date===date&&open.find(x=>x.id===finished.id);
  const status=timer?(timer.started===null?"Paused":"Focusing"):completedSession?"Time logged":"";
  useEffect(()=>onFocusStatus(status),[status,onFocusStatus]);
  const next=open.find(x=>x.id===target)||open[0];
  const progress=items.length?Math.round(100*total.done/items.length):0;
  const recurring=journal.habits.find(x=>x.id===edit?.id);
  const statKey=JSON.stringify([date,total,checkin.energy,language]);
  useEffect(()=>{reportSet(null);},[statKey]);
  function move(day:string){
    setQuick("");setFinished(null);
    select(day===today?"":day);change(null);choose("");why(undefined);
    preview([]);describe("");fail("");say("");planMode(false);
  }
  function begin(e:Entry,seconds:number,obstacle?:string){
    if(timer||date!==today) return;
    const started=Date.now();update(started);say("");
    set(j=>startFocus(j,e,seconds,started,obstacle));
    choose(e.id);setQuick("");setFinished(null);
    change(null);why(undefined);
    document.getElementById("rescue")?.scrollIntoView({block:"center"});
  }
  function end(done:boolean){
    const n=Date.now();
    set(j=>finishFocus(j,n,done));
    say(done?"Activity completed. Your time is logged.":"Time logged. The activity is still open.");
    if(done)choose("");
  }
  function editItem(item:Entry){
    original.current=JSON.stringify(items.find(x=>x.id===item.id));
    repeatSet(false);change(item);planMode(false);say("");setFinished(null);
  }
  const editConflict=!!edit&&(original.current!==JSON.stringify(items.find(x=>x.id===edit.id))||
    (timer?.date===edit.date&&timer.id===edit.id));
  function save(){
    if(!edit?.title.trim()||busy||editConflict)return;
    const e={...edit,title:edit.title.trim(),firstStep:edit.firstStep?.trim()||undefined};
    const j=put(journal,e);
    if(repeat&&!recurring)j.habits=[...j.habits,{id:e.id,from:date,title:e.title,time:e.time,minutes:e.minutes,firstStep:e.firstStep,practiceId:e.practiceId}];
    if(edit.date!==today)select(edit.date);
    set(j);change(null);choose("");why(undefined);setQuick("");say(editingExisting?"Changes saved.":"Activity added to your schedule.");
    if(date===today&&!timer)requestAnimationFrame(()=>document.getElementById("rescue")?.scrollIntoView({block:"start"}));
  }
  async function generate(mode:"plan"|"reflect"){
    if(!live||busy)return;
    wait(mode);fail("");
    if(mode==="plan")preview([]);else reportSet(null);
    try{
      const data=await ask(mode==="plan"?{mode,brief,energy:checkin.energy}:
        {mode,energy:checkin.energy,language,stats:[total.count,total.done,total.skipped,total.planned,Math.round(total.seconds/60)]});
      if(mode==="plan"){
        if(!Array.isArray(data.tasks)||!data.tasks.length||data.tasks.length>8||!data.tasks.every(validPlan))throw Error("No usable time slots. Try a shorter brief.");
        preview(data.tasks);
      }else{
        if(typeof data.text!=="string"||typeof data.audio!=="string")throw Error("The voice recap was unavailable.");
        reportSet(data);
      }
    }catch(e){fail(e instanceof Error?e.message:"Please try again.");}
    finally{wait("");}
  }
  function updateCheckin(patch:Partial<typeof checkin>){
    set({...journal,checkins:{...journal.checkins,[date]:{...checkin,...patch}}});
  }
  useEffect(()=>{setFit([]);},[journal,date]);
  function suggest(){
    const d=new Date();
    const start=date===today?Math.ceil((d.getHours()*60+d.getMinutes())/5)*5:540;
    const result=fitDay(items,start);
    setFit(result);
    say(result.length?"":"No more room today. Try a shorter activity or plan for tomorrow.");
  }
  const editingExisting=items.some(x=>x.id===edit?.id);
  const locked=!ready||!!busy||!!edit;
  useImperativeHandle(planner,()=>({
    planPractice(id){
      const q=QUEST_BANK[id];
      if(!q||!ready||busy)return "The planner is busy. Try again in a moment.";
      if(edit||planning||quick.trim())return "Finish your open draft in My day first.";
      const existing=dayEntries(journal,today).find(e=>e.practiceId===id&&!e.done&&!e.skipped);
      if(existing)return "Already on today's schedule. Open My day to start it.";
      select("");
      editItem({...makeEntry({title:(q.trackId==="german"?"German":"Coding")+" · "+q.title,time:"",minutes:5,practiceId:id},today),
        firstStep:"Try one question and explain your answer in your own words."});
      return "";
    }
  }));
  function practiceLink(id?:string){
    if(!id||!Object.hasOwn(QUEST_BANK,id))return null;
    return <button className="link open-practice" onClick={()=>onPractice(id)}><BookOpen size={16}/>Open question</button>;
  }
  const quickStart=!items.length&&!edit&&!planning&&date===today&&!timer;
  const reviewDate=date>today?today:date;
  const recent=ready?Array.from({length:7},(_,i)=>{
    const day=shift(reviewDate,i-6);
    return {day,...summary(dayEntries(journal,day))};
  }):[];
  const displayDate=date?new Date(date+"T12:00:00"):null;
  const headline=date===today?"Today":date===shift(today,1)?"Tomorrow":displayDate?.toLocaleDateString("en-US",{weekday:"long"});
  const focusSeconds=(e:Entry)=>e.minutes*60>e.seconds?e.minutes*60-e.seconds:300;
  const clock=(time:string)=>time?(Number(time.slice(0,2))%12||12)+time.slice(2)+(time<"12:00"?" am":" pm"):"Flexible";
  if(weekly && ready){
    const week=weekReport(journal,today,now);
    const selectedDay=week.days.find(d=>d.date===reportDate)??week.days[6];
    const peak=Math.max(1,...week.days.map(d=>d.seconds));
    const label=(day:string,short=false)=>new Date(day+"T12:00:00").toLocaleDateString("en-US",
      short?{weekday:"short"}:{weekday:"long",month:"short",day:"numeric"});
    return <main className="my-day study weekly">
      <aside className="focus-panel">
        <DayLandscape/>
        <div className="focus-copy">
          <div className="eyebrow">Last seven days</div>
          <h1>{week.activeDays?duration(week.seconds)+" logged":"Your week"}</h1>
          <p>{week.activeDays?week.done+" completed "+(week.done===1?"task":"tasks")+" across "+week.activeDays+" active "+(week.activeDays===1?"day.":"days."):"Even a two-minute start counts. Log time or finish a task to see it here."}</p>
        </div>
      </aside>
      <section className="planner">
        <div className="day-bar"><h2>Time by day</h2><small>{storageError?"Temporary session":"Last 7 days"}</small></div>
        <p>Pick a day to see what you worked on.</p>
        <div className="week-plot">
          {week.days.map(d=><button key={d.date} aria-pressed={d===selectedDay} aria-label={label(d.date)+", "+duration(d.seconds)+" logged, "+d.done+" completed"} onClick={()=>pickDate(d.date)}>
            <span className="plot-value">{d.seconds>=3600?Number((d.seconds/3600).toFixed(1))+"h":d.seconds>=60?Math.floor(d.seconds/60)+"m":d.seconds?d.seconds+"s":"-"}</span>
            <span className="column"><span style={{height:d.seconds?Math.max(4,100*d.seconds/peak)+"%":"0"}}/></span>
            <span>{d.date===today?"Today":label(d.date,true)}</span>
            <b>{Number(d.date.slice(-2))}</b>
          </button>)}
        </div>
        <section className="week-detail">
          <div aria-live="polite"><h2>{label(selectedDay.date)}</h2>
          <p>{selectedDay.done} of {selectedDay.count} complete</p></div>
          <p>{duration(selectedDay.seconds)} logged</p>
          {selectedDay.items.map(e=>{
            const isActive=timer?.date===e.date&&timer.id===e.id;
            return <div className="week-row" key={e.id}>
              <span>{e.title}<small>{isActive?status:e.done?"Done":e.skipped?"Skipped":"Open"}</small></span>
              <span>{duration(e.seconds+(isActive?spent:0))}</span>
            </div>;
          })}
          {!selectedDay.count&&<p>No activities recorded.</p>}
        </section>
        <button className="ink" onClick={()=>{
          if(!locked&&!planning&&!quick.trim()&&date!==selectedDay.date)move(selectedDay.date);
          onReturn();
        }}>{locked||planning||quick.trim()?"Return to planner":selectedDay.date===today?"Open today":"Open this day"}</button>
      </section>
    </main>;
  }
  return <main className="my-day">
    <aside id="rescue" className="focus-panel">
      <DayLandscape/>
      <div className="focus-copy">
        {timer&&active?<><div className="eyebrow">{timer.started===null?"Paused":"Focus session"}</div>
          <h2>{active.title}</h2>

          <div className="countdown" role="timer">{String(Math.floor(left/60)).padStart(2,"0")}:{String(left%60).padStart(2,"0")}</div>
          <progress max={timer.length||timer.left||1} value={Math.max(0,(timer.length||timer.left)-left)} aria-label="Session elapsed"/>
          {active.firstStep&&<p>{active.firstStep}</p>}
            {practiceLink(active.practiceId)}
          <p>Time counts down while you work. Stop to log time and keep the task open, or mark it done.</p>
          <div className="actions">
            <button className="ink" onClick={()=>{const n=Date.now();update(n);set(timer.started===null?{...journal,timer:{...timer,started:n}}:settle(journal,n,"pause"));}}>{timer.started===null?"Resume":"Pause"}</button>
            <button className="link" onClick={()=>end(false)}>Stop &amp; log</button>
            <button className="finish" onClick={()=>end(true)}><Check size={16}/>Mark done</button>
          </div>
        </>:!ready?<p role="status">Opening your day…</p>:quickStart?<form className="quick" onSubmit={e=>{
          e.preventDefault();
          if(!locked&&quick.trim())begin(makeEntry({...blank,title:quick,minutes:2},date),120);
        }}>
          <div className="eyebrow">Two-minute start</div>
          <h2><label htmlFor="quick-action">What are you putting off?</label></h2>
            <p id="quick-hint">Type one small step to start a two-minute timer.</p>
            <input id="quick-action" aria-describedby="quick-hint" value={quick} maxLength={100} placeholder="e.g. Open my notes" onChange={e=>setQuick(e.target.value)}/>
            <button className="ink" disabled={locked||!quick.trim()}><Play size={14} fill="currentColor"/><span>Start 2 min<span className="full-unit">utes</span></span></button>
        </form>:completedSession&&date===today?<div role="status">
          <div className="eyebrow">Session complete</div>
          <h2>{completedSession.title}</h2>
          <p>Time logged. Did you finish the activity?</p>
          <div className="actions">
            <button className="ink" disabled={locked} onClick={()=>{set(put(journal,{...completedSession,done:true}));setFinished(null);choose("");}}>Mark done</button>
            <button className="link" disabled={locked} onClick={()=>begin(completedSession,300)}>Keep going for 5 min</button>
            <button className="link" onClick={()=>setFinished(null)}>Leave open</button>
          </div>
        </div>:date===today&&next?<><div className="eyebrow">Next up · {clock(next.time)}</div>
          <h2>{next.title}</h2>
          {reason?<><label>What's getting in the way?
            <select value={reason} onChange={e=>why(e.target.value as keyof typeof rescue)}>{Object.keys(rescue).map(x=><option key={x}>{x}</option>)}</select>
          </label>
          <p aria-live="polite">{next.firstStep&&reason==="Unsure where to start"?next.firstStep:rescue[reason]}</p>
          {next.firstStep&&reason!=="Unsure where to start"&&<p>First step · {next.firstStep}</p>}
          <div className="actions">
            <button className="ink" disabled={locked} onClick={()=>begin(next,120,reason)}>Start two minutes</button>
            <button className="link" onClick={()=>why(undefined)}>Cancel</button>
          </div></>:<>
          <p>{next.firstStep||"Start with the smallest part you can do now."}</p>
          {practiceLink(next.practiceId)}
          <div className="actions">
            <button className="ink" disabled={locked} onClick={()=>begin(next,focusSeconds(next))}><Play size={14} fill="currentColor"/>Focus for {duration(focusSeconds(next))}</button>
            {focusSeconds(next)>120&&<button className="link" disabled={locked} onClick={()=>begin(next,120)}>Just 2 minutes</button>}
          </div>
          <button className="stuck" disabled={locked} onClick={()=>{choose(next.id);why("Unsure where to start");}}>I'm procrastinating</button>
          </>}
        </>:<>
          <div className="eyebrow">{edit?"Your plan":planning?"Sarvam":date<today?"History":date>today?"Upcoming":items.length?"No open tasks":"A fresh page"}</div>
          <h2>{edit?"One step at a time.":planning?"Make time for it.":date<today?"Look back.":date>today?"Plan ahead.":items.length?(total.done===items.length?"Day complete.":"Time for a break."):"Where shall we start?"}</h2>
          <p>{edit?"Name the task and the first thing you can do. You can leave the start time open.":planning?"Describe your day, then check the times before adding anything.":date<today?"Review your activities or add time you missed.":date>today?"Pick one thing you want to make time for.":items.length?"Take a breather or plan your next activity.":"Add something you’ve been putting off. Start with just two minutes."}</p>
          {!edit&&!planning&&<div className="actions">
            {date!==today?<button className="ink" disabled={locked} onClick={()=>move(today)}>Return to today</button>:
            <button className="ink" disabled={locked} onClick={()=>editItem(makeEntry({...blank,minutes:2},date))}><Plus size={16}/>Add a two-minute task</button>}
          </div>}
        </>}
      </div>
    </aside>
    <div className="planner">
      <header className="day-bar">
        <div><div className="eyebrow">{displayDate?.toLocaleDateString("en-US",{month:"long",day:"numeric",year:"numeric"})}</div>
        <h1>{headline}</h1></div>
        <div className="date-tools">
          <button aria-label="Previous day" disabled={locked} onClick={()=>move(shift(date,-1))}><ChevronLeft size={18}/></button>
          {date===today?<span>{displayDate?.toLocaleDateString("en-US",{weekday:"long"})}</span>:<button disabled={locked} title="Go to today" onClick={()=>move(today)}>Today</button>}
          <button aria-label="Next day" disabled={locked} onClick={()=>move(shift(date,1))}><ChevronRight size={18}/></button>
        </div>
      </header>
      <nav className="day-week" aria-label="Week">
        {weekOf(date).map(key=>{
          const day=new Date(key+"T12:00:00");
          return <button key={key} disabled={locked} aria-pressed={date===key} aria-label={day.toLocaleDateString("en-US",{dateStyle:"full"})}
            className={dayEntries(journal,key).length?"planned":""} onClick={()=>move(key)}>
            {day.toLocaleDateString("en-US",{weekday:"short"})}<b>{day.getDate()}</b>
          </button>;
        })}
      </nav>
      {storageError&&<p role="alert">Storage is unavailable. Changes are temporary.</p>}
      {offline&&<div className="network"><p role="status">Sarvam is unavailable. You can still plan and focus here.</p>
        <button className="link" disabled={retrying} onClick={async()=>{setRetrying(true);try{await retry();}finally{setRetrying(false);}}}>{retrying?"Checking…":"Retry"}</button></div>}
      <section className="day-list">
        <div className="day-bar">
          <h2>Schedule</h2>
          <div className="actions">
            {(live||planning)&&date>=today&&<button className="plan-toggle" aria-expanded={planning} disabled={locked} onClick={()=>{planMode(!planning);fail("");}}><Sparkles size={15}/>{planning?"Close plan":"AI plan"}</button>}
            <button className="ink" disabled={locked} onClick={()=>editItem(makeEntry({...blank,title:quick},date))}><Plus size={16}/>Add activity</button>
          </div>
        </div>
        {!!items.length&&<div className="summary"><span>{total.done} of {items.length} done</span><span>{duration(total.planned*60)} planned · {duration(actual)} logged</span>
          <progress aria-label="Activities complete" max={100} value={progress}/></div>}
        {date>=today&&!timer&&!planning&&!edit&&open.some(x=>!x.time&&x.minutes>0)&&
          <div className="my-3">
            {!fit.length?<button className="soft" onClick={suggest}>Find time for unscheduled activities</button>:
            <div className="day-box soft">
              <h3>Available slots</h3>
              {fit.map(x=><p key={x.id}>{x.time} · {x.title} · {x.minutes} min</p>)}
              <p>Only these activities will change. Existing time slots stay fixed.</p>
              <div><button className="ink" onClick={()=>set(fit.reduce(put,journal))}>Apply times</button>
              <button onClick={()=>setFit([])}>Cancel</button></div>
            </div>}
          </div>}
        {planning&&<div ref={planRef} className="day-box violet">
          <div className="day-bar"><h3>Plan with Sarvam</h3><small>{checkin.energy} energy</small></div>
          <p>Only your brief and energy level go to the planner. Include fixed commitments and when you’re free. Speaking sends audio for transcription.</p>
          <textarea autoFocus aria-label="Planning brief" disabled={!!busy} placeholder="College from 9 to 4, then a walk and 30 minutes of coding" maxLength={1200} value={brief} onChange={e=>{describe(e.target.value);preview([]);}}/>
          <div className="flex flex-wrap gap-2"><ScanMic label="day plan" prompt="Speak my plans" disabled={!live||!!busy} onBusy={b=>wait(b?"mic":"")} onText={t=>{describe(t.slice(0,1200));preview([]);}}/>
          <button className="ink" disabled={!!busy||!brief.trim()} onClick={()=>generate("plan")}>{busy==="plan"?"Planning…":"Preview schedule"}</button></div>
          {!!draft.length&&<p role="status">Review the times below. Nothing is added until you confirm.</p>}
          {draft.map((x,i)=><label className="slot" key={i}>
            <input type="time" aria-label={"Start time for "+x.title} value={x.time} onChange={e=>preview(draft.map((block,k)=>i===k?{...block,time:e.target.value}:block))}/>
            <span>{x.title} · {x.minutes} min{date===today&&x.time&&x.time<new Date(now).toTimeString().slice(0,5)?" · Earlier today":""}</span>
            <button aria-label={"Discard "+x.title} onClick={()=>preview(draft.filter((_,k)=>k!==i))}>Remove</button>
          </label>)}
          {!!draft.length && (!draft.every(validPlan)||conflicts([...items,...draft])?<p role="alert">Check the start times. Adjust or remove overlapping blocks here.</p>:
          <button disabled={!!busy} className="ink" onClick={()=>{set({...journal,entries:[...journal.entries,...draft.map(({title,time,minutes})=>makeEntry({title,time,minutes},date))]});preview([]);describe("");planMode(false);say("Schedule added.");}}>Add schedule</button>)}
        </div>}
        {edit&&<form ref={editorRef} className="day-box violet" onKeyDown={e=>{if(e.key==="Escape"&&!busy)change(null);}} onSubmit={e=>{e.preventDefault();save();}}>
          <div className="day-bar"><h3>{editingExisting?"Edit this day":"What do you want to do?"}</h3><button type="button" disabled={!!busy} onClick={()=>change(null)}>Cancel</button></div>
          <small>For {displayDate?.toLocaleDateString("en-US",{weekday:"long",month:"short",day:"numeric"})}</small>
          {editConflict&&<div className="draft-warning" role="alert">
            <b>This activity changed while you were editing.</b>
            <p>Keep the latest record and its logged time. You can make a separate draft from your edits or cancel.</p>
            <button type="button" className="soft" onClick={()=>editItem({...makeEntry({title:edit.title,minutes:edit.minutes,time:""},edit.date),firstStep:edit.firstStep})}>Make a separate draft</button>
          </div>}
          <label>Activity name<input autoFocus required id="practice-draft" aria-label="Activity name" placeholder="Walk, finish a report, call a friend…" maxLength={100} value={edit.title} onChange={e=>change({...edit,title:e.target.value})}/></label>
          {live&&<><p>Voice input sends audio to Sarvam for transcription.</p><ScanMic label="activity" prompt="Speak activity" disabled={!!busy} onBusy={b=>wait(b?"mic":"")} onText={t=>change({...edit,title:t.slice(0,100)})}/></>}
          <label>First small step (optional)<input maxLength={95} placeholder="Write one sentence" value={edit.firstStep||""} onChange={e=>change({...edit,firstStep:e.target.value})}/></label>
          <div className="day-fields">
            <label>Start time<input type="time" value={edit.time} onChange={e=>change({...edit,time:e.target.value})}/></label>
            <label>Plan (min)<input type="number" min="0" max="1440" value={edit.minutes||""} placeholder="0" onChange={e=>change({...edit,minutes:Number(e.target.value)})}/></label>
            <label>Logged (min)<input type="number" disabled={date>today} min="0" max="1440" value={Math.floor(edit.seconds/60)||""} placeholder="0" onChange={e=>change({...edit,seconds:Number(e.target.value)*60})}/></label>
          </div>
          <small>Leave the time blank for a flexible task. Changing logged minutes replaces the recorded time.</small>
          {!recurring&&date>=today&&<label className="flex items-center gap-2"><input type="checkbox" checked={repeat} onChange={e=>repeatSet(e.target.checked)}/>Repeat every day</label>}
          {recurring&&<p>Edits apply to this day only.</p>}
          {conflicts([...items.filter(x=>x.id!==edit.id),edit])&&<p>Heads up, a time slot overlaps or extends past midnight.</p>}
          <div className="flex gap-2 flex-wrap"><button className="ink" disabled={editConflict||!edit.title.trim()||!!busy}>{editingExisting?"Save changes":"Save activity"}</button>
            {!editConflict&&recurring&&!recurring.until&&<button type="button" disabled={!!busy} onClick={()=>{set({...journal,habits:journal.habits.map(h=>h.id===edit.id?{...h,until:shift(date,1)}:h)});change(null);}}>Stop repeating after this day</button>}
            {!editConflict&&editingExisting&&!recurring&&<button type="button" disabled={!!busy} onClick={()=>{if(confirm("Remove this activity and its logged time?")){set({...journal,entries:journal.entries.filter(x=>x.id!==edit.id||x.date!==edit.date)});change(null);}}}>Remove</button>}
          </div>
        </form>}
        {ready&&!items.length&&!edit&&!planning&&<div className="day-empty">
          <p>{date<today?"Log an activity you did that day.":"Choose an idea to edit or add your own activity."}</p>
          {examples.map(({title,firstStep,minutes,Icon})=>
            <button key={title} disabled={locked} onClick={()=>editItem({...makeEntry({title,minutes,time:""},date),firstStep})}>
              <Icon size={19}/><span>{title}<small>{firstStep}</small></span><small>{minutes} min</small><Plus size={17}/>
            </button>)}
        </div>}
        {items.map((e,i)=>{
          const running=active?.id===e.id&&timer?.date===date;
          const seconds=e.seconds+(running?spent:0);
          const period=dayPeriod(e.time);
          const current=running||(!timer&&date===today&&e.id===next?.id);
          return <Fragment key={e.id}>
            {(!i||dayPeriod(items[i-1].time)!==period)&&<h3 className="period eyebrow">{period}</h3>}
            <article className={"day-item"+(current?" current":"")}>
              <span className="time">{clock(e.time)}</span>
              <button className={"day-check "+(e.done?"checked":"")} disabled={running||date>today||locked} aria-pressed={e.done} aria-label={(e.done?"Reopen ":"Complete ")+e.title} onClick={()=>set(put(journal,{...e,done:!e.done,skipped:false}))}>{e.done&&<Check size={14}/>}</button>
              <div className="min-w-0 flex-1">
                <button className={"task"+(e.done?" line-through":"")} aria-label={"Edit "+e.title} disabled={running||locked} onClick={()=>editItem(e)}>{e.title}</button>
                <small className="block">{[journal.habits.some(h=>h.id===e.id)?"Daily":"",e.skipped?"Skipped":"",seconds?duration(seconds)+" logged":""].filter(Boolean).join(" · ")}</small>
              </div>
              <small>{e.minutes?duration(e.minutes*60):"Unplanned"}</small>
              {!e.done&&!running&&date===today?<button className="play" disabled={!!timer||locked} aria-label={"Focus on "+e.title} onClick={()=>begin(e,focusSeconds(e))}><Play size={16}/></button>:running?<button aria-label="View timer" onClick={()=>document.getElementById("rescue")?.scrollIntoView()}><Timer size={17}/></button>:<span className="play"/>}
              <details name="activity-options" className="options" onToggle={event=>{
                const menu=event.currentTarget;
                if(menu.open)menu.querySelector("div")?.scrollIntoView({block:"nearest"});
              }} onKeyDown={event=>{if(event.key==="Escape"){event.currentTarget.open=false;event.currentTarget.querySelector("summary")?.focus();}}}>
                <summary aria-label={"Options for "+e.title}><Ellipsis size={17}/></summary>
                <div onClick={event=>event.currentTarget.closest("details")?.removeAttribute("open")}>
                  <button disabled={running||locked} onClick={()=>editItem(e)}>Edit</button>
                  {!e.done&&!running&&date<=today&&<>
                    {date===today&&!e.skipped&&<button disabled={!!timer||locked} onClick={()=>{setFinished(null);choose(e.id);why("Overwhelmed");document.getElementById("rescue")?.scrollIntoView();}}>Rescue</button>}
                    <button disabled={locked} onClick={()=>set(put(journal,{...e,skipped:!e.skipped}))}>{e.skipped?"Restore":"Skip"}</button>
                  </>}
                </div>
              </details>
            </article>
          </Fragment>;
        })}
        {message&&<p role="status">{message}</p>}
      </section>
      <div className="day-bar review-toggle">
        <button aria-controls="review" aria-expanded={review} onClick={()=>{
          showReview(!review);
          if(!review)requestAnimationFrame(()=>reviewRef.current?.scrollIntoView({block:"nearest"}));
        }}>Day review &amp; progress <span aria-hidden="true">{review?"−":"+"}</span></button>
        <small>{storageError?"Temporary session":ready?accountName?"Local account":"Saved in this browser":"Loading…"}</small>
      </div>
      <section ref={reviewRef} id="review" className="day-review" hidden={!review}>
        <section className="day-box">
          <h3>Last 7 days · {recent.reduce((sum,x)=>sum+x.done,0)} completed</h3>
          <div className="history">{recent.map(({day,done,count})=>
            <button className="history-day" key={day} disabled={locked} aria-label={day+", "+done+" of "+count+" done"} aria-pressed={day===date}
              onClick={()=>{move(day);document.querySelector(".planner")?.scrollIntoView({block:"start"});}}>
              <small>{new Date(day+"T12:00:00").toLocaleDateString("en-US",{weekday:"short"})}</small>
              <b>{day.slice(-2)}</b>
              <span>{count?done+"/"+count:"–"}</span>
            </button>)}</div>
          {ready&&<p>{insight(journal,reviewDate)}</p>}
        </section>
        <section className="day-box violet">
          <h2>Kairo Rewind</h2>
          <p>Daily check-in · How’s your energy?</p>
          <div className="flex gap-1">{["Low","Steady","High"].map(x=><button key={x} disabled={!ready||!!busy} aria-pressed={checkin.energy===x} className={checkin.energy===x?"ink":"soft"} onClick={()=>{updateCheckin({energy:x});preview([]);}}>{x}</button>)}</div>
          <label>Private reflection<textarea aria-label="Private day reflection" disabled={!ready} placeholder="What helped? What got in the way?" maxLength={1000} value={checkin.note} onChange={e=>updateCheckin({note:e.target.value})}/></label>
          <p>{total.done} completed · {total.skipped} skipped · {open.length} open</p>
          {date===today&&<p>{checkin.energy==="Low"?"Keep the next step small. Try two minutes.":next?"Next up · "+next.title:"Plan one thing for tomorrow."}</p>}
          {live&&items.length>0&&date<=today?<div className="space-y-2">
            <p>Sarvam receives only counts, minutes and energy. Your notes and activity names stay here.</p>
            <select aria-label="Recap language" disabled={!!busy} value={language} onChange={e=>lang(e.target.value)}><option value="en-IN">English</option><option value="ta-IN">Tamil</option><option value="hi-IN">Hindi</option></select>
            <button className="ink" disabled={!!busy||!!timer} onClick={()=>generate("reflect")}>{busy==="reflect"?"Creating recap…":timer?"End focus to hear recap":"Generate voice recap"}</button>
            {report&&<><audio controls className="w-full" src={"data:audio/wav;base64,"+report.audio}/><p>{report.text}</p></>}
          </div>:!live&&<p>Voice logging, AI planning and spoken recaps require a live connection and access.</p>}
        </section>
      </section>
      {access}
    </div>
    {error&&<p className="day-error" role="alert">{error} <button onClick={()=>fail("")}>Dismiss</button></p>}
  </main>;
}
