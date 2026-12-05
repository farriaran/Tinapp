"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Icon } from "./Icon";
import { MoodFace, colorAnimo } from "./MoodFace";
import { HOY, fechaCorta, type Mensaje, type ReporteDiario, type Tramite } from "@/lib/data";

export function Puntitos({ activo = false }: { activo?: boolean }) {
  const colores = ["#22b8cf", "#22b8cf", "#7c6cf0"];
  return (
    <div className="flex items-center gap-1.5" aria-label={activo ? "TINA está escribiendo" : undefined}>
      {colores.map((c, i) => (
        <span
          key={i}
          className={`h-[7px] w-[7px] rounded-full ${activo ? "tina-dot" : ""}`}
          style={{ background: c, animationDelay: `${i * 0.18}s`, opacity: activo ? undefined : 0.9 }}
        />
      ))}
    </div>
  );
}

export function LiveChatCard({ mensajes, pensando, className = "" }: { mensajes: Mensaje[]; pensando: boolean; className?: string }) {
  const [abierto, setAbierto] = useState(true);
  const lista = useRef<HTMLDivElement>(null);
  useEffect(() => {
    lista.current?.scrollTo({ top: lista.current.scrollHeight, behavior: "smooth" });
  }, [mensajes.length, pensando]);

  return (
    <section className={`card flex min-h-0 flex-col px-5 pb-5 pt-5 ${className}`} aria-label="Conversación en vivo">
      <button onClick={() => setAbierto((v) => !v)} className="flex items-center justify-between text-left" aria-expanded={abierto}>
        <h2 className="label">Conversación en vivo</h2>
        <Icon name="chevronDown" className={`h-4 w-4 text-tina-soft transition-transform ${abierto ? "" : "-rotate-90"}`} />
      </button>
      {abierto && (
        <>
          <div ref={lista} className="scroll-fino mt-4 flex min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto pr-0.5" aria-live="polite">
            {mensajes.map((m) => (
              <div key={m.id} className="rounded-2xl bg-[#f3f2fd] px-4 pb-3 pt-2.5">
                <div className="flex items-center justify-between">
                  <span className={`text-[11px] font-semibold uppercase tracking-[0.16em] ${m.autor === "TINA" ? "text-tina-cyan" : "text-tina-violet"}`}>
                    {m.nombre}
                  </span>
                  <span className="text-[11.5px] text-tina-soft">{m.hora}</span>
                </div>
                <p className="mt-1 text-[15px] leading-[1.45] text-tina-ink">{m.texto}</p>
              </div>
            ))}
          </div>
          <div className="mt-4 pl-1">
            <Puntitos activo={pensando} />
          </div>
        </>
      )}
    </section>
  );
}

export function MoodCard({ reportes, className = "" }: { reportes: ReporteDiario[]; className?: string }) {
  const semana = [...reportes].slice(0, 5).reverse();
  return (
    <section className={`card px-5 pb-4 pt-5 ${className}`} aria-label="Ánimo de Tomi esta semana">
      <div className="flex items-baseline justify-between">
        <h2 className="label">Ánimo de Tomi</h2>
        <span className="text-[12.5px] tracking-[0.12em] text-tina-ink/70">esta semana</span>
      </div>
      <ul className="mt-4 grid grid-cols-5 gap-1">
        {semana.map((r) => {
          const hoy = r.fecha === HOY;
          const color = hoy ? colorAnimo(r.animo) : undefined;
          return (
            <li key={r.id} className="flex flex-col items-center text-center">
              <MoodFace animo={r.animo} size={38} />
              <span className="mt-1.5 text-[11.5px] leading-tight text-tina-ink/70" style={{ color }}>
                {hoy ? "Hoy" : fechaCorta(r.fecha)}
              </span>
              <span className="text-[11.5px] leading-tight text-tina-soft" style={{ color }}>
                {r.actividad ?? "—"}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function IconoTramite({ tipo }: { tipo: Tramite["icono"] }) {
  if (tipo === "correo")
    return (
      <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="#9fb6e8" strokeWidth="1.6" aria-hidden="true">
        <rect x="3" y="5.5" width="18" height="13" rx="2" fill="#eef3fd" />
        <path d="m3.8 7 8.2 6 8.2-6" />
      </svg>
    );
  if (tipo === "mochila")
    return (
      <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" aria-hidden="true">
        <path d="M9 5a3 3 0 0 1 6 0" fill="none" stroke="#c0392b" strokeWidth="1.6" />
        <rect x="5" y="6" width="14" height="15" rx="4" fill="#e45a4f" />
        <rect x="8" y="13" width="8" height="5" rx="1.5" fill="#c0392b" />
      </svg>
    );
  return (
    <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" aria-hidden="true">
      <rect x="3" y="5.5" width="18" height="13" rx="2" fill="#5b8def" />
      <rect x="5" y="8" width="5" height="6" rx="1" fill="#dfe9fd" />
      <path d="M12 9h6M12 12h5M5 16h13" stroke="#dfe9fd" strokeWidth="1.4" />
    </svg>
  );
}

export function PreparedCard({
  tramites,
  correoEnviado,
  onRevisarCorreo,
  className = "",
}: {
  tramites: Tramite[];
  correoEnviado: boolean;
  onRevisarCorreo: () => void;
  className?: string;
}) {
  const [abierto, setAbierto] = useState(true);
  return (
    <section className={`card px-5 pb-5 pt-5 ${className}`} aria-label="TINA preparó">
      <button onClick={() => setAbierto((v) => !v)} className="flex w-full items-center justify-between text-left" aria-expanded={abierto}>
        <h2 className="label">TINA preparó</h2>
        <Icon name="chevronDown" className={`h-4 w-4 text-tina-soft transition-transform ${abierto ? "" : "-rotate-90"}`} />
      </button>
      {abierto && (
        <ul className="mt-4 flex flex-col gap-2.5">
          {tramites.map((t, i) => {
            const esCorreo = t.icono === "correo";
            const detalle = esCorreo && correoEnviado ? "Enviado ✓" : t.detalle;
            const accion = esCorreo && correoEnviado ? "Ver" : t.accion;
            const contenido = (
              <>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#f3f4fa]">
                  <IconoTramite tipo={t.icono} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[15px] font-medium text-tina-ink">{t.titulo}</span>
                  <span className={`block truncate text-[12.5px] ${esCorreo && correoEnviado ? "text-emerald-600" : "text-tina-soft"}`}>{detalle}</span>
                </span>
                <span className={`shrink-0 text-[12.5px] font-medium ${t.tono === "rosa" && !correoEnviado ? "text-tina-pink" : "text-tina-cyan"}`}>
                  {accion} ›
                </span>
              </>
            );
            const clase = `flex w-full items-center gap-3 rounded-2xl border bg-white px-3.5 py-3 text-left transition hover:border-tina-violet/40 hover:shadow-sm ${
              i === 0 ? "border-[#e3def6]" : "border-tina-line"
            }`;
            return (
              <li key={t.id}>
                {esCorreo ? (
                  <button onClick={onRevisarCorreo} className={clase}>
                    {contenido}
                  </button>
                ) : (
                  <Link href={t.href} className={clase}>
                    {contenido}
                  </Link>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
