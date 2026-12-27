"use client";

import React from "react";
import { SlidersHorizontal, Sparkles } from "lucide-react";
import { CircularProgressRing } from "./PastelIcons";

interface ComebackFlowCardProps {
  solidPct: number;
  rustyPct: number;
  fadedPct: number;
  shieldedPct: number;
  isDemo: boolean;
  hasLiveScan: boolean;
  onOpenScan: () => void;
}

export function ComebackFlowCard({
  solidPct,
  rustyPct,
  fadedPct,
  shieldedPct,
  isDemo,
  hasLiveScan,
  onOpenScan,
}: ComebackFlowCardProps) {
  const totalBar = Math.max(1, solidPct + rustyPct + fadedPct + shieldedPct);
  const solidW = hasLiveScan || isDemo ? Math.round((solidPct / totalBar) * 100) : 34;
  const rustyW = hasLiveScan || isDemo ? Math.round((rustyPct / totalBar) * 100) : 33;
  const fadedW = hasLiveScan || isDemo ? Math.round((fadedPct / totalBar) * 100) : 33;

  return (
    <section className="rounded-[24px] bg-white border border-zinc-100 p-5 sm:p-6 shadow-[0_6px_26px_rgba(24,24,27,0.04)] flex flex-col justify-between gap-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="text-[17px] font-bold tracking-tight text-[#18181B]">
              Comeback Flow · Sarvam Prism
            </h2>
            {isDemo ? (
              <span className="px-2.5 py-0.5 rounded-full bg-[#ECE3FF] text-[#18181B] text-[10.5px] font-bold">
                Sample Showcase
              </span>
            ) : hasLiveScan ? (
              <span className="px-2.5 py-0.5 rounded-full bg-[#D9FA6D] text-[#18181B] text-[10.5px] font-bold">
                Live Prism Scan
              </span>
            ) : (
              <span className="px-2.5 py-0.5 rounded-full bg-zinc-100 text-zinc-600 text-[10.5px] font-semibold">
                Ready for Scan
              </span>
            )}
          </div>
          {!isDemo && !hasLiveScan && (
            <p className="text-xs text-zinc-500 mt-1">
              Run a 90-second memory scan to calibrate Solid, Rusty, and Faded recall states.
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={onOpenScan}
          aria-label="Open Sarvam Prism Memory Scan"
          title="Open Sarvam Prism Memory Scan"
          className="w-10 h-10 rounded-full border border-zinc-200 bg-white flex items-center justify-center text-zinc-700 hover:bg-zinc-50 transition-colors shrink-0 cursor-pointer"
        >
          <SlidersHorizontal className="w-4 h-4" />
        </button>
      </div>

      {/* Three Large SVG Radial Gauges Side by Side */}
      <div className="grid grid-cols-3 gap-3 sm:gap-5 py-1 place-items-center">
        <div className="flex flex-col items-center text-center">
          <CircularProgressRing
            value={solidPct}
            size={104}
            strokeWidth={9}
            color="#9CE840"
            trackColor="#F1F2F6"
            label={`${solidPct}%`}
            textClassName="text-[20px] font-extrabold text-[#18181B] -mt-3"
          />
          <span className="-mt-9 text-[12px] font-semibold text-zinc-500 pointer-events-none">
            Solid
          </span>
          <div className="h-6" />
        </div>

        <div className="flex flex-col items-center text-center">
          <CircularProgressRing
            value={rustyPct}
            size={104}
            strokeWidth={9}
            color="#E84C9A"
            trackColor="#F1F2F6"
            label={`${rustyPct}%`}
            textClassName="text-[20px] font-extrabold text-[#18181B] -mt-3"
          />
          <span className="-mt-9 text-[12px] font-semibold text-zinc-500 pointer-events-none">
            Rusty
          </span>
          <div className="h-6" />
        </div>

        <div className="flex flex-col items-center text-center">
          <CircularProgressRing
            value={fadedPct}
            size={104}
            strokeWidth={9}
            color="#A78BFA"
            trackColor="#F1F2F6"
            label={`${fadedPct}%`}
            textClassName="text-[20px] font-extrabold text-[#18181B] -mt-3"
          />
          <span className="-mt-9 text-[12px] font-semibold text-zinc-500 pointer-events-none">
            Faded
          </span>
          <div className="h-6" />
        </div>
      </div>

      {/* Horizontal Stacked Multi-Color Progress Bar */}
      <div>
        <div className="h-3.5 w-full rounded-full bg-[#F1F2F6] overflow-hidden flex gap-0.5 p-0.5">
          <div
            className="h-full rounded-l-full bg-[#9CE840] transition-all duration-700"
            style={{ width: `${solidW}%` }}
          />
          <div
            className="h-full bg-[#E84C9A] transition-all duration-700"
            style={{ width: `${rustyW}%` }}
          />
          <div
            className="h-full bg-[#A78BFA] transition-all duration-700"
            style={{ width: `${fadedW}%` }}
          />
          <div className="h-full flex-1 rounded-r-full bg-[#E4E4E7]" />
        </div>

        {/* 4-Dot Legend + Quick Scan CTA */}
        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 text-[11.5px] font-semibold text-zinc-600">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
            <span className="inline-flex items-center gap-1.5 tabular-nums">
              <span className="w-2.5 h-2.5 rounded-full bg-[#9CE840]" />
              Solid: {solidPct}%
            </span>
            <span className="inline-flex items-center gap-1.5 tabular-nums">
              <span className="w-2.5 h-2.5 rounded-full bg-[#E84C9A]" />
              Rusty: {rustyPct}%
            </span>
            <span className="inline-flex items-center gap-1.5 tabular-nums">
              <span className="w-2.5 h-2.5 rounded-full bg-[#A78BFA]" />
              Faded: {fadedPct}%
            </span>
            <span className="inline-flex items-center gap-1.5 tabular-nums">
              <span className="w-2.5 h-2.5 rounded-full bg-[#D4D4D8]" />
              Shielded: {shieldedPct}%
            </span>
          </div>

          <button
            type="button"
            onClick={onOpenScan}
            className="inline-flex items-center gap-1 text-[11.5px] font-bold text-[#18181B] hover:text-[#6D28D9] transition-colors cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#7C3AED]" />
            <span>Run Memory Scan</span>
          </button>
        </div>
      </div>
    </section>
  );
}
