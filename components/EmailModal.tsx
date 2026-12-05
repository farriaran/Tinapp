"use client";

import { useEffect, useState } from "react";
import { Icon } from "./Icon";
import { correoBorrador } from "@/lib/data";

export function EmailModal({
  abierto,
  enviado,
  onCerrar,
  onEnviar,
}: {
  abierto: boolean;
  enviado: boolean;
  onCerrar: () => void;
  onEnviar: (asunto: string, cuerpo: string) => void;
}) {
  const [asunto, setAsunto] = useState(correoBorrador.asunto);
  const [cuerpo, setCuerpo] = useState(correoBorrador.cuerpo);

  useEffect(() => {
    if (!abierto) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onCerrar();
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [abierto, onCerrar]);

  if (!abierto) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#1e2140]/25 p-0 backdrop-blur-sm sm:items-center sm:p-6" onClick={onCerrar}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="titulo-correo"
        className="max-h-[92dvh] w-full max-w-xl overflow-y-auto rounded-t-[26px] bg-white p-5 shadow-2xl sm:rounded-[26px] sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="label text-tina-pink">TINA preparó</p>
            <h2 id="titulo-correo" className="mt-1 text-[21px] font-bold">
              Correo a Prof. Carolina
            </h2>
          </div>
          <button onClick={onCerrar} className="rounded-full p-2 text-tina-soft hover:bg-tina-lav" aria-label="Cerrar">
            <Icon name="close" className="h-5 w-5" />
          </button>
        </div>

        <dl className="mt-5 space-y-3 text-[14px]">
          <div className="flex gap-3">
            <dt className="w-16 shrink-0 text-tina-soft">Para</dt>
            <dd className="text-tina-ink">{correoBorrador.para}</dd>
          </div>
          <div className="flex items-center gap-3">
            <dt className="w-16 shrink-0 text-tina-soft">Asunto</dt>
            <dd className="flex-1">
              <input className="campo py-2" value={asunto} onChange={(e) => setAsunto(e.target.value)} disabled={enviado} />
            </dd>
          </div>
        </dl>
        <textarea
          className="campo mt-3 min-h-[260px] resize-y leading-relaxed"
          value={cuerpo}
          onChange={(e) => setCuerpo(e.target.value)}
          disabled={enviado}
          aria-label="Cuerpo del correo"
        />

        <div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[12px] text-tina-soft">Demo: envío simulado. TINA nunca envía sin tu sí.</p>
          {enviado ? (
            <span className="flex items-center gap-2 text-[14px] font-semibold text-emerald-600">
              <Icon name="check" className="h-5 w-5" /> Enviado
            </span>
          ) : (
            <div className="flex gap-2">
              <button onClick={onCerrar} className="flex-1 rounded-full border border-tina-line px-5 py-2.5 text-[14px] font-medium text-tina-ink hover:bg-tina-lav sm:flex-none">
                Ahora no
              </button>
              <button
                onClick={() => onEnviar(asunto, cuerpo)}
                className="flex-1 rounded-full bg-gradient-to-r from-tina-violet to-tina-pink px-5 py-2.5 text-[14px] font-semibold text-white shadow-md shadow-tina-violet/20 hover:opacity-95 sm:flex-none"
              >
                Sí, envíalo
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
