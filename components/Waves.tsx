"use client";

import { useEffect, useId, useRef } from "react";

const W = 1000;
const H = 140;
const LINEAS = 18;
const PASOS = 160;

interface Props {
  /** Centros (0-1) de los dos "nudos" de ondas, a cada lado del orbe. */
  nudos?: [number, number];
  /** Ancho (0-1) de cada nudo. */
  ancho?: number;
  /** 0 = reposo, 1 = escuchando/hablando. */
  intensidad?: number;
  className?: string;
}

function construir(t: number, amp: number, nudos: [number, number], ancho: number) {
  const ds: string[] = [];
  for (let i = 0; i < LINEAS; i++) {
    const u = i / (LINEAS - 1);
    const fase = u * 2.4;
    const k = 0.019 + u * 0.012;
    let d = "";
    for (let s = 0; s <= PASOS; s++) {
      const x = (s / PASOS) * W;
      const fx = x / W;
      const e1 = Math.exp(-(((fx - nudos[0]) / ancho) ** 2));
      const e2 = Math.exp(-(((fx - nudos[1]) / ancho) ** 2));
      // el nudo izquierdo "sube" hacia el orbe, el derecho baja suavemente
      const sesgo = (-e1 * 12 + e2 * 6) * amp;
      const env = (e1 + e2 * 0.9) * amp;
      const y =
        H / 2 +
        sesgo +
        env * (24 * Math.sin(k * x + fase + t) + 5 * Math.sin(k * 1.7 * x - fase - t * 1.4)) * (0.45 + 0.55 * Math.sin(u * Math.PI));
      d += `${s === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(2)}`;
    }
    ds.push(d);
  }
  return ds;
}

export function Waves({ nudos = [0.29, 0.72], ancho = 0.1, intensidad = 0, className = "" }: Props) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const refs = useRef<(SVGPathElement | null)[]>([]);
  const objetivo = useRef(intensidad);
  const [n0, n1] = nudos;
  objetivo.current = intensidad;

  useEffect(() => {
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    let t = 0;
    let amp = 0.75 + objetivo.current * 0.6;
    let raf = 0;
    let previo = performance.now();
    const pintar = () => {
      const ds = construir(t, amp, [n0, n1], ancho);
      ds.forEach((d, i) => refs.current[i]?.setAttribute("d", d));
    };
    if (reduce) {
      pintar();
      return;
    }
    const loop = (ahora: number) => {
      const dt = Math.min(0.05, (ahora - previo) / 1000);
      previo = ahora;
      const meta = 0.75 + objetivo.current * 0.65;
      amp += (meta - amp) * Math.min(1, dt * 3);
      t += dt * (0.55 + objetivo.current * 1.6);
      pintar();
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [n0, n1, ancho]);

  const inicial = construir(0, 0.75, nudos, ancho);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`w${id}`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2={W} y2="0">
          <stop offset="0" stopColor="#3ea6e6" />
          <stop offset="0.3" stopColor="#9a7cf0" />
          <stop offset="0.5" stopColor="#b98cec" />
          <stop offset="0.72" stopColor="#5fc0ee" />
          <stop offset="1" stopColor="#7466ef" />
        </linearGradient>
      </defs>
      <g stroke={`url(#w${id})`} fill="none" strokeWidth={0.9} opacity={0.75}>
        {inicial.map((d, i) => (
          <path
            key={i}
            ref={(el) => {
              refs.current[i] = el;
            }}
            d={d}
            vectorEffect="non-scaling-stroke"
            strokeOpacity={0.35 + (i % 5) * 0.12}
          />
        ))}
      </g>
    </svg>
  );
}
