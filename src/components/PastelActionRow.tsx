"use client";

import React from "react";
import { Flame, Mic, Play, Timer } from "lucide-react";
import { GlossyLinkIcon, GlossyMicIcon, GlossyTreeIcon } from "./PastelIcons";

interface PastelActionRowProps {
  refresherTitle: string;
  refresherSubtitle: string;
  refresherReforge: boolean;
  warmupTitle: string;
  warmupSubtitle: string;
  warmupReforge: boolean;
  quickSave5m: boolean;
  live: boolean;
  hiddenFilter: "all" | "dsa" | "german" | "comeback" | "quicksave" | "shield";
  searchQuery: string;
  onOpenRefresher: () => void;
  onOpenWarmup: () => void;
  onOpenVoice: () => void;
}

export function PastelActionRow({
  refresherTitle,
  refresherSubtitle,
  refresherReforge,
  warmupTitle,
  warmupSubtitle,
  warmupReforge,
  quickSave5m,
  hiddenFilter,
  live,
  searchQuery,
  onOpenRefresher,
  onOpenWarmup,
  onOpenVoice,
}: PastelActionRowProps) {
  const q = searchQuery.trim().toLowerCase();
  const dim = (text: string) => {
    if (q && !text.toLowerCase().includes(q)) return "opacity-70";
    return "opacity-100";
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {/* Soft Lavender Card: 60s Refresher */}
      <div
        className={`rounded-[24px] bg-[#ECE3FF] p-5 min-h-[164px] flex flex-col justify-between shadow-[0_8px_24px_rgba(24,24,27,0.06)] transition-all ${dim(
          `${refresherTitle} ${refresherSubtitle} refresher dsa ${hiddenFilter}`
        )}`}
      >
        <div className="flex items-start justify-between gap-2">
          <GlossyTreeIcon className="w-12 h-12 -mt-1 -ml-1" />
          {refresherReforge && (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#18181B] text-[#D9FA6D] text-[10.5px] font-extrabold">
              <Flame className="w-3 h-3" />
              2× Reforge
            </span>
          )}
        </div>
        <div className="mt-4 flex items-end justify-between gap-2">
          <div className="min-w-0">
            <h2 className="text-[16px] font-bold tracking-tight text-[#18181B] truncate">
              {refresherTitle}
            </h2>
            <p className="text-[12px] font-medium text-zinc-600 mt-0.5 truncate">
              {refresherSubtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenRefresher}
            aria-label={`Play 60s refresher for ${refresherTitle}`}
            className="w-11 h-11 rounded-full bg-[#18181B] text-white flex items-center justify-center shrink-0 hover:scale-105 active:scale-95 transition-transform shadow-sm cursor-pointer"
          >
            <Play className="w-4 h-4 fill-white ml-0.5" />
          </button>
        </div>
      </div>

      {/* Soft Periwinkle Card: 3-Stage Warmup / 5m Sprint */}
      <div
        className={`rounded-[24px] bg-[#DFEAFF] p-5 min-h-[164px] flex flex-col justify-between shadow-[0_8px_24px_rgba(24,24,27,0.06)] transition-all ${dim(
          `${warmupTitle} ${warmupSubtitle} warmup dsa ${hiddenFilter}`
        )}`}
      >
        <div className="flex items-start justify-between gap-2">
          <GlossyLinkIcon className="w-12 h-12 -mt-1 -ml-1" />
          {quickSave5m ? (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#D9FA6D] text-[#18181B] text-[10.5px] font-extrabold">
              <Timer className="w-3 h-3" />
              5m Sprint
            </span>
          ) : warmupReforge ? (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FFE2EC] text-[#9D174D] text-[10.5px] font-extrabold">
              2× Comeback
            </span>
          ) : null}
        </div>
        <div className="mt-4 flex items-end justify-between gap-2">
          <div className="min-w-0">
            <h2 className="text-[16px] font-bold tracking-tight text-[#18181B] truncate">
              {warmupTitle}
            </h2>
            <p className="text-[12px] font-medium text-zinc-600 mt-0.5 truncate">
              {warmupSubtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenWarmup}
            aria-label={`Start 5m warmup for ${warmupTitle}`}
            className="w-11 h-11 rounded-full bg-[#18181B] text-white flex items-center justify-center shrink-0 hover:scale-105 active:scale-95 transition-transform shadow-sm cursor-pointer"
          >
            <Play className="w-4 h-4 fill-white ml-0.5" />
          </button>
        </div>
      </div>

      {/* Electric Lime Card: Voice Check-In (First on Mobile!) */}
      <div
        className={`order-first md:order-none rounded-[24px] bg-[#D9FA6D] p-5 min-h-[164px] flex flex-col justify-between shadow-[0_8px_24px_rgba(24,24,27,0.06)] transition-all ${dim(
          "Voice Check-In Tamil Hindi Eng german voice"
        )}`}
      >
        <div className="flex items-start justify-between">
          <GlossyMicIcon className="w-12 h-12 -mt-1 -ml-1" />
          <span className="px-2.5 py-0.5 rounded-full bg-[#18181B]/10 text-[#18181B] text-[10.5px] font-extrabold">
            {live ? "+25 Voice XP" : "Self-Check"}
          </span>
        </div>
        <div className="mt-4 flex items-end justify-between gap-2">
          <div className="min-w-0">
            <h2 className="text-[16px] font-bold tracking-tight text-[#18181B] truncate">
              {live ? "Voice Check-In" : "Recall out loud"}
            </h2>
            <p className="text-[12px] font-medium text-zinc-700 mt-0.5 truncate">
              {live ? "Tamil / Hindi / Eng" : "Self-check · No mic"}
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenVoice}
            aria-label={live ? "Open live Voice Check-In recorder" : "Start a spoken self-check"}
            className="w-11 h-11 rounded-full bg-[#18181B] text-white flex items-center justify-center shrink-0 hover:scale-105 active:scale-95 transition-transform shadow-sm cursor-pointer"
          >
            <Mic className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
