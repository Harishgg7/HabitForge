"use client";

import {practiceQuestions} from "@/lib/forge-data";
import React from "react";
import { BarChart3, ChevronDown, Code2, Flame, Mic, Shield } from "lucide-react";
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
  streak: number;
  streakDelta: string;
  xp: number;
  xpDelta: string;
  weekDays: WeekDayStat[];
  dsaPct: number;
  germanPct: number;
  examShield: boolean;
  onOpenDsaGoal: () => void;
  onOpenGermanGoal: () => void;
  onToggleShield: () => void;
}

export function LeftOverviewColumn({
  leftMode,
  onChangeLeftMode,
  streak,
  streakDelta,
  xp,
  xpDelta,
  weekDays,
  dsaPct,
  germanPct,
  examShield,
  onOpenDsaGoal,
  onOpenGermanGoal,
  onToggleShield,
}: LeftOverviewColumnProps) {
  const streakRing = Math.min(100, Math.round((streak / 14) * 100));
  const xpRing = Math.min(100, Math.round(((xp % 500) / 500) * 100) || (xp > 0 ? 35 : 0));

  return (
    <div className="bg-white rounded-[26px] p-3.5 sm:p-4 shadow-[0_6px_28px_rgba(24,24,27,0.06)] flex flex-col gap-3.5">
      {/* Pill Toggle Switch */}
      <div className="grid grid-cols-2 p-1 rounded-full bg-[#F4F3F8] border border-zinc-100">
        <button
          type="button"
          onClick={() => onChangeLeftMode("overview")}
          className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-full text-xs font-bold transition-all cursor-pointer ${
            leftMode === "overview"
              ? "bg-[#BBC6FF] text-[#10121B] shadow-xs"
              : "text-zinc-500 hover:text-zinc-800"
          }`}
        >
          <Flame className="w-3.5 h-3.5" />
          <span>Kairo Pulse</span>
        </button>
        <button
          type="button"
          onClick={() => onChangeLeftMode("decay")}
          className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-full text-xs font-bold transition-all cursor-pointer ${
            leftMode === "decay"
              ? "bg-[#BBC6FF] text-[#10121B] shadow-xs"
              : "text-zinc-500 hover:text-zinc-800"
          }`}
        >
          <BarChart3 className="w-3.5 h-3.5" />
          <span>Prism Decay</span>
        </button>
      </div>

      {/* 2-Column Mini Bento Row: Day Streak & Kairo XP */}
      <div className="grid grid-cols-2 gap-3">
        {/* Pink Day Streak */}
        <div className="rounded-[22px] bg-[#D4FAF5] p-3.5 flex flex-col justify-between min-h-[146px] relative">
          <div className="flex items-start justify-between gap-2">
            <GlossyFlameIcon className="w-10 h-10 -mt-0.5 -ml-0.5" />
            <span className="px-2 py-0.5 rounded-full bg-[#74D945] text-[#10121B] text-[10.5px] font-extrabold tabular-nums">
              {streakDelta}
            </span>
          </div>
          <div className="mt-2 flex items-end justify-between gap-1">
            <div>
              <p className="text-[11.5px] font-semibold text-zinc-600">Day Streak</p>
              <p className="text-[26px] leading-none font-extrabold text-[#10121B] tabular-nums mt-1">
                <span key={streak} className="forge-value inline-block">{streak}</span>
              </p>
            </div>
            <CircularProgressRing
              value={streakRing}
              size={34}
              strokeWidth={4}
              color="#10121B"
              trackColor="rgba(24,24,27,0.12)"
            />
          </div>
        </div>

        {/* Periwinkle Kairo XP */}
        <div className="rounded-[22px] bg-[#DBF4FF] p-3.5 flex flex-col justify-between min-h-[146px] relative">
          <div className="flex items-start justify-between gap-2">
            <GlossyGemIcon className="w-10 h-10 -mt-0.5 -ml-0.5" />
            <span className="px-2 py-0.5 rounded-full bg-[#10121B] text-white text-[10.5px] font-extrabold tabular-nums">
              {xpDelta}
            </span>
          </div>
          <div className="mt-2 flex items-end justify-between gap-1">
            <div>
              <p className="text-[11.5px] font-semibold text-zinc-600">Kairo XP</p>
              <p className="text-[24px] leading-none font-extrabold text-[#10121B] tabular-nums mt-1">
                <span key={xp} className="forge-value inline-block">{xp.toLocaleString()}</span>
              </p>
            </div>
            <CircularProgressRing
              value={xpRing}
              size={34}
              strokeWidth={4}
              color="#10121B"
              trackColor="rgba(24,24,27,0.12)"
            />
          </div>
        </div>
      </div>

      {/* Dark Charcoal This week · XP Card */}
      <div className="rounded-[24px] bg-[#10121B] text-white p-4">
        <div className="flex items-center justify-between gap-2 mb-3.5">
          <h2 className="text-[14px] font-bold tracking-tight">This week · XP</h2>
          <button
            type="button"
            onClick={onToggleShield}
            className="inline-flex items-center gap-1 text-[11.5px] font-medium text-zinc-400 hover:text-zinc-200 cursor-pointer"
          >
            <span>{examShield ? "Shielded" : "Pause streak"}</span>
            <ChevronDown className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-7 gap-1.5 text-center">
          {weekDays.map((item) => {
            const bgClass =
              item.tone === "lime"
                ? "bg-[#39CBBF] text-[#10121B]"
                : item.tone === "pink"
                  ? "bg-[#66BFFF] text-[#10121B]"
                  : item.tone === "shield"
                    ? "bg-[#5865FF] text-white ring-2 ring-[#5865FF]/40 shadow-[0_0_16px_rgba(79,139,255,0.6)]"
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
            <div className="w-10 h-10 rounded-full bg-[#F4F4F5] flex items-center justify-center text-[#10121B] shrink-0">
              <Code2 className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-[13.5px] font-bold text-[#10121B] truncate">DSA Mastery</p>
              <p className="text-[11.5px] text-zinc-500 tabular-nums">{practiceQuestions("dsa").length} questions · 30 XP each</p>
            </div>
          </div>
          <CircularProgressRing value={dsaPct} size={42} strokeWidth={4.5} color="#39CBBF" label={`${dsaPct}%`} />
        </button>

        <button
          type="button"
          onClick={onOpenGermanGoal}
          className="w-full rounded-[20px] bg-white border border-zinc-100 px-3.5 py-3 shadow-[0_2px_12px_rgba(24,24,27,0.04)] hover:shadow-[0_6px_18px_rgba(24,24,27,0.08)] transition-all flex items-center justify-between gap-3 text-left cursor-pointer"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-full bg-[#F4F4F5] flex items-center justify-center text-[#10121B] shrink-0">
              <Mic className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-[13.5px] font-bold text-[#10121B] truncate">German Voice</p>
              <p className="text-[11.5px] text-zinc-500 tabular-nums">{practiceQuestions("german").length} questions · 30 XP each</p>
            </div>
          </div>
          <CircularProgressRing value={germanPct} size={42} strokeWidth={4.5} color="#267ACC" label={`${germanPct}%`} />
        </button>
      </div>
    </div>
  );
}
