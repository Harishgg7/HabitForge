export interface Plan { title:string; time:string; minutes:number; practiceId?:string }
export interface Entry extends Plan {
  id:string; date:string; seconds:number; done:boolean; skipped:boolean; reason?:string; firstStep?:string;
}
export interface Timer { id:string; date:string; started:number|null; left:number; length?:number }
export interface Journal {
  entries:Entry[];
  habits:(Plan & {id:string; from:string; until?:string; firstStep?:string})[];
  checkins:Record<string,{energy:string; note:string}>;
  timer?:Timer;
}
export const emptyJournal:Journal={entries:[],habits:[],checkins:{}};
export const rescue = {
  "Too tired":"Sit somewhere comfortable. Do just the easiest part, then decide whether to rest.",
  "Overwhelmed":"Write down the first tiny step. Ignore the rest of the task for now.",
  "Distracted":"Put your phone out of reach. Close unrelated tabs and begin with one action.",
  "Unsure where to start":"Get your materials ready and write a single sentence describing what done looks like.",
  "Unmotivated":"Try a deliberately rough first attempt. You can stop after two minutes."
};

// A malformed local record must never replace the user's saved journal with defaults.
export function readJournal(raw:string):Journal{
  const data:Journal=JSON.parse(raw);
  const valid=(p:Plan & {id:string;firstStep?:string})=>p && typeof p.id==="string" &&
    typeof p.title==="string" && typeof p.time==="string" && Number.isFinite(p.minutes) &&
    (p.firstStep==null||typeof p.firstStep==="string") &&
    (p.practiceId===undefined||typeof p.practiceId==="string");
  const timer=data?.timer;
  if(!Array.isArray(data?.entries)||!data.entries.every(e=>valid(e)&&typeof e.date==="string"&&Number.isFinite(e.seconds))||
      !Array.isArray(data.habits)||!data.habits.every(h=>valid(h)&&typeof h.from==="string")||
      !data.checkins||typeof data.checkins!=="object"||Array.isArray(data.checkins)||
      !Object.values(data.checkins).every(v=>v&&typeof v.note==="string"&&typeof v.energy==="string")||
      (timer && (!Number.isFinite(timer.left)||timer.left<0||(timer.started!==null&&!Number.isFinite(timer.started))||
        !dayEntries(data,timer.date).some(e=>e.id===timer.id)))) throw Error("Invalid journal");
  return data;
}

export function startFocus(j:Journal,e:Entry,seconds:number,now:number,reason?:string):Journal{
  if(j.timer||e.done||!Number.isSafeInteger(seconds)||seconds<=0||e.date!==dateKey(new Date(now)))return j;
  return {...put(j,{...e,skipped:false,reason:reason||e.reason}),
    timer:{id:e.id,date:e.date,started:now,left:seconds,length:seconds}};
}

export function finishFocus(j:Journal,now:number,done:boolean):Journal{
  const t=j.timer;
  const logged=settle(j,now,"stop");
  const entry=t&&dayEntries(logged,t.date).find(e=>e.id===t.id);
  return done&&entry?put(logged,{...entry,done:true,skipped:false}):logged;
}

