"use client";

import { useId } from "react";

/** Ojos cerrados con pestañas: la cara de TINA. */
export function TinaEyes({ className = "w-full", color = "#262a4f" }: { className?: string; color?: string }) {
  const ojo = (
    <>
      <path d="M-31 17 Q0 -15 31 17" />
      <path d="M0 -4 L0 -21" />
      <path d="M-12 0 L-18 -15" />
      <path d="M12 0 L18 -15" />
      <path d="M-22 9 L-37 -4" />
      <path d="M22 9 L37 -4" />
    </>
  );
  return (
    <svg viewBox="0 0 180 54" className={className} fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" aria-hidden="true">
      <g transform="translate(46 30)">{ojo}</g>
      <g transform="translate(134 30)">{ojo}</g>
    </svg>
  );
}

function sid(id: string) {
  return id.replace(/[^a-zA-Z0-9_-]/g, "");
}

/** Orbe circular con borde degradado azul → violeta → rosa. */
export function TinaOrb({
  size,
  stroke = 7,
  ring = true,
  glow = true,
  className = "",
}: {
  size?: number;
  stroke?: number;
  ring?: boolean;
  glow?: boolean;
  className?: string;
}) {
  const id = sid(useId());
  const r = 150 - stroke / 2 - 1;
  return (
    <div className={`relative shrink-0 ${size ? "" : "h-full w-full"} ${className}`} style={size ? { width: size, height: size } : undefined}>
      {ring && (
        <div
          className="pointer-events-none absolute rounded-full border border-dashed border-[#dfe2f2]"
          style={{ inset: "-13%" }}
        />
      )}
      {glow && (
        <div
          className="pointer-events-none absolute inset-0 rounded-full"
          style={{ boxShadow: "0 20px 60px -10px rgba(124,108,240,0.35), 0 0 0 1px rgba(255,255,255,0.6)" }}
        />
      )}
      <svg viewBox="0 0 300 300" className="absolute inset-0 h-full w-full" aria-hidden="true">
        <defs>
          <linearGradient id={`b${id}`} x1="0.25" y1="0" x2="0.75" y2="1">
            <stop offset="0" stopColor="#5b6ef3" />
            <stop offset="0.45" stopColor="#8a66ea" />
            <stop offset="1" stopColor="#e05aa8" />
          </linearGradient>
          <radialGradient id={`f${id}`} cx="0.5" cy="0.48" r="0.55">
            <stop offset="0" stopColor="#e9e6fb" />
            <stop offset="0.55" stopColor="#f6f5fe" />
            <stop offset="1" stopColor="#ffffff" />
          </radialGradient>
        </defs>
        <circle cx="150" cy="150" r={r} fill={`url(#f${id})`} stroke={`url(#b${id})`} strokeWidth={stroke} />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <TinaEyes className="w-[64%]" />
      </div>
    </div>
  );
}

/** Logo pequeño de la marca. */
export function TinaLogoMark({ size = 36 }: { size?: number }) {
  const id = sid(useId());
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg viewBox="0 0 40 40" className="absolute inset-0 h-full w-full" aria-hidden="true">
        <defs>
          <linearGradient id={`l${id}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#7c6cf0" />
            <stop offset="1" stopColor="#e05aa8" />
          </linearGradient>
        </defs>
        <circle cx="20" cy="20" r="18.5" fill="#fbfaff" stroke={`url(#l${id})`} strokeWidth="1.5" />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <TinaEyes className="w-[58%]" color="#3c3f68" />
      </div>
    </div>
  );
}
