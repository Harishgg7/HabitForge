"use client";

import { ArrowRight, BookOpen, Check, Crown, Flame, Mic, Play, Star, Swords } from "lucide-react";
import { useState } from "react";
import { BrandFlameLogo, GlossyFlameIcon, GlossyTreeIcon } from "./PastelIcons";
import {
  computeLiveXp,
  DuelChallenge,
  ForgeSkinId,
  ForgeState,
  getLevelInfo,
  getTopicHeat,
  nextPractice,
  QUEST_BANK,
  TrackId,
} from "@/lib/forge-data";

interface Props {
  state: ForgeState;
  live: boolean;
  duel?: DuelChallenge | null;
  onStart: (topic: string) => void;
  onStartBoss: (track: TrackId) => void;
  onNotes: () => void;
  onScan: () => void;
  onDashboard: () => void;
  access: React.ReactNode;
}

function ForgeOrbit({ skin = "obsidian" }: { skin?: ForgeSkinId }) {
  const [burst, setBurst] = useState(0);
  return (
    <button
      type="button"
      aria-label="Replay flame animation"
      className="forge-orbit rounded-full focus-visible:outline-lime-200"
      onClick={() => setBurst((n) => n + 1)}
    >
      <span key={burst} aria-hidden="true" className="forge-scene">
        <span className="forge-halo" />
        <span className="forge-track">
          <span />
        </span>
        <span className="forge-track forge-cross">
          <span />
        </span>
        <GlossyFlameIcon skin={skin} className="forge-fire" />
        <svg viewBox="0 0 240 190" className="absolute inset-0 size-full overflow-visible">
          {[
            [38, 51, 1],
            [183, 16, 0.7],
            [206, 128, 1.2],
            [78, 161, 0.65],
            [142, 35, 0.45],
            [48, 111, 0.5],
          ].map(([x, y, scale], i) => (
            <g key={i} transform={`translate(${x} ${y}) scale(${scale})`}>
              <path
                className="forge-star"
                fill={i % 2 ? "#d9fa6d" : "#eee5ff"}
                style={{ animationDelay: i * 115 + "ms" }}
                d="M0-10Q1-1 9 0Q1 1 0 10Q-1 1-9 0Q-1-1 0-10"
              />
            </g>
          ))}
        </svg>
      </span>
    </button>
  );
}

