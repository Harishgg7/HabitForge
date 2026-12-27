"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Award,
  Check,
  CheckCircle2,
  Copy,
  Crown,
  Flame,
  Heart,
  Loader2,
  Lock,
  Mic,
  Pause,
  Play,
  RotateCcw,
  Shield,
  Sparkles,
  Square,
  Swords,
  Timer,
  Volume2,
  X,
} from "lucide-react";
import { NotesPractice } from "./NotesPractice";
import { ScanMic } from "./ScanMic";
import { tracks } from "../../habitforge.mjs";
import {
  BOSS_GAUNTLETS,
  ChallengeStage,
  computeLiveXp,
  decodeDuelChallenge,
  DuelChallenge,
  encodeDuelChallenge,
  FORGE_SKINS,
  ForgeSkinId,
  ForgeState,
  getEarnedBadges,
  getLevelInfo,
  getTopicHeat,
  nextPractice,
  PrismTopicResult,
  QUEST_BANK,
  TOPIC_CHALLENGES,
  TrackId,
  weeklyActivity,
} from "@/lib/forge-data";
import { playForgeSound } from "@/lib/sound-fx";
import { GlossyCrownIcon } from "./PastelIcons";

export type ActiveModal =
  | null
  | { type: "notes" }
  | { type: "voice" }
  | { type: "refresher"; topicId: string; initialTab?: "refresher" | "warmup"; quickSprint?: boolean }
  | { type: "boss"; trackId: TrackId }
  | { type: "scan" }
  | { type: "shield" }
  | { type: "profile"; tab?: "profile" | "squad" | "alerts" };

interface InteractiveModalsProps {
  modal: ActiveModal;
  onClose: () => void;
  state: ForgeState;
  apiConfigured: boolean | null;
  onCompleteRun: (payload: {
    topicId: string;
    combo: number;
    firstTryClears: number;
    totalStages: number;
    wasQuickSprint?: boolean;
  }) => { xpEarned: number; reforged: boolean; leveledUp: boolean; newLevel: number };
  onCompleteBoss: (
    trackId: TrackId,
    payload: { combo: number }
  ) => { xpEarned: number; firstCrown: boolean; leveledUp: boolean; newLevel: number };
  onNotesSessionComplete: (summary: {
    masteredCount: number;
    maxCombo: number;
    deckCompleted: boolean;
  }) => void;
  onOpenWarmup: (topicId: string) => void;
  onOpenBoss: (trackId: TrackId) => void;
  onAcceptDuel: (duel: DuelChallenge) => void;
  onApplyPrismResults: (results: PrismTopicResult[], isSample: boolean) => void;
  onSaveVoicePlan: (plan: { goal: string; plan: Array<{ title: string; task: string }> }) => void;
  onTogglePlanStep: (idx: number) => void;
  onVoiceCheckInSuccess: () => void;
  onToggleShield: (note?: string) => void;
  onToggleDemoShowcase: () => void;
  onSelectSkin: (skin: ForgeSkinId) => void;
}

const LANGUAGES = [
  { id: "ta-IN", label: "Tamil" },
  { id: "hi-IN", label: "Hindi" },
  { id: "en-IN", label: "English" },
  { id: "codemix", label: "Code-mix" },
];

export function InteractiveModals({
  modal,
  onClose,
  state,
  apiConfigured,
  onCompleteRun,
  onCompleteBoss,
  onNotesSessionComplete,
  onOpenWarmup,
  onOpenBoss,
  onAcceptDuel,
  onApplyPrismResults,
  onSaveVoicePlan,
  onTogglePlanStep,
  onVoiceCheckInSuccess,
  onToggleShield,
  onToggleDemoShowcase,
  onSelectSkin,
}: InteractiveModalsProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const scrollBox = useRef<HTMLDivElement>(null);
  const soundEnabled = state.soundEnabled !== false;
  useEffect(() => {
    if (!modal || !dialog.current) return;
    const el = dialog.current;
    el.showModal();
    if (scrollBox.current) scrollBox.current.scrollTop = 0;
    const old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      el.close();
      document.body.style.overflow = old;
    };
  }, [modal]);
  if (!modal) return null;

  return (
    <dialog
      ref={dialog}
      aria-label="HabitForge practice"
      onCancel={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="forge-dialog m-auto w-full max-w-2xl overflow-hidden bg-white text-zinc-900 rounded-[26px] shadow-2xl backdrop:bg-black/55 backdrop:backdrop-blur-xs"
    >
      <div ref={scrollBox} className="max-h-[90dvh] overflow-y-auto p-4 sm:p-7">
        {modal.type === "notes" && (
          <NotesPractice
            live={!!apiConfigured}
            soundEnabled={soundEnabled}
            onClose={onClose}
            onSessionComplete={onNotesSessionComplete}
          />
        )}
        {(modal.type === "voice" || modal.type === "scan") && !apiConfigured ? (
          <div className="space-y-4">
            <ModalHeader
              badge="FREE PRACTICE"
              badgeClass="bg-[#D9FA6D]"
              title="Try a recall check"
              subtitle="Say your answer aloud, then check it yourself. Your microphone stays off. Live scoring requires judge access."
              onClose={onClose}
            />
            {tracks[state.activeTrack].topics.map((topic) => (
              <div key={topic.id} className="bg-zinc-50 rounded-2xl p-4 text-sm">
                <p className="font-bold">{topic.question}</p>
                <details className="mt-2">
                  <summary className="cursor-pointer text-violet-800 font-bold">Check my answer</summary>
                  <p className="my-3">{topic.reference}</p>
                  <button
                    onClick={() => onOpenWarmup(topic.id)}
                    className="rounded-full bg-zinc-900 text-white px-4 py-2 cursor-pointer"
                  >
                    Practise this topic →
                  </button>
                </details>
              </div>
            ))}
            <details>
              <summary className="cursor-pointer text-sm font-bold">Watch a recorded 15s Prism scan</summary>
              <video controls playsInline preload="none" className="w-full rounded-xl" src="/HabitForge-Prism-15s.mp4" />
            </details>
          </div>
        ) : null}
        {modal.type === "voice" && apiConfigured && (
          <VoiceDrawerContent
            onClose={onClose}
            state={state}
            apiConfigured={apiConfigured}
            onApplyPrismResults={onApplyPrismResults}
            onSaveVoicePlan={onSaveVoicePlan}
            onTogglePlanStep={onTogglePlanStep}
            onVoiceCheckInSuccess={onVoiceCheckInSuccess}
          />
        )}

        {modal.type === "refresher" && (
          <RefresherQuestContent
            key={`${modal.topicId}-${modal.quickSprint ? "sprint" : "std"}`}
            topicId={modal.topicId}
            initialTab={modal.initialTab || "refresher"}
            quickSprint={!!modal.quickSprint}
            state={state}
            apiConfigured={apiConfigured}
            onClose={onClose}
            onNext={onOpenWarmup}
            onStartBoss={onOpenBoss}
            onCompleteRun={onCompleteRun}
          />
        )}

        {modal.type === "boss" && (
          <BossTrialContent
            key={`boss-${modal.trackId}`}
            trackId={modal.trackId}
            state={state}
            onClose={onClose}
            onCompleteBoss={onCompleteBoss}
          />
        )}

        {modal.type === "scan" && apiConfigured && (
          <ComebackScanContent
            state={state}
            apiConfigured={apiConfigured}
            onClose={onClose}
            onApplyPrismResults={onApplyPrismResults}
            onLaunchWarmup={onOpenWarmup}
          />
        )}

        {modal.type === "shield" && (
          <ExamShieldContent state={state} onClose={onClose} onToggleShield={onToggleShield} />
        )}

        {modal.type === "profile" && (
          <ProfileAndSquadContent
            state={state}
            tab={modal.tab || "profile"}
            apiConfigured={apiConfigured}
            onClose={onClose}
            onToggleDemoShowcase={onToggleDemoShowcase}
            onSelectSkin={onSelectSkin}
            onAcceptDuel={onAcceptDuel}
          />
        )}
      </div>
    </dialog>
  );
}

