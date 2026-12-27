"use client";

import React from "react";

export function KairoMark({ className = "w-8 h-8" }: { className?: string }) {
  return <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
    <path d="M27 9a12.5 12.5 0 1 1-10-5.45" stroke="#7382FF" strokeWidth="3.2" strokeLinecap="round" fill="none"/><path d="M9 22 22 9m-8 0h8v8" fill="none" stroke="#55E6DC" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>;
}

export function KairoCore() {
  return <svg viewBox="0 0 120 120" className="forge-fire" aria-hidden="true">
    <defs>
      <radialGradient id="kairoCore" cx="34%" cy="22%" r="80%">
        <stop stopColor="#E8FFFF"/><stop offset=".16" stopColor="#55E6DC"/>
        <stop offset=".58" stopColor="#5865FF"/><stop offset=".9" stopColor="#232B89"/><stop offset="1" stopColor="#688BFF"/>
      </radialGradient>
    </defs>
    <circle cx="60" cy="60" r="55" fill="none" stroke="#83BFFF" strokeWidth="2" strokeDasharray="1 6.2"/>
    <circle cx="60" cy="60" r="46" fill="url(#kairoCore)" stroke="#B8F6FF"/>
    <path d="M39 77 77 39M51 39h26v26" fill="none" stroke="white" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>;
}

export function GlossyFlameIcon({ className = "w-11 h-11" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="pinkFlame" x1="12" y1="6" x2="36" y2="42" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#94F9EC" />
          <stop offset="55%" stopColor="#2ECAC4" />
          <stop offset="100%" stopColor="#3352DF" />
        </linearGradient>
      </defs>
      <path
        d="M25.5 6C26 11.8 22 15.4 18.6 18.5 15 21.8 12 25.2 12 30.8 12 37.8 17.5 43 24.2 43 31 43 36.5 37.5 36.5 30.5 36.5 25.3 33.7 21 30.3 17.8 29.8 20.6 27.9 22.3 26.2 22.9 27.1 19 27 11.8 25.5 6Z"
        fill="url(#pinkFlame)"
      />
      <path
        d="M24 23.5c-3 2.5-4.8 5.2-4.8 8.3 0 3.1 2.4 5.7 5.3 5.7 3 0 5.3-2.4 5.3-5.5 0-3-1.9-5.8-5.8-8.5Z"
        fill="#CFFAFF"
        fillOpacity="0.9"
      />
    </svg>
  );
}

export function GlossyGemIcon({ className = "w-11 h-11" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="gemTop" x1="12" y1="8" x2="36" y2="38" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#93C5FD" />
          <stop offset="50%" stopColor="#60A5FA" />
          <stop offset="100%" stopColor="#3B82F6" />
        </linearGradient>
      </defs>
      <path d="M24 6L39 21L24 42L9 21L24 6Z" fill="url(#gemTop)" />
      <path d="M24 6L39 21H24V6Z" fill="#BFDBFE" fillOpacity="0.7" />
      <path d="M24 42L9 21H24V42Z" fill="#2563EB" fillOpacity="0.55" />
      <path d="M24 14L31 21L24 31L17 21L24 14Z" fill="#EFF6FF" fillOpacity="0.55" />
    </svg>
  );
}

export function GlossyTreeIcon({ className = "w-12 h-12" }: { className?: string }) {
  return (
    <svg viewBox="0 0 56 56" fill="none" className={className} aria-hidden="true">
      <path d="M28 16L17 31M28 16L39 31M17 31L11 43M17 31L23 43M39 31L33 43M39 31L45 43" stroke="#6366F1" strokeWidth="3.5" strokeLinecap="round" />
      <circle cx="28" cy="14" r="6" fill="#7382FF" />
      <circle cx="26.5" cy="12.5" r="2" fill="#EDE9FE" />
      <circle cx="17" cy="30" r="5.5" fill="#818CF8" />
      <circle cx="39" cy="30" r="5.5" fill="#818CF8" />
      <circle cx="11" cy="43" r="4" fill="#6366F1" />
      <circle cx="23" cy="43" r="4" fill="#6366F1" />
      <circle cx="33" cy="43" r="4" fill="#6366F1" />
      <circle cx="45" cy="43" r="4" fill="#6366F1" />
    </svg>
  );
}

