"use client";

import React from "react";
import { BarChart3, ChevronDown, Code2, Flame, Mic, Shield, Sparkles, Star } from "lucide-react";
import {
  ForgeSkinId,
  ForgeState,
  getLevelInfo,
  getTopicHeat,
  QUEST_BANK,
} from "@/lib/forge-data";
import { CircularProgressRing, GlossyFlameIcon, GlossyGemIcon } from "./PastelIcons";

export interface WeekDayStat {
  day: string;
  xp: number;
  tone: "lime" | "pink" | "shield" | "empty";
  shielded: boolean;
}

interface LeftOverviewColumnProps {
  leftMode: "overview" | "decay";
  onChangeLeftMode: (mode: "overview" | "decay") => void;
  state: ForgeState;
  streak: number;
  streakDelta: string;
  xp: number;
  xpDelta: string;
  weekDays: WeekDayStat[];
  dsaPct: number;
  germanPct: number;
  examShield: boolean;
  activeSkin: ForgeSkinId;
  onOpenDsaGoal: () => void;
  onOpenGermanGoal: () => void;
  onToggleShield: () => void;
  onReforgeTopic: (topicId: string) => void;
  onOpenScan: () => void;
}

export function LeftOverviewColumn({
  leftMode,
  onChangeLeftMode,
  state,
  streak,
  streakDelta,
  xp,
  xpDelta,
  weekDays,
  dsaPct,
  germanPct,
  examShield,
  activeSkin,
  onOpenDsaGoal,
  onOpenGermanGoal,
  onToggleShield,
  onReforgeTopic,
  onOpenScan,
}: LeftOverviewColumnProps) {
  const streakRing = Math.min(100, Math.round((streak / 14) * 100));
  const levelInfo = getLevelInfo(xp);
  const allTopics = Object.values(QUEST_BANK);

  return (
    <div className="bg-white rounded-[26px] p-3.5 sm:p-4 shadow-[0_6px_28px_rgba(24,24,27,0.06)] flex flex-col gap-3.5">
      {/* Pill Toggle Switch */}
      <div className="grid grid-cols-2 p-1 rounded-full bg-[#F4F3F8] border border-zinc-100">
        <button
          type="button"
          onClick={() => onChangeLeftMode("overview")}
          className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-full text-xs font-bold transition-all cursor-pointer ${
            leftMode === "overview"
              ? "bg-[#D6C6FF] text-[#18181B] shadow-xs"
              : "text-zinc-500 hover:text-zinc-800"
          }`}
        >
          <Flame className="w-3.5 h-3.5" />
          <span>Forge Overview</span>
        </button>
        <button
          type="button"
          onClick={() => onChangeLeftMode("decay")}
          className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-full text-xs font-bold transition-all cursor-pointer ${
            leftMode === "decay"
              ? "bg-[#D6C6FF] text-[#18181B] shadow-xs"
              : "text-zinc-500 hover:text-zinc-800"
          }`}
        >
          <BarChart3 className="w-3.5 h-3.5" />
          <span>Heat Radar</span>
        </button>
      </div>

      {leftMode === "decay" ? (
        <div className="space-y-2.5">
          <div className="rounded-[20px] bg-[#18181B] text-white p-3.5 flex items-center justify-between gap-2">
            <div>
              <p className="text-xs font-bold text-[#D9FA6D]">Memory Heat & Reforge</p>
              <p className="text-[11px] text-zinc-400 mt-0.5">
                Cooling topics earn +25 Comeback Bonus XP.
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenScan}
              className="px-3 py-1.5 rounded-full bg-[#D9FA6D] text-[#18181B] text-[11px] font-extrabold shrink-0 cursor-pointer hover:brightness-95"
            >
              Prism Scan
            </button>
          </div>

          <div className="space-y-2">
            {allTopics.map((topic) => {
              const heatInfo = getTopicHeat(state, topic.id);
              const barColor =
                heatInfo.status === "hot"
                  ? "bg-[#9CE840]"
                  : heatInfo.status === "cooling"
                    ? "bg-amber-400"
                    : heatInfo.status === "cold"
                      ? "bg-[#E84C9A]"
                      : "bg-zinc-300";

              return (
                <div
                  key={topic.id}
                  className="rounded-2xl border border-zinc-100 bg-zinc-50/80 p-3 flex flex-col gap-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#18181B] truncate">{topic.title}</p>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span className="inline-flex items-center gap-0.5 text-[10px] text-amber-500">
                          {[1, 2, 3].map((s) => (
                            <Star
                              key={s}
                              className={`w-2.5 h-2.5 ${
                                s <= heatInfo.tier ? "fill-amber-400 text-amber-400" : "text-zinc-300"
                              }`}
                            />
                          ))}
                        </span>
                        <span
                          className={`text-[10.5px] font-bold ${
                            heatInfo.needsReforge
                              ? "text-[#9D174D]"
                              : heatInfo.status === "hot"
                                ? "text-emerald-700"
                                : "text-zinc-500"
                          }`}
                        >
                          {heatInfo.label}
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onReforgeTopic(topic.id)}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-bold shrink-0 cursor-pointer transition-colors ${
                        heatInfo.needsReforge
                          ? "bg-[#FFE2EC] text-[#9D174D] hover:bg-[#F9A8D4]"
                          : "bg-[#18181B] text-white hover:bg-zinc-700"
                      }`}
                    >
                      {heatInfo.needsReforge ? "Reforge 2×" : heatInfo.tier > 0 ? "Train" : "Forge"}
                    </button>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-zinc-200 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                      style={{ width: `${heatInfo.heat}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <>
          {/* 2-Column Mini Bento Row: Day Streak & Forge XP */}
          <div className="grid grid-cols-2 gap-3">
            {/* Pink Day Streak */}
            <div className="rounded-[22px] bg-[#FFE2EC] p-3.5 flex flex-col justify-between min-h-[146px] relative">
              <div className="flex items-start justify-between gap-2">
                <GlossyFlameIcon skin={activeSkin} className="w-10 h-10 -mt-0.5 -ml-0.5" />
                <span className="px-2 py-0.5 rounded-full bg-[#74D945] text-[#18181B] text-[10.5px] font-extrabold tabular-nums">
                  {streakDelta}
                </span>
              </div>
              <div className="mt-2 flex items-end justify-between gap-1">
                <div>
                  <p className="text-[11.5px] font-semibold text-zinc-600">Day Streak</p>
                  <p className="text-[26px] leading-none font-extrabold text-[#18181B] tabular-nums mt-1">
                    <span key={streak} className="forge-value inline-block">{streak}</span>
                  </p>
                </div>
                <CircularProgressRing
                  value={streakRing}
                  size={34}
                  strokeWidth={4}
                  color="#18181B"
                  trackColor="rgba(24,24,27,0.12)"
                />
              </div>
            </div>

            {/* Periwinkle Forge XP */}
            <div className="rounded-[22px] bg-[#DFEAFF] p-3.5 flex flex-col justify-between min-h-[146px] relative">
              <div className="flex items-start justify-between gap-2">
                <GlossyGemIcon className="w-10 h-10 -mt-0.5 -ml-0.5" />
                <span className="px-2 py-0.5 rounded-full bg-[#18181B] text-white text-[10.5px] font-extrabold tabular-nums">
                  {xpDelta}
                </span>
              </div>
              <div className="mt-2 space-y-1">
                <p className="text-[11px] font-bold text-[#1D4ED8] leading-tight">{levelInfo.title}</p>
                <div className="flex items-end justify-between gap-1">
                  <div className="min-w-0">
                    <p className="text-[24px] leading-none font-extrabold text-[#18181B] tabular-nums">
                      <span key={xp} className="forge-value inline-block">{xp.toLocaleString()}</span>
                    </p>
                    <p className="text-[10px] font-semibold text-zinc-600 mt-1 tabular-nums">
                      {levelInfo.xpToNext} XP to next
                    </p>
                  </div>
                  <CircularProgressRing
                    value={levelInfo.pct}
                    size={34}
                    strokeWidth={4}
                    color="#18181B"
                    trackColor="rgba(24,24,27,0.12)"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Dark Charcoal This week · XP Card */}
          <div className="rounded-[24px] bg-[#18181B] text-white p-4">
            <div className="flex items-center justify-between gap-2 mb-3.5">
              <h2 className="text-[14px] font-bold tracking-tight">This week · XP</h2>
              <button
                type="button"
                onClick={onToggleShield}
                className="inline-flex items-center gap-1 text-[11.5px] font-medium text-zinc-400 hover:text-zinc-200 cursor-pointer"
              >
                <Sparkles className="w-3 h-3 text-[#4F8BFF]" />
                <span>{examShield ? "Shielded" : `${state.shieldCharges ?? 1} Shield`}</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-7 gap-1.5 text-center">
              {weekDays.map((item) => {
                const bgClass =
                  item.tone === "lime"
                    ? "bg-[#9CE840] text-[#18181B]"
                    : item.tone === "pink"
                      ? "bg-[#F472B6] text-[#18181B]"
                      : item.tone === "shield"
                        ? "bg-[#4F8BFF] text-white ring-2 ring-[#4F8BFF]/40 shadow-[0_0_16px_rgba(79,139,255,0.6)]"
                        : "bg-[#25252A] text-zinc-500 border border-white/10";
                return (
                  <div key={item.day} className="flex flex-col items-center gap-1.5">
                    <span className="text-[10.5px] font-medium text-zinc-400">{item.day}</span>
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${bgClass}`}
                    >
                      {item.tone === "shield" ? (
                        <Shield className="w-3.5 h-3.5 fill-current" />
                      ) : item.tone === "empty" ? (
                        <span className="w-2 h-2 rounded-full border border-zinc-500" />
                      ) : (
                        <Flame className="w-3.5 h-3.5 fill-current" />
                      )}
                    </div>
                    <span className="text-[10px] font-semibold text-zinc-400 tabular-nums">
                      {item.tone === "shield" ? "Shield" : item.xp}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Two Compact White Goal Rows */}
          <div className="flex flex-col gap-2.5">
            <button
              type="button"
              onClick={onOpenDsaGoal}
              className="w-full rounded-[20px] bg-white border border-zinc-100 px-3.5 py-3 shadow-[0_2px_12px_rgba(24,24,27,0.04)] hover:shadow-[0_6px_18px_rgba(24,24,27,0.08)] transition-all flex items-center justify-between gap-3 text-left cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-full bg-[#F4F4F5] flex items-center justify-center text-[#18181B] shrink-0">
                  <Code2 className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-[13.5px] font-bold text-[#18181B] truncate">DSA Mastery</p>
                  <p className="text-[11.5px] text-zinc-500 tabular-nums">3 topics · 3-stage trails</p>
                </div>
              </div>
              <CircularProgressRing value={dsaPct} size={42} strokeWidth={4.5} color="#9CE840" label={`${dsaPct}%`} />
            </button>

            <button
              type="button"
              onClick={onOpenGermanGoal}
              className="w-full rounded-[20px] bg-white border border-zinc-100 px-3.5 py-3 shadow-[0_2px_12px_rgba(24,24,27,0.04)] hover:shadow-[0_6px_18px_rgba(24,24,27,0.08)] transition-all flex items-center justify-between gap-3 text-left cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-full bg-[#F4F4F5] flex items-center justify-center text-[#18181B] shrink-0">
                  <Mic className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-[13.5px] font-bold text-[#18181B] truncate">German Voice</p>
                  <p className="text-[11.5px] text-zinc-500 tabular-nums">3 topics · 3-stage trails</p>
                </div>
              </div>
              <CircularProgressRing value={germanPct} size={42} strokeWidth={4.5} color="#E84C9A" label={`${germanPct}%`} />
            </button>
          </div>
        </>
      )}
    </div>
  );
}
