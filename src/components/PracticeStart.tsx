"use client";

import {useAccount} from "./Account";
import { ArrowRight, BookOpen, CalendarPlus, Check, Mic, Play } from "lucide-react";
import { useState } from "react";
import { KairoCore } from "./PastelIcons";
import { DayLandscape } from "./DayLandscape";
import { ForgeState, nextPractice, practiceQuestions, practiceUnits, QUEST_BANK, TrackId } from "@/lib/forge-data";

interface Props {
  state: ForgeState;
  live: boolean;
  onStart: (topic: string) => void;
  onPlan: (topic:string) => string;
  onNotes: () => void;
  onScan: () => void;
  progress:boolean;
  offline:boolean;
  saved:boolean;
  onDashboard: () => void;
  access: React.ReactNode;
}

export function KairoOrbit() {
  const [burst, setBurst] = useState(0);
  return <button type="button" aria-label="Replay Kairo orbit"
    className="forge-orbit rounded-full focus-visible:outline-cyan-200" onClick={()=>setBurst(n=>n+1)}>
    <span key={burst} aria-hidden="true" className="forge-scene">
      <span className="forge-halo"/>
      <span className="forge-track"><span/></span>
      <span className="forge-track forge-cross"><span/></span>
      <KairoCore/>
      <svg viewBox="0 0 240 190" className="absolute inset-0 size-full overflow-visible">
        {[[38,51,1],[183,16,.7],[206,128,1.2],[78,161,.65],[142,35,.45],[48,111,.5]].map(([x,y,scale],i)=>
          <g key={i} transform={`translate(${x} ${y}) scale(${scale})`}>
            <path className="forge-star" fill={i%2 ? "#55e6dc" : "#ceefff"}
              style={{animationDelay:(i*115)+"ms"}} d="M0-10Q1-1 9 0Q1 1 0 10Q-1 1-9 0Q-1-1 0-10"/>
          </g>)}
      </svg>
    </span>
  </button>;
}

export function PracticeStart({state,live,onStart,onPlan,onNotes,onScan,onDashboard,progress,offline,saved,access}: Props) {
  const {name:accountName}=useAccount();
  const [demo,setDemo] = useState(false);
  const [skill,chooseSkill]=useState<TrackId>(state.wins.length?state.activeTrack:"german");
  return <main className="my-day study">
    <aside className="focus-panel">
      <DayLandscape/>
      <div className="focus-copy">
        <div className="eyebrow">{progress?"Your record":"Short practice"}</div>
        <h1>{progress?"Skill progress":"Practise a skill"}</h1>
        <p>{progress?"Each correct answer counts once. Revisit any question for practice without extra XP.":"Start with the suggested question or choose a topic you want to try. Get a hint if you miss it."}</p>
      </div>
    </aside>
    <section className="planner">
      <div className="path-picker" role="group" aria-label="Choose a skill">
        {(["german","dsa"] as const).map(id=>{
          const questions=practiceQuestions(id);
          return <button key={id} aria-pressed={skill===id} onClick={()=>chooseSkill(id)}>
            {id==="german"?"German":"Coding"}
            <small>{questions.filter(q=>state.wins.includes(q.id)).length}/{questions.length}</small>
          </button>
        })}
      </div>
      <p className="mt-2">{offline?"Offline. Questions still work. ":""}{saved?accountName?"Progress is linked to your local account.":"Correct answers are saved in this browser.":"Temporary session. Answers will be lost on reload."}</p>
      <PracticePath key={skill} id={skill} state={state} onStart={onStart} onPlan={onPlan} progress={progress}/>
      <button className="link" onClick={onDashboard}>Streaks, badges and recall tools</button>
      {!progress&&<>
      <div className="flex flex-wrap gap-4 mt-6 text-sm font-bold">
        {live && <button onClick={onScan} className="flex items-center gap-2"><Mic size={17}/>Start voice scan</button>}
        <button disabled={offline} onClick={()=>setDemo(!demo)} aria-expanded={demo} className="flex items-center gap-2"><Play size={16}/>{demo ? "Hide demo" : "Watch a 15s AI scan"}</button>
        <button onClick={onNotes} className="flex items-center gap-2"><BookOpen size={16}/>Use my notes</button>
      </div>
      {demo && <video controls autoPlay playsInline className="w-full rounded-2xl mt-4 bg-black" aria-label="Recorded sample Sarvam Prism scan" src="/HabitForge-Prism-15s.mp4"/>}
      </>}
      {access}
    </section>
  </main>;
}

function PracticePath({id,state,onStart,onPlan,progress}: Pick<Props,"state"|"onStart"|"onPlan"|"progress"> & {id:TrackId}) {
  const [notice,showNotice]=useState("");
  const list=practiceQuestions(id);
  const count=list.filter(q=>state.wins.includes(q.id)).length;
  const next=nextPractice(id,state.wins);
  const action=count===list.length?"Review":count?"Continue":"Start";
  const label=id==="german"?"German":"Coding";
  return <section className="track" aria-label={label} key={id}>
    <div className="day-bar"><h2>{label}</h2><span>{count} of {list.length} complete</span></div>
    <progress aria-label={label+" questions complete"} max={list.length} value={count}/>
    <div className="practice-next">
      <button className="ink" onClick={()=>onStart(next.id)}>{action} {label}<ArrowRight size={16}/></button>
      <span><small>{count===list.length?"Review suggestion":"Up next"}</small>{next.title}</span>
    </div>
    <button className="plan-practice" onClick={()=>showNotice(onPlan(next.id))}><CalendarPlus size={17}/>Plan 5 minutes today</button>
    {notice&&<p role="status">{notice}</p>}
    <div className="practice-units">
      {practiceUnits[id].map(unit=>{
        const completed=unit.ids.filter(key=>state.wins.includes(key)).length;
        return <details key={unit.title} open={progress&&unit.ids.includes(next.id)||undefined}>
          <summary>{unit.title}<small aria-label={completed+" of "+unit.ids.length+" complete"}>{completed}/{unit.ids.length}</small></summary>
          {unit.ids.map(key=><button className="topic" key={key} data-topic={key} onClick={()=>onStart(key)}>
            {QUEST_BANK[key].title}<small>{state.wins.includes(key)?<><Check size={15}/>Review</>:key===next.id?"Up next":"Practise"}</small>
          </button>)}
        </details>
      })}
    </div>
  </section>;
}

export function PracticeList({state, query, onStart}: Pick<Props,"state"|"onStart"> & {query:string}) {
  const list = [...practiceQuestions("german"),...practiceQuestions("dsa")].filter(q => query.trim()
    ? [q.title,q.trackId,q.question].join(" ").toLowerCase().includes(query.trim().toLowerCase())
    : q.trackId === state.activeTrack);
  return <section aria-label="Practice questions">
      {query.trim()&&<p role="status">{list.length} results across both skills</p>}
      {list.map(q=><button key={q.id} onClick={()=>onStart(q.id)} className="forge-topic justify-between">
        <span>{q.title}<span className="block text-zinc-600 font-medium mt-1">{state.wins.includes(q.id) ? "Practise again" : "Start · +30 XP"}</span></span>
        {state.wins.includes(q.id) ? <Check size={16}/> : <ArrowRight size={16}/>}
      </button>)}
      {!list.length && <p className="text-sm sm:col-span-3">No topics found. Try “German” or “trees”.</p>}
  </section>;
}
