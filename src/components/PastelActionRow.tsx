"use client";

import React from "react";
import { Mic, Play } from "lucide-react";
import { GlossyLinkIcon, GlossyMicIcon, GlossyTreeIcon } from "./PastelIcons";

interface PastelActionRowProps {
  refresherTitle: string;
  refresherSubtitle: string;
  warmupTitle: string;
  warmupSubtitle: string;
  live:boolean;
  hiddenFilter: "all" | "dsa" | "german" | "comeback" | "quicksave" | "shield";
  searchQuery: string;
  onOpenRefresher: () => void;
  onOpenWarmup: () => void;
  onOpenVoice: () => void;
}

export function PastelActionRow({
  refresherTitle,
  refresherSubtitle,
  warmupTitle,
  warmupSubtitle,
  hiddenFilter, live,
  searchQuery,
  onOpenRefresher,
  onOpenWarmup,
  onOpenVoice,
}: PastelActionRowProps) {
  const q = searchQuery.trim().toLowerCase();
  const dim = (text: string, matchesFilter: boolean) => {
    if (q && !text.toLowerCase().includes(q)) return "opacity-70";
    
    return "opacity-100";
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {/* Soft Lavender Card: Binary Trees / Faded 60s Refresher */}
      <div
        className={`rounded-[24px] bg-[#E4EAFF] p-5 min-h-[164px] flex flex-col justify-between shadow-[0_8px_24px_rgba(24,24,27,0.06)] transition-all ${dim(
          `${refresherTitle} ${refresherSubtitle} refresher dsa`,
          hiddenFilter === "all" || hiddenFilter === "dsa" || hiddenFilter === "comeback"
        )}`}
      >
        <div className="flex items-start justify-between">
          <GlossyTreeIcon className="w-12 h-12 -mt-1 -ml-1" />
        </div>
        <div className="mt-4 flex items-end justify-between gap-2">
          <div className="min-w-0">
            <h2 className="text-[16px] font-bold tracking-tight text-[#10121B] truncate">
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
            className="w-11 h-11 rounded-full bg-[#10121B] text-white flex items-center justify-center shrink-0 hover:scale-105 active:scale-95 transition-transform shadow-sm cursor-pointer"
          >
            <Play className="w-4 h-4 fill-white ml-0.5" />
          </button>
        </div>
      </div>

      {/* Soft Periwinkle Card: Linked Lists / Rusty 5m Warmup */}
      <div
        className={`rounded-[24px] bg-[#DBF4FF] p-5 min-h-[164px] flex flex-col justify-between shadow-[0_8px_24px_rgba(24,24,27,0.06)] transition-all ${dim(
          `${warmupTitle} ${warmupSubtitle} warmup dsa`,
          hiddenFilter === "all" ||
            hiddenFilter === "dsa" ||
            hiddenFilter === "quicksave" ||
            hiddenFilter === "comeback"
        )}`}
      >
        <div className="flex items-start justify-between">
          <GlossyLinkIcon className="w-12 h-12 -mt-1 -ml-1" />
        </div>
        <div className="mt-4 flex items-end justify-between gap-2">
          <div className="min-w-0">
            <h2 className="text-[16px] font-bold tracking-tight text-[#10121B] truncate">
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
            className="w-11 h-11 rounded-full bg-[#10121B] text-white flex items-center justify-center shrink-0 hover:scale-105 active:scale-95 transition-transform shadow-sm cursor-pointer"
          >
            <Play className="w-4 h-4 fill-white ml-0.5" />
          </button>
        </div>
      </div>

      {/* Electric Lime Card: Voice Check-In (First on Mobile!) */}
      <div
        className={`order-first md:order-none rounded-[24px] bg-[#55E6DC] p-5 min-h-[164px] flex flex-col justify-between shadow-[0_8px_24px_rgba(24,24,27,0.06)] transition-all ${dim(
          "Voice Check-In Tamil Hindi Eng german voice",
          hiddenFilter === "all" || hiddenFilter === "german" || hiddenFilter === "comeback"
        )}`}
      >
        <div className="flex items-start justify-between">
          <GlossyMicIcon className="w-12 h-12 -mt-1 -ml-1" />
        </div>
        <div className="mt-4 flex items-end justify-between gap-2">
          <div className="min-w-0">
            <h2 className="text-[16px] font-bold tracking-tight text-[#10121B] truncate">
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
            className="w-11 h-11 rounded-full bg-[#10121B] text-white flex items-center justify-center shrink-0 hover:scale-105 active:scale-95 transition-transform shadow-sm cursor-pointer"
          >
            <Mic className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