export function GlossyLinkIcon({ className = "w-12 h-12" }: { className?: string }) {
  return (
    <svg viewBox="0 0 56 56" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="linkBlue" x1="10" y1="10" x2="46" y2="46" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#93C5FD" />
          <stop offset="100%" stopColor="#4F46E5" />
        </linearGradient>
      </defs>
      <rect x="24" y="10" width="22" height="14" rx="7" transform="rotate(-35 24 10)" stroke="url(#linkBlue)" strokeWidth="6" />
      <rect x="11" y="34" width="22" height="14" rx="7" transform="rotate(-35 11 34)" stroke="#6366F1" strokeWidth="6" />
      <path d="M23 33L33 23" stroke="#E0E7FF" strokeWidth="4.5" strokeLinecap="round" />
    </svg>
  );
}

export function GlossyMicIcon({ className = "w-12 h-12" }: { className?: string }) {
  return (
    <svg viewBox="0 0 56 56" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="micBody" x1="20" y1="10" x2="36" y2="34" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E0E7FF" />
          <stop offset="55%" stopColor="#A5B4FC" />
          <stop offset="100%" stopColor="#6366F1" />
        </linearGradient>
      </defs>
      <rect x="21" y="10" width="14" height="22" rx="7" fill="url(#micBody)" />
      <path d="M15 26c0 7.2 5.8 13 13 13s13-5.8 13-13" stroke="#6366F1" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M28 39v7M21 46h14" stroke="#4F46E5" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M11 21c-2 3-2 7 0 10M45 21c2 3 2 7 0 10" stroke="#818CF8" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

export function CircularProgressRing({
  value,
  size = 44,
  strokeWidth = 5,
  color = "#39CBBF",
  trackColor = "rgba(24,24,27,0.09)",
  label,
  textClassName = "text-[11px] font-bold text-[#10121B]",
}: {
  value: number;
  size?: number;
  strokeWidth?: number;
  color?: string;
  trackColor?: string;
  label?: string;
  textClassName?: string;
}) {
  const clamped = Math.max(0, Math.min(100, value));
  const r = (size - strokeWidth) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (clamped / 100) * circ;

  return (
    <div className="relative inline-flex items-center justify-center shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={trackColor}
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeDasharray={circ}
          strokeDashoffset={offset}
          style={{"--circumference":circ} as React.CSSProperties}
          strokeLinecap="round"
          className="forge-ring transition-all duration-700 ease-out"
        />
      </svg>
      {label !== undefined && (
        <span className={`absolute tabular-nums ${textClassName}`}>{label}</span>
      )}
    </div>
  );
}

export function SegmentedActivityRing({
  xp,
  focusedPct,
  comebackPct,
  shieldedPct,
}: {
  xp: number;
  focusedPct: number;
  comebackPct: number;
  shieldedPct: number;
}) {
  const size = 104;
  const strokeWidth = 10;
  const r = (size - strokeWidth) / 2;
  const circ = 2 * Math.PI * r;
  const gap = 8;
  const total = Math.max(1, focusedPct + comebackPct + shieldedPct);

  const segments = [
    { pct: focusedPct / total, color: "#55E6DC" },
    { pct: comebackPct / total, color: "#267ACC" },
    { pct: shieldedPct / total, color: "#7382FF" },
  ].filter((s) => s.pct > 0.01);

  let cumulative = 0;

  return (
    <div className="relative inline-flex items-center justify-center shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth={strokeWidth}
        />
        {segments.map((seg, idx) => {
          const arcLen = Math.max(0, seg.pct * circ - gap);
          const dashOffset = -cumulative * circ;
          cumulative += seg.pct;
          return (
            <circle
              key={idx}
              cx={size / 2}
              cy={size / 2}
              r={r}
              fill="none"
              stroke={seg.color}
              strokeWidth={strokeWidth}
              strokeDasharray={`${arcLen} ${circ}`}
              strokeDashoffset={dashOffset}
              strokeLinecap="round"
              className="transition-all duration-700"
            />
          );
        })}
      </svg>
      <div className="absolute flex flex-col items-center text-center leading-tight">
        <span className="text-[15px] font-extrabold text-white tabular-nums">
          {xp.toLocaleString()}
        </span>
        <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
          XP
        </span>
      </div>
    </div>
  );
}
