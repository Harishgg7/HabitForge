"use client";

import { ArrowRight, BookOpen, Check, Mic, Play } from "lucide-react";
import { useState } from "react";
import { KairoMark, KairoCore, GlossyTreeIcon } from "./PastelIcons";
import { ForgeState, nextPractice, QUEST_BANK, TrackId } from "@/lib/forge-data";

interface Props {
  state: ForgeState;
  live: boolean;
  onStart: (topic: string) => void;
  onNotes: () => void;
  onScan: () => void;
  onDay:()=>void;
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

export function PracticeStart({ state, live, onStart, onNotes, onScan, onDashboard, onDay, access }: Props) {
  const [demo, setDemo] = useState(false);
  return <main className="max-w-4xl mx-auto overflow-hidden bg-white sm:rounded-[32px] shadow-xl">
    <header className="forge-hero bg-[#10121B] text-white p-6 sm:p-10">
      <div className="flex justify-between items-center gap-2">
        <div className="flex items-center gap-2 font-extrabold text-lg"><KairoMark/>Kairo</div>
        <button onClick={onDay} className="ml-auto mr-4 text-xs font-bold text-cyan-200">My day</button><button onClick={onDashboard} className="text-xs font-semibold text-zinc-200 hover:underline">Dashboard →</button>
      </div>
      <div className="relative mt-9 sm:mt-12">
        <div className="forge-copy">
          <div className="text-xs font-bold uppercase tracking-[.18em] text-[#55E6DC] mb-2">Kairo Return</div>
          <h1 className="text-[clamp(1.4rem,7vw,2rem)] sm:text-[clamp(2rem,5vw,3rem)] tracking-tight font-extrabold leading-tight">Pick up where<br/>you <span className="text-[#55E6DC]">left off.</span></h1>
          <p className="mt-4 text-sm sm:text-base text-zinc-300 max-w-md sm:w-[63%]">Choose a skill. Try one question and get a hint if you’re stuck. Your progress stays in this browser.</p>
        </div>
        <KairoOrbit/>
      </div>
    </header>
    <div className="p-5 sm:p-10">
      <div className="flex flex-wrap items-center gap-2 justify-between mb-4">
        <h2 className="font-extrabold text-lg">What will you practise?</h2>
        <span className="text-xs text-zinc-600">Free · No sign-up or mic needed</span>
      </div>
      <div className="grid sm:grid-cols-2 gap-3">
        {(["german","dsa"] as TrackId[]).map(id => {
          const german = id === "german";
          const q = nextPractice(id,state.wins);
          return <button key={id} onClick={()=>onStart(q.id)}
            className={"forge-skill text-left rounded-3xl p-5 flex items-center gap-4 hover:ring-2 ring-zinc-900 " + (german ? "bg-[#55E6DC]" : "bg-[#E4EAFF]")}>
            {german ? <span aria-hidden className="rounded-full shadow-sm bg-white/75 w-12 h-12 grid place-items-center font-black text-xl shrink-0">Aa</span> : <GlossyTreeIcon className="w-12 h-12 shrink-0"/>}
            <span className="flex-1"><strong className="block text-lg">{german ? "German" : "Coding · DSA"}</strong>
              <span className="text-xs">{german ? "Greetings, names & numbers" : "Binary trees & graph search"}</span>
            </span>
            <ArrowRight aria-hidden className="bg-zinc-900 text-white p-2 rounded-full w-9 h-9 shrink-0"/>
          </button>;
        })}
      </div>
      <div className="flex flex-wrap gap-4 mt-6 text-sm font-bold">
        {live && <button onClick={onScan} className="flex items-center gap-2"><Mic size={17}/>Start voice scan</button>}
        <button onClick={()=>setDemo(!demo)} aria-expanded={demo} className="flex items-center gap-2"><Play size={16}/>{demo ? "Hide demo" : "Watch a 15s AI scan"}</button>
        <button onClick={onNotes} className="flex items-center gap-2"><BookOpen size={16}/>Use my notes</button>
      </div>
      {demo && <video controls autoPlay playsInline className="w-full rounded-2xl mt-4 bg-black" aria-label="Recorded sample Sarvam Prism scan" src="/HabitForge-Prism-15s.mp4"/>}
      {access}
    </div>
  </main>;
}

export function PracticeList({state, query, onStart, onNotes, onChoose}: Pick<Props,"state"|"onStart"|"onNotes"> & {query:string;onChoose:()=>void}) {
  const list = Object.values(QUEST_BANK).filter(q => query.trim()
    ? [q.title,q.trackId,q.question].join(" ").toLowerCase().includes(query.trim().toLowerCase())
    : q.trackId === state.activeTrack);
  return <section className="rounded-3xl bg-white border border-zinc-200 p-4 shadow-sm">
    <div className="flex flex-wrap gap-3 items-center justify-between mb-3">
      <h2 className="font-extrabold">{query.trim() ? "Search results" : state.activeTrack === "dsa" ? "Coding · DSA" : "German basics"}</h2>
      <div className="flex gap-4 text-xs font-bold"><button onClick={onChoose}>Switch skill</button><button onClick={onNotes}>My notes</button></div>
    </div>
    <div className="grid sm:grid-cols-3 gap-2">
      {list.map(q=><button key={q.id} onClick={()=>onStart(q.id)} className="forge-topic flex items-center text-left justify-between gap-2 bg-[#EEF3FF] rounded-2xl p-3 text-xs font-bold hover:bg-[#55E6DC]">
        <span>{q.title}<span className="block text-zinc-600 font-medium mt-1">{state.wins.includes(q.id) ? "Practise again" : "Start · +30 XP"}</span></span>
        {state.wins.includes(q.id) ? <Check size={16}/> : <ArrowRight size={16}/>}
      </button>)}
      {!list.length && <p className="text-sm sm:col-span-3">No topics found. Try “German” or “trees”.</p>}
    </div>
  </section>;
}
