"use client";

import {useEffect,useState, type ReactNode} from "react";
import {ArrowRight, Check, ChevronLeft, ChevronRight, Pencil, Play, Plus, Sparkles, Timer} from "lucide-react";
import {KairoMark} from "./PastelIcons";
import {KairoOrbit} from "./PracticeStart";
import {ScanMic} from "./ScanMic";
import {fitDay,dateKey,shift,dayEntries,put,elapsed,settle,summary,insight,rescue,conflicts,emptyJournal,
  type Journal,type Entry,type Plan} from "@/lib/day";
import "./my-day.css";

const KEY="habitforge-journal-v1";
const blank={title:"",time:"",minutes:15};
function duration(seconds:number){
  const m=Math.floor(seconds/60);
  return (m>=60?Math.floor(m/60)+"h ":"")+(m%60)+"m"+(seconds%60?" "+seconds%60+"s":"");
}
function makeEntry(p:Plan,date:string):Entry{
  return {...p,title:p.title.trim(),id:crypto.randomUUID(),date,seconds:0,done:false,skipped:false};
}
async function ask(input:object){
  const response=await fetch("/api/day",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(input)});
  const data=await response.json();
  if(!response.ok) throw Error(data.error || "Try again later.");
  return data;
}

export function MyDay({live,access,onSkills,onProgress}:{live:boolean;access:ReactNode;onSkills:()=>void;onProgress:()=>void}){
  const [journal,set]=useState<Journal>(emptyJournal);
  const [ready,readySet]=useState(false);
  const [storageError,warn]=useState(false);
  const [now,update]=useState(0);
  const [selected,select]=useState("");
  const today=now?dateKey(new Date(now)):"";
  const date=selected||today;
  const items=dayEntries(journal,date);
  const timer=journal.timer;
  const active=timer && dayEntries(journal,timer.date).find(x=>x.id===timer.id);
  const spent=timer?elapsed(timer,now):0;
  const left=timer?timer.left-spent:0;
  const checkin=journal.checkins[date]||{energy:"Steady",note:""};
  const [edit,change]=useState<Entry|null>(null);
  const [repeat,repeatSet]=useState(false);
  const [target,choose]=useState("");
  const [reason,why]=useState<keyof typeof rescue>();
  const [message,say]=useState("");
  const [fit,setFit]=useState<Entry[]>([]);
  const [planning,planMode]=useState(false);
  const [brief,describe]=useState("");
  const [draft,preview]=useState<Plan[]>([]);
  const [busy,wait]=useState("");
  const [language,lang]=useState("en-IN");
  const [report,reportSet]=useState<{text:string;audio:string}|null>(null);
  const [error,fail]=useState("");

  useEffect(()=>{
    try{
      const saved=localStorage.getItem(KEY);
      if(saved){
        const data=JSON.parse(saved);
        if(!Array.isArray(data.entries)||!Array.isArray(data.habits)||!data.checkins) throw Error();
        set(settle(data,Date.now(),"tick"));
      }
    }catch{warn(true);}
    update(Date.now());readySet(true);
    function sync(e:StorageEvent){
      if(e.key===KEY && e.newValue) try{set(JSON.parse(e.newValue));}catch{warn(true);}
    }
    window.addEventListener("storage",sync);
    return ()=>window.removeEventListener("storage",sync);
  },[]);
  useEffect(()=>{
    if(ready && !storageError) try{
      const raw=JSON.stringify(journal);
      if(localStorage.getItem(KEY)!==raw) localStorage.setItem(KEY,raw);
    }catch{warn(true);}
  },[journal,ready,storageError]);
  useEffect(()=>{
    const tick=()=>{const n=Date.now();if(timer && elapsed(timer,n)===timer.left)say("Session saved. Mark the activity done when you finish.");update(n);set(j=>settle(j,n,"tick"));};
    const id=setInterval(tick,timer?1000:15000);
    window.addEventListener("focus",tick);
    return ()=>{clearInterval(id);window.removeEventListener("focus",tick);};
  },[timer]);
  useEffect(()=>{if(timer && !left && timer.started!==null) say("Session saved. Keep going or mark the activity done.");},[timer,left]);
  const total=summary(items);
  const actual=total.seconds+(timer?.date===date?spent:0);
  const open=items.filter(x=>!x.done&&!x.skipped);
  const next=open.find(x=>x.id===target)||open[0];
  const progress=items.length?Math.round(100*total.done/items.length):0;
  const recurring=journal.habits.find(x=>x.id===edit?.id);
  const statKey=JSON.stringify([date,total,checkin.energy,language]);
  useEffect(()=>{reportSet(null);},[statKey]);
  function move(day:string){
    select(day===today?"":day);change(null);choose("");why(undefined);
    preview([]);describe("");fail("");say("");planMode(false);
  }
  function begin(e:Entry,seconds:number,obstacle?:string){
    if(timer||date!==today) return;
    const started=Date.now();update(started);say("");
    set({...put(journal,{...e,skipped:false,reason:obstacle||e.reason}),timer:{id:e.id,date,started,left:seconds}});
    change(null);why(undefined);
    document.getElementById("rescue")?.scrollIntoView({block:"center"});
  }
  function editItem(item:Entry){
    repeatSet(false);change(item);planMode(false);say("");
  }
  function save(){
    if(!edit?.title.trim()||busy)return;
    const e={...edit,title:edit.title.trim()};
    const j=put(journal,e);
    if(repeat&&!recurring)j.habits=[...j.habits,{id:e.id,from:date,title:e.title,time:e.time,minutes:e.minutes}];
    set(j);change(null);choose(e.id);say("Activity saved.");
  }
  async function generate(mode:"plan"|"reflect"){
    wait(mode);fail("");preview([]);reportSet(null);
    try{
      const data=await ask(mode==="plan"?{mode,brief,energy:checkin.energy}:
        {mode,energy:checkin.energy,language,stats:[total.count,total.done,total.skipped,total.planned,Math.round(total.seconds/60)]});
      if(mode==="plan")preview(data.tasks);else reportSet(data);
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
  return <main className="my-day">
    <header className="day-top">
      <div className="day-bar"><strong className="flex gap-2 items-center text-lg kairo-wordmark"><KairoMark/>Kairo</strong>
        <nav className="flex gap-1"><button disabled={!!busy||!!edit} onClick={onSkills}>Practise skills</button><button disabled={!!busy||!!edit} onClick={onProgress}>Progress</button></nav>
      </div>
      <div className="kairo-intro">
        <div className="relative day-title"><div className="kairo-eyebrow">Kairo Pulse</div><h1 className="text-4xl sm:text-5xl tracking-tight font-extrabold">My <span className="text-[#55e6dc]">day.</span></h1><p>The right moment is now.</p></div><KairoOrbit/>
        <div className="flex items-center gap-1">
          <button aria-label="Previous day" disabled={!ready||!!busy||!!edit} onClick={()=>move(shift(date,-1))}><ChevronLeft size={18}/></button>
          <button disabled={!ready||!!busy||!!edit} title="Go to today" onClick={()=>move(today)}>{date?new Date(date+"T12:00:00").toLocaleDateString("en-GB",{weekday:"short",day:"numeric",month:"short"}):"Today"}</button>
          <button aria-label="Next day" disabled={!ready||!!busy||!!edit} onClick={()=>move(shift(date,1))}><ChevronRight size={18}/></button>
        </div>
      </div>
      <div className="day-stats">
        <div><small>{date===today?"Today":date>today?"Upcoming":"History"} · {progress}%</small><b>{total.done} / {items.length} done</b>
          <progress aria-label="Activities complete" max={100} value={progress}/></div>
        <div><small>Planned</small><b>{duration(total.planned*60)}</b></div>
        <div><small>Logged</small><b>{duration(actual)}</b></div>
      </div>
    </header>
    {storageError&&<p role="alert">Storage is unavailable. Changes are temporary.</p>}
    <div className="day-grid">
      <section className="day-list">
        {timer&&<button className="soft mb-2" onClick={()=>document.getElementById("rescue")?.scrollIntoView({block:"center"})}>Focus · {duration(left)} left ↓</button>}
        <div className="day-bar"><h2>Timeline</h2>
          <div className="flex gap-2">
            {live && <button className="soft" disabled={!!busy||!!edit} onClick={()=>{planMode(!planning);fail("");}}><Sparkles size={15}/>AI plan</button>}
            <button className="ink" disabled={!ready||!!edit||!!busy} onClick={()=>editItem(makeEntry(blank,date))}><Plus size={16}/>Add activity</button>
          </div>
        </div>
        {date>=today&&!timer&&!planning&&!edit&&open.some(x=>!x.time&&x.minutes>0)&&
          <div className="my-3">
            {!fit.length?<button className="soft" onClick={suggest}>Find time for unscheduled activities</button>:
            <div className="day-box soft">
              <h3>Kairo Shift · Available slots</h3>
              {fit.map(x=><p key={x.id}>{x.time} · {x.title} · {x.minutes} min</p>)}
              <p>Only these activities will change. Existing time slots stay fixed.</p>
              <div><button className="ink" onClick={()=>set(fit.reduce(put,journal))}>Apply times</button>
              <button onClick={()=>setFit([])}>Cancel</button></div>
            </div>}
          </div>}
        {planning&&<div className="day-box violet">
          <h3>Kairo Shift · Plan with Sarvam</h3>
          <p>Only your brief and energy level go to the planner. Include fixed commitments and when you’re free. Speaking sends audio for transcription.</p>
          <textarea aria-label="Planning brief" disabled={!!busy} placeholder="College from 9 to 4, then a walk and 30 minutes of coding" maxLength={1200} value={brief} onChange={e=>{describe(e.target.value);preview([]);}}/>
          <div className="flex flex-wrap gap-2"><ScanMic label="day plan" prompt="Speak my plans" disabled={!!busy} onBusy={b=>wait(b?"mic":"")} onText={t=>{describe(t.slice(0,1200));preview([]);}}/>
          <button className="ink" disabled={!!busy||!brief.trim()} onClick={()=>generate("plan")}>{busy==="plan"?"Planning…":"Preview schedule"}</button></div>
          {draft.map(x=><p key={x.time}>{x.time} · {x.title} · {x.minutes} min</p>)}
          {!!draft.length && (conflicts([...items,...draft])?<p role="alert">This overlaps an activity. Adjust your brief and try again.</p>:
          <button className="ink" onClick={()=>{set({...journal,entries:[...journal.entries,...draft.map(x=>makeEntry(x,date))]});preview([]);describe("");planMode(false);}}>Add schedule</button>)}
        </div>}
        {edit&&<form className="day-box violet" onSubmit={e=>{e.preventDefault();save();}}>
          <div className="day-bar"><h3>{editingExisting?"Edit this day":"What do you want to do?"}</h3><button type="button" disabled={!!busy} onClick={()=>change(null)}>Cancel</button></div>
          <input autoFocus required aria-label="Activity name" placeholder="Walk, finish a report, call a friend…" maxLength={100} value={edit.title} onChange={e=>change({...edit,title:e.target.value})}/>
          {live&&<><p>Voice input sends audio to Sarvam for transcription.</p><ScanMic label="activity" prompt="Speak activity" disabled={!!busy} onBusy={b=>wait(b?"mic":"")} onText={t=>change({...edit,title:t.slice(0,100)})}/></>}
          <div className="day-fields">
            <label>Start time<input type="time" value={edit.time} onChange={e=>change({...edit,time:e.target.value})}/></label>
            <label>Plan (min)<input type="number" min="0" max="1440" value={edit.minutes||""} placeholder="0" onChange={e=>change({...edit,minutes:Number(e.target.value)})}/></label>
            <label>Actual (min)<input type="number" disabled={date>today} min="0" max="1440" value={Math.floor(edit.seconds/60)||""} placeholder="0" onChange={e=>change({...edit,seconds:Number(e.target.value)*60})}/></label>
          </div>
          {!recurring&&date>=today&&<label className="flex items-center gap-2"><input type="checkbox" checked={repeat} onChange={e=>repeatSet(e.target.checked)}/>Repeat every day</label>}
          {recurring&&<p>Edits apply to this day only.</p>}
          {conflicts([...items.filter(x=>x.id!==edit.id),edit])&&<p>Heads up, a time slot overlaps or extends past midnight.</p>}
          <div className="flex gap-2 flex-wrap"><button className="ink" disabled={!edit.title.trim()||!!busy}>Save activity</button>
            {recurring&&!recurring.until&&<button type="button" disabled={!!busy} onClick={()=>{set({...journal,habits:journal.habits.map(h=>h.id===edit.id?{...h,until:shift(date,1)}:h)});change(null);}}>Stop repeating after this day</button>}
            {editingExisting&&!recurring&&<button type="button" disabled={!!busy} onClick={()=>{if(confirm("Remove this activity and its logged time?")){set({...journal,entries:journal.entries.filter(x=>x.id!==edit.id)});change(null);}}}>Remove</button>}
          </div>
        </form>}
        {!items.length&&!edit&&!planning&&<div className="day-empty">
          <h3>What’s your first move?</h3>
          <p>Pick a starting point or add your own. Set planned minutes to zero to log unplanned time.</p>
          <div className="flex flex-wrap gap-2 mt-4">{["Take a walk","Work on a project","Read a book"].map(title=>
            <button key={title} disabled={!ready} onClick={()=>editItem(makeEntry({...blank,title},date))}>+ {title}</button>)}</div>
        </div>}
        {items.map(e=>{
          const running=active?.id===e.id&&timer?.date===date;
          const seconds=e.seconds+(running?spent:0);
          return <article key={e.id} className="day-item">
            <button className={"day-check "+(e.done?"checked":"")} disabled={running||date>today||!!edit||!!busy} aria-pressed={e.done} aria-label={(e.done?"Reopen ":"Complete ")+e.title} onClick={()=>set(put(journal,{...e,done:!e.done,skipped:false}))}>{e.done&&<Check size={16}/>}</button>
            <div className="min-w-0 flex-1">
              <small>{e.time||"Any time"}{journal.habits.some(h=>h.id===e.id)?" · Daily":""}{e.skipped?" · Skipped":e.done?" · Done":""}</small>
              <h3 className={e.done?"line-through text-zinc-500":""}>{e.title}</h3>
              <p>{e.minutes?duration(e.minutes*60)+" planned":"Unplanned"} · {duration(seconds)} logged</p>
              {e.minutes>0&&<progress aria-label={e.title+" logged time"} max={e.minutes*60} value={Math.min(seconds,e.minutes*60)}/>}
              {!e.done&&!running&&date<=today&&<div className="flex gap-1 flex-wrap mt-2">
                {date===today&&<>
                  <button className="soft" disabled={!!timer||!!edit||!!busy} onClick={()=>begin(e,e.minutes*60>e.seconds?e.minutes*60-e.seconds:300)}><Play size={12}/>Focus</button>
                  <button disabled={!!timer||!!edit||!!busy||e.skipped} onClick={()=>{choose(e.id);why("Overwhelmed");document.getElementById("rescue")?.scrollIntoView({block:"center"});}}>Rescue</button>
                </>}
                <button disabled={!!edit||!!busy} onClick={()=>set(put(journal,{...e,skipped:!e.skipped}))}>{e.skipped?"Restore":"Skip"}</button>
              </div>}
            </div>
            <button aria-label={"Edit "+e.title} disabled={running||!!edit||!!busy} onClick={()=>editItem(e)}><Pencil size={16}/></button>
          </article>;
        })}
        {message&&<p role="status">{message}</p>}
        <div className="day-bar pt-3"><button disabled={!!busy||!!edit} onClick={onSkills}>Practise a skill <ArrowRight size={15}/></button>
          <small>Saved in this browser</small></div>
        {access}
      </section>
      <aside className="space-y-4 min-w-0">
        <section id="rescue" className="day-box lime">
          <div className="day-bar"><h2 className="flex gap-2 items-center"><Timer size={20}/>{active?"Kairo Flow":"Kairo Rescue"}</h2></div>
          {timer&&active?<><h3>{active.title}</h3>
            <div className="text-5xl tabular-nums font-extrabold">{String(Math.floor(left/60)).padStart(2,"0")}:{String(left%60).padStart(2,"0")}</div>
            <p>{timer.started===null?"Paused":"Time is logged automatically. Mark the activity done when you finish."}</p>
            <div className="flex flex-wrap gap-2">
              <button className="ink" onClick={()=>{const n=Date.now();update(n);set(timer.started===null?{...journal,timer:{...timer,started:n}}:settle(journal,n,"pause"));}}>{timer.started===null?"Resume":"Pause"}</button>
              <button className="soft" onClick={()=>{set(settle(journal,Date.now(),"stop"));say("Focus time saved.");}}>End & log</button>
            </div>
          </>:date!==today?<button className="ink" disabled={!!busy||!!edit} onClick={()=>move(today)}>Return to today</button>:next?<><p>Putting something off? Give it two minutes.</p>
            <select aria-label="Activity to rescue" value={next.id} onChange={e=>{choose(e.target.value);why(undefined);}}>
              {open.map(x=><option value={x.id} key={x.id}>{x.title}</option>)}
            </select>
            {!reason?<button className="ink" onClick={()=>why("Unsure where to start")}>I’m procrastinating</button>:<>
              <label>What’s getting in the way?
                <select value={reason} onChange={e=>why(e.target.value as keyof typeof rescue)}>{Object.keys(rescue).map(x=><option key={x}>{x}</option>)}</select>
              </label>
              <p className="font-bold">{rescue[reason]}</p>
              <button className="ink" disabled={!!edit||!!busy} onClick={()=>begin(next,120,reason)}>Start two minutes</button>
            </>}
          </>:<><p>{items.length?"Nothing pending. Take a breather.":"Add something you’ve been avoiding. We’ll help you find a small first step."}</p>
            <button disabled={!!edit||!!busy||!ready} className="ink" onClick={()=>{editItem(makeEntry({...blank,minutes:2},date));window.scrollTo(0,0);}}>Add a two-minute task</button></>}
        </section>
        <section className="day-box violet">
          <h2>Kairo Rewind</h2>
          <p>Daily check-in · How’s your energy?</p>
          <div className="flex gap-1">{["Low","Steady","High"].map(x=><button key={x} disabled={!ready||!!busy} aria-pressed={checkin.energy===x} className={checkin.energy===x?"ink":"soft"} onClick={()=>{updateCheckin({energy:x});preview([]);}}>{x}</button>)}</div>
          <textarea aria-label="Private day reflection" disabled={!ready} placeholder="What helped? What got in the way?" maxLength={1000} value={checkin.note} onChange={e=>updateCheckin({note:e.target.value})}/>
          <p>{total.done} completed · {total.skipped} skipped · {open.length} open</p>
          <p>{checkin.energy==="Low"?"Keep the next step small. Try two minutes.":open.length?"Next up · "+open[0].title:"Plan one thing for tomorrow."}</p>
          {live&&items.length>0&&date<=today?<div className="space-y-2">
            <p>Sarvam receives only counts, minutes and energy. Your notes and activity names stay here.</p>
            <select aria-label="Recap language" disabled={!!busy} value={language} onChange={e=>lang(e.target.value)}><option value="en-IN">English</option><option value="ta-IN">Tamil</option><option value="hi-IN">Hindi</option></select>
            <button className="ink" disabled={!!busy||!!timer} onClick={()=>generate("reflect")}>{busy==="reflect"?"Creating recap…":timer?"End focus to hear recap":"Generate voice recap"}</button>
            {report&&<><audio controls className="w-full" src={"data:audio/wav;base64,"+report.audio}/><p>{report.text}</p></>}
          </div>:!live&&<p>Judge access unlocks voice logging, AI planning and spoken recaps.</p>}
        </section>
        <section className="day-box soft">
          <h3>Kairo Pulse · Last 7 days</h3>
          <div className="grid grid-cols-7 gap-1">{Array.from({length:7},(_,i)=>{
            const day=shift(date,i-6);
            const stats=summary(dayEntries(journal,day));
            return <div className="text-center text-xs" key={day}><small>{day.slice(-2)}</small>
              <div className="mt-1 py-2 rounded-lg" style={{background:stats.count?"rgba(88,101,255,"+(.1+.5*stats.done/stats.count)+")":"#29334e"}}>{stats.count?stats.done+"/"+stats.count:"–"}</div></div>;
          })}</div>
          <p>{insight(journal,date)}</p>
        </section>
      </aside>
    </div>
    {error&&<p className="day-error" role="alert">{error} <button onClick={()=>fail("")}>Dismiss</button></p>}
  </main>;
}
