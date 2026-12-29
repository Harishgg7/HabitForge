"use client";

import {useAccount} from "./Account";
import React, { useEffect, useRef, useState } from "react";
import {
  Award,
  CheckCircle2,
  Flame,
  Loader2,
  Mic,
  Pause,
  Play,
  RotateCcw,
  Shield,
  Sparkles,
  Square,
  Volume2,
  X,
} from "lucide-react";
import { NotesPractice } from "./NotesPractice";
import { ScanMic } from "./ScanMic";
import { tracks } from "../../habitforge.mjs";
import {
  ForgeState,
  PrismTopicResult,
  QUEST_BANK, nextPractice,
  TrackId,
  weeklyActivity,
} from "@/lib/forge-data";

export type ActiveModal =
  | null
  | { type: "notes" }
  | { type: "voice" }
  | { type: "refresher"; topicId: string; initialTab?: "refresher" | "warmup" }
  | { type: "scan" }
  | { type: "shield" }
  | { type: "profile"; tab?: "profile" | "squad" | "alerts" };

interface InteractiveModalsProps {
  saved: boolean;
  onProgress: () => void;
  modal: ActiveModal;
  onClose: () => void;
  state: ForgeState;
  apiConfigured: boolean | null;
  onCompleteQuest: (topicId: string) => void;
  onOpenWarmup: (topicId: string) => void;
  onApplyPrismResults: (results: PrismTopicResult[], isSample: boolean) => void;
  onSaveVoicePlan: (plan: { goal: string; plan: Array<{ title: string; task: string }> }) => void;
  onTogglePlanStep: (idx: number) => void;
  onVoiceCheckInSuccess: () => void;
  onToggleShield: (note?: string) => void;
  onToggleDemoShowcase: () => void;
}

const LANGUAGES = [
  { id: "ta-IN", label: "Tamil" },
  { id: "hi-IN", label: "Hindi" },
  { id: "en-IN", label: "English" },
  { id: "codemix", label: "Code-mix" },
];

