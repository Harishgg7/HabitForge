"use client";

import React, { useState } from "react";
import { ArrowUpRight, CheckCircle2, ChevronDown, Circle } from "lucide-react";
import { DAILY_MISSIONS, DailyContractState } from "@/lib/forge-data";
import { GlossyChestIcon, SegmentedActivityRing } from "./PastelIcons";

interface RightActivityColumnProps {
  weeklyDurationLabel: string;
  xp: number;
  focusedShare: number;
  comebackShare: number;
  shieldedShare: number;
  examShield: boolean;
  isDemo: boolean;
  dailyContract: DailyContractState;
  bossClearedCount: number;
  onClaimChest: () => void;
  onExpandActivity: () => void;
  onToggleShield: () => void;
}

const ROADMAP_LABELS: Record<"D" | "W" | "M" | "Y", string[]> = {
  D: ["9a", "11a", "1p", "3p", "5p", "7p", "9p"],
  W: ["Mon", "Tue", "Wed", "Thr", "Fri", "Sat", "Sun"],
  M: ["W1", "W2", "W3", "W4", "W5", "W6", "W7"],
  Y: ["Q1", "Q2", "Q3", "Q4", "Q5", "Q6", "Q7"],
};

export function RightActivityColumn({
  weeklyDurationLabel,
  xp,
  focusedShare,
  comebackShare,
  shieldedShare,
  examShield,
  isDemo,
  dailyContract,
  bossClearedCount,
  onClaimChest,
  onExpandActivity,
  onToggleShield,
}: RightActivityColumnProps) {
  const [horizon, setHorizon] = useState<"D" | "W" | "M" | "Y">("W");
  const doneCount = dailyContract.completed.length;
  const allContractDone = DAILY_MISSIONS.every((m) => dailyContract.completed.includes(m.id));

  return (
    <div className="flex flex-col gap-4">
      {/* Dark Charcoal Last 7 days Card */}
      <div className="rounded-[24px] bg-[#18181B] text-white p-5 flex flex-col justify-between gap-4 shadow-[0_8px_24px_rgba(24,24,27,0.1)]">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-[14.5px] font-bold tracking-tight">Last 7 days</h2>
          <button
            type="button"
            onClick={onExpandActivity}
            className="inline-flex items-center gap-1 text-[11.5px] text-zinc-400 hover:text-zinc-200 cursor-pointer"
          >
            <span>Report</span>
            <ChevronDown className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="flex items-center justify-between gap-2">
          <p className="text-[28px] leading-none font-extrabold tracking-tight tabular-nums">
            {weeklyDurationLabel}
          </p>
          <button
            type="button"
            onClick={onExpandActivity}
            aria-label="Inspect activity summary and trophies"
            className="w-9 h-9 rounded-full bg-[#27272E] border border-white/10 flex items-center justify-center text-zinc-200 hover:bg-[#34343D] transition-colors cursor-pointer"
          >
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-4 pt-1">
          <SegmentedActivityRing
            xp={xp}
            focusedPct={focusedShare}
            comebackPct={comebackShare}
            shieldedPct={shieldedShare}
          />
          <div className="flex flex-col gap-2 text-[12px]">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#D9FA6D] shrink-0" />
              <div>
                <p className="text-zinc-300 font-medium leading-none">Practice</p>
                <p className="text-zinc-400 font-bold tabular-nums mt-0.5">{focusedShare}%</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#E84C9A] shrink-0" />
              <div>
                <p className="text-zinc-300 font-medium leading-none">Scans</p>
                <p className="text-zinc-400 font-bold tabular-nums mt-0.5">{comebackShare}%</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#A78BFA] shrink-0" />
              <div>
                <p className="text-zinc-300 font-medium leading-none">Shielded</p>
                <p className="text-zinc-400 font-bold tabular-nums mt-0.5">
                  {isDemo ? shieldedShare + "%" : examShield ? "On" : "Off"}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Daily Forge Contract & Chest Widget */}
      <div className="rounded-[24px] bg-white border border-zinc-100 p-4 sm:p-5 shadow-[0_6px_24px_rgba(24,24,27,0.04)] flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <GlossyChestIcon className="w-8 h-8 shrink-0" />
            <div>
              <h2 className="text-[14.5px] font-bold tracking-tight text-[#18181B]">
                Daily Forge Contract
              </h2>
              <p className="text-[11px] font-medium text-zinc-500">
                Complete all 3 for +50 XP & +1 Shield
              </p>
            </div>
          </div>
          <span className="px-2.5 py-0.5 rounded-full bg-[#ECE3FF] text-[#18181B] text-[11px] font-extrabold tabular-nums">
            {doneCount}/3
          </span>
        </div>

        <div className="space-y-1.5">
          {DAILY_MISSIONS.map((m) => {
            const done = dailyContract.completed.includes(m.id);
            return (
              <div
                key={m.id}
                className={`flex items-center gap-2.5 rounded-2xl px-3 py-2 text-xs font-semibold border transition-colors ${
                  done
                    ? "bg-[#D9FA6D]/40 border-[#9CE840] text-[#18181B]"
                    : "bg-zinc-50 border-zinc-100 text-zinc-600"
                }`}
              >
                {done ? (
                  <CheckCircle2 className="w-4 h-4 text-[#18181B] shrink-0" />
                ) : (
                  <Circle className="w-4 h-4 text-zinc-300 shrink-0" />
                )}
                <span className="truncate">{m.label}</span>
              </div>
            );
          })}
        </div>

        {allContractDone && (
          <button
            type="button"
            disabled={dailyContract.chestClaimed}
            onClick={onClaimChest}
            className={`w-full py-2.5 px-4 rounded-full text-xs font-extrabold transition-all cursor-pointer ${
              dailyContract.chestClaimed
                ? "bg-zinc-100 text-zinc-500 cursor-default"
                : "bg-[#18181B] text-[#D9FA6D] hover:scale-[1.01] shadow-md"
            }`}
          >
            {dailyContract.chestClaimed
              ? "Daily Chest Claimed ✓ (+50 XP & +1 Shield)"
              : "Claim Daily Chest (+50 XP & +1 Shield) →"}
          </button>
        )}
      </div>

      {/* Bottom Comeback Roadmap Widget */}
      <div className="rounded-[24px] bg-white border border-zinc-100 p-4 sm:p-5 shadow-[0_6px_24px_rgba(24,24,27,0.04)] flex flex-col justify-between gap-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-[14.5px] font-bold tracking-tight text-[#18181B]">Comeback Roadmap</h2>
          <div className="inline-flex items-center gap-0.5 rounded-full bg-[#F4F3F8] p-0.5">
            {(["D", "W", "M", "Y"] as const).map((step) => (
              <button
                key={step}
                type="button"
                onClick={() => setHorizon(step)}
                className={`w-6 h-6 rounded-full text-[11px] font-bold transition-colors cursor-pointer ${
                  horizon === step
                    ? "bg-[#ECE3FF] text-[#18181B]"
                    : "text-zinc-400 hover:text-zinc-700"
                }`}
              >
                {step}
              </button>
            ))}
          </div>
        </div>

        {/* Gantt-style Timeline Bars */}
        <div className="relative py-2 flex flex-col gap-3">
          {/* Row 1: Exam Shield Pause */}
          <div className="grid grid-cols-7 items-center">
            <button
              type="button"
              onClick={onToggleShield}
              className={`col-span-4 h-8 rounded-full px-3 flex items-center text-[11px] font-bold truncate transition-all cursor-pointer ${
                examShield || isDemo
                  ? "bg-[#F9A8D4]/75 text-[#18181B]"
                  : "bg-zinc-100 text-zinc-500 hover:bg-[#FFE2EC]"
              }`}
            >
              {examShield || isDemo ? "Exam Shield Pause" : "Tap to Pause for Life"}
            </button>
          </div>

          {/* Row 2: Comeback Reforge + Weekend Hatch */}
          <div className="grid grid-cols-7 items-center">
            <div className="col-start-2 col-span-6 h-8 rounded-full bg-[#D9FA6D] flex items-center overflow-hidden">
              <span className="px-3 text-[11px] font-bold text-[#18181B] whitespace-nowrap flex-1">
                {isDemo
                  ? "Comeback Reforge: 100%"
                  : bossClearedCount > 0
                    ? `Boss Crowned (${bossClearedCount}/2)`
                    : xp > 0
                      ? "Comeback Reforge: Active"
                      : "Ready to Reforge"}
              </span>
              <span className="h-full px-3 flex items-center text-[10.5px] font-semibold text-zinc-700 weekend-hatch bg-[#D9FA6D]/70 border-l border-white/40">
                Weekend
              </span>
            </div>
          </div>

          {/* Axis Labels */}
          <div className="grid grid-cols-7 text-center pt-1 border-t border-zinc-100">
            {ROADMAP_LABELS[horizon].map((lbl) => (
              <span key={lbl} className="text-[10.5px] font-medium text-zinc-400">
                {lbl}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