export function PracticeStart({
  state,
  live,
  duel,
  onStart,
  onStartBoss,
  onNotes,
  onScan,
  onDashboard,
  access,
}: Props) {
  const [demo, setDemo] = useState(false);
  const xp = computeLiveXp(state);
  const levelInfo = getLevelInfo(xp);
  const skin: ForgeSkinId = state.activeSkin || "obsidian";

  return (
    <main className="max-w-4xl mx-auto overflow-hidden bg-white sm:rounded-[32px] shadow-xl">
      <header data-skin={skin} className="forge-hero bg-[#1E1E22] text-white p-6 sm:p-10">
        <div className="flex justify-between items-center gap-2">
          <div className="flex items-center gap-2 font-extrabold text-lg">
            <BrandFlameLogo />
            HabitForge
          </div>
          <div className="flex items-center gap-3">
            {xp > 0 && (
              <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#27272C] border border-white/10 text-xs font-bold text-[#D9FA6D]">
                <Flame className="w-3.5 h-3.5" />
                Lv.{levelInfo.level} · {levelInfo.title}
              </span>
            )}
            <button onClick={onDashboard} className="text-xs font-semibold text-zinc-200 hover:underline cursor-pointer">
              Dashboard →
            </button>
          </div>
        </div>
        <div className="relative mt-9 sm:mt-12">
          <div className="forge-copy">
            <h1 className="text-[clamp(1.4rem,7vw,2rem)] sm:text-[clamp(2rem,5vw,3rem)] tracking-tight font-extrabold leading-tight">
              Pick up where
              <br />
              you <span className="text-[#D9FA6D]">left off.</span>
            </h1>
            <p className="mt-4 text-sm sm:text-base text-zinc-300 max-w-md sm:w-[63%]">
              Choose a skill. Clear 3-stage challenges, build combos, and reforge fading memory—saved right in this browser.
            </p>
          </div>
          <ForgeOrbit skin={skin} />
        </div>
      </header>
      <div className="p-5 sm:p-10">
        {duel && (
          <div className="mb-5 rounded-3xl bg-[#18181B] text-white p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-full bg-[#D9FA6D] text-[#18181B] flex items-center justify-center shrink-0">
                <Swords className="w-5 h-5" />
              </span>
              <div>
                <p className="text-xs font-extrabold text-[#D9FA6D] uppercase tracking-wider">
                  Incoming Forge Duel
                </p>
                <p className="text-sm font-bold">
                  {duel.challenger} challenges you in {duel.track === "dsa" ? "Coding · DSA" : "German"} ({duel.xp} XP · Lv.{duel.level})
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onStartBoss(duel.track)}
              className="px-4 py-2 rounded-full bg-[#D9FA6D] text-[#18181B] text-xs font-extrabold cursor-pointer hover:brightness-95"
            >
              Accept Boss Duel →
            </button>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2 justify-between mb-4">
          <h2 className="font-extrabold text-lg">What will you practise?</h2>
          <span className="text-xs text-zinc-600">Free · 3-stage trails & Boss Trials</span>
        </div>
        <div className="grid sm:grid-cols-2 gap-3">
          {(["german", "dsa"] as TrackId[]).map((id) => {
            const german = id === "german";
            const q = nextPractice(id, state.wins);
            const trackList = Object.values(QUEST_BANK).filter((item) => item.trackId === id);
            const cleared = trackList.filter((item) => state.wins.includes(item.id)).length;
            const bossWon = (state.bossClears || []).includes(id);

            return (
              <button
                key={id}
                onClick={() => onStart(q.id)}
                className={
                  "forge-skill text-left rounded-3xl p-5 flex items-center gap-4 hover:ring-2 ring-zinc-900 " +
                  (german ? "bg-[#D9FA6D]" : "bg-[#ECE3FF]")
                }
              >
                {german ? (
                  <span
                    aria-hidden
                    className="rounded-full shadow-sm bg-white/75 w-12 h-12 grid place-items-center font-black text-xl shrink-0"
                  >
                    Aa
                  </span>
                ) : (
                  <GlossyTreeIcon className="w-12 h-12 shrink-0" />
                )}
                <span className="flex-1">
                  <strong className="flex items-center gap-1.5 text-lg">
                    {german ? "German" : "Coding · DSA"}
                    {bossWon && <Crown className="w-4 h-4 text-amber-600 fill-amber-400" />}
                  </strong>
                  <span className="text-xs block">
                    {german ? "Greetings, names & numbers" : "Binary trees & graph search"}
                  </span>
                  <span className="text-[11px] font-bold text-zinc-700 mt-1 block">
                    {cleared}/{trackList.length} forged {bossWon ? "· Crowned" : ""}
                  </span>
                </span>
                <ArrowRight aria-hidden className="bg-zinc-900 text-white p-2 rounded-full w-9 h-9 shrink-0" />
              </button>
            );
          })}
        </div>
        <div className="flex flex-wrap gap-4 mt-6 text-sm font-bold">
          {live && (
            <button onClick={onScan} className="flex items-center gap-2 cursor-pointer">
              <Mic size={17} />
              Start voice scan
            </button>
          )}
          <button onClick={() => setDemo(!demo)} aria-expanded={demo} className="flex items-center gap-2 cursor-pointer">
            <Play size={16} />
            {demo ? "Hide demo" : "Watch a 15s AI scan"}
          </button>
          <button onClick={onNotes} className="flex items-center gap-2 cursor-pointer">
            <BookOpen size={16} />
            Use my notes
          </button>
        </div>
        {demo && (
          <video
            controls
            autoPlay
            playsInline
            className="w-full rounded-2xl mt-4 bg-black"
            aria-label="Recorded sample Sarvam Prism scan"
            src="/HabitForge-Prism-15s.mp4"
          />
        )}
        {access}
      </div>
    </main>
  );
}

export function PracticeList({
  state,
  query,
  onStart,
  onStartBoss,
  onNotes,
  onChoose,
}: Pick<Props, "state" | "onStart" | "onStartBoss" | "onNotes"> & {
  query: string;
  onChoose: () => void;
}) {
  const list = Object.values(QUEST_BANK).filter((q) =>
    query.trim()
      ? [q.title, q.trackId, q.question].join(" ").toLowerCase().includes(query.trim().toLowerCase())
      : q.trackId === state.activeTrack
  );
  const trackBossCleared = (state.bossClears || []).includes(state.activeTrack);
  const trackClearedCount = Object.values(QUEST_BANK).filter(
    (q) => q.trackId === state.activeTrack && state.wins.includes(q.id)
  ).length;

  return (
    <section className="rounded-3xl bg-white border border-zinc-200 p-4 shadow-sm">
      <div className="flex flex-wrap gap-3 items-center justify-between mb-3">
        <div className="flex items-center gap-2 flex-wrap">
          <h2 className="font-extrabold">
            {query.trim() ? "Search results" : state.activeTrack === "dsa" ? "Coding · DSA Trail" : "German Basics Trail"}
          </h2>
          {!query.trim() && (
            <span className="px-2.5 py-0.5 rounded-full bg-[#ECE3FF] text-[#18181B] text-[11px] font-bold tabular-nums">
              {trackClearedCount}/3 Forged
            </span>
          )}
        </div>
        <div className="flex items-center gap-3 text-xs font-bold">
          <button
            type="button"
            onClick={() => onStartBoss(state.activeTrack)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full cursor-pointer transition-all ${
              trackBossCleared
                ? "bg-amber-100 text-amber-900 border border-amber-300"
                : "bg-[#18181B] text-[#D9FA6D] hover:scale-[1.03]"
            }`}
          >
            <Crown className="w-3.5 h-3.5" />
            <span>{trackBossCleared ? "Boss Crowned · Replay" : "Boss Trial (+60 XP)"}</span>
          </button>
          <button type="button" onClick={onChoose} className="cursor-pointer hover:underline">
            Switch skill
          </button>
          <button type="button" onClick={onNotes} className="cursor-pointer hover:underline">
            My notes
          </button>
        </div>
      </div>

      <div className="grid sm:grid-cols-3 gap-2.5">
        {list.map((q, idx) => {
          const heatInfo = getTopicHeat(state, q.id);
          const won = state.wins.includes(q.id);
          return (
            <button
              key={q.id}
              onClick={() => onStart(q.id)}
              className={`forge-topic flex items-center text-left justify-between gap-2 rounded-2xl p-3.5 text-xs font-bold border transition-all ${
                heatInfo.needsReforge
                  ? "bg-[#FFE2EC]/65 border-[#F9A8D4] hover:bg-[#FFE2EC]"
                  : won
                    ? "bg-[#D9FA6D]/35 border-[#9CE840]/70 hover:bg-[#D9FA6D]/70"
                    : "bg-[#F5F3FA] border-transparent hover:bg-[#D9FA6D]"
              }`}
            >
              <span className="min-w-0">
                <span className="flex items-center gap-1.5">
                  <span className="w-5 h-5 rounded-full bg-white/80 text-[10px] font-extrabold grid place-items-center shrink-0">
                    {idx + 1}
                  </span>
                  <span className="truncate">{q.title}</span>
                </span>
                <span className="flex items-center gap-2 text-zinc-600 font-medium mt-1.5">
                  <span className="inline-flex items-center gap-0.5 text-amber-500">
                    {[1, 2, 3].map((s) => (
                      <Star
                        key={s}
                        className={`w-3 h-3 ${
                          s <= heatInfo.tier ? "fill-amber-400 text-amber-400" : "text-zinc-300"
                        }`}
                      />
                    ))}
                  </span>
                  <span>
                    {heatInfo.needsReforge
                      ? "Cooling · +25 Reforge"
                      : won
                        ? "Hot · Practise again"
                        : "3 stages · +30 XP"}
                  </span>
                </span>
              </span>
              {won ? <Check size={16} className="shrink-0" /> : <ArrowRight size={16} className="shrink-0" />}
            </button>
          );
        })}
        {!list.length && <p className="text-sm sm:col-span-3">No topics found. Try “German” or “trees”.</p>}
      </div>
    </section>
  );
}
