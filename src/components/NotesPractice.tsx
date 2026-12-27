"use client";

import { useEffect, useRef, useState } from "react";
import { makeCards } from "@/lib/notes";

export function NotesPractice({live,onClose}:{live:boolean;onClose:()=>void}) {
  const [text,setText] = useState("");
  const [file,setFile] = useState<File>();
  const [message,setMessage] = useState("");
  const [busy,setBusy] = useState(false);
  const [index,setIndex] = useState(-1);
  const [shown,setShown] = useState(false);
  const request = useRef<AbortController|null>(null);
  useEffect(()=>()=>request.current?.abort(),[]);
  const cards = makeCards(text);
  const card = cards[index];
  async function upload() {
    if (!file || !live || busy) return;
    if (file.size>2097152) {setMessage("Choose a PDF under 2 MB.");return;}
    setBusy(true);
    setMessage("Reading your PDF with Sarvam…");
    request.current = new AbortController();
    try {
      const res = await fetch("/api/notes",{method:"POST",body:file,headers:{"Content-Type":"application/pdf"},signal:request.current.signal});
      const data = await res.json();
      if (!res.ok) throw Error(data.error || "Try pasting your notes.");
      setText(data.text);
      setMessage(data.truncated ? "First 12,000 characters loaded. Review before practising." : "Review the extracted text before practising.");
    } catch (error) {setMessage(error instanceof Error ? error.message : "Paste your notes instead.");}
    finally {setBusy(false);}
  }
  const button = "rounded-full bg-zinc-900 text-white px-5 py-3 font-bold disabled:opacity-40";
  return <section className="space-y-4 text-sm">
    <div className="flex justify-between items-center"><h2 className="text-2xl font-extrabold">My study cards</h2>
      <button onClick={onClose} className="bg-zinc-100 px-4 py-2 rounded-full font-bold">Close</button></div>
    {index<0 ? <>
      <p>Paste notes or write one term and definition per line. Pasted text stays in this tab and clears when you close this panel.</p>
      {live ? <details className="bg-violet-50 rounded-2xl p-4">
        <summary className="font-bold cursor-pointer">Import an English PDF with Document AI</summary>
        <p className="my-3">1–3 pages, up to 2 MB. Upload only non-sensitive material you can share. Sarvam may retain files for 8 days. Import replaces the text below and uses 10 demo units.</p>
        <input className="w-full mb-3 file:underline" type="file" accept="application/pdf" aria-label="Study PDF" disabled={busy} onChange={e=>setFile(e.target.files?.[0])}/>
        <button disabled={!file || busy} onClick={upload} className={button}>Send PDF to Sarvam</button>
      </details> : <p className="text-xs text-zinc-600">For PDFs, copy a paragraph here. Direct PDF import requires judge access.</p>}
      <p role="status">{message}</p>
      <textarea aria-label="Study notes" disabled={busy} value={text} rows={6} maxLength={12000} onChange={e=>setText(e.target.value)}
        className="p-4 rounded-2xl border border-zinc-300 w-full" placeholder="Queue: First in, first out"/>
      {text && !cards.length && <p>Try a longer sentence or use the format “Term: Definition”.</p>}
      <button className={button} disabled={busy || !cards.length} onClick={()=>setIndex(0)}>Practise {cards.length || ""} {cards.length===1?"card":"cards"} →</button>
    </> : <>
      {card ? <div className="p-6 rounded-3xl bg-[#E4EAFF] space-y-4 break-words">
        <p>Card {index+1} of {cards.length} · Recall the answer out loud</p>
        <h3 className="text-lg font-bold">{card.prompt}</h3>
        {shown && <p className="bg-white rounded-2xl p-4">{card.answer}</p>}
        <button className={button} onClick={()=>{if(shown)setIndex(index+1); setShown(!shown);}}>{shown ? index+1===cards.length?"Finish":"Next card" : "Reveal answer"}</button>
      </div> : <p role="status" className="bg-[#55E6DC] rounded-2xl p-4 font-bold">You reviewed all {cards.length} cards!</p>}
      <button className="underline" onClick={()=>{setIndex(-1);setShown(false);}}>Back to notes</button>
    </>}
  </section>;
}