export function dateKey(now=new Date()){
  return [now.getFullYear(),String(now.getMonth()+1).padStart(2,"0"),String(now.getDate()).padStart(2,"0")].join("-");
}
export function shift(day:string,n:number){
  const d=new Date(day+"T12:00:00");
  d.setDate(d.getDate()+n);
  return dateKey(d);
}
export function weekOf(day:string){
  if(!day) return [];
  const monday=shift(day,-((new Date(day+"T12:00:00").getDay()+6)%7));
  return Array.from({length:7},(_,i)=>shift(monday,i));
}
export function dayPeriod(time:string){
  return !time?"Any time":time<"12:00"?"Morning":time<"17:00"?"Afternoon":"Evening";
}
export function dayEntries(j:Journal,date:string){
  const list=j.entries.filter(x=>x.date===date);
  for(const h of j.habits){
    if(h.from<=date && (!h.until || date<h.until) && !list.some(x=>x.id===h.id))
      list.push({id:h.id,date,...(h.firstStep?{firstStep:h.firstStep}:{}),...(h.practiceId?{practiceId:h.practiceId}:{}),title:h.title,time:h.time,minutes:h.minutes,seconds:0,done:false,skipped:false});
  }
  return list.sort((a,b)=>(a.time||"99").localeCompare(b.time||"99"));
}
export function put(j:Journal,e:Entry){
  return {...j,entries:[...j.entries.filter(x=>x.id!==e.id || x.date!==e.date),e]};
}
export function elapsed(t:Timer,now:number){
  return t.started===null?0:Math.max(0,Math.min(t.left,Math.floor((now-t.started)/1000)));
}
// Settle once against the date the timer started, even after reload or midnight.
export function settle(j:Journal,now:number,action:"pause"|"stop"|"tick"){
  const t=j.timer;
  if(!t) return j;
  const delta=elapsed(t,now);
  if(action==="tick" && delta<t.left) return j;
  const e=dayEntries(j,t.date).find(x=>x.id===t.id);
  const timer=action==="pause" && delta<t.left ? {...t,started:null,left:t.left-delta} : undefined;
  return {...(e?put(j,{...e,seconds:e.seconds+delta}):j),timer};
}
export function summary(items:Entry[]){
  return {
    count:items.length,done:items.filter(x=>x.done).length,skipped:items.filter(x=>x.skipped).length,
    planned:items.reduce((n,x)=>n+x.minutes,0),seconds:items.reduce((n,x)=>n+x.seconds,0)
  };
}
export function insight(j:Journal,date:string){
  const reasons=new Map<string,number>();
  const missed=new Map<string,number>();
  for(let i=0;i<7;i++){
    for(const e of dayEntries(j,shift(date,-i))){
      if(e.reason) reasons.set(e.reason,(reasons.get(e.reason)||0)+1);
      if(e.skipped) missed.set(e.title,(missed.get(e.title)||0)+1);
    }
  }
  const top=[...missed].sort((a,b)=>b[1]-a[1])[0];
  if(top && top[1]>1) return "You skipped “"+top[0]+"” "+top[1]+" times this week. Try a shorter slot earlier in the day.";
  const obstacle=[...reasons].sort((a,b)=>b[1]-a[1])[0];
  if(obstacle) return "Most common obstacle this week · "+obstacle[0]+" ("+obstacle[1]+"). "+rescue[obstacle[0] as keyof typeof rescue];
  return "Select a day above to review its activities. A dash means nothing was planned.";
}
export function clock(min:number){
  return String(Math.floor(min/60)).padStart(2,"0")+":"+String(min%60).padStart(2,"0");
}
export function validPlan(x:Plan){
  return typeof x?.title==="string" && !!x.title.trim() && x.title.length<=100 &&
    typeof x.time==="string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(x.time) &&
    Number.isInteger(x.minutes) && x.minutes>=1 && x.minutes<=1440;
}
export function conflicts(items:Plan[]){
  let end=0;
  for(const x of items.filter(x=>x.time && x.minutes).sort((a,b)=>a.time.localeCompare(b.time))){
    const [h,m]=x.time.split(":").map(Number);
    const start=h*60+m;
    if(start<end || start+x.minutes>1440) return true;
    end=start+x.minutes;
  }
  return false;
}

// Fit flexible tasks around fixed commitments without moving existing blocks.
export function fitDay(entries:Entry[],start:number){
  const fixed=entries.filter(e=>e.time && e.minutes).map(e=>{
    const [h,m]=e.time.split(":").map(Number);
    return {start:h*60+m,end:h*60+m+e.minutes};
  }).sort((a,b)=>a.start-b.start);
  const result:Entry[]=[];
  for(const e of entries){
    if(e.done||e.skipped||e.time||!e.minutes)continue;
    let slot=start;
    for(const block of fixed){
      if(slot+e.minutes<=block.start)break;
      slot=Math.max(slot,block.end);
    }
    if(slot+e.minutes>1440)continue;
    result.push({...e,time:clock(slot)});
    start=slot+e.minutes;
  }
  return result;
}

// Include the running segment once, on its original local date. Never settle a timer just to display a report.
export function weekReport(journal:Journal, end:string, now:number){
  const days=Array.from({length:7},(_,i)=>{
    const date=shift(end,i-6);
    const items=dayEntries(journal,date);
    const stats=summary(items);
    const active=journal.timer?.date===date?elapsed(journal.timer,now):0;
    return {date,items,...stats,seconds:stats.seconds+active};
  });
  return {
    days,
    done:days.reduce((n,d)=>n+d.done,0),
    seconds:days.reduce((n,d)=>n+d.seconds,0),
    activeDays:days.filter(d=>d.done||d.seconds).length
  };
}
