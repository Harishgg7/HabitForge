"use client";

import { Mic, Square } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export function ScanMic({ onText, onBusy, disabled, label, prompt="Speak answer" }: {
  prompt?:string;
  onText:(text:string)=>void; onBusy:(busy:boolean)=>void; disabled:boolean; label:string;
}) {
  const [phase,setPhase] = useState<"idle"|"starting"|"recording"|"sending">("idle");
  const [error,setError] = useState("");
  const mic = useRef<MediaRecorder|null>(null);
  const controller = useRef<AbortController|null>(null);
  const timer = useRef<number|undefined>(undefined);
  useEffect(()=>()=> {
    controller.current?.abort();
    window.clearTimeout(timer.current);
    mic.current?.stream.getTracks().forEach(track=>track.stop());
  },[]);

  async function speak() {
    if (phase === "recording") { mic.current?.stop(); return; }
    if (phase !== "idle" || disabled) return;
    const abort = new AbortController();
    controller.current = abort;
    setError("");
    onBusy(true);
    setPhase("starting");
    let stream: MediaStream | undefined;
    try {
      if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") throw Error();
      stream = await navigator.mediaDevices.getUserMedia({audio:true});
      if (abort.signal.aborted) return;
      const recorder = new MediaRecorder(stream);
      mic.current = recorder;
      const audio = await new Promise<Blob>((resolve,reject)=>{
        const chunks:Blob[] = [];
        recorder.ondataavailable = e=>{if(e.data.size) chunks.push(e.data);};
        recorder.onerror = reject;
        recorder.onstop = ()=>resolve(new Blob(chunks,{type:recorder.mimeType || "audio/webm"}));
        recorder.start();
        setPhase("recording");
        timer.current = window.setTimeout(()=>{if(recorder.state==="recording") recorder.stop();},29000);
      });
      stream.getTracks().forEach(track=>track.stop());
      if (abort.signal.aborted) return;
      setPhase("sending");
      const res = await fetch("/api/transcribe",{method:"POST",body:audio,signal:abort.signal});
      const data = await res.json();
      if (!res.ok || typeof data.transcript !== "string") {
        setError(data.error || "No speech detected. Try again or type.");
        return;
      }
      if (!abort.signal.aborted) onText(data.transcript.slice(0,2000));
    } catch {
      if (!abort.signal.aborted) setError("Couldn’t capture your answer. Check your microphone or type below.");
    } finally {
      stream?.getTracks().forEach(track=>track.stop());
      window.clearTimeout(timer.current);
      if (!abort.signal.aborted) {setPhase("idle"); onBusy(false);}
    }
  }

  const recording = phase === "recording";
  return <div>
    <button type="button" disabled={!recording && (disabled || phase!=="idle")} onClick={speak}
      className="inline-flex gap-2 items-center rounded-full bg-[#dbead8] text-[#154233] px-4 py-2.5 text-sm font-bold disabled:opacity-50">
      {recording ? <Square size={15}/> : <Mic size={15}/>}
      {recording ? "Stop & transcribe" : phase==="starting" ? "Allow microphone…" : phase==="sending" ? "Transcribing…" : prompt}
      <span className="sr-only"> for {label}</span>
    </button>
    {error && <p role="alert" className="text-sm text-rose-700">{error}</p>}
  </div>;
}
