"use client";

import {useAccount,AccountButton} from "./Account";
import React, { useEffect, useMemo, useState } from "react";
import { ArrowRight, Award, BookOpen, CalendarDays, ChartNoAxesColumn, Mic, RotateCcw, Shield } from "lucide-react";
import {
  applyPrismResults, QUEST_BANK, nextPractice,
  applyQuestCompletion,
  computeDashboardMetrics,
  createInitialState,
  ForgeState,
  PrismTopicResult,
  syncDailyWindow,
  toggleExamShieldState,
} from "@/lib/forge-data";
import { MyDay, type DayActions } from "./MyDay";
import { PracticeStart, PracticeList } from "./PracticeStart";
import { ComebackFlowCard } from "./ComebackFlowCard";
import { ActiveModal, InteractiveModals } from "./InteractiveModals";
import { LeftOverviewColumn } from "./LeftOverviewColumn";
import { PastelActionRow } from "./PastelActionRow";
import { RightActivityColumn } from "./RightActivityColumn";
import type { FilterPill } from "./TopDarkHeader";

const STORAGE_KEY = "habitforge-bento-v1";

export function HabitForgeDashboard() {
  const [state, setState] = useState<ForgeState>(() => createInitialState());
  const {store}=useAccount();
  type View = "day" | "practice" | "progress" | "week" | "details";
  const [view, navigate] = useState<View>("day");
  const planner=React.useRef<DayActions>(null);
  const [focusStatus,setFocusStatus] = useState("");
  const [guide, showGuide] = useState(false);
  const [storageError, setStorageError] = useState(false);
  function go(target: View, focusId="view-"+(target==="week"?"progress":target)) {
    showGuide(false);
    navigate(target);
    requestAnimationFrame(() => {
      const draft=target==="day"&&document.querySelector("form.violet, .day-box:has(textarea[aria-label='Planning brief'])");
      if(draft)draft.scrollIntoView({block:"start"});
      else window.scrollTo(0,0);
      document.getElementById(focusId)?.focus({preventScroll:true});
    });
  }
  const [hydrated, setHydrated] = useState(false);
  const [offline,setOffline]=useState(false);
  const [apiConfigured, setApiConfigured] = useState<boolean | null>(null);
  const [access, setAccess] = useState<{accessRequired:boolean; authorized:boolean; accessReady:boolean} | null>(null);
  const [code, setCode] = useState("");
  const [accessError, setAccessError] = useState("");
  const [unlocking, setUnlocking] = useState(false);

  async function refreshStatus() {
    try { const res = await fetch("/api/status", {cache:"no-store",signal:AbortSignal.timeout(8000)}); if(!res.ok)throw Error(); const data = await res.json(); setOffline(false); setApiConfigured(res.ok && data.configured === true); setAccess(data); }
    catch { setOffline(true); setApiConfigured(false); }
  }
  async function unlock(e: React.FormEvent) {
    e.preventDefault(); setUnlocking(true); setAccessError("");
    try { const res = await fetch("/api/access", {method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({code})}); const data=await res.json(); if (!res.ok) throw new Error(data.error); setCode(""); await refreshStatus(); }
    catch (err) { setAccessError(err instanceof Error ? err.message : "Unable to unlock live AI."); }
    finally { setUnlocking(false); }
  }


  const [activeFilter, setActiveFilter] = useState<FilterPill>("dsa");
  const [searchQuery, setSearchQuery] = useState("");
  const [leftMode, setLeftMode] = useState<"overview" | "decay">("overview");
  const [modal, setModal] = useState<ActiveModal>(null);

  useEffect(() => {
    try {
      const raw = store.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<ForgeState>;
        if (Array.isArray(parsed.wins)) {
          setActiveFilter(parsed.activeTrack || "dsa");
          setState((prev) => syncDailyWindow({ ...prev, ...parsed }));
        } else setStorageError(true);
      }
    } catch {
      setStorageError(true);
    }
    setHydrated(true);

    const reconnect=()=>{void refreshStatus();};
    const disconnect=()=>{setOffline(true);setApiConfigured(false);};
    if(navigator.onLine)reconnect();else disconnect();
    window.addEventListener("online",reconnect);
    window.addEventListener("offline",disconnect);
    return ()=>{
      window.removeEventListener("online",reconnect);
      window.removeEventListener("offline",disconnect);
    };
  }, []);

  useEffect(() => {
    if (!hydrated || storageError) return;
    try {
      const serialized=JSON.stringify(state);
      if(store.getItem(STORAGE_KEY)!==serialized)store.setItem(STORAGE_KEY,serialized);
    } catch {
      setStorageError(true);
    }
  }, [state, hydrated, storageError]);

  const metrics = useMemo(() => computeDashboardMetrics(state), [state]);

  // Dynamic card labels from real Prism scan or clean defaults matching the showcase
  const fadedResult = state.prismResults.find((r) => QUEST_BANK[r.id]?.trackId === state.activeTrack && r.state === "faded");
  const rustyResult = state.prismResults.find((r) => QUEST_BANK[r.id]?.trackId === state.activeTrack && r.state === "rusty");

  const refresherTopicId = fadedResult?.id || (state.activeTrack === "german" ? "greetings" : "traversal");
  const warmupTopicId = rustyResult?.id || (state.activeTrack === "german" ? "introductions" : "bst");

  const refresherTitle =
    fadedResult?.name ||
    (state.demoShowcase
      ? "Binary Trees"
      : state.activeTrack === "german"
        ? "German Greetings"
        : "Binary Trees");
  const refresherSubtitle = fadedResult
    ? "Faded · 60s Refresher"
    : state.demoShowcase
      ? "Faded · 60s Refresher"
      : "Concept · 60s Refresher";

  const warmupTitle =
    rustyResult?.name ||
    (state.demoShowcase
      ? "BST Search"
      : state.activeTrack === "german"
        ? "Introductions"
        : "BST Search");
  const warmupSubtitle = rustyResult
    ? "Rusty · 5m Warmup"
    : state.demoShowcase
      ? "Rusty · 5m Warmup"
      : state.quickSave5m
        ? "Quick Save · 5m Warmup"
        : "Practice · 5m Warmup";

  function start(topicId: string) {
    const track = QUEST_BANK[topicId].trackId;
    setState(prev=>({...prev, activeTrack:track, demoShowcase:false}));
    setActiveFilter(track);
    setSearchQuery("");

    setModal({type:"refresher",topicId,initialTab:"warmup"});
  }
  function practice(track = state.activeTrack) {
    start(nextPractice(track,state.wins).id);
  }

  function handleSelectFilter(filter: FilterPill) {
    if (filter === "quicksave") {
      if (!state.quickSave5m) practice();
      setState((prev) => ({ ...prev, quickSave5m: !prev.quickSave5m }));
      return;
    }
    if (filter === "shield") {
      setModal({ type: "shield" });
      return;
    }
    setActiveFilter(filter);
    setSearchQuery("");
    if (filter === "dsa") setState((prev) => ({ ...prev, activeTrack: "dsa" }));
    if (filter === "german") setState((prev) => ({ ...prev, activeTrack: "german" }));
    if (filter === "comeback") setModal({ type: "scan" });
  }

  function handleCompleteQuest(topicId: string) {
    setState((prev) => applyQuestCompletion(prev, topicId));
  }

  function handleApplyPrismResults(results: PrismTopicResult[], isSample: boolean) {
    if (isSample) return;
    const track = QUEST_BANK[results[0]?.id]?.trackId || state.activeTrack;
    setActiveFilter(track);
    setState((prev) => applyPrismResults({...prev, activeTrack:track, demoShowcase:false}, results, false));
  }

  const judgeAccess = access?.accessRequired && !access.authorized && <details className="mt-4"><summary className="text-xs font-bold cursor-pointer text-zinc-600 py-2">Judge access · Unlock live AI</summary><section className="max-w-[1260px] mx-auto mb-3 p-4 rounded-2xl bg-white border border-zinc-200 flex flex-wrap gap-3 items-center justify-between"><div><h2 className="font-bold text-sm">Try live Sarvam AI</h2><p className="text-xs text-zinc-600">{access.accessReady ? "Enter the judge demo code. Local practice is available without it." : "Live judge access is being configured. Local practice remains available."}</p></div>{access.accessReady && <form onSubmit={unlock} className="flex flex-wrap items-center gap-2"><input type="password" aria-label="Judge access code" autoComplete="off" maxLength={256} value={code} onChange={e=>setCode(e.target.value)} className="min-w-0 max-w-full border rounded-xl px-3 py-2 text-sm" placeholder="Access code"/><button type="submit" disabled={unlocking || !code} className="bg-[#10121B] text-white rounded-full px-4 py-2 text-xs font-bold disabled:opacity-50">{unlocking ? "Unlocking…" : "Unlock"}</button>{accessError && <p role="alert" className="text-xs text-rose-700">{accessError}</p>}</form>}</section></details>;
  return (
    <div className="kairo-app">
      <header className="kairo-head">
        <div className="brand"><svg aria-hidden="true" viewBox="0 0 32 32"><path fill="#184737" d="M2 4h7v24H2zM11 16 23 4h8L19 16l12 12h-8z"/><circle cx="15" cy="6" r="3" fill="#cd6037"/></svg>Kairo</div>
        <nav aria-label="Main">
          {(["day","practice","progress"] as const).map((id,i)=>
            <button key={id} id={"view-"+id} aria-current={view===id||(view==="details"&&id==="practice")||(view==="week"&&id==="progress")?"page":undefined}
              onClick={()=>go(id==="progress"&&view!=="practice"&&!state.wins.length?"week":id)}>
              <span className="nav-label">{React.createElement([CalendarDays,BookOpen,ChartNoAxesColumn][i],{"aria-hidden":true,size:18})}{["My day","Practise a skill","Progress"][i]}</span>
              <small>{[focusStatus||"Tasks & focus","German & coding","Day & skills"][i]}</small>
            </button>)}
        </nav>
        <div className="account-actions"><button className="guide-toggle" aria-expanded={guide} aria-controls="quick-guide" onClick={()=>showGuide(!guide)}>
          {guide?"Close guide":"Quick guide"}
        </button><AccountButton/></div>
      </header>
      <section hidden={!guide} id="quick-guide">
        <button onClick={()=>go("day")}><b>Start a task</b>Type one small step for a two-minute timer, or add an activity to your schedule.</button>
        <button onClick={()=>go("practice")}><b>Try a question</b>Choose German or coding. A wrong answer gives you a hint.</button>
        <button onClick={()=>go("week")}><b>Check progress</b>See time spent and tasks finished this week, or review your skill practice.</button>
      </section>
      {(view==="progress"||view==="week")&&<nav aria-label="Progress views" className="report-switch">
        <button id="weekly-report" aria-pressed={view==="week"} onClick={()=>go("week","weekly-report")}>My week</button>
        <button id="skills-report" aria-pressed={view==="progress"} onClick={()=>go("progress","skills-report")}>Skill progress</button>
      </nav>}
      <div hidden={view!=="day"&&view!=="week"}>
        <MyDay planner={planner} onPractice={start} weekly={view==="week"} onReturn={()=>go("day")} onFocusStatus={setFocusStatus} live={!!apiConfigured&&!offline} offline={offline} retry={refreshStatus} access={judgeAccess}/>
      </div>
      {view!=="day" && storageError && <p role="alert" className="p-4">Skill progress is temporary. Browser storage is unavailable or unreadable.</p>}
      {(view==="practice"||view==="progress") && <PracticeStart progress={view==="progress"} offline={offline} saved={!storageError} state={state} live={!!apiConfigured} access={judgeAccess}
        onStart={start} onDashboard={()=>go("details")} onNotes={()=>setModal({type:"notes"})}
        onPlan={id=>{
          const issue=planner.current?.planPractice(id)??"The planner is still loading.";
          if(!issue)go("day","practice-draft");
          return issue;
        }}
        onScan={()=>setModal({type:"scan"})}/>}
      {view==="details" && <main id="view-details" tabIndex={-1} className="tool-room">
        <header>
          <div>
            <button className="back-skill" onClick={()=>go("practice")}>&larr; Back to practice</button>
            <h1>Practice tools</h1>
          </div>
          <div className="tool-score">
            <small>{metrics.isDemo?"Sample statistics":"Your practice"}</small>
            <strong>{metrics.streak}-day streak &middot; {metrics.xp} XP</strong>
            {metrics.isDemo&&<button onClick={()=>setState(prev=>({...prev,demoShowcase:false}))}>Show my progress</button>}
          </div>
        </header>
        <div className="tool-columns">
          <section>
            <h2>Switch skill</h2>
            <div className="skill-choice">
              {(["german","dsa"] as const).map(id=><button key={id} aria-pressed={state.activeTrack===id}
                onClick={()=>{setSearchQuery("");handleSelectFilter(id);}}>{id==="german"?"German":"Coding"}</button>)}
            </div>
            <input type="search" aria-label="Search both skills" placeholder="Search both skills" value={searchQuery} onChange={event=>setSearchQuery(event.target.value)}/>
            <PracticeList state={state} query={searchQuery} onStart={start}/>
            <button className="tool-row" onClick={()=>setModal({type:"notes"})}><BookOpen/><span>Use my notes<small>Make temporary questions from your own text.</small></span><ArrowRight/></button>
          </section>
          <section>
            <h2>Review and restart</h2>
            <button className="tool-row" onClick={()=>setModal({type:"scan"})}><RotateCcw/><span>Check my recall<small>{apiConfigured?"Answer three questions for a Sarvam Prism review.":"Say your answers aloud and check them yourself. No mic needed."}</small></span><ArrowRight/></button>
            {apiConfigured&&<button className="tool-row" onClick={()=>setModal({type:"voice"})}><Mic/><span>Speak a goal<small>Use Sarvam to make a practice plan.</small></span><ArrowRight/></button>}
            <button className="tool-row" onClick={()=>setModal({type:"refresher",topicId:refresherTopicId,initialTab:"refresher"})}><BookOpen/><span>One-minute refresher<small>{QUEST_BANK[refresherTopicId]?.title}</small></span><ArrowRight/></button>
            <button className="tool-row" onClick={()=>setModal({type:"profile",tab:"profile"})}><Award/><span>Badges and weekly report<small>See milestones and this week&apos;s practice.</small></span><ArrowRight/></button>
            <button className="tool-row" onClick={()=>setModal({type:"shield"})}><Shield/><span>Exam Shield<small>{state.examShield?"Your streak is protected. Resume when ready.":"Pause your streak without losing it."}</small></span><ArrowRight/></button>
            {judgeAccess}
          </section>
        </div>
        <details className="tool-more">
          <summary>Detailed statistics and extra options</summary>
          <div className="extra-options">
            <button onClick={()=>handleSelectFilter("quicksave")}>{state.quickSave5m?"Turn off quick practice":"Start quick practice"}</button>
            <button onClick={()=>setModal({type:"profile",tab:"squad"})}>Squad preview</button>
            <button onClick={()=>setModal({type:"profile",tab:"alerts"})}>Practice alerts</button>
          </div>
          <div className="grid lg:grid-cols-[minmax(0,31fr)_minmax(0,69fr)] gap-5 items-start">
            {/* Left Column (~30% width) */}
            <LeftOverviewColumn
              leftMode={leftMode}
              onChangeLeftMode={(mode) => {
                setLeftMode(mode);
                if (mode === "decay") setModal({ type: "scan" });
              }}
              streak={metrics.streak}
              streakDelta={metrics.streakDelta}
              xp={metrics.xp}
              xpDelta={metrics.xpDelta}
              weekDays={metrics.weekDays}
              dsaPct={metrics.dsaPct}
              germanPct={metrics.germanPct}
              examShield={state.examShield}
              onOpenDsaGoal={() => practice("dsa")}
              onOpenGermanGoal={() => practice("german")}
              onToggleShield={() => setModal({ type: "shield" })}
            />

            {/* Center + Right Area (~69% width) */}
            <div className="flex flex-col gap-5">
              {/* Top Row: 3 Equal Pastel Action Cards */}
              <PastelActionRow
                live={!!apiConfigured}
                refresherTitle={refresherTitle}
                refresherSubtitle={refresherSubtitle}
                warmupTitle={warmupTitle}
                warmupSubtitle={warmupSubtitle}
                hiddenFilter={activeFilter}
                searchQuery={searchQuery}
                onOpenRefresher={() =>
                  setModal({ type: "refresher", topicId: refresherTopicId, initialTab: "refresher" })
                }
                onOpenWarmup={() =>
                  setModal({ type: "refresher", topicId: warmupTopicId, initialTab: "warmup" })
                }
                onOpenVoice={() => setModal({ type: "voice" })}
              />

              {/* Lower Asymmetric Grid: Center Kairo Return + Far-Right Activity & Roadmap */}
              <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,59fr)_minmax(0,41fr)] gap-5 items-stretch">
                <ComebackFlowCard
                  solidPct={metrics.solidPct}
                  rustyPct={metrics.rustyPct}
                  fadedPct={metrics.fadedPct}
                  shieldedPct={metrics.shieldedPct}
                  isDemo={metrics.isDemo}
                  hasLiveScan={state.prismResults.length > 0}
                  onOpenScan={() => setModal({ type: "scan" })}
                />

                <RightActivityColumn
                  weeklyDurationLabel={metrics.weeklyDurationLabel}
                  xp={metrics.xp}
                  focusedShare={metrics.focusedShare}
                  comebackShare={metrics.comebackShare}
                  shieldedShare={metrics.shieldedShare}
                  examShield={state.examShield}
                  isDemo={metrics.isDemo}
                  onExpandActivity={() => setModal({ type: "profile", tab: "profile" })}
                  onToggleShield={() => setModal({ type: "shield" })}
                />
              </div>
            </div>
          </div>
        </details>
      </main>}
      <InteractiveModals
        saved={!storageError}
        onProgress={()=>{setModal(null);go("progress");}}
        modal={modal}
        onClose={() => {
          setModal(null);

        }}
        state={state}
        apiConfigured={apiConfigured}
        onCompleteQuest={handleCompleteQuest}
        onOpenWarmup={start}
        onApplyPrismResults={handleApplyPrismResults}
        onSaveVoicePlan={(voicePlan) =>
          setState((prev) => ({ ...prev, voicePlan, voicePlanDone: [] }))
        }
        onTogglePlanStep={(idx) =>
          setState((prev) => ({
            ...prev,
            voicePlanDone: prev.voicePlanDone.includes(idx)
              ? prev.voicePlanDone.filter((x) => x !== idx)
              : [...prev.voicePlanDone, idx],
          }))
        }
        onVoiceCheckInSuccess={() =>
          setState((prev) => ({ ...prev, voiceCheckIns: prev.voiceCheckIns + 1 }))
        }
        onToggleShield={(note) => setState((prev) => toggleExamShieldState(prev, note))}
        onToggleDemoShowcase={() =>
          setState((prev) => ({ ...prev, demoShowcase: !prev.demoShowcase }))
        }
      />
    </div>
  );
}
