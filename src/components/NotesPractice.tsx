"use client";

import { useEffect, useRef, useState } from "react";
import { Flame, RotateCcw, Sparkles } from "lucide-react";
import { makeCards } from "@/lib/notes";
import { playForgeSound } from "@/lib/sound-fx";

interface NotesPracticeProps {
  live: boolean;
  soundEnabled?: boolean;
  onClose: () => void;
  onSessionComplete?: (summary: {
    masteredCount: number;
    maxCombo: number;
    deckCompleted: boolean;
  }) => void;
}

export function NotesPractice({
  live,
  soundEnabled = true,
  onClose,
  onSessionComplete,
}: NotesPracticeProps) {
  const [text, setText] = useState("");
  const [file, setFile] = useState<File>();
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const [deck, setDeck] = useState<Array<{ prompt: string; answer: string }>>([]);
  const [index, setIndex] = useState(-1);
  const [shown, setShown] = useState(false);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [masteredCount, setMasteredCount] = useState(0);
  const [rustyRetries, setRustyRetries] = useState(0);
  const [awarded, setAwarded] = useState(false);

  const request = useRef<AbortController | null>(null);
  useEffect(() => () => request.current?.abort(), []);
  const cards = makeCards(text);
  const card = deck[index];

  function startDeck() {
    if (!cards.length) return;
    setDeck(cards);
    setIndex(0);
    setShown(false);
    setCombo(0);
    setMaxCombo(0);
    setMasteredCount(0);
    setRustyRetries(0);
    setAwarded(false);
    playForgeSound("tick", soundEnabled);
  }

  function gradeCard(nailed: boolean) {
    const nextIndex = index + 1;
    let nextMastered = masteredCount;
    let nextMaxCombo = maxCombo;

    if (nailed) {
      const nextCombo = combo + 1;
      nextMastered += 1;
      nextMaxCombo = Math.max(maxCombo, nextCombo);
      setCombo(nextCombo);
      setMaxCombo(nextMaxCombo);
      setMasteredCount(nextMastered);
      playForgeSound(nextCombo >= 3 ? "combo" : "hit", soundEnabled);

      const finished = nextIndex >= deck.length;
      if (finished && !awarded) {
        setAwarded(true);
        playForgeSound("chest", soundEnabled);
        onSessionComplete?.({
          masteredCount: nextMastered,
          maxCombo: nextMaxCombo,
          deckCompleted: true,
        });
      }
      setIndex(nextIndex);
      setShown(false);
    } else {
      // Re-queue rusty card at the end of the active deck
      setCombo(0);
      setRustyRetries((r) => r + 1);
      playForgeSound("wrong", soundEnabled);
      setDeck((prev) => [...prev, prev[index]]);
      setIndex(nextIndex);
      setShown(false);
    }
  }

  async function upload() {
    if (!file || !live || busy) return;
    if (file.size > 2097152) {
      setMessage("Choose a PDF under 2 MB.");
      return;
    }
    setBusy(true);
    setMessage("Reading your PDF with Sarvam…");
    request.current = new AbortController();
    try {
      const res = await fetch("/api/notes", {
        method: "POST",
        body: file,
        headers: { "Content-Type": "application/pdf" },
        signal: request.current.signal,
      });
      const data = await res.json();
      if (!res.ok) throw Error(data.error || "Try pasting your notes.");
      setText(data.text);
      setMessage(
        data.truncated
          ? "First 12,000 characters loaded. Review before practising."
          : "Review the extracted text before practising."
      );
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Paste your notes instead.");
    } finally {
      setBusy(false);
    }
  }

  const button = "rounded-full bg-zinc-900 text-white px-5 py-3 font-bold disabled:opacity-40 cursor-pointer";
  const pct = deck.length ? Math.min(100, Math.round((Math.min(index, deck.length) / deck.length) * 100)) : 0;
  const earnedXp = masteredCount * 5 + (awarded ? 15 : 0);

  return (
    <section className="space-y-4 text-sm">
      <div className="flex justify-between items-center gap-3">
        <div>
          <h2 className="text-2xl font-extrabold">My study cards</h2>
          <p className="text-xs text-zinc-500">
            Earn +5 XP per mastered card (+15 XP deck clear bonus)
          </p>
        </div>
        <button onClick={onClose} className="bg-zinc-100 px-4 py-2 rounded-full font-bold cursor-pointer">
          Close
        </button>
      </div>

      {index < 0 ? (
        <>
          <p>
            Paste notes or write one term and definition per line. Pasted text stays in this tab and clears when you close this panel.
          </p>
          {live ? (
            <details className="bg-violet-50 rounded-2xl p-4">
              <summary className="font-bold cursor-pointer">Import an English PDF with Document AI</summary>
              <p className="my-3">
                1–3 pages, up to 2 MB. Upload only non-sensitive material you can share. Sarvam may retain files for 8 days. Import replaces the text below and uses 10 demo units.
              </p>
              <input
                className="w-full mb-3 file:underline"
                type="file"
                accept="application/pdf"
                aria-label="Study PDF"
                disabled={busy}
                onChange={(e) => setFile(e.target.files?.[0])}
              />
              <button disabled={!file || busy} onClick={upload} className={button}>
                Send PDF to Sarvam
              </button>
            </details>
          ) : (
            <p className="text-xs text-zinc-600">
              For PDFs, copy a paragraph here. Direct PDF import requires judge access.
            </p>
          )}
          <p role="status">{message}</p>
          <textarea
            aria-label="Study notes"
            disabled={busy}
            value={text}
            rows={6}
            maxLength={12000}
            onChange={(e) => setText(e.target.value)}
            className="p-4 rounded-2xl border border-zinc-300 w-full"
            placeholder="Queue: First in, first out&#10;Stack: Last in, first out"
          />
          {text && !cards.length && <p>Try a longer sentence or use the format “Term: Definition”.</p>}
          <button className={button} disabled={busy || !cards.length} onClick={startDeck}>
            Practise {cards.length || ""} {cards.length === 1 ? "card" : "cards"} →
          </button>
        </>
      ) : (
        <>
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-zinc-600">
              <span>
                {card ? `Card ${index + 1} of ${deck.length}` : "Deck Complete!"}
              </span>
              <div className="flex items-center gap-2">
                {combo >= 2 && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#D9FA6D] text-[#18181B]">
                    <Flame className="w-3.5 h-3.5" />
                    {combo}× Combo
                  </span>
                )}
                <span className="px-2.5 py-0.5 rounded-full bg-[#DFEAFF] text-[#18181B]">
                  +{masteredCount * 5} XP
                </span>
              </div>
            </div>
            <div className="h-2 rounded-full bg-zinc-100 overflow-hidden">
              <div className="h-full bg-[#18181B] transition-all duration-300" style={{ width: `${pct}%` }} />
            </div>
          </div>

          {card ? (
            <div className="p-6 rounded-3xl bg-[#ECE3FF] space-y-4 break-words">
              <p className="text-xs font-bold uppercase tracking-wider text-zinc-600">
                Recall the answer out loud
              </p>
              <h3 className="text-lg font-extrabold text-[#18181B]">{card.prompt}</h3>
              {shown && <p className="bg-white rounded-2xl p-4 font-medium text-[#18181B]">{card.answer}</p>}
              {!shown ? (
                <button className={button} onClick={() => setShown(true)}>
                  Reveal answer
                </button>
              ) : (
                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => gradeCard(false)}
                    className="rounded-full bg-[#FFE2EC] text-[#9D174D] px-4 py-2.5 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer hover:brightness-95"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Still rusty (re-queue)
                  </button>
                  <button
                    type="button"
                    onClick={() => gradeCard(true)}
                    className="rounded-full bg-[#18181B] text-[#D9FA6D] px-5 py-2.5 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer hover:scale-[1.02] transition-transform"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    Nailed it (+5 XP) →
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div role="status" className="forge-success bg-[#D9FA6D] rounded-3xl p-5 space-y-2">
              <p className="text-base font-extrabold text-[#18181B]">
                Deck Mastered! +{earnedXp} Forge XP
              </p>
              <p className="text-xs font-semibold text-zinc-800">
                {masteredCount} {masteredCount === 1 ? "card" : "cards"} nailed · Best combo {maxCombo}× · {rustyRetries} re-queued & conquered
              </p>
            </div>
          )}
          <div className="flex items-center gap-4">
            <button
              className="underline text-xs font-bold cursor-pointer"
              onClick={() => {
                setIndex(-1);
                setShown(false);
              }}
            >
              Back to notes
            </button>
            {!card && (
              <button className="underline text-xs font-bold cursor-pointer" onClick={startDeck}>
                Replay deck
              </button>
            )}
          </div>
        </>
      )}
    </section>
  );
}
