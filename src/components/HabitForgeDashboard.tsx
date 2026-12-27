"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Home, Mic, RotateCcw, Shield } from "lucide-react";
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
import { MyDay } from "./MyDay";
import { PracticeStart, PracticeList } from "./PracticeStart";
import { ComebackFlowCard } from "./ComebackFlowCard";
import { ActiveModal, InteractiveModals } from "./InteractiveModals";
import { LeftOverviewColumn } from "./LeftOverviewColumn";
import { PastelActionRow } from "./PastelActionRow";
import { RightActivityColumn } from "./RightActivityColumn";
import { FilterPill, NavTab, TopDarkHeader } from "./TopDarkHeader";

const STORAGE_KEY = "habitforge-bento-v1";

export function HabitForgeDashboard() {
  const [state, setState] = useState<ForgeState>(() => createInitialState());
  const [day,setDay] = useState(true);
  const [welcome,setWelcome] = useState(true);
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

  const [activeNav, setActiveNav] = useState<NavTab>("home");
  const [activeFilter, setActiveFilter] = useState<FilterPill>("dsa");
  const [searchQuery, setSearchQuery] = useState("");
  const [leftMode, setLeftMode] = useState<"overview" | "decay">("overview");
  const [modal, setModal] = useState<ActiveModal>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<ForgeState>;
        if (Array.isArray(parsed.wins)) {
          setWelcome(!parsed.wins.length && !parsed.scans && !parsed.voicePlan && !parsed.examShield);
          setActiveFilter(parsed.activeTrack || "dsa");
          setState((prev) => syncDailyWindow({ ...prev, ...parsed }));
        }
      }
    } catch {
      // ignore storage errors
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
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage errors
    }
  }, [state, hydrated]);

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
    setWelcome(false);
    setModal({type:"refresher",topicId,initialTab:"warmup"});
  }
  function practice(track = state.activeTrack) {
    start(nextPractice(track,state.wins).id);
  }

  function handleSelectNav(nav: NavTab) {
    setActiveNav(nav);
    if (nav === "home") { setDay(true); return; }
    if (nav === "comeback") setModal({ type: "scan" });
    else if (nav === "voice") setModal({ type: "voice" });
    else if (nav === "shield") setModal({ type: "shield" });
    else if (nav === "squad") setModal({ type: "profile", tab: "squad" });
    else setModal(null);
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
    <div className={day?"min-h-dvh":"min-h-dvh py-0 sm:py-6 md:py-8 px-0 sm:px-4 md:px-6 pb-24 lg:pb-8"}>
      {day ? <MyDay live={!!apiConfigured&&!offline} offline={offline} retry={refreshStatus} access={judgeAccess}
        onSkills={()=>{setDay(false);setWelcome(true);}}
        onProgress={()=>{setDay(false);setWelcome(false);}}/> : welcome ? <PracticeStart onDay={()=>setDay(true)} state={state} live={!!apiConfigured} access={judgeAccess}
        onStart={start} onDashboard={()=>setWelcome(false)} onNotes={()=>setModal({type:"notes"})}
        onScan={()=>setModal({type:"scan"})}/> : <>
      <div className="max-w-[1260px] mx-auto bg-[#10121B] sm:rounded-[32px] shadow-[0_24px_72px_rgba(24,24,27,0.14)] overflow-hidden">
        <TopDarkHeader
          activeNav={activeNav}
          onSelectNav={handleSelectNav}
          activeFilter={activeFilter}
          onSelectFilter={handleSelectFilter}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          demoShowcase={state.demoShowcase}
          onToggleDemoShowcase={() =>
            setState((prev) => ({ ...prev, demoShowcase: !prev.demoShowcase }))
          }
          examShield={state.examShield}
          quickSave5m={state.quickSave5m}
          hasUnreadScan={state.scans === 0}
          apiConfigured={apiConfigured}
          onOpenNotifications={() => setModal({ type: "profile", tab: "alerts" })}
          onOpenProfile={() => setModal({ type: "profile", tab: "profile" })}
        />

        {/* Lower Bento Body overlapping Dark Header Seam */}
        <main className="relative bg-white rounded-t-[28px] lg:rounded-t-none lg:bg-transparent -mt-12 lg:-mt-16">
          {/* Desktop white canvas behind bottom half of top row and lower Bento grid */}
          <div
            className="hidden lg:block absolute inset-x-0 top-[82px] bottom-0 bg-white rounded-tl-[28px]"
            aria-hidden="true"
          />

          <div className="relative z-10 px-4 sm:px-6 pb-6 pt-4 lg:pt-0 grid grid-cols-[minmax(0,1fr)] lg:grid-cols-[minmax(0,31fr)_minmax(0,69fr)] gap-5 items-start">
            <div className="lg:col-span-2 bg-white rounded-3xl px-1 pb-1">
              <PracticeList state={state} query={searchQuery} onStart={start} onChoose={()=>setWelcome(true)} onNotes={()=>setModal({type:"notes"})}/>
              <div className="px-4">{judgeAccess}</div>
            </div>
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
        </main>
      </div>

      {/* Mobile Sticky Bottom Navigation */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-3 left-3 right-3 z-40 rounded-full bg-[#10121B]/95 backdrop-blur-md border border-white/10 p-1.5 shadow-xl grid grid-cols-4 gap-1"
      >
        {[
          { id: "home" as const, label: "Home", Icon: Home },
          { id: "comeback" as const, label: "Return", Icon: RotateCcw },
          { id: "voice" as const, label: "Voice", Icon: Mic },
          { id: "shield" as const, label: "Shield", Icon: Shield },
        ].map(({ id, label, Icon }) => {
          const active = activeNav === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => handleSelectNav(id)}
              className={`py-2 rounded-full flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold cursor-pointer ${
                active ? "bg-[#55E6DC] text-[#10121B]" : "text-zinc-300"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{label}</span>
            </button>
          );
        })}
      </nav>

      </>}
      <InteractiveModals
        modal={modal}
        onClose={() => {
          setModal(null);
          setActiveNav("home");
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
