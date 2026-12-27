"use client";

import React from "react";

export function BrandFlameLogo({ className = "w-7 h-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="hfBrand" x1="6" y1="4" x2="26" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#DDD6FE" />
          <stop offset="55%" stopColor="#A78BFA" />
          <stop offset="100%" stopColor="#7C3AED" />
        </linearGradient>
      </defs>
      <path
        d="M17.4 3.2c.4 3.9-2.2 6.2-4.6 8.3-2.5 2.1-4.8 4.4-4.8 8.3 0 4.9 3.7 8.9 8.4 8.9 4.8 0 8.6-3.8 8.6-8.6 0-3.4-1.7-6.4-4.1-8.5-.4 2.1-1.7 3.2-2.9 3.6.7-2.7.5-7.4-.6-12Z"
        fill="url(#hfBrand)"
      />
      <path
        d="M16.2 15.2c-2.2 1.8-3.4 3.7-3.4 6 0 2.2 1.7 4 3.8 4 2.2 0 3.8-1.7 3.8-3.9 0-2.1-1.4-4.1-4.2-6.1Z"
        fill="#F5F3FF"
        fillOpacity="0.88"
      />
    </svg>
  );
}

export function GlossyFlameIcon({
  className = "w-11 h-11",
  skin = "obsidian",
}: {
  className?: string;
  skin?: "obsidian" | "frostfall" | "solar";
}) {
  const palette =
    skin === "frostfall"
      ? ["#BAE6FD", "#38BDF8", "#4F46E5", "#E0F2FE"]
      : skin === "solar"
        ? ["#FDE68A", "#F59E0B", "#E11D48", "#FEF3C7"]
        : ["#FF9AD0", "#EC4899", "#BE185D", "#FFD5EB"];
  const gradId = `pinkFlame-${skin}`;
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={gradId} x1="12" y1="6" x2="36" y2="42" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={palette[0]} />
          <stop offset="55%" stopColor={palette[1]} />
          <stop offset="100%" stopColor={palette[2]} />
        </linearGradient>
      </defs>
      <path
        d="M25.5 6C26 11.8 22 15.4 18.6 18.5 15 21.8 12 25.2 12 30.8 12 37.8 17.5 43 24.2 43 31 43 36.5 37.5 36.5 30.5 36.5 25.3 33.7 21 30.3 17.8 29.8 20.6 27.9 22.3 26.2 22.9 27.1 19 27 11.8 25.5 6Z"
        fill={`url(#${gradId})`}
      />
      <path
        d="M24 23.5c-3 2.5-4.8 5.2-4.8 8.3 0 3.1 2.4 5.7 5.3 5.7 3 0 5.3-2.4 5.3-5.5 0-3-1.9-5.8-5.8-8.5Z"
        fill={palette[3]}
        fillOpacity="0.92"
      />
    </svg>
  );
}

export function GlossyChestIcon({ className = "w-10 h-10" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      <rect x="8" y="18" width="32" height="20" rx="5" fill="#F59E0B" />
      <path d="M8 20c0-5 5-9 16-9s16 4 16 9v3H8v-3Z" fill="#FBBF24" />
      <rect x="8" y="22" width="32" height="4" fill="#92400E" />
      <rect x="20" y="20" width="8" height="9" rx="2.5" fill="#FEF3C7" stroke="#92400E" strokeWidth="2" />
    </svg>
  );
}

export function GlossyCrownIcon({ className = "w-10 h-10" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      <path
        d="M8 34L11 16L19.5 24L24 12L28.5 24L37 16L40 34H8Z"
        fill="#FACC15"
        stroke="#B45309"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <rect x="9" y="34" width="30" height="5" rx="2.5" fill="#F59E0B" />
      <circle cx="24" cy="11" r="2.5" fill="#FEF08A" />
      <circle cx="11" cy="15" r="2" fill="#FEF08A" />
      <circle cx="37" cy="15" r="2" fill="#FEF08A" />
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
      <circle cx="28" cy="14" r="6" fill="#A78BFA" />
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
  color = "#9CE840",
  trackColor = "rgba(24,24,27,0.09)",
  label,
  textClassName = "text-[11px] font-bold text-[#18181B]",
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
    { pct: focusedPct / total, color: "#D9FA6D" },
    { pct: comebackPct / total, color: "#E84C9A" },
    { pct: shieldedPct / total, color: "#A78BFA" },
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