function ModalHeader({
  badge,
  badgeClass,
  title,
  subtitle,
  onClose,
}: {
  badge: string;
  badgeClass: string;
  title: string;
  subtitle: string;
  onClose: () => void;
}) {
  return (
    <div className="flex items-start justify-between gap-4 pb-4 border-b border-zinc-100">
      <div>
        <span className={`inline-block px-3 py-1 rounded-full text-[11px] font-bold ${badgeClass}`}>
          {badge}
        </span>
        <h2 className="text-[22px] font-extrabold tracking-tight text-[#18181B] mt-2">{title}</h2>
        <p className="text-sm text-zinc-500 mt-0.5">{subtitle}</p>
      </div>
      <button
        type="button"
        onClick={onClose}
        aria-label="Close modal"
        className="w-10 h-10 rounded-full bg-zinc-100 hover:bg-zinc-200 flex items-center justify-center text-zinc-700 shrink-0 cursor-pointer"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}

function VoiceDrawerContent({
  onClose,
  state,
  apiConfigured,
  onApplyPrismResults,
  onSaveVoicePlan,
  onTogglePlanStep,
  onVoiceCheckInSuccess,
}: {
  onClose: () => void;
  state: ForgeState;
  apiConfigured: boolean | null;
  onApplyPrismResults: (results: PrismTopicResult[], isSample: boolean) => void;
  onSaveVoicePlan: (plan: { goal: string; plan: Array<{ title: string; task: string }> }) => void;
  onTogglePlanStep: (idx: number) => void;
  onVoiceCheckInSuccess: () => void;
}) {
  const [mode, setMode] = useState<"checkin" | "goal">("checkin");
  const [lang, setLang] = useState("codemix");
  const [selectedTopic, setSelectedTopic] = useState(nextPractice(state.activeTrack,state.wins).id);
  const [transcript, setTranscript] = useState("");
  const [recording, setRecording] = useState(false);
  const [busy, setBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [lastRecall, setLastRecall] = useState<PrismTopicResult | null>(null);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    return () => {
      const recorder = recorderRef.current;
      if (recorder?.state === "recording") { recorder.onstop = null; recorder.stop(); }
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  const allTopics = [...tracks.dsa.topics, ...tracks.german.topics];
  const activeTopicObj = allTopics.find((t) => t.id === selectedTopic) || allTopics[0];
  const activeTrackId: TrackId = tracks.dsa.topics.some((t) => t.id === selectedTopic)
    ? "dsa"
    : "german";

  async function toggleRecording() {
    if (recording && recorderRef.current?.state === "recording") {
      recorderRef.current.stop();
      return;
    }
    setErrorMsg("");
    setStatusMsg("");
    try {
      if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
        throw new Error("Microphone unavailable in this browser. You can type your recall below.");
      }
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const recorder = new MediaRecorder(stream);
      recorderRef.current = recorder;
      const chunks: BlobPart[] = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };
      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
        setRecording(false);
        setBusy(true);
        try {
          const blob = new Blob(chunks, { type: recorder.mimeType || "audio/webm" });
          if (mode === "goal") {
            setStatusMsg("Dictating goal and generating 5-step plan via Sarvam 105B...");
            const res = await fetch("/api/goals/from-voice", {
              method: "POST",
              headers: { "Content-Type": blob.type || "audio/webm" },
              body: blob,
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || "Goal generation failed.");
            onSaveVoicePlan(data);
            setStatusMsg("Saved 5-step 15-minute plan to this browser.");
          } else {
            setStatusMsg("Transcribing spoken recall with Sarvam Saaras v4...");
            const res = await fetch("/api/transcribe", {
              method: "POST",
              headers: { "Content-Type": blob.type || "audio/webm" },
              body: blob,
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || "Transcription failed.");
            setTranscript(data.transcript);
            setStatusMsg("Transcript captured! Click Score with Sarvam Prism to update gauges.");
          }
        } catch (err) {
          setErrorMsg(err instanceof Error ? err.message : "Audio request failed.");
        } finally {
          setBusy(false);
        }
      };
      recorder.start();
      setRecording(true);
      setTimeout(() => {
        if (recorder.state === "recording") recorder.stop();
      }, 29000);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Microphone permission denied.");
    }
  }

  async function submitRecallToPrism() {
    if (!transcript.trim()) return;
    setErrorMsg("");
    setBusy(true);
    setStatusMsg("Scoring recall with Sarvam Prism...");
    try {
      const res = await fetch("/api/comeback/scan-turn", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          track: activeTrackId,
          topic: activeTopicObj.id,
          answer: transcript.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Prism scan failed.");
      const sample = transcript.trim() === activeTopicObj.example;
      setLastRecall(data.results[0]);
      onApplyPrismResults(data.results, sample);
      if (!sample) onVoiceCheckInSuccess();
      setStatusMsg(
        `Prism calibrated ${activeTopicObj.name}: ${data.results[0].state.toUpperCase()} (${Math.round(
          data.results[0].confidence * 100
        )}%)${sample ? " · Sample, no XP" : " · +45 XP!"}`
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Scan failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      <ModalHeader
        badge="VOICE CHECK-IN · SARVAM SAARAS & PRISM"
        badgeClass="bg-[#D9FA6D] text-[#18181B]"
        title="Speak your recall or goal"
        subtitle="Explain a concept aloud in Tamil, Hindi, English, or code-mix."
        onClose={onClose}
      />

      {/* Mode & Language Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-full bg-zinc-100 p-1">
          <button
            type="button"
            onClick={() => setMode("checkin")}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold cursor-pointer ${
              mode === "checkin" ? "bg-[#18181B] text-white" : "text-zinc-600"
            }`}
          >
            Recall Check-In
          </button>
          <button
            type="button"
            onClick={() => setMode("goal")}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold cursor-pointer ${
              mode === "goal" ? "bg-[#18181B] text-white" : "text-zinc-600"
            }`}
          >
            New 15m Goal Plan
          </button>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {LANGUAGES.map((l) => (
            <button
              key={l.id}
              type="button"
              onClick={() => setLang(l.id)}
              className={`px-3 py-1 rounded-full text-xs font-semibold border cursor-pointer ${
                lang === l.id
                  ? "bg-[#ECE3FF] border-[#A78BFA] text-[#18181B]"
                  : "bg-white border-zinc-200 text-zinc-600"
              }`}
            >
              {l.label}
            </button>
          ))}
        </div>
      </div>

      {/* Live Recorder Card */}
      <div className="rounded-[24px] bg-[#D9FA6D]/55 border border-[#BEE53D] p-5 flex flex-col items-center text-center gap-4">
        <div className="flex items-center gap-1.5 h-8" aria-hidden="true">
          {[14, 24, 32, 20, 28, 16, 26, 18].map((h, i) => (
            <span
              key={i}
              className={`w-1.5 rounded-full bg-[#18181B] transition-all ${
                recording ? "animate-pulse" : "opacity-35"
              }`}
              style={{ height: recording ? `${h}px` : "10px" }}
            />
          ))}
        </div>

        <button
          type="button"
          disabled={busy || apiConfigured === false}
          onClick={toggleRecording}
          className={`w-16 h-16 rounded-full flex items-center justify-center transition-transform cursor-pointer shadow-lg disabled:opacity-45 ${
            recording
              ? "bg-[#E84C9A] text-white scale-105"
              : "bg-[#18181B] text-white hover:scale-105"
          }`}
          aria-label={recording ? "Stop recording" : "Start voice recording"}
        >
          {busy ? (
            <Loader2 className="w-6 h-6 animate-spin" />
          ) : recording ? (
            <Square className="w-5 h-5 fill-white" />
          ) : (
            <Mic className="w-6 h-6" />
          )}
        </button>

        <div>
          <p className="text-sm font-bold text-[#18181B]">
            {recording
              ? "Listening... Tap stop when finished (max 29s)"
              : mode === "goal"
                ? "Tap mic to speak your learning goal"
                : `Tap mic to explain: ${activeTopicObj.name}`}
          </p>
          {apiConfigured === false && (
            <p className="text-xs text-zinc-700 mt-1">
              Unlock live AI on the dashboard to use voice features.
            </p>
          )}
        </div>
      </div>

      {mode === "checkin" ? (
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="voice-topic" className="text-xs font-bold uppercase tracking-wider text-zinc-500">
              Topic Prompt
            </label>
            <select
              id="voice-topic"
              value={selectedTopic}
              onChange={(e) => {setSelectedTopic(e.target.value);setTranscript("");setLastRecall(null);}}
              className="text-xs font-bold rounded-full bg-zinc-100 px-3 py-1.5 text-[#18181B]"
            >
              {allTopics.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>

          <p className="text-sm font-medium text-zinc-700 bg-zinc-50 rounded-2xl p-3.5 border border-zinc-100">
            {activeTopicObj.question}
          </p>

          <textarea
            value={transcript}
            onChange={(e) => setTranscript(e.target.value)}
            rows={3}
            maxLength={2000}
            placeholder="Your spoken transcript appears here (or type your recall directly)..."
            className="w-full rounded-2xl border border-zinc-200 p-3.5 text-sm focus:outline-none focus:border-[#18181B]"
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setTranscript(activeTopicObj.example)}
              className="text-xs font-bold text-zinc-500 hover:text-[#18181B] cursor-pointer"
            >
              Fill sample answer
            </button>
            <button
              type="button"
              disabled={busy || !transcript.trim() || apiConfigured === false}
              onClick={submitRecallToPrism}
              className="px-5 py-2.5 rounded-full bg-[#18181B] text-white text-xs font-bold disabled:opacity-45 cursor-pointer"
            >
              Score with Sarvam Prism →
            </button>
          </div>
          {lastRecall && <div className="space-y-2"><p className="rounded-2xl bg-zinc-50 border border-zinc-100 p-3 text-sm"><strong>{lastRecall.state === "solid" ? "Strong recall" : "Suggested refresh"}</strong><br/>{lastRecall.refresher}</p>{lastRecall.state !== "solid" && <SarvamAudioRefresher key={`${lastRecall.id}-${lang}`} topicIds={[lastRecall.id]} apiConfigured={apiConfigured} initialLanguage={lang === "codemix" ? "en-IN" : lang}/>}</div>}
        </div>
      ) : (
        state.voicePlan && (
          <div className="space-y-2.5">
            <p className="text-sm font-bold text-[#18181B]">
              Saved Voice Plan: {state.voicePlan.goal}
            </p>
            <div className="space-y-2">
              {state.voicePlan.plan.map((item, idx) => {
                const done = state.voicePlanDone.includes(idx);
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => onTogglePlanStep(idx)}
                    className={`w-full text-left p-3.5 rounded-2xl border transition-all flex items-start justify-between gap-3 cursor-pointer ${
                      done
                        ? "bg-[#D9FA6D]/40 border-[#9CE840]"
                        : "bg-zinc-50 border-zinc-100 hover:bg-zinc-100"
                    }`}
                  >
                    <div>
                      <p className="text-xs font-bold text-zinc-500">
                        Step {idx + 1} · 15 min
                      </p>
                      <p className="text-sm font-bold text-[#18181B]">{item.title}</p>
                      <p className="text-xs text-zinc-600 mt-0.5">{item.task}</p>
                    </div>
                    <CheckCircle2
                      className={`w-5 h-5 shrink-0 ${
                        done ? "text-[#18181B]" : "text-zinc-300"
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </div>
        )
      )}

      {statusMsg && (
        <p className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-3.5 py-2.5">
          {statusMsg}
        </p>
      )}
      {errorMsg && (
        <p className="text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3.5 py-2.5">
          {errorMsg}
        </p>
      )}
    </div>
  );
}

function SarvamAudioRefresher({ topicIds, apiConfigured, initialLanguage = "en-IN" }: { topicIds: string[]; apiConfigured: boolean | null; initialLanguage?:string }) {
  const [language, setLanguage] = useState(initialLanguage);
  const [remaining,setRemaining] = useState(60);
  const [running,setRunning] = useState(false);
  useEffect(()=>{
    if(!running || !remaining) return;
    const timer = window.setTimeout(()=>setRemaining(prev=>prev-1),1000);
    return ()=>window.clearTimeout(timer);
  },[running,remaining]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{ audio: string; text: string; translationModel: string | null } | null>(null);
  const [source, setSource] = useState("");
  useEffect(() => {
    if (!result) { setSource(""); return; }
    const bytes = Uint8Array.from(atob(result.audio), c => c.charCodeAt(0));
    const url = URL.createObjectURL(new Blob([bytes], { type: "audio/wav" }));
    setSource(url);
    return () => URL.revokeObjectURL(url);
  }, [result]);

  async function generate() {
    setBusy(true); setError(""); setResult(null);
    try {
      const res = await fetch("/api/comeback/refresher", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ topics: topicIds, language }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not generate audio.");
      setResult(data);
    } catch (err) { setError(err instanceof Error ? err.message : "Could not generate audio."); }
    finally { setBusy(false); }
  }

  return <section className="rounded-2xl border border-[#D5C4FF] bg-[#F5F0FF] p-4 space-y-3">
    <div className="flex items-center gap-2"><Volume2 className="w-4 h-4"/><h3 className="font-extrabold text-sm">Listen to your audio refresher</h3></div>
    <div className="flex flex-wrap items-center gap-2">
      <label className="text-xs font-bold" htmlFor="refresher-language">Language</label>
      <select id="refresher-language" value={language} disabled={busy} onChange={e => { setLanguage(e.target.value); setRunning(false); setRemaining(60); setResult(null); setError(""); }} className="rounded-xl border border-zinc-200 bg-white p-2 text-sm">
        {[ ["en-IN", "English"], ["ta-IN", "Tamil"], ["hi-IN", "Hindi"], ["te-IN", "Telugu"], ["kn-IN", "Kannada"], ["ml-IN", "Malayalam"] ].map(([id, name]) => <option key={id} value={id}>{name}</option>)}
      </select>
      <button type="button" disabled={busy || apiConfigured !== true || !!result} onClick={generate} className="rounded-full bg-[#18181B] text-white px-4 py-2 text-xs font-bold disabled:opacity-45">{busy ? "Generating audio…" : result ? "Audio ready" : "Generate with Sarvam"}</button>
    </div>
    {apiConfigured === false && <p className="text-xs text-zinc-600">Live Sarvam audio is not configured. You can still use the written notes.</p>}
    {error && <p role="alert" className="text-xs text-rose-700">{error}</p>}
    {result && source && <div className="space-y-2"><audio controls src={source} className="w-full" onPlay={()=>setRunning(true)}/>
      <p className="text-xs">Listen, then explain it back in your own words. The one-minute practice timer includes both steps. Audio length varies.</p>
      <button type="button" className="font-bold text-xs underline" onClick={()=>{if(!remaining){setRemaining(60);setRunning(true);}else setRunning(!running);}}>
        {remaining ? (running?"Pause":"Start")+" practice timer · "+remaining+"s" : "Minute complete · Repeat"}
      </button><p className="text-[11px] font-bold text-zinc-600">Sarvam Bulbul v3{result.translationModel ? " · Mayura translation" : ""}</p><details><summary className="text-xs font-bold cursor-pointer">Read transcript</summary><p className="text-sm whitespace-pre-wrap mt-2">{result.text}</p></details></div>}
  </section>;
}

function StageArena({
  stages,
  soundEnabled,
  heartsLimit,
  onClearAll,
  onFailBoss,
}: {
  stages: ChallengeStage[];
  soundEnabled: boolean;
  heartsLimit?: number;
  onClearAll: (summary: { combo: number; firstTryClears: number }) => void;
  onFailBoss?: () => void;
}) {
  const [stageIdx, setStageIdx] = useState(0);
  const [wrongChoices, setWrongChoices] = useState<number[]>([]);
  const [sequencePick, setSequencePick] = useState<number[]>([]);
  const [sequenceWrong, setSequenceWrong] = useState(false);
  const [stageCleared, setStageCleared] = useState(false);
  const [combo, setCombo] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);
  const [firstTryClears, setFirstTryClears] = useState(0);
  const [hadMistakeThisStage, setHadMistakeThisStage] = useState(false);
  const [hearts, setHearts] = useState(heartsLimit ?? 99);
  const [finished, setFinished] = useState(false);

  const stage = stages[stageIdx];

  function advanceOrFinish(nextBestCombo: number, nextFirstTry: number) {
    if (stageIdx + 1 >= stages.length) {
      setFinished(true);
      onClearAll({ combo: nextBestCombo, firstTryClears: nextFirstTry });
    } else {
      setStageIdx((i) => i + 1);
      setWrongChoices([]);
      setSequencePick([]);
      setSequenceWrong(false);
      setStageCleared(false);
      setHadMistakeThisStage(false);
    }
  }

  function recordHit() {
    const clean = !hadMistakeThisStage;
    const nextCombo = clean ? combo + 1 : 1;
    const nextBest = Math.max(bestCombo, nextCombo);
    const nextFirstTry = firstTryClears + (clean ? 1 : 0);
    setCombo(nextCombo);
    setBestCombo(nextBest);
    setFirstTryClears(nextFirstTry);
    setStageCleared(true);
    playForgeSound(nextCombo >= 2 ? "combo" : "hit", soundEnabled);
    return { nextBest, nextFirstTry };
  }

  function recordMiss() {
    setCombo(0);
    setHadMistakeThisStage(true);
    playForgeSound("wrong", soundEnabled);
    if (heartsLimit !== undefined) {
      const nextHearts = hearts - 1;
      setHearts(nextHearts);
      if (nextHearts <= 0) {
        onFailBoss?.();
      }
    }
  }

  if (finished) return null;

  return (
    <div className="space-y-4">
      {/* Progress & Combo Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
        <div className="flex items-center gap-1.5">
          {stages.map((_, i) => (
            <span
              key={i}
              className={`h-2 rounded-full transition-all ${
                i < stageIdx
                  ? "w-7 bg-[#9CE840]"
                  : i === stageIdx
                    ? "w-9 bg-[#18181B]"
                    : "w-5 bg-zinc-200"
              }`}
            />
          ))}
          <span className="ml-1 text-zinc-500 tabular-nums">
            Stage {stageIdx + 1}/{stages.length}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {combo >= 2 && (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#D9FA6D] text-[#18181B] font-extrabold">
              <Flame className="w-3.5 h-3.5" />
              {combo}× Combo
            </span>
          )}
          {heartsLimit !== undefined && (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FFE2EC] text-[#9D174D] font-extrabold">
              {Array.from({ length: heartsLimit }, (_, i) => (
                <Heart
                  key={i}
                  className={`w-3.5 h-3.5 ${i < hearts ? "fill-[#E84C9A] text-[#E84C9A]" : "text-rose-200"}`}
                />
              ))}
            </span>
          )}
        </div>
      </div>

      {/* Stage Prompt Card */}
      <div className="rounded-2xl bg-[#DFEAFF]/60 p-4 border border-[#BFD6FF]">
        <p className="text-xs font-bold uppercase tracking-wider text-zinc-600">
          {stage.kind === "sequence" ? "Sequence Puzzle" : "Choose one answer"}
        </p>
        <p className="text-base font-bold text-[#18181B] mt-1">{stage.prompt}</p>
        {stage.kind === "sequence" && (
          <p className="text-xs font-medium text-zinc-600 mt-1">{stage.instruction}</p>
        )}
      </div>

      {stage.kind === "choice" ? (
        <div key={stageIdx} className="space-y-2.5">
          {stage.choices.map((choice, idx) => {
            const isWrong = wrongChoices.includes(idx);
            const isSolved = stageCleared && idx === stage.correctIndex;
            return (
              <button
                key={`${stageIdx}-${choice}`}
                type="button"
                data-answer={isSolved ? "correct" : isWrong ? "retry" : "open"}
                disabled={isWrong || stageCleared}
                onClick={() => {
                  if (idx === stage.correctIndex) {
                    const { nextBest, nextFirstTry } = recordHit();
                    if (stageIdx + 1 >= stages.length) {
                      advanceOrFinish(nextBest, nextFirstTry);
                    }
                  } else {
                    setWrongChoices((prev) => [...prev, idx]);
                    recordMiss();
                  }
                }}
                className={`w-full text-left px-4 py-3.5 rounded-2xl border text-sm font-semibold transition-all flex items-center gap-3 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#18181B] ${
                  isSolved
                    ? "bg-[#D9FA6D] border-[#9CE840] text-[#18181B]"
                    : isWrong
                      ? "bg-rose-50 border-rose-200 text-rose-700 opacity-65"
                      : "bg-white border-zinc-200 hover:border-[#18181B]"
                }`}
              >
                <span className="w-7 h-7 rounded-full bg-zinc-100 text-xs font-extrabold flex items-center justify-center shrink-0">
                  {String.fromCharCode(65 + idx)}
                </span>
                <span>{choice}</span>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="space-y-3">
          {/* Selected Slots */}
          <div className="rounded-2xl bg-zinc-50 border border-dashed border-zinc-300 p-3 min-h-[56px] flex flex-wrap items-center gap-2">
            {sequencePick.length === 0 ? (
              <span className="text-xs text-zinc-400 font-medium">
                Tap tiles below in the right order...
              </span>
            ) : (
              sequencePick.map((itemIdx, pos) => (
                <button
                  key={`${itemIdx}-${pos}`}
                  type="button"
                  disabled={stageCleared}
                  onClick={() => {
                    setSequenceWrong(false);
                    setSequencePick((prev) => prev.filter((_, p) => p !== pos));
                    playForgeSound("tick", soundEnabled);
                  }}
                  className="px-3 py-1.5 rounded-full bg-[#18181B] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer hover:bg-zinc-700"
                >
                  <span className="w-4 h-4 rounded-full bg-[#D9FA6D] text-[#18181B] text-[10px] font-extrabold grid place-items-center">
                    {pos + 1}
                  </span>
                  <span>{stage.items[itemIdx]}</span>
                </button>
              ))
            )}
          </div>

          {/* Available Tiles */}
          <div className="flex flex-wrap gap-2">
            {stage.items.map((label, idx) => {
              const picked = sequencePick.includes(idx);
              return (
                <button
                  key={label}
                  type="button"
                  disabled={picked || stageCleared}
                  onClick={() => {
                    setSequenceWrong(false);
                    setSequencePick((prev) => [...prev, idx]);
                    playForgeSound("tick", soundEnabled);
                  }}
                  className={`px-4 py-2.5 rounded-2xl border text-xs font-bold transition-all cursor-pointer ${
                    picked
                      ? "bg-zinc-100 border-zinc-200 text-zinc-400 opacity-50"
                      : "bg-white border-zinc-200 text-[#18181B] hover:border-[#18181B] hover:bg-[#ECE3FF]/40"
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          {!stageCleared && (
            <div className="flex items-center justify-between gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  setSequencePick([]);
                  setSequenceWrong(false);
                }}
                className="text-xs font-bold text-zinc-500 hover:text-[#18181B] cursor-pointer"
              >
                Reset order
              </button>
              <button
                type="button"
                disabled={sequencePick.length !== stage.items.length}
                onClick={() => {
                  const ok = stage.correctOrder.every((val, i) => sequencePick[i] === val);
                  if (ok) {
                    const { nextBest, nextFirstTry } = recordHit();
                    if (stageIdx + 1 >= stages.length) {
                      advanceOrFinish(nextBest, nextFirstTry);
                    }
                  } else {
                    setSequenceWrong(true);
                    setSequencePick([]);
                    recordMiss();
                  }
                }}
                className="px-5 py-2.5 rounded-full bg-[#18181B] text-white text-xs font-bold disabled:opacity-40 cursor-pointer"
              >
                Check order →
              </button>
            </div>
          )}
        </div>
      )}

      {(wrongChoices.length > 0 || sequenceWrong) && !stageCleared && (
        <p
          role="status"
          className="text-xs font-semibold text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-3.5 py-2.5"
        >
          Try again. Hint: {stage.explanation}
        </p>
      )}

      {stageCleared && stageIdx + 1 < stages.length && (
        <div className="rounded-2xl bg-[#D9FA6D]/45 border border-[#9CE840] p-3.5 flex items-center justify-between gap-3">
          <div className="text-xs text-[#18181B]">
            <p className="font-extrabold">Clean hit! {combo >= 2 ? `${combo}× Combo active` : ""}</p>
            <p className="text-zinc-700 mt-0.5">{stage.explanation}</p>
          </div>
          <button
            type="button"
            onClick={() => advanceOrFinish(bestCombo, firstTryClears)}
            className="px-4 py-2 rounded-full bg-[#18181B] text-white text-xs font-bold shrink-0 cursor-pointer"
          >
            Next stage →
          </button>
        </div>
      )}
    </div>
  );
}

function RefresherQuestContent({
  topicId,
  initialTab,
  quickSprint,
  state,
  apiConfigured,
  onClose,
  onNext,
  onStartBoss,
  onCompleteRun,
}: {
  topicId: string;
  initialTab: "refresher" | "warmup";
  quickSprint: boolean;
  state: ForgeState;
  apiConfigured: boolean | null;
  onClose: () => void;
  onNext: (id: string) => void;
  onStartBoss: (trackId: TrackId) => void;
  onCompleteRun: (payload: {
    topicId: string;
    combo: number;
    firstTryClears: number;
    totalStages: number;
    wasQuickSprint?: boolean;
  }) => { xpEarned: number; reforged: boolean; leveledUp: boolean; newLevel: number };
}) {
  const quest = QUEST_BANK[topicId] || QUEST_BANK.traversal;
  const stages = TOPIC_CHALLENGES[quest.id] || [
    {
      kind: "choice",
      prompt: quest.question,
      choices: quest.choices,
      correctIndex: quest.correctIndex,
      explanation: quest.explanation,
    },
  ];
  const heatInfo = getTopicHeat(state, quest.id);
  const soundEnabled = state.soundEnabled !== false;

  const [tab, setTab] = useState<"refresher" | "warmup">(initialTab);
  const [secondsLeft, setSecondsLeft] = useState(60);
  const [runningTimer, setRunningTimer] = useState(false);
  const [sprintLeft, setSprintLeft] = useState(300);
  const [speaking, setSpeaking] = useState(false);
  const [runOutcome, setRunOutcome] = useState<{
    xpEarned: number;
    reforged: boolean;
    leveledUp: boolean;
    newLevel: number;
    combo: number;
  } | null>(null);

  useEffect(() => {
    if (!runningTimer) return;
    const id = setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, [runningTimer]);

  useEffect(() => {
    if (!quickSprint || runOutcome) return;
    const id = setInterval(() => {
      setSprintLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, [quickSprint, runOutcome]);

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  function toggleBrowserSpeech() {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    const text = `${quest.refresherTitle}. ${quest.refresherSteps.join(" ")} Quick warmup: ${quest.warmupTask}`;
    const utter = new SpeechSynthesisUtterance(text);
    utter.onend = () => setSpeaking(false);
    utter.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utter);
  }

  const [alreadyWon] = useState(() => state.wins.includes(quest.id));
  const next = nextPractice(quest.trackId, state.wins, quest.id);
  const trackAllDone = Object.values(QUEST_BANK)
    .filter((q) => q.trackId === quest.trackId)
    .every((q) => state.wins.includes(q.id) || q.id === quest.id);
  const feedback = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (runOutcome) feedback.current?.scrollIntoView({ block: "nearest" });
  }, [runOutcome]);

  return (
    <div className="space-y-5">
      <ModalHeader
        badge={
          quickSprint
            ? `5M QUICK SAVE · ${Math.floor(sprintLeft / 60)}:${String(sprintLeft % 60).padStart(2, "0")}`
            : heatInfo.needsReforge
              ? "2× REFORGE BONUS ACTIVE"
              : tab === "refresher"
                ? "60-SECOND REFRESHER"
                : "3-STAGE QUEST TRAIL"
        }
        badgeClass={
          quickSprint
            ? "bg-[#D9FA6D] text-[#18181B]"
            : heatInfo.needsReforge
              ? "bg-[#FFE2EC] text-[#9D174D]"
              : tab === "refresher"
                ? "bg-[#ECE3FF] text-[#18181B]"
                : "bg-[#DFEAFF] text-[#18181B]"
        }
        title={quest.title}
        subtitle={
          heatInfo.needsReforge
            ? "Topic cooled down! Clear all 3 stages to Reforge it for +25 Comeback Bonus XP."
            : alreadyWon
              ? "Already forged on this device. Clear the 3-stage trail to build combos & Mastery Stars."
              : "Clear all 3 stages to earn +30 Forge XP plus combo mastery bonuses."
        }
        onClose={onClose}
      />

      <div className="grid grid-cols-2 p-1 rounded-full bg-zinc-100">
        <button
          type="button"
          onClick={() => setTab("refresher")}
          className={`py-2 rounded-full text-xs font-bold cursor-pointer ${
            tab === "refresher" ? "bg-white text-[#18181B] shadow-xs" : "text-zinc-500"
          }`}
        >
          60s Guided Refresher
        </button>
        <button
          type="button"
          onClick={() => setTab("warmup")}
          className={`py-2 rounded-full text-xs font-bold cursor-pointer ${
            tab === "warmup" ? "bg-white text-[#18181B] shadow-xs" : "text-zinc-500"
          }`}
        >
          Play 3-Stage Trail
        </button>
      </div>

      {tab === "refresher" ? (
        <div className="space-y-4">
          {apiConfigured && <SarvamAudioRefresher topicIds={[quest.id]} apiConfigured={apiConfigured} />}
          <div className="rounded-[22px] bg-[#ECE3FF]/65 p-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-zinc-600">
                Guided Walkthrough
              </p>
              <p className="text-xl font-extrabold tabular-nums text-[#18181B] mt-0.5">
                00:{String(secondsLeft).padStart(2, "0")}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={toggleBrowserSpeech}
                className="px-3.5 py-2 rounded-full bg-white text-[#18181B] text-xs font-bold inline-flex items-center gap-1.5 shadow-xs cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5" />
                {speaking ? "Stop Readout" : "Browser Readout"}
              </button>
              <button
                type="button"
                onClick={() => setRunningTimer((r) => !r)}
                aria-label={runningTimer ? "Pause 60s timer" : "Start 60s timer"}
                className="w-10 h-10 rounded-full bg-[#18181B] text-white flex items-center justify-center cursor-pointer"
              >
                {runningTimer ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
              </button>
            </div>
          </div>

          <ul className="space-y-2.5">
            {quest.refresherSteps.map((step, i) => (
              <li
                key={i}
                className="p-3.5 rounded-2xl bg-zinc-50 border border-zinc-100 text-sm text-zinc-800 flex items-start gap-3"
              >
                <span className="w-6 h-6 rounded-full bg-[#ECE3FF] text-[#18181B] text-xs font-extrabold flex items-center justify-center shrink-0">
                  {i + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ul>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setTab("warmup")}
              className="px-5 py-2.5 rounded-full bg-[#18181B] text-white text-xs font-bold cursor-pointer"
            >
              Launch 3-Stage Trail →
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {!runOutcome && (
            <StageArena
              stages={stages}
              soundEnabled={soundEnabled}
              onClearAll={({ combo, firstTryClears }) => {
                const outcome = onCompleteRun({
                  topicId: quest.id,
                  combo,
                  firstTryClears,
                  totalStages: stages.length,
                  wasQuickSprint: quickSprint,
                });
                playForgeSound(outcome.reforged ? "reforge" : "chest", soundEnabled);
                setRunOutcome({ ...outcome, combo });
              }}
            />
          )}

          {runOutcome && (
            <div
              ref={feedback}
              role="status"
              className="forge-success relative rounded-2xl bg-[#D9FA6D]/55 border border-[#9CE840] p-5 space-y-3"
            >
              <span aria-hidden="true" className="forge-burst">
                {Array.from({ length: 14 }, (_, i) => (
                  <i
                    key={i}
                    style={
                      {
                        "--angle": i * 26 - 170 + "deg",
                        "--reach": 36 + (i % 4) * 12 + "px",
                        backgroundColor: ["#8246ee", "#f0458f", "#2584ed", "#76bb17"][i % 4],
                      } as React.CSSProperties
                    }
                  />
                ))}
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-base font-extrabold text-[#18181B]">
                  {runOutcome.reforged
                    ? `Topic Reforged! +${runOutcome.xpEarned} Forge XP`
                    : quickSprint
                      ? `Streak Saved! +${runOutcome.xpEarned} Forge XP`
                      : `Trail Cleared! +${runOutcome.xpEarned} Forge XP`}
                </p>
                {runOutcome.combo >= 2 && (
                  <span className="px-2.5 py-0.5 rounded-full bg-[#18181B] text-[#D9FA6D] text-[11px] font-extrabold">
                    {runOutcome.combo}× Combo
                  </span>
                )}
                {runOutcome.leveledUp && (
                  <span className="px-2.5 py-0.5 rounded-full bg-[#ECE3FF] text-[#5B21B6] text-[11px] font-extrabold">
                    Level {runOutcome.newLevel} Reached!
                  </span>
                )}
              </div>
              <p className="text-xs font-semibold text-zinc-800">
                Try this next · {quest.warmupTask}
              </p>
              <div className="flex flex-wrap gap-3 text-sm font-bold pt-1">
                {trackAllDone ? (
                  <button
                    type="button"
                    className="bg-[#18181B] text-[#D9FA6D] rounded-full px-4 py-2.5 inline-flex items-center gap-1.5 cursor-pointer"
                    onClick={() => onStartBoss(quest.trackId)}
                  >
                    <Crown className="w-4 h-4" />
                    Challenge Track Boss →
                  </button>
                ) : (
                  <button
                    type="button"
                    className="bg-zinc-900 text-white rounded-full px-4 py-2.5 cursor-pointer"
                    onClick={() => onNext(next.id)}
                  >
                    Next topic →
                  </button>
                )}
                <button type="button" className="underline py-2 cursor-pointer" onClick={onClose}>
                  See my progress
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function BossTrialContent({
  trackId,
  state,
  onClose,
  onCompleteBoss,
}: {
  trackId: TrackId;
  state: ForgeState;
  onClose: () => void;
  onCompleteBoss: (
    trackId: TrackId,
    payload: { combo: number }
  ) => { xpEarned: number; firstCrown: boolean; leveledUp: boolean; newLevel: number };
}) {
  const boss = BOSS_GAUNTLETS[trackId];
  const soundEnabled = state.soundEnabled !== false;
  const [secondsLeft, setSecondsLeft] = useState(75);
  const [failed, setFailed] = useState(false);
  const [retryKey, setRetryKey] = useState(0);
  const [outcome, setOutcome] = useState<{
    xpEarned: number;
    firstCrown: boolean;
    leveledUp: boolean;
    newLevel: number;
    combo: number;
  } | null>(null);

  useEffect(() => {
    if (outcome || failed) return;
    const id = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          setFailed(true);
          playForgeSound("wrong", soundEnabled);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [outcome, failed, soundEnabled, retryKey]);

  return (
    <div className="space-y-5">
      <ModalHeader
        badge={`${boss.badge} · ${secondsLeft}s`}
        badgeClass="bg-[#18181B] text-[#D9FA6D]"
        title={boss.title}
        subtitle={boss.subtitle}
        onClose={onClose}
      />

      {!outcome && !failed && (
        <StageArena
          key={retryKey}
          stages={boss.stages}
          soundEnabled={soundEnabled}
          heartsLimit={3}
          onFailBoss={() => setFailed(true)}
          onClearAll={({ combo }) => {
            const res = onCompleteBoss(trackId, { combo });
            playForgeSound("levelup", soundEnabled);
            setOutcome({ ...res, combo });
          }}
        />
      )}

      {failed && (
        <div className="rounded-3xl bg-[#FFE2EC] border border-[#F9A8D4] p-5 space-y-3">
          <p className="text-base font-extrabold text-[#9D174D]">
            Boss Held the Gate!
          </p>
          <p className="text-xs text-zinc-700">
            You ran out of Forge Hearts or time. Catch a breath and challenge again—no XP is lost.
          </p>
          <button
            type="button"
            onClick={() => {
              setFailed(false);
              setSecondsLeft(75);
              setRetryKey((k) => k + 1);
            }}
            className="px-5 py-2.5 rounded-full bg-[#18181B] text-white text-xs font-bold cursor-pointer"
          >
            Retry Boss Gauntlet →
          </button>
        </div>
      )}

      {outcome && (
        <div className="forge-success relative rounded-3xl bg-[#18181B] text-white p-6 space-y-3">
          <div className="flex items-center gap-3">
            <GlossyCrownIcon className="w-12 h-12 shrink-0" />
            <div>
              <p className="text-lg font-extrabold text-[#D9FA6D]">
                {outcome.firstCrown ? "Boss Crown Claimed!" : "Boss Gauntlet Cleared!"} +{outcome.xpEarned} XP
              </p>
              <p className="text-xs text-zinc-300">
                Best combo {outcome.combo}× · {secondsLeft}s remaining
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-full bg-[#D9FA6D] text-[#18181B] text-xs font-extrabold cursor-pointer"
          >
            Return to Dashboard →
          </button>
        </div>
      )}
    </div>
  );
}

function ComebackScanContent({
  state,
  apiConfigured,
  onClose,
  onApplyPrismResults,
  onLaunchWarmup,
}: {
  state: ForgeState;
  apiConfigured: boolean | null;
  onClose: () => void;
  onApplyPrismResults: (results: PrismTopicResult[], isSample: boolean) => void;
  onLaunchWarmup: (topicId: string) => void;
}) {
  const [trackId, setTrackId] = useState<TrackId>(state.activeTrack);
  const track = tracks[trackId];
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [latestResults, setLatestResults] = useState<PrismTopicResult[]>(state.prismResults.filter(r=>QUEST_BANK[r.id]?.trackId===trackId));
  const [elapsedMs, setElapsedMs] = useState<number | null>(null);
  const [micBusy,setMicBusy] = useState(false);
  const [sample,setSample] = useState(false);
  const resultRef = useRef<HTMLDivElement>(null);
  useEffect(()=>{if(elapsedMs!==null) resultRef.current?.scrollIntoView({block:"start"});},[latestResults,elapsedMs]);
  const [showDemoVideo, setShowDemoVideo] = useState(false);

  const answeredCount = track.topics.filter((t) => (answers[t.id] || "").trim().length > 0).length;

  function fillSamples() {
    const next: Record<string, string> = {};
    for (const t of track.topics) next[t.id] = t.example;
    setAnswers(next);
    setErrorMsg("");
  }

  async function runScan(e: React.FormEvent) {
    e.preventDefault();
    if (micBusy || busy || answeredCount !== track.topics.length) return;
    setBusy(true);
    setErrorMsg("");
    try {
      const payloadAnswers: Record<string, string> = {};
      for (const t of track.topics) payloadAnswers[t.id] = (answers[t.id] || "").trim();
      const res = await fetch("/api/comeback/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ track: trackId, answers: payloadAnswers }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Prism scan failed.");
      const isSample = track.topics.some((t) => payloadAnswers[t.id] === t.example);
      setSample(isSample);
      setLatestResults(data.results);
      setElapsedMs(data.elapsed_ms);
      onApplyPrismResults(data.results, isSample);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Scan failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      <ModalHeader
        badge="COMEBACK ENGINE · SARVAM PRISM"
        badgeClass="bg-[#ECE3FF] text-[#18181B]"
        title="What do you remember?"
        subtitle="Speak or type three answers. When you stop, Sarvam transcribes your voice. Review the text before scoring."
        onClose={onClose}
      />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex rounded-full bg-zinc-100 p-1">
          {(["dsa", "german"] as const).map((id) => (
            <button
              key={id} disabled={busy || micBusy}
              type="button"
              onClick={() => {
                setLatestResults([]); setElapsedMs(null);
                setTrackId(id);
                setAnswers({});
                setErrorMsg("");
              }}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold cursor-pointer ${
                trackId === id ? "bg-[#18181B] text-white" : "text-zinc-600"
              }`}
            >
              {tracks[id].title}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3 text-xs font-bold">
          <button
            type="button"
            disabled={busy || micBusy} onClick={fillSamples}
            className="text-[#6D28D9] hover:underline cursor-pointer"
          >
            Sample answers · no XP
          </button>
          <button
            type="button"
            onClick={() => setShowDemoVideo((v) => !v)}
            className="text-zinc-600 hover:text-[#18181B] cursor-pointer"
          >
            {showDemoVideo ? "Hide 15s Demo" : "Watch 15s Prism Demo"}
          </button>
        </div>
      </div>

      {showDemoVideo && (
        <div className="rounded-2xl bg-[#18181B] p-3 text-white space-y-2">
          <p className="text-xs text-zinc-300">
            Recorded 15-second live Sarvam Prism scan with sample answers (evidence of live integration).
          </p>
          <video
            controls
            playsInline
            preload="metadata"
            src="/HabitForge-Prism-15s.mp4"
            className="w-full rounded-xl max-h-64 bg-black"
          />
        </div>
      )}

      <form onSubmit={runScan} className="space-y-3.5">
        {track.topics.map((topic, idx) => (
          <div key={topic.id} className="rounded-2xl border border-zinc-200 p-3.5 space-y-2">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded-full bg-[#ECE3FF] text-[#18181B] text-[11px] font-extrabold">
                0{idx + 1}
              </span>
              <span className="text-sm font-bold text-[#18181B]">{topic.name}</span>
            </div>
            <p className="text-xs text-zinc-600">{topic.question}</p>
            <ScanMic label={topic.name} disabled={micBusy || busy} onBusy={setMicBusy}
              onText={text=>setAnswers(prev=>({...prev,[topic.id]:text}))}/>
            <textarea aria-label={topic.question} disabled={micBusy || busy}
              rows={2}
              maxLength={2000}
              value={answers[topic.id] || ""}
              onChange={(e) => setAnswers((prev) => ({ ...prev, [topic.id]: e.target.value }))}
              placeholder="Type what you recall..."
              className="w-full rounded-xl bg-zinc-50 border border-zinc-200 p-2.5 text-sm focus:outline-none focus:border-[#18181B]"
            />
          </div>
        ))}

        {errorMsg && (
          <p className="text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3.5 py-2.5">
            {errorMsg}
          </p>
        )}

        <div className="flex items-center justify-between gap-3">
          <span className="text-xs font-semibold text-zinc-500 tabular-nums">
            {answeredCount} of {track.topics.length} answered
          </span>
          <button
            type="submit"
            disabled={busy || micBusy || answeredCount !== track.topics.length || apiConfigured === false}
            className="px-5 py-2.5 rounded-full bg-[#18181B] text-white text-xs font-bold inline-flex items-center gap-2 disabled:opacity-45 cursor-pointer"
          >
            {busy && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            {apiConfigured === false ? "Live AI required" : "Analyze with Sarvam Prism →"}
          </button>
        </div>
      </form>

      {latestResults.length > 0 && (
        <div ref={resultRef} className="pt-4 border-t border-zinc-100 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-[#18181B]">{sample ? "Sample · no XP" : "Your recall map"}</h3>
            {elapsedMs !== null && (
              <span className="text-[11px] font-bold text-emerald-700">
                ● Live Sarvam Prism · {(elapsedMs / 1000).toFixed(2)}s
              </span>
            )}
          </div>
          {latestResults.map((r) => (
            <div key={r.id} className="rounded-2xl bg-zinc-50 border border-zinc-100 p-3.5 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-bold text-[#18181B]">{r.name}</span>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold uppercase ${
                    r.state === "solid"
                      ? "bg-[#D9FA6D] text-[#18181B]"
                      : r.state === "rusty"
                        ? "bg-[#FFE2EC] text-[#9D174D]"
                        : "bg-[#ECE3FF] text-[#5B21B6]"
                  }`}
                >
                  {r.state} · {Math.round(r.confidence * 100)}% confidence
                </span>
              </div>
              <div aria-label={r.state+" confidence"} role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(r.confidence*100)} className="rounded-full h-2 overflow-hidden bg-zinc-200">
                <div className={"h-full "+(r.state==="solid"?"bg-green-600":r.state==="rusty"?"bg-amber-400":"bg-rose-500")} style={{width:Math.round(r.confidence*100)+"%"}}/>
              </div>
              <p className="text-xs text-zinc-600">{r.refresher}</p>
              {r.state !== "solid" && (
                <button
                  type="button"
                  onClick={() => onLaunchWarmup(r.id)}
                  className="text-xs font-bold text-[#18181B] underline cursor-pointer"
                >
                  Warm up: {r.warmup}
                </button>
              )}
            </div>
          ))}
          {latestResults.some(r => r.state !== "solid") && <SarvamAudioRefresher key={latestResults.filter(r => r.state !== "solid").map(r => r.id).join(",")} topicIds={latestResults.filter(r => r.state !== "solid").map(r => r.id).slice(0, 3)} apiConfigured={apiConfigured}/>}
        </div>
      )}
    </div>
  );
}

function ExamShieldContent({
  state,
  onClose,
  onToggleShield,
}: {
  state: ForgeState;
  onClose: () => void;
  onToggleShield: (note?: string) => void;
}) {
  const [note, setNote] = useState(state.shieldNote || "Semester exams week");
  const charges = state.shieldCharges ?? 1;

  return (
    <div className="space-y-5">
      <ModalHeader
        badge={`PAUSE FOR LIFE · ${charges} SHIELD CHARGE${charges === 1 ? "" : "S"}`}
        badgeClass="bg-[#DFEAFF] text-[#1D4ED8]"
        title={state.examShield ? "Exam Shield is Protecting Your Streak" : "Freeze Your Streak Without Guilt"}
        subtitle="Earn extra Shield Charges from 3-day streak milestones and Daily Forge Chests."
        onClose={onClose}
      />

      <div className="rounded-[22px] bg-[#DFEAFF]/65 p-4 flex items-center gap-4">
        <div className="w-12 h-12 rounded-full bg-[#4F8BFF] text-white flex items-center justify-center shrink-0">
          <Shield className="w-6 h-6" />
        </div>
        <div>
          <p className="text-sm font-bold text-[#18181B]">
            Current Streak: {state.streak} day{state.streak === 1 ? "" : "s"} · Charges available: {charges}
          </p>
          <p className="text-xs text-zinc-600 mt-0.5">
            Activating Exam Shield adds the blue Shield badge to your Week Challenge, freezes streak decay, and pauses topic heat cooling.
          </p>
        </div>
      </div>

      <label className="block space-y-1.5">
        <span className="text-xs font-bold uppercase tracking-wider text-zinc-500">
          Context Note (optional)
        </span>
        <input
          type="text"
          maxLength={80}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="e.g. Semester exams until Friday"
          className="w-full rounded-2xl border border-zinc-200 px-4 py-2.5 text-sm focus:outline-none focus:border-[#4F8BFF]"
        />
      </label>

      <div className="flex justify-end gap-2.5">
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2.5 rounded-full bg-zinc-100 text-xs font-bold text-zinc-700 cursor-pointer"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={() => {
            onToggleShield(note);
            onClose();
          }}
          className={`px-5 py-2.5 rounded-full text-xs font-bold text-white cursor-pointer ${
            state.examShield ? "bg-[#18181B]" : "bg-[#4F8BFF]"
          }`}
        >
          {state.examShield ? "Resume Active Streak" : "Activate Exam Shield"}
        </button>
      </div>
    </div>
  );
}

function ProfileAndSquadContent({
  state,
  tab,
  apiConfigured,
  onClose,
  onToggleDemoShowcase,
  onSelectSkin,
  onAcceptDuel,
}: {
  state: ForgeState;
  tab: "profile" | "squad" | "alerts";
  apiConfigured: boolean | null;
  onClose: () => void;
  onToggleDemoShowcase: () => void;
  onSelectSkin: (skin: ForgeSkinId) => void;
  onAcceptDuel: (duel: DuelChallenge) => void;
}) {
  const [report, setReport] = useState<{ audio: string; text: string } | null>(null);
  const [reportUrl, setReportUrl] = useState("");
  const [reportBusy, setReportBusy] = useState(false);
  const [reportError, setReportError] = useState("");

  const [alias, setAlias] = useState("ForgePlayer");
  const [duelTrack, setDuelTrack] = useState<TrackId>(state.activeTrack);
  const [copiedDuel, setCopiedDuel] = useState(false);
  const [pasteToken, setPasteToken] = useState("");
  const [duelError, setDuelError] = useState("");

  const week = weeklyActivity(state);
  const xp = computeLiveXp(state);
  const levelInfo = getLevelInfo(xp);
  const activeSkin: ForgeSkinId = state.activeSkin || "obsidian";
  const badges = getEarnedBadges(state);

  useEffect(() => {
    if (!report) {
      setReportUrl("");
      return;
    }
    const url = URL.createObjectURL(
      new Blob([Uint8Array.from(atob(report.audio), (c) => c.charCodeAt(0))], { type: "audio/wav" })
    );
    setReportUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [report]);

  async function generateReport() {
    setReportBusy(true);
    setReportError("");
    setReport(null);
    try {
      const res = await fetch("/api/reports/weekly-voice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(week),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setReport(data);
    } catch (error) {
      setReportError(error instanceof Error ? error.message : "Unable to generate report.");
    } finally {
      setReportBusy(false);
    }
  }

  function copyDuelLink() {
    const token = encodeDuelChallenge({
      challenger: alias.trim() || "ForgePlayer",
      track: duelTrack,
      xp,
      level: levelInfo.level,
      bestCombo: state.bestCombo || 0,
      bossCleared: (state.bossClears || []).includes(duelTrack),
    });
    const url = `${window.location.origin}/?duel=${token}`;
    void navigator.clipboard?.writeText(url);
    setCopiedDuel(true);
    setTimeout(() => setCopiedDuel(false), 2500);
  }

  return (
    <div className="space-y-5">
      <ModalHeader
        badge={
          tab === "squad"
            ? "FORGE DUELS & SQUAD"
            : tab === "alerts"
              ? "COMEBACK ALERTS"
              : `LV.${levelInfo.level} · ${levelInfo.title.toUpperCase()}`
        }
        badgeClass="bg-[#FFE2EC] text-[#9D174D]"
        title={tab === "squad" ? "Challenge Friends & Squad Duels" : "Your Forge Profile"}
        subtitle={
          tab === "squad"
            ? "Progress saves locally in your browser; generate a shareable Duel Link to challenge friends head-to-head."
            : `${xp.toLocaleString()} XP · ${levelInfo.xpToNext} XP to ${levelInfo.nextTitle}`
        }
        onClose={onClose}
      />

      {tab === "squad" ? (
        <div className="space-y-4">
          <div className="rounded-3xl bg-[#18181B] text-white p-5 space-y-3">
            <div className="flex items-center gap-2.5">
              <Swords className="w-5 h-5 text-[#D9FA6D]" />
              <h3 className="font-extrabold text-base">Send a Shareable Forge Duel</h3>
            </div>
            <p className="text-xs text-zinc-300">
              Encode your current Rank, Combo, and Track into a zero-login link so a friend can take on the Track Boss and try to beat your XP.
            </p>
            <div className="grid sm:grid-cols-2 gap-2.5">
              <input
                type="text"
                maxLength={24}
                value={alias}
                onChange={(e) => setAlias(e.target.value)}
                aria-label="Your challenger alias"
                placeholder="Your name or handle"
                className="rounded-2xl bg-[#27272C] border border-white/10 px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500"
              />
              <div className="grid grid-cols-2 p-1 rounded-2xl bg-[#27272C]">
                {(["dsa", "german"] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setDuelTrack(t)}
                    className={`rounded-xl py-2 text-xs font-bold cursor-pointer ${
                      duelTrack === t ? "bg-[#D9FA6D] text-[#18181B]" : "text-zinc-300"
                    }`}
                  >
                    {t === "dsa" ? "DSA Boss" : "German Boss"}
                  </button>
                ))}
              </div>
            </div>
            <button
              type="button"
              onClick={copyDuelLink}
              className="w-full py-2.5 px-4 rounded-full bg-[#D9FA6D] text-[#18181B] text-xs font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer hover:brightness-95"
            >
              {copiedDuel ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              {copiedDuel ? "Duel Link Copied to Clipboard!" : "Copy Challenge Link"}
            </button>
          </div>

          <div className="rounded-3xl bg-zinc-50 border border-zinc-200 p-4 space-y-2.5">
            <h3 className="text-sm font-extrabold text-[#18181B]">Paste a Friend&apos;s Duel Link</h3>
            <div className="flex gap-2">
              <input
                type="text"
                value={pasteToken}
                onChange={(e) => {
                  setPasteToken(e.target.value);
                  setDuelError("");
                }}
                placeholder="Paste https://.../?duel=... or duel code"
                className="flex-1 rounded-2xl border border-zinc-200 bg-white px-3.5 py-2 text-xs"
              />
              <button
                type="button"
                onClick={() => {
                  const decoded = decodeDuelChallenge(pasteToken);
                  if (!decoded) {
                    setDuelError("Invalid duel link or code.");
                    return;
                  }
                  onAcceptDuel(decoded);
                }}
                className="px-4 py-2 rounded-full bg-[#18181B] text-white text-xs font-bold cursor-pointer"
              >
                Accept →
              </button>
            </div>
            {duelError && <p className="text-xs text-rose-700 font-semibold">{duelError}</p>}
          </div>
        </div>
      ) : (
        <>
          {/* Level Progress & Stats */}
          <div className="rounded-3xl bg-[#18181B] text-white p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-xs font-bold text-[#D9FA6D]">
                  Level {levelInfo.level} · {levelInfo.title}
                </p>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Best combo: {state.bestCombo || 0}× · Boss Crowns: {(state.bossClears || []).length}/2
                </p>
              </div>
              <span className="text-sm font-extrabold tabular-nums">{xp.toLocaleString()} XP</span>
            </div>
            <div className="h-2 rounded-full bg-white/10 overflow-hidden">
              <div className="h-full bg-[#D9FA6D] transition-all" style={{ width: `${levelInfo.pct}%` }} />
            </div>
          </div>

          {/* Unlockable Forge Skins */}
          <div className="space-y-2">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-zinc-500">
              Forge Companion Skins
            </h3>
            <div className="grid sm:grid-cols-3 gap-2">
              {FORGE_SKINS.map((skin) => {
                const unlocked = levelInfo.level >= skin.unlockLevel;
                const selected = activeSkin === skin.id;
                return (
                  <button
                    key={skin.id}
                    type="button"
                    disabled={!unlocked}
                    onClick={() => onSelectSkin(skin.id)}
                    className={`rounded-2xl p-3 border text-left transition-all flex flex-col gap-1.5 ${
                      selected
                        ? "border-[#18181B] bg-[#ECE3FF]/50 cursor-pointer"
                        : unlocked
                          ? "border-zinc-200 bg-white hover:border-zinc-400 cursor-pointer"
                          : "border-zinc-100 bg-zinc-50 opacity-60 cursor-not-allowed"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className={`w-6 h-6 rounded-full bg-gradient-to-br ${skin.swatch}`} />
                      {!unlocked ? (
                        <Lock className="w-3.5 h-3.5 text-zinc-400" />
                      ) : selected ? (
                        <span className="text-[10px] font-extrabold text-[#18181B]">Active</span>
                      ) : null}
                    </div>
                    <p className="text-xs font-extrabold text-[#18181B]">{skin.name}</p>
                    <p className="text-[10.5px] text-zinc-500 leading-snug">{skin.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl bg-zinc-50 border border-zinc-100 p-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-bold text-[#18181B]">
                {state.demoShowcase ? "Sample Showcase Active" : "Live Browser Progress Active"}
              </p>
              <p className="text-xs text-zinc-500">
                {apiConfigured
                  ? "Live Sarvam features are enabled."
                  : "Live AI is disabled. Return to the dashboard to check access."}
              </p>
            </div>
            <button
              type="button"
              onClick={onToggleDemoShowcase}
              className="px-4 py-2 rounded-full bg-[#18181B] text-white text-xs font-bold shrink-0 cursor-pointer"
            >
              {state.demoShowcase ? "Show my progress" : "Preview Demo Stats"}
            </button>
          </div>

          {tab === "profile" && (
            <section className="rounded-2xl bg-[#ECE3FF] p-4 space-y-3">
              <h3 className="font-extrabold">Weekly Voice Report</h3>
              <p className="text-xs text-zinc-600">
                Last seven days of recorded local activity (excluding sample scans). Tracking begins with this upgrade.
              </p>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div>
                  <strong>{week.activeDays}</strong>
                  <p className="text-xs">Active days</p>
                </div>
                <div>
                  <strong>{week.quests}</strong>
                  <p className="text-xs">Practices</p>
                </div>
                <div>
                  <strong>{week.scans}</strong>
                  <p className="text-xs">Recall scans</p>
                </div>
              </div>
              <button
                type="button"
                onClick={generateReport}
                disabled={reportBusy || apiConfigured !== true || !!report}
                className="bg-[#18181B] text-white px-4 py-2 rounded-full text-xs font-bold disabled:opacity-45 cursor-pointer"
              >
                {reportBusy ? "Generating…" : report ? "Report ready" : "Listen to weekly recap"}
              </button>
              {reportError && (
                <p role="alert" className="text-xs text-rose-700">
                  {reportError}
                </p>
              )}
              {report && reportUrl && (
                <div className="space-y-2">
                  <audio controls className="w-full" src={reportUrl} />
                  <a href={reportUrl} download="habitforge-weekly-report.wav" className="text-xs font-bold underline">
                    Download audio
                  </a>
                  <p className="text-xs">{report.text}</p>
                </div>
              )}
            </section>
          )}
        </>
      )}

      <div className="space-y-2">
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-zinc-500">
          Achievements ({badges.filter((b) => b.won).length}/{badges.length})
        </h3>
        <div className="grid sm:grid-cols-2 gap-2">
          {badges.map((b) => (
            <div
              key={b.name}
              className={`rounded-2xl p-3 border flex items-center justify-between gap-2 ${
                b.won ? "bg-[#D9FA6D]/35 border-[#9CE840]" : "bg-white border-zinc-100 opacity-70"
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                    b.won ? "bg-[#18181B] text-[#D9FA6D]" : "bg-zinc-100 text-zinc-400"
                  }`}
                >
                  {b.name === "Boss Conqueror" ? <Crown className="w-4 h-4" /> : <Award className="w-4 h-4" />}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#18181B] truncate">{b.name}</p>
                  <p className="text-[11px] text-zinc-500 truncate">{b.desc}</p>
                </div>
              </div>
              <span className="text-[10.5px] font-bold text-[#18181B] shrink-0">
                {b.won ? "Unlocked" : "Locked"}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