export function InteractiveModals({
  saved, onProgress,
  modal,
  onClose,
  state,
  apiConfigured,
  onCompleteQuest,
  onOpenWarmup,
  onApplyPrismResults,
  onSaveVoicePlan,
  onTogglePlanStep,
  onVoiceCheckInSuccess,
  onToggleShield,
  onToggleDemoShowcase,
}: InteractiveModalsProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(()=>{
    if (!modal || !dialog.current) return;
    const el = dialog.current;
    el.showModal();
    el.scrollTop = 0;
    const old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return ()=>{el.close(); document.body.style.overflow = old;};
  },[modal]);
  if (!modal) return null;

  return (
    <dialog ref={dialog} aria-label="Kairo practice" onCancel={onClose}
      onClick={e=>{if(e.target===e.currentTarget) onClose();}}
      data-practice={modal.type==="refresher" || undefined}
      className="forge-dialog m-auto w-full max-w-2xl max-h-[92dvh] overflow-y-auto rounded-[26px] shadow-2xl backdrop:bg-black/55 backdrop:backdrop-blur-xs">
      <div className="p-4 sm:p-7">
        {modal.type === "notes" && <NotesPractice live={!!apiConfigured} onClose={onClose}/>}
        {(modal.type === "voice" || modal.type === "scan") && !apiConfigured ?
          <div className="space-y-4">
            <ModalHeader badge="FREE PRACTICE" badgeClass="bg-[#dae9d3]" title="Try a recall check"
              subtitle="Say your answer aloud, then check it yourself. Your microphone stays off. Live scoring requires judge access." onClose={onClose}/>
            {tracks[state.activeTrack].topics.map(topic=><div key={topic.id} className="bg-zinc-50 rounded-2xl p-4 text-sm">
              <p className="font-bold">{topic.question}</p>
              <details className="mt-2"><summary className="cursor-pointer text-violet-800 font-bold">Check my answer</summary>
                <p className="my-3">{topic.reference}</p>
                <button onClick={()=>onOpenWarmup(topic.id)} className="rounded-full bg-zinc-900 text-white px-4 py-2">Practise this topic →</button>
              </details>
            </div>)}
            <details><summary className="cursor-pointer text-sm font-bold">Watch a recorded 15s Prism scan</summary>
              <video controls playsInline preload="none" className="w-full rounded-xl" src="/HabitForge-Prism-15s.mp4"/>
            </details>
          </div> : null}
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
            key={modal.topicId}
            topicId={modal.topicId}
            initialTab={modal.initialTab || "refresher"}
            state={state}
            apiConfigured={apiConfigured}
            onClose={onClose}
            saved={saved} onProgress={onProgress}
            onNext={onOpenWarmup}
            onCompleteQuest={onCompleteQuest}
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
          <ExamShieldContent
            state={state}
            onClose={onClose}
            onToggleShield={onToggleShield}
          />
        )}

        {modal.type === "profile" && (
          <ProfileAndSquadContent
            state={state}
            tab={modal.tab || "profile"}
            apiConfigured={apiConfigured}
            onClose={onClose}
            onToggleDemoShowcase={onToggleDemoShowcase}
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
        <h2 className="text-[22px] font-extrabold tracking-tight text-[#163f35] mt-2">{title}</h2>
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
  const [selectedTopic, setSelectedTopic] = useState(() => {
    const supported = tracks[state.activeTrack].topics;
    return (supported.find(topic=>!state.wins.includes(topic.id)) ?? supported[0]).id;
  });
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
            setStatusMsg("Your five-step practice plan is ready.");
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
        badgeClass="bg-[#dae9d3] text-[#163f35]"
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
              mode === "checkin" ? "bg-[#163f35] text-white" : "text-zinc-600"
            }`}
          >
            Recall Check-In
          </button>
          <button
            type="button"
            onClick={() => setMode("goal")}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold cursor-pointer ${
              mode === "goal" ? "bg-[#163f35] text-white" : "text-zinc-600"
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
                  ? "bg-[#e5ecde] border-[#7382FF] text-[#163f35]"
                  : "bg-white border-zinc-200 text-zinc-600"
              }`}
            >
              {l.label}
            </button>
          ))}
        </div>
      </div>

      {/* Live Recorder Card */}
      <div className="rounded-[24px] bg-[#dae9d3]/55 border border-[#BEE53D] p-5 flex flex-col items-center text-center gap-4">
        <div className="flex items-center gap-1.5 h-8" aria-hidden="true">
          {[14, 24, 32, 20, 28, 16, 26, 18].map((h, i) => (
            <span
              key={i}
              className={`w-1.5 rounded-full bg-[#163f35] transition-all ${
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
              ? "bg-[#267ACC] text-white scale-105"
              : "bg-[#163f35] text-white hover:scale-105"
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
          <p className="text-sm font-bold text-[#163f35]">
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
              className="text-xs font-bold rounded-full bg-zinc-100 px-3 py-1.5 text-[#163f35]"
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
            className="w-full rounded-2xl border border-zinc-200 p-3.5 text-sm focus:outline-none focus:border-[#10121B]"
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setTranscript(activeTopicObj.example)}
              className="text-xs font-bold text-zinc-500 hover:text-[#163f35] cursor-pointer"
            >
              Fill sample answer
            </button>
            <button
              type="button"
              disabled={busy || !transcript.trim() || apiConfigured === false}
              onClick={submitRecallToPrism}
              className="px-5 py-2.5 rounded-full bg-[#163f35] text-white text-xs font-bold disabled:opacity-45 cursor-pointer"
            >
              Score with Sarvam Prism →
            </button>
          </div>
          {lastRecall && <div className="space-y-2"><p className="rounded-2xl bg-zinc-50 border border-zinc-100 p-3 text-sm"><strong>{lastRecall.state === "solid" ? "Strong recall" : "Suggested refresh"}</strong><br/>{lastRecall.refresher}</p>{lastRecall.state !== "solid" && <SarvamAudioRefresher key={`${lastRecall.id}-${lang}`} topicIds={[lastRecall.id]} apiConfigured={apiConfigured} initialLanguage={lang === "codemix" ? "en-IN" : lang}/>}</div>}
        </div>
      ) : (
        state.voicePlan && (
          <div className="space-y-2.5">
            <p className="text-sm font-bold text-[#163f35]">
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
                        ? "bg-[#dae9d3]/40 border-[#9eb89f]"
                        : "bg-zinc-50 border-zinc-100 hover:bg-zinc-100"
                    }`}
                  >
                    <div>
                      <p className="text-xs font-bold text-zinc-500">
                        Step {idx + 1} · 15 min
                      </p>
                      <p className="text-sm font-bold text-[#163f35]">{item.title}</p>
                      <p className="text-xs text-zinc-600 mt-0.5">{item.task}</p>
                    </div>
                    <CheckCircle2
                      className={`w-5 h-5 shrink-0 ${
                        done ? "text-[#163f35]" : "text-zinc-300"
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

  return <section className="rounded-2xl border border-[#C1CDFF] bg-[#EEF2FF] p-4 space-y-3">
    <div className="flex items-center gap-2"><Volume2 className="w-4 h-4"/><h3 className="font-extrabold text-sm">Listen to your audio refresher</h3></div>
    <div className="flex flex-wrap items-center gap-2">
      <label className="text-xs font-bold" htmlFor="refresher-language">Language</label>
      <select id="refresher-language" value={language} disabled={busy} onChange={e => { setLanguage(e.target.value); setRunning(false); setRemaining(60); setResult(null); setError(""); }} className="rounded-xl border border-zinc-200 bg-white p-2 text-sm">
        {[ ["en-IN", "English"], ["ta-IN", "Tamil"], ["hi-IN", "Hindi"], ["te-IN", "Telugu"], ["kn-IN", "Kannada"], ["ml-IN", "Malayalam"] ].map(([id, name]) => <option key={id} value={id}>{name}</option>)}
      </select>
      <button type="button" disabled={busy || apiConfigured !== true || !!result} onClick={generate} className="rounded-full bg-[#163f35] text-white px-4 py-2 text-xs font-bold disabled:opacity-45">{busy ? "Generating audio…" : result ? "Audio ready" : "Generate with Sarvam"}</button>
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

function RefresherQuestContent({
  saved, onProgress,
  topicId,
  initialTab,
  state,
  apiConfigured,
  onClose,
  onNext, onCompleteQuest,
}: {
  topicId: string;
  initialTab: "refresher" | "warmup";
  state: ForgeState;
  apiConfigured: boolean | null;
  onClose: () => void;
  saved:boolean;
  onProgress:()=>void;
  onNext:(id:string)=>void;
  onCompleteQuest: (topicId: string) => void;
}) {
  const quest = QUEST_BANK[topicId] || QUEST_BANK.traversal;
  const [tab, setTab] = useState<"refresher" | "warmup">(initialTab);
  const [secondsLeft, setSecondsLeft] = useState(60);
  useEffect(()=>{if(secondsLeft===0)setRunningTimer(false);},[secondsLeft]);
  const [runningTimer, setRunningTimer] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [wrongChoices, setWrongChoices] = useState<number[]>([]);
  const [clearedNow, setClearedNow] = useState(false);

  useEffect(() => {
    if (!runningTimer) return;
    const id = setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, [runningTimer]);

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

  const [alreadyWon] = useState(()=>state.wins.includes(quest.id));
  const {name:accountName}=useAccount();
  const topics = Object.values(QUEST_BANK).filter(q=>q.trackId===quest.trackId);
  const next = nextPractice(quest.trackId,state.wins,quest.id);
  const done = state.wins.includes(next.id);
  const feedback = useRef<HTMLDivElement>(null);
  const hint = useRef<HTMLParagraphElement>(null);
  useEffect(()=>{
    if(wrongChoices.length)hint.current?.scrollIntoView({block:"nearest"});
  },[wrongChoices]);
  useEffect(()=>{
    if (!clearedNow) return;
    feedback.current?.focus({preventScroll:true});
    feedback.current?.scrollIntoView({block:"nearest"});
  },[clearedNow]);

  return (
    <div className="space-y-5">
      <ModalHeader
        badge={tab === "refresher" ? "60-SECOND REFRESHER" : "QUICK PRACTICE"}
        badgeClass={tab === "refresher" ? "bg-[#e5ecde] text-[#183d34]" : "bg-[#e3eee2] text-[#183d34]"}
        title={quest.title}
        subtitle={
          alreadyWon
            ? "You completed this question. Review it without earning extra points."
            : "Choose one answer. You can try again with a hint."
        }
        onClose={onClose}
      />

      <div className="grid grid-cols-2 p-1 rounded-full bg-zinc-100">
        <button
          type="button"
          onClick={() => setTab("refresher")}
          className={`py-2 rounded-full text-xs font-bold cursor-pointer ${
            tab === "refresher" ? "bg-white text-[#183d34] shadow-xs" : "text-zinc-500"
          }`}
        >
          60s Guided Refresher
        </button>
        <button
          type="button"
          onClick={() => setTab("warmup")}
          className={`py-2 rounded-full text-xs font-bold cursor-pointer ${
            tab === "warmup" ? "bg-white text-[#183d34] shadow-xs" : "text-zinc-500"
          }`}
        >
          Try the question
        </button>
      </div>

      {tab === "refresher" ? (
        <div className="space-y-4">
          {apiConfigured && tracks[quest.trackId].topics.some(topic=>topic.id===quest.id) &&
            <SarvamAudioRefresher topicIds={[quest.id]} apiConfigured={apiConfigured}/>}
          <div className="rounded-[22px] bg-[#e5ecde]/65 p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-zinc-600">
                Guided Walkthrough
              </p>
              <p className="text-xl font-extrabold tabular-nums text-[#183d34] mt-0.5">
                {secondsLeft===60?"01:00":"00:"+String(secondsLeft).padStart(2, "0")}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={toggleBrowserSpeech}
                className="px-3.5 py-2 rounded-full bg-white text-[#183d34] text-xs font-bold inline-flex items-center gap-1.5 shadow-xs cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5" />
                {speaking ? "Stop Readout" : "Browser Readout"}
              </button>
              <button
                type="button"
                onClick={() => {if(!secondsLeft)setSecondsLeft(60);setRunningTimer(!runningTimer||!secondsLeft);}}
                aria-label={runningTimer ? "Pause 60s timer" : "Start 60s timer"}
                className="w-10 h-10 rounded-full bg-[#183d34] text-white flex items-center justify-center cursor-pointer"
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
                <span className="w-6 h-6 rounded-full bg-[#e5ecde] text-[#183d34] text-xs font-extrabold flex items-center justify-center shrink-0">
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
              className="px-5 py-2.5 rounded-full bg-[#183d34] text-white text-xs font-bold cursor-pointer"
            >
              Try the question
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="rounded-2xl bg-[#e3eee2]/60 p-4 border border-[#bfd1c4]">
            <p className="text-xs font-bold uppercase tracking-wider text-zinc-600">
              Choose one answer
            </p>
            <p className="text-base font-bold text-[#183d34] mt-1">{quest.question}</p>
            {quest.trackId==="dsa"&&!clearedNow&&<p className="mt-2 text-sm text-[#375447]">Before choosing, trace the steps and explain your reasoning out loud.</p>}
          </div>

          <div className="space-y-2.5">
            {quest.choices.map((choice, idx) => {
              const isWrong = wrongChoices.includes(idx);
              const isSolved = clearedNow && idx === quest.correctIndex;
              return (
                <button
                  key={choice}
                  type="button"
                  data-answer={isSolved ? "correct" : isWrong ? "retry" : "open"}
                  disabled={isWrong || clearedNow}
                  onClick={() => {
                    if (idx === quest.correctIndex) {
                      setClearedNow(true);
                      onCompleteQuest(quest.id);
                    } else {
                      setWrongChoices((prev) => [...prev, idx]);
                    }
                  }}
                  className={`w-full text-left px-4 py-3.5 rounded-2xl border text-sm font-semibold transition-all flex items-center gap-3 cursor-pointer ${
                    isSolved
                      ? "bg-[#d6ebd6] border-[#397557] text-[#173b32]"
                      : isWrong
                        ? "bg-rose-50 border-rose-200 text-rose-800"
                        : "bg-white border-zinc-200 hover:border-[#10121B]"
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

          {wrongChoices.length > 0 && !clearedNow && (
            <p ref={hint} role="status" className="text-sm font-semibold text-amber-900 bg-amber-50 border border-amber-200 rounded-xl px-3.5 py-2.5">
              Try again. Hint: {quest.hint}
            </p>
          )}

          {clearedNow && (
            <div ref={feedback} tabIndex={-1} role="status" className="forge-success relative rounded-2xl bg-[#e3eee2] border border-[#b0c7b4] p-4 space-y-2">
              <p className="text-sm font-extrabold text-[#163f35]">
                {!alreadyWon && <span aria-hidden="true" className="forge-burst">
                  {Array.from({length:14},(_,i)=><i key={i} style={{
                    "--angle": (i*26-170)+"deg",
                    "--reach": (36+(i%4)*12)+"px",
                    backgroundColor:["#8246ee","#f0458f","#2584ed","#76bb17"][i%4]
                  } as React.CSSProperties}/>)}
                </span>}
                {alreadyWon ? "Correct! Review complete." : "Correct! +30 XP"}
              </p>
              <p className="text-sm">{quest.trackId==="german"?"German":"Coding"} &middot; {topics.filter(q=>state.wins.includes(q.id)).length} of {topics.length} complete. {saved?accountName?"Local account practice.":"Saved in this browser.":"Temporary session only."}</p>
              <p className="text-sm text-zinc-700">{quest.explanation}</p>
              <p className="text-xs font-semibold text-zinc-800 pt-1">
                On your own · {quest.warmupTask}
              </p>
              <div className="flex flex-wrap gap-3 text-sm font-bold">
                <button className="bg-[#173d35] text-white rounded-full px-4 py-3" onClick={()=>onNext(next.id)}>{done?"Review":"Next"} · {next.title}</button>
                <button className="underline py-2" onClick={onProgress}>{done ? "All questions answered · See progress" : "See my progress"}</button>
              </div>
            </div>
          )}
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
        badge="KAIRO RETURN · SARVAM PRISM"
        badgeClass="bg-[#e5ecde] text-[#163f35]"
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
                trackId === id ? "bg-[#163f35] text-white" : "text-zinc-600"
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
            className="text-[#3642C8] hover:underline cursor-pointer"
          >
            Sample answers · no XP
          </button>
          <button
            type="button"
            onClick={() => setShowDemoVideo((v) => !v)}
            className="text-zinc-600 hover:text-[#163f35] cursor-pointer"
          >
            {showDemoVideo ? "Hide 15s Demo" : "Watch 15s Prism Demo"}
          </button>
        </div>
      </div>

      {showDemoVideo && (
        <div className="rounded-2xl bg-[#163f35] p-3 text-white space-y-2">
          <p className="text-xs text-zinc-300">
            Recorded live Prism scan from the original prototype. Sample answers, 15 seconds.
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
              <span className="px-2 py-0.5 rounded-full bg-[#e5ecde] text-[#163f35] text-[11px] font-extrabold">
                0{idx + 1}
              </span>
              <span className="text-sm font-bold text-[#163f35]">{topic.name}</span>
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
              className="w-full rounded-xl bg-zinc-50 border border-zinc-200 p-2.5 text-sm focus:outline-none focus:border-[#10121B]"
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
            className="px-5 py-2.5 rounded-full bg-[#163f35] text-white text-xs font-bold inline-flex items-center gap-2 disabled:opacity-45 cursor-pointer"
          >
            {busy && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            {apiConfigured === false ? "Live AI required" : "Analyze with Sarvam Prism →"}
          </button>
        </div>
      </form>

      {latestResults.length > 0 && (
        <div ref={resultRef} className="pt-4 border-t border-zinc-100 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-[#163f35]">{sample ? "Sample · no XP" : "Your recall map"}</h3>
            {elapsedMs !== null && (
              <span className="text-[11px] font-bold text-emerald-700">
                ● Live Sarvam Prism · {(elapsedMs / 1000).toFixed(2)}s
              </span>
            )}
          </div>
          {latestResults.map((r) => (
            <div key={r.id} className="rounded-2xl bg-zinc-50 border border-zinc-100 p-3.5 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-bold text-[#163f35]">{r.name}</span>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold uppercase ${
                    r.state === "solid"
                      ? "bg-[#dae9d3] text-[#163f35]"
                      : r.state === "rusty"
                        ? "bg-[#D4FAF5] text-[#9D174D]"
                        : "bg-[#e5ecde] text-[#5B21B6]"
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
                  className="text-xs font-bold text-[#163f35] underline cursor-pointer"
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

  return (
    <div className="space-y-5">
      <ModalHeader
        badge="PAUSE FOR LIFE · EXAM SHIELD"
        badgeClass="bg-[#e5ecde] text-[#1D4ED8]"
        title={state.examShield ? "Exam Shield is Protecting Your Streak" : "Freeze Your Streak Without Guilt"}
        subtitle="Life happens—exams, sprints, or travel won't reset your momentum."
        onClose={onClose}
      />

      <div className="rounded-[22px] bg-[#e5ecde]/65 p-4 flex items-center gap-4">
        <div className="w-12 h-12 rounded-full bg-[#5865FF] text-white flex items-center justify-center shrink-0">
          <Shield className="w-6 h-6" />
        </div>
        <div>
          <p className="text-sm font-bold text-[#163f35]">
            Current Streak: {state.streak} day{state.streak === 1 ? "" : "s"}
          </p>
          <p className="text-xs text-zinc-600 mt-0.5">
            Activating Exam Shield adds the blue Shield badge to your Week Challenge and freezes streak decay for this profile.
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
          className="w-full rounded-2xl border border-zinc-200 px-4 py-2.5 text-sm focus:outline-none focus:border-[#5865FF]"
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
            state.examShield ? "bg-[#163f35]" : "bg-[#5865FF]"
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
}: {
  state: ForgeState;
  tab: "profile" | "squad" | "alerts";
  apiConfigured: boolean | null;
  onClose: () => void;
  onToggleDemoShowcase: () => void;
}) {
  const [report, setReport] = useState<{audio:string; text:string} | null>(null);
  const [reportUrl, setReportUrl] = useState("");
  const [reportBusy, setReportBusy] = useState(false);
  const [reportError, setReportError] = useState("");
  const week = weeklyActivity(state);
  useEffect(()=>{
    if (!report) {setReportUrl("");return;}
    const url=URL.createObjectURL(new Blob([Uint8Array.from(atob(report.audio), c=>c.charCodeAt(0))], {type:"audio/wav"}));
    setReportUrl(url); return ()=>URL.revokeObjectURL(url);
  },[report]);
  async function generateReport(){
    setReportBusy(true);setReportError("");setReport(null);
    try{const res=await fetch("/api/reports/weekly-voice",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(week)});const data=await res.json();if(!res.ok)throw new Error(data.error);setReport(data);}
    catch(error){setReportError(error instanceof Error?error.message:"Unable to generate report.");}finally{setReportBusy(false);}
  }
  const badges = [
    { name: "First Move", desc: "Clear your first quest", won: state.wins.length > 0 },
    { name: "DSA Explorer", desc: "Clear all 3 DSA topics", won: ["traversal", "bst", "graphs"].every((id) => state.wins.includes(id)) },
    { name: "German Voice", desc: "Clear all 3 German topics", won: ["greetings", "introductions", "numbers"].every((id) => state.wins.includes(id)) },
    { name: "Prism Calibrated", desc: "Complete a live Sarvam Prism scan", won: state.scans > 0 },
    { name: "Shield Bearer", desc: "Protect a streak with Exam Shield", won: state.examShield },
  ];

  return (
    <div className="space-y-5">
      <ModalHeader
        badge={tab === "squad" ? "SQUAD & SYNC ROADMAP" : tab === "alerts" ? "COMEBACK ALERTS" : "LEARNER PROFILE"}
        badgeClass="bg-[#D4FAF5] text-[#9D174D]"
        title={tab === "squad" ? "Local Mode & Squad Preview" : "Your progress"}
        subtitle={
          tab === "squad"
            ? "Squads are a preview. Shared standings are unavailable."
            : "Review your practice milestones and voice recap."
        }
        onClose={onClose}
      />

      <div className="rounded-2xl bg-zinc-50 border border-zinc-100 p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-bold text-[#163f35]">
            {state.demoShowcase ? "Sample Showcase Active" : "Personal progress"}
          </p>
          <p className="text-xs text-zinc-500">
            {apiConfigured
              ? "Live Sarvam features are enabled."
              : "Live AI is unavailable. You can still practise and earn badges."}
          </p>
        </div>
        <button
          type="button"
          onClick={onToggleDemoShowcase}
          className="px-4 py-2 rounded-full bg-[#163f35] text-white text-xs font-bold shrink-0 cursor-pointer"
        >
          {state.demoShowcase ? "Show my progress" : "Preview Demo Stats"}
        </button>
      </div>

        {tab === "profile" && <section className="rounded-2xl bg-[#e9eedf] p-4 space-y-3"><h3 className="font-extrabold">Weekly Voice Report</h3><p className="text-xs text-zinc-600">Your last seven days of skill practice. Sample scans are excluded.</p><div className="grid grid-cols-3 gap-2 text-center"><div><strong>{week.activeDays}</strong><p className="text-xs">Active days</p></div><div><strong>{week.quests}</strong><p className="text-xs">Practices</p></div><div><strong>{week.scans}</strong><p className="text-xs">Recall scans</p></div></div><button type="button" onClick={generateReport} disabled={reportBusy || apiConfigured !== true || !!report} className="bg-[#163f35] text-white px-4 py-2 rounded-full text-xs font-bold disabled:opacity-45">{reportBusy?"Generating…":report?"Report ready":"Listen to weekly recap"}</button>{reportError&&<p role="alert" className="text-xs text-rose-700">{reportError}</p>}{report&&reportUrl&&<div className="space-y-2"><audio controls className="w-full" src={reportUrl}/><a href={reportUrl} download="kairo-weekly-report.wav" className="text-xs font-bold underline">Download audio</a><p className="text-xs">{report.text}</p></div>}</section>}
        <div className="space-y-2">
        {badges.map((b) => (
          <div
            key={b.name}
            className={`rounded-2xl p-3.5 border flex items-center justify-between gap-3 ${
              b.won ? "bg-[#e4eedf] border-[#adbfac]" : "bg-white border-zinc-100 opacity-70"
            }`}
          >
            <div className="flex items-center gap-3">
              <div className={`w-9 h-9 rounded-full flex items-center justify-center ${b.won ? "bg-[#163f35] text-[#f6dfae]" : "bg-zinc-100 text-zinc-400"}`}>
                <Award className="w-4 h-4" />
              </div>
              <div>
                <p className="text-sm font-bold text-[#163f35]">{b.name}</p>
                <p className="text-xs text-zinc-500">{b.desc}</p>
              </div>
            </div>
            <span className="text-xs font-bold text-[#163f35]">{b.won ? "Unlocked" : "Locked"}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
