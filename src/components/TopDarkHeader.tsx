"use client";

import React from "react";
import {
  Bell,
  Code2,
  Flame,
  Home,
  LayoutGrid,
  Mic,
  Rocket,
  RotateCcw,
  Search,
  Shield,
  SlidersHorizontal,
  Sparkles,
  Star,
  Timer,
  Users,
  Volume2,
  VolumeX,
} from "lucide-react";
import { ForgeSkinId, getLevelInfo } from "@/lib/forge-data";
import { BrandFlameLogo } from "./PastelIcons";

export type NavTab = "home" | "comeback" | "squad" | "voice" | "shield";
export type FilterPill = "all" | "dsa" | "german" | "comeback" | "quicksave" | "shield";

interface TopDarkHeaderProps {
  activeNav: NavTab;
  onSelectNav: (nav: NavTab) => void;
  activeFilter: FilterPill;
  onSelectFilter: (filter: FilterPill) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  demoShowcase: boolean;
  onToggleDemoShowcase: () => void;
  examShield: boolean;
  quickSave5m: boolean;
  hasUnreadScan: boolean;
  apiConfigured: boolean | null;
  xp: number;
  soundEnabled: boolean;
  activeSkin: ForgeSkinId;
  onToggleSound: () => void;
  onOpenNotifications: () => void;
  onOpenProfile: () => void;
}

const NAV_ITEMS: Array<{ id: NavTab; label: string; Icon: React.ComponentType<{ className?: string }> }> = [
  { id: "home", label: "Home", Icon: Home },
  { id: "comeback", label: "Comeback", Icon: RotateCcw },
  { id: "squad", label: "Squad", Icon: Users },
  { id: "voice", label: "Voice", Icon: Mic },
  { id: "shield", label: "Shield", Icon: Shield },
];

