"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Home, Mic, RotateCcw, Shield, Sparkles } from "lucide-react";
import {
  applyBossClear,
  applyNotesSession,
  applyPrismResults,
  applyReforgeRound,
  claimDailyChest,
  computeDashboardMetrics,
  computeLiveXp,
  createInitialState,
  decodeDuelChallenge,
  DuelChallenge,
  ForgeSkinId,
  ForgeState,
  getDailyContract,
  getLevelInfo,
  getTopicHeat,
  nextPractice,
  PrismTopicResult,
  QUEST_BANK,
  syncDailyWindow,
  toggleExamShieldState,
  TrackId,
} from "@/lib/forge-data";
import { playForgeSound } from "@/lib/sound-fx";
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
  const [welcome, setWelcome] = useState(true);
  const [hydrated, setHydrated] = useState(false);
  const [apiConfigured, setApiConfigured] = useState<boolean | null>(null);
  const [access, setAccess] = useState<{
    accessRequired: boolean;
    authorized: boolean;
    accessReady: boolean;
  } | null>(null);
  const [code, setCode] = useState("");
  const [accessError, setAccessError] = useState("");
  const [unlocking, setUnlocking] = useState(false);
  const [duel, setDuel] = useState<DuelChallenge | null>(null);
  const [toast, setToast] = useState<{ title: string; detail: string } | null>(null);
  const toastTimer = useRef<number | undefined>(undefined);

  function showToast(title: string, detail: string) {
    setToast({ title, detail });
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 4200);
  }

  async function refreshStatus() {
    try {
      const res = await fetch("/api/status", { cache: "no-store" });
      const data = await res.json();
      setApiConfigured(res.ok && data.configured === true);
      setAccess(data);
    } catch {
      setApiConfigured(false);
    }
  }
  async function unlock(e: React.FormEvent) {
    e.preventDefault();
    setUnlocking(true);
    setAccessError("");
    try {
      const res = await fetch("/api/access", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setCode("");
      await refreshStatus();
    } catch (err) {
      setAccessError(err instanceof Error ? err.message : "Unable to unlock live AI.");
    } finally {
      setUnlocking(false);
    }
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
          setWelcome(
            !parsed.wins.length &&
              !parsed.scans &&
              !parsed.voicePlan &&
              !parsed.examShield &&
              !(parsed.bonusXp || 0)
          );
          setActiveFilter(parsed.activeTrack || "dsa");
          setState((prev) => syncDailyWindow({ ...prev, ...parsed }));
        }
      }
    } catch {
      // ignore storage errors
    }
    try {
      const params = new URLSearchParams(window.location.search);
      const duelParam = params.get("duel");
      if (duelParam) {
        const parsedDuel = decodeDuelChallenge(duelParam);
        if (parsedDuel) setDuel(parsedDuel);
      }
    } catch {
      // ignore query errors
    }
    setHydrated(true);
    void refreshStatus();
    return () => window.clearTimeout(toastTimer.current);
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
  const liveXp = useMemo(() => computeLiveXp(state), [state]);
  const dailyContract = useMemo(() => getDailyContract(state), [state]);
  const soundEnabled = state.soundEnabled !== false;
  const activeSkin: ForgeSkinId = state.activeSkin || "obsidian";

  // Dynamic card labels from real Prism scan or cooling topic priority
  const fadedResult = state.prismResults.find(
    (r) => QUEST_BANK[r.id]?.trackId === state.activeTrack && r.state === "faded"
  );
  const rustyResult = state.prismResults.find(
    (r) => QUEST_BANK[r.id]?.trackId === state.activeTrack && r.state === "rusty"
  );

  const refresherTopicId =
    fadedResult?.id || (state.activeTrack === "german" ? "greetings" : "traversal");
  const warmupTopicId =
    rustyResult?.id || (state.activeTrack === "german" ? "introductions" : "bst");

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
    ? "Rusty · 3-Stage Trail"
    : state.demoShowcase
      ? "Rusty · 5m Warmup"
      : state.quickSave5m
        ? "Quick Save · 5m Sprint"
        : "Practice · 3-Stage Trail";

  const refresherReforge = getTopicHeat(state, refresherTopicId).needsReforge;
  const warmupReforge = getTopicHeat(state, warmupTopicId).needsReforge;

  function start(topicId: string, quickSprint = false) {
    const track = QUEST_BANK[topicId].trackId;
    setState((prev) => ({ ...prev, activeTrack: track, demoShowcase: false }));
    setActiveFilter(track);
    setSearchQuery("");
    setWelcome(false);
    setModal({ type: "refresher", topicId, initialTab: "warmup", quickSprint });
  }

  function startBoss(trackId: TrackId) {
    setState((prev) => ({ ...prev, activeTrack: trackId, demoShowcase: false }));
    setActiveFilter(trackId);
    setWelcome(false);
    setModal({ type: "boss", trackId });
  }

  function practice(track = state.activeTrack, quickSprint = false) {
    start(nextPractice(track, state.wins).id, quickSprint);
  }

  function handleSelectNav(nav: NavTab) {
    setActiveNav(nav);
    if (nav === "home") {
      setWelcome(true);
      return;
    }
    if (nav === "comeback") setModal({ type: "scan" });
    else if (nav === "voice") setModal({ type: "voice" });
    else if (nav === "shield") setModal({ type: "shield" });
    else if (nav === "squad") setModal({ type: "profile", tab: "squad" });
    else setModal(null);
  }

  function handleSelectFilter(filter: FilterPill) {
    if (filter === "quicksave") {
      const enabling = !state.quickSave5m;
      setState((prev) => ({ ...prev, quickSave5m: enabling }));
      if (enabling) practice(state.activeTrack, true);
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

  function handleCompleteRun(payload: {
    topicId: string;
    combo: number;
    firstTryClears: number;
    totalStages: number;
    wasQuickSprint?: boolean;
  }) {
    const outcome = applyReforgeRound(state, payload);
    setState(outcome.state);
    if (outcome.leveledUp) {
      const rank = getLevelInfo(computeLiveXp(outcome.state));
      playForgeSound("levelup", soundEnabled);
      showToast(`Level ${outcome.newLevel} · ${rank.title}!`, `+${outcome.xpEarned} Forge XP earned`);
    } else if (outcome.reforged) {
      showToast(`Topic Reforged! +${outcome.xpEarned} XP`, "2× Comeback Bonus unlocked");
    } else if (outcome.xpEarned > 0) {
      showToast(`+${outcome.xpEarned} Forge XP`, payload.combo >= 2 ? `${payload.combo}× Combo Streak!` : "Quest Trail Cleared");
    }
    return outcome;
  }

  function handleCompleteBoss(trackId: TrackId, payload: { combo: number }) {
    const outcome = applyBossClear(state, trackId, payload);
    setState(outcome.state);
    showToast(
      outcome.firstCrown ? "Track Boss Crowned!" : "Boss Gauntlet Cleared!",
      `+${outcome.xpEarned} Forge XP`
    );
    return outcome;
  }

  function handleNotesSessionComplete(summary: {
    masteredCount: number;
    maxCombo: number;
    deckCompleted: boolean;
  }) {
    const outcome = applyNotesSession(state, summary);
    setState(outcome.state);
    if (outcome.xpEarned > 0) {
      showToast(
        outcome.leveledUp ? `Level ${outcome.newLevel} Reached!` : "Study Deck Cleared!",
        `+${outcome.xpEarned} Forge XP · ${summary.masteredCount} ${summary.masteredCount === 1 ? "card" : "cards"} mastered`
      );
    }
  }

  function handleClaimChest() {
    const outcome = claimDailyChest(state);
    if (!outcome.claimed) return;
    setState(outcome.state);
    playForgeSound("chest", soundEnabled);
    showToast("Daily Forge Chest Claimed!", "+50 XP & +1 Exam Shield Charge");
  }

  function handleApplyPrismResults(results: PrismTopicResult[], isSample: boolean) {
    if (isSample) return;
    const track = QUEST_BANK[results[0]?.id]?.trackId || state.activeTrack;
    setActiveFilter(track);
    setState((prev) =>
      applyPrismResults({ ...prev, activeTrack: track, demoShowcase: false }, results, false)
    );
    showToast("Sarvam Prism Calibrated!", "+20 XP · Heat radar updated");
  }

  const judgeAccess = access?.accessRequired && !access.authorized && (
    <details className="mt-4">
      <summary className="text-xs font-bold cursor-pointer text-zinc-600 py-2">
        Judge access · Unlock live AI
      </summary>
      <section className="max-w-[1260px] mx-auto mb-3 p-4 rounded-2xl bg-white border border-zinc-200 flex flex-wrap gap-3 items-center justify-between">
        <div>
          <h2 className="font-bold text-sm">Try live Sarvam AI</h2>
          <p className="text-xs text-zinc-600">
            {access.accessReady
              ? "Enter the judge demo code. Local practice is available without it."
              : "Live judge access is being configured. Local practice remains available."}
          </p>
        </div>
        {access.accessReady && (
          <form onSubmit={unlock} className="flex flex-wrap items-center gap-2">
            <input
              type="password"
              aria-label="Judge access code"
              autoComplete="off"
              maxLength={256}
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="min-w-0 max-w-full border rounded-xl px-3 py-2 text-sm"
              placeholder="Access code"
            />
            <button
              type="submit"
              disabled={unlocking || !code}
              className="bg-[#18181B] text-white rounded-full px-4 py-2 text-xs font-bold disabled:opacity-50"
            >
              {unlocking ? "Unlocking…" : "Unlock"}
            </button>
            {accessError && (
              <p role="alert" className="text-xs text-rose-700">
                {accessError}
              </p>
            )}
          </form>
        )}
      </section>
    </details>
  );

  return (
    <div className="min-h-dvh py-0 sm:py-6 md:py-8 px-0 sm:px-4 md:px-6 pb-24 lg:pb-8">
      {welcome ? (
        <PracticeStart
          state={state}
          live={!!apiConfigured}
          duel={duel}
          onStart={(id) => start(id)}
          onStartBoss={startBoss}
          onDashboard={() => setWelcome(false)}
          onNotes={() => setModal({ type: "notes" })}
          onScan={() => setModal({ type: "scan" })}
          access={judgeAccess}
        />
      ) : (
        <>
          <div className="max-w-[1260px] mx-auto bg-[#1E1E22] sm:rounded-[32px] shadow-[0_24px_72px_rgba(24,24,27,0.14)] overflow-hidden">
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
              xp={liveXp}
              soundEnabled={soundEnabled}
              activeSkin={activeSkin}
              onToggleSound={() =>
                setState((prev) => ({ ...prev, soundEnabled: !(prev.soundEnabled !== false) }))
              }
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
                  <PracticeList
                    state={state}
                    query={searchQuery}
                    onStart={(id) => start(id)}
                    onStartBoss={startBoss}
                    onChoose={() => setWelcome(true)}
                    onNotes={() => setModal({ type: "notes" })}
                  />
                  <div className="px-4">{judgeAccess}</div>
                </div>
                {/* Left Column (~30% width) */}
                <LeftOverviewColumn
                  leftMode={leftMode}
                  onChangeLeftMode={setLeftMode}
                  state={state}
                  streak={metrics.streak}
                  streakDelta={metrics.streakDelta}
                  xp={metrics.xp}
                  xpDelta={metrics.xpDelta}
                  weekDays={metrics.weekDays}
                  dsaPct={metrics.dsaPct}
                  germanPct={metrics.germanPct}
                  examShield={state.examShield}
                  activeSkin={activeSkin}
                  onOpenDsaGoal={() => practice("dsa")}
                  onOpenGermanGoal={() => practice("german")}
                  onToggleShield={() => setModal({ type: "shield" })}
                  onReforgeTopic={(id) => start(id)}
                  onOpenScan={() => setModal({ type: "scan" })}
                />

                {/* Center + Right Area (~69% width) */}
                <div className="flex flex-col gap-5">
                  {/* Top Row: 3 Equal Pastel Action Cards */}
                  <PastelActionRow
                    live={!!apiConfigured}
                    refresherTitle={refresherTitle}
                    refresherSubtitle={refresherSubtitle}
                    refresherReforge={refresherReforge}
                    warmupTitle={warmupTitle}
                    warmupSubtitle={warmupSubtitle}
                    warmupReforge={warmupReforge}
                    quickSave5m={state.quickSave5m}
                    hiddenFilter={activeFilter}
                    searchQuery={searchQuery}
                    onOpenRefresher={() =>
                      setModal({ type: "refresher", topicId: refresherTopicId, initialTab: "refresher" })
                    }
                    onOpenWarmup={() =>
                      setModal({
                        type: "refresher",
                        topicId: warmupTopicId,
                        initialTab: "warmup",
                        quickSprint: state.quickSave5m,
                      })
                    }
                    onOpenVoice={() => setModal({ type: "voice" })}
                  />

                  {/* Lower Asymmetric Grid: Center Comeback Flow + Far-Right Activity & Daily Contract */}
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
                      dailyContract={dailyContract}
                      bossClearedCount={(state.bossClears || []).length}
                      onClaimChest={handleClaimChest}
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
            className="lg:hidden fixed bottom-3 left-3 right-3 z-40 rounded-full bg-[#1E1E22]/95 backdrop-blur-md border border-white/10 p-1.5 shadow-xl grid grid-cols-4 gap-1"
          >
            {[
              { id: "home" as const, label: "Home", Icon: Home },
              { id: "comeback" as const, label: "Comeback", Icon: RotateCcw },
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
                    active ? "bg-[#D9FA6D] text-[#18181B]" : "text-zinc-300"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{label}</span>
                </button>
              );
            })}
          </nav>
        </>
      )}

      {/* Floating Reward Toast */}
      {toast && (
        <div
          role="status"
          className="forge-toast fixed bottom-20 lg:bottom-6 right-4 sm:right-6 z-50 rounded-2xl bg-[#18181B] text-white border border-[#D9FA6D]/40 px-4 py-3 shadow-2xl flex items-center gap-3 max-w-xs"
        >
          <span className="w-9 h-9 rounded-full bg-[#D9FA6D] text-[#18181B] flex items-center justify-center shrink-0">
            <Sparkles className="w-4 h-4" />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-extrabold text-[#D9FA6D] truncate">{toast.title}</p>
            <p className="text-[11px] text-zinc-300 truncate">{toast.detail}</p>
          </div>
        </div>
      )}

      <InteractiveModals
        modal={modal}
        onClose={() => {
          setModal(null);
          setActiveNav("home");
        }}
        state={state}
        apiConfigured={apiConfigured}
        onCompleteRun={handleCompleteRun}
        onCompleteBoss={handleCompleteBoss}
        onNotesSessionComplete={handleNotesSessionComplete}
        onOpenWarmup={(id) => start(id)}
        onOpenBoss={startBoss}
        onAcceptDuel={(accepted) => {
          setDuel(accepted);
          startBoss(accepted.track);
        }}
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
        onSelectSkin={(skin) => setState((prev) => ({ ...prev, activeSkin: skin }))}
      />
    </div>
  );
}