export function TopDarkHeader({
  activeNav,
  onSelectNav,
  activeFilter,
  onSelectFilter,
  searchQuery,
  onSearchChange,
  demoShowcase,
  onToggleDemoShowcase,
  examShield,
  quickSave5m,
  hasUnreadScan,
  apiConfigured,
  xp,
  soundEnabled,
  activeSkin,
  onToggleSound,
  onOpenNotifications,
  onOpenProfile,
}: TopDarkHeaderProps) {
  const levelInfo = getLevelInfo(xp);

  return (
    <header
      data-skin={activeSkin}
      className="forge-header bg-[#1E1E22] text-white px-4 sm:px-7 pt-5 pb-20 lg:pb-24 rounded-t-[28px]"
    >
      {/* Row 1: Brand, Center Pill Nav, Right Controls */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => onSelectNav("home")}
          className="flex items-center gap-2.5 text-left group cursor-pointer focus:outline-none"
        >
          <BrandFlameLogo className="w-8 h-8 transition-transform group-hover:scale-105" />
          <span className="text-[21px] font-extrabold tracking-tight text-white">HabitForge</span>
        </button>

        {/* Desktop Pill Nav */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-1 rounded-full bg-[#27272C] border border-white/[0.06] p-1"
        >
          {NAV_ITEMS.map(({ id, label, Icon }) => {
            const active = activeNav === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectNav(id)}
                className={`flex items-center gap-2 px-3 py-2 rounded-full text-[13px] font-semibold transition-all cursor-pointer ${
                  active
                    ? "bg-[#3A3A42] text-white shadow-sm"
                    : "text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.04]"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenProfile}
            className="hidden sm:inline-flex items-center gap-1.5 h-10 px-3 rounded-full bg-[#27272C] border border-white/[0.08] text-xs font-bold text-zinc-200 hover:bg-[#32323A] transition-colors cursor-pointer"
            title={`${levelInfo.xpToNext} XP to ${levelInfo.nextTitle}`}
          >
            <span className="px-1.5 py-0.5 rounded-full bg-[#D9FA6D] text-[#18181B] text-[10.5px] font-extrabold tabular-nums">
              Lv.{levelInfo.level}
            </span>
            <span className="hidden md:inline text-zinc-200">{levelInfo.title}</span>
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? "Mute forge sound effects" : "Enable forge sound effects"}
            title={soundEnabled ? "Sound FX On" : "Sound FX Muted"}
            className="w-10 h-10 rounded-full bg-[#27272C] border border-white/[0.08] flex items-center justify-center text-zinc-300 hover:bg-[#32323A] transition-colors cursor-pointer"
          >
            {soundEnabled ? <Volume2 className="w-4 h-4 text-[#D9FA6D]" /> : <VolumeX className="w-4 h-4 text-zinc-500" />}
          </button>

          <button
            type="button"
            onClick={onToggleDemoShowcase}
            title={demoShowcase ? "Switch to Live User Progress" : "Preview Populated Demo Showcase"}
            aria-pressed={demoShowcase}
            className={`h-10 px-3 rounded-full border flex items-center gap-2 text-xs font-semibold transition-all cursor-pointer ${
              demoShowcase
                ? "bg-[#D9FA6D] text-[#18181B] border-[#D9FA6D]"
                : "bg-[#27272C] text-zinc-300 border-white/[0.08] hover:bg-[#32323A]"
            }`}
          >
            <LayoutGrid className="w-4 h-4" />
            <span className="hidden xl:inline">{demoShowcase ? "Demo Showcase" : "My progress"}</span>
          </button>

          <button
            type="button"
            onClick={onOpenNotifications}
            aria-label="Comeback alerts and API status"
            className="relative w-10 h-10 rounded-full bg-[#27272C] border border-white/[0.08] flex items-center justify-center text-zinc-300 hover:bg-[#32323A] transition-colors cursor-pointer"
          >
            <Bell className="w-4 h-4" />
            {hasUnreadScan && (
              <span className="absolute top-2 right-2.5 w-2 h-2 rounded-full bg-[#FF6B57] ring-2 ring-[#1E1E22]" />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenProfile}
            aria-label="Open learner profile and achievements"
            className="w-10 h-10 rounded-full bg-gradient-to-br from-[#A78BFA] to-[#4F8BFF] p-0.5 shadow-sm hover:scale-105 transition-transform cursor-pointer"
          >
            <span className="w-full h-full rounded-full bg-[#27272C] flex items-center justify-center text-sm font-bold text-white">
              H
            </span>
          </button>
        </div>
      </div>

      {/* Row 2: Greeting + Search & Filter */}
      <div className="mt-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-[26px] sm:text-[31px] font-bold tracking-tight text-white">
            Your practice
          </h1>

          {demoShowcase && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#D9FA6D]/15 border border-[#D9FA6D]/40 text-[#D9FA6D] text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              Sample Showcase
            </span>
          )}
          {examShield && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#4F8BFF]/20 border border-[#4F8BFF]/40 text-[#93C5FD] text-xs font-semibold">
              <Shield className="w-3.5 h-3.5" />
              Exam Shield Active
            </span>
          )}
          {quickSave5m && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#9CE840]/20 border border-[#9CE840]/40 text-[#D9FA6D] text-xs font-semibold">
              <Flame className="w-3.5 h-3.5" />
              5m Quick Save
            </span>
          )}
          {apiConfigured !== null && (
            <span
              className={`hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
                apiConfigured
                  ? "bg-emerald-500/10 border-emerald-400/30 text-emerald-300"
                  : "bg-zinc-800 border-white/10 text-zinc-400"
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  apiConfigured ? "bg-emerald-400" : "bg-zinc-500"
                }`}
              />
              {apiConfigured ? "Sarvam Live Ready" : "Free practice"}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2.5 w-full md:w-auto">
          <label className="relative flex-1 md:w-64">
            <span className="sr-only">Search topics or quests</span>
            <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search"
              className="w-full h-10 pl-10 pr-4 rounded-full bg-[#27272C] border border-white/[0.06] text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#A78BFA]"
            />
          </label>
          <button
            type="button"
            onClick={onToggleDemoShowcase}
            title="Toggle Demo Showcase / Filter options"
            aria-label="Toggle Demo Showcase"
            className="w-10 h-10 shrink-0 rounded-full bg-[#27272C] border border-white/[0.06] flex items-center justify-center text-zinc-300 hover:bg-[#32323A] transition-colors cursor-pointer"
          >
            <SlidersHorizontal className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Row 3: Scrollable Filter Pills */}
      <div className="mt-4 flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        <button
          type="button"
          onClick={() => onSelectNav("home")}
          className={`shrink-0 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
            activeFilter === "all"
              ? "bg-[#3A3A42] text-white border border-white/15"
              : "bg-[#27272C] text-zinc-300 border border-white/[0.05] hover:bg-[#303038]"
          }`}
        >
          <Star className="w-3.5 h-3.5 text-[#FACC15] fill-[#FACC15]" />
          Topics
        </button>

        <button
          type="button"
          onClick={() => onSelectFilter("dsa")}
          className={`shrink-0 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
            activeFilter === "dsa"
              ? "bg-[#ECE3FF] text-[#18181B]"
              : "bg-[#27272C] text-zinc-300 border border-white/[0.05] hover:bg-[#303038]"
          }`}
        >
          <Code2 className="w-3.5 h-3.5 text-zinc-400" />
          DSA
        </button>

        <button
          type="button"
          onClick={() => onSelectFilter("german")}
          className={`shrink-0 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
            activeFilter === "german"
              ? "bg-[#FFE2EC] text-[#18181B]"
              : "bg-[#27272C] text-zinc-300 border border-white/[0.05] hover:bg-[#303038]"
          }`}
        >
          <span className="inline-flex flex-col w-3.5 h-2.5 rounded-[2px] overflow-hidden" aria-hidden="true">
            <span className="h-1/3 bg-[#18181B]" />
            <span className="h-1/3 bg-[#EF4444]" />
            <span className="h-1/3 bg-[#FACC15]" />
          </span>
          German
        </button>

        <button
          type="button"
          onClick={() => onSelectFilter("comeback")}
          className={`shrink-0 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
            activeFilter === "comeback"
              ? "bg-[#D9FA6D] text-[#18181B]"
              : "bg-[#27272C] text-zinc-300 border border-white/[0.05] hover:bg-[#303038]"
          }`}
        >
          <Rocket className="w-3.5 h-3.5 text-[#A78BFA]" />
          Memory scan
        </button>

        <button
          type="button"
          onClick={() => onSelectFilter("quicksave")}
          className={`shrink-0 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
            quickSave5m || activeFilter === "quicksave"
              ? "bg-[#D9FA6D] text-[#18181B]"
              : "bg-[#27272C] text-zinc-300 border border-white/[0.05] hover:bg-[#303038]"
          }`}
        >
          <Timer className="w-3.5 h-3.5" />
          5m Quick Save
        </button>

        <button
          type="button"
          onClick={() => onSelectFilter("shield")}
          className={`shrink-0 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
            examShield || activeFilter === "shield"
              ? "bg-[#4F8BFF] text-white"
              : "bg-[#27272C] text-zinc-300 border border-white/[0.05] hover:bg-[#303038]"
          }`}
        >
          <Shield className="w-3.5 h-3.5" />
          Exam Shield
        </button>
      </div>
    </header>
  );
}
