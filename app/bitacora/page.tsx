"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { PageShell } from "@/components/PageShell";
import { MoodFace, etiquetaAnimo } from "@/components/MoodFace";
import { Icon } from "@/components/Icon";
import { HOY, NIVEL_CRISIS_INFO, docente, fechaLarga, reportesMock, resumenLocal, type ReporteDiario } from "@/lib/data";
import { EVENTO_REPORTES, borrarReportesLocales, leerReportesLocales, todosLosReportes } from "@/lib/reportes";

function Detalle({ titulo, texto }: { titulo: string; texto?: string | null }) {
  if (!texto) return null;
  return (
    <div>
      <dt className="text-[11.5px] font-semibold uppercase tracking-[0.14em] text-tina-soft">{titulo}</dt>
      <dd className="mt-0.5 text-[14.5px] leading-relaxed text-tina-ink/85">{texto}</dd>
    </div>
  );
}

function TarjetaReporte({ r, nuevo }: { r: ReporteDiario; nuevo: boolean }) {
  const crisis = NIVEL_CRISIS_INFO[r.nivelCrisis];
  const urgente = r.nivelCrisis === "MODERADA" || r.nivelCrisis === "ALTA";
  return (
    <article className={`card p-5 sm:p-6 ${urgente ? "ring-1 ring-orange-200" : ""}`}>
      <div className="flex items-start gap-4">
        <MoodFace animo={r.animo} size={46} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-[17px] font-bold">
              {r.fecha === HOY ? "Hoy · " : ""}
              {fechaLarga(r.fecha)}
            </h2>
            {nuevo && <span className="rounded-full bg-tina-cyan/10 px-2 py-0.5 text-[11px] font-semibold text-tina-cyan">Nuevo</span>}
          </div>
          <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[12.5px]">
            <span className="text-tina-muted">
              Ánimo {r.animo ?? "–"}/5 · {etiquetaAnimo(r.animo)}
            </span>
            <span className={`rounded-full px-2.5 py-0.5 font-semibold ring-1 ${crisis.clase}`}>{crisis.etiqueta}</span>
            {r.actividad && <span className="rounded-full bg-tina-lav px-2.5 py-0.5 text-tina-violet">{r.actividad}</span>}
          </div>
        </div>
      </div>

      <div className="mt-4 rounded-2xl bg-[#f6f5fe] px-4 py-3.5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-tina-cyan">TINA te cuenta</p>
        <p className="mt-1 text-[15.5px] leading-relaxed text-tina-ink">{r.resumenTina ?? resumenLocal(r)}</p>
      </div>

      <details className="group mt-3">
        <summary className="flex cursor-pointer list-none items-center gap-1 text-[13.5px] font-medium text-tina-violet">
          <Icon name="chevronRight" className="h-4 w-4 transition-transform group-open:rotate-90" />
          Ver informe de la profesora
        </summary>
        <dl className="mt-3 grid gap-3 border-l-2 border-tina-line pl-4 sm:grid-cols-2">
          <Detalle titulo="Conducta general" texto={r.conducta} />
          <Detalle titulo="Qué pasó en la crisis" texto={r.detalleCrisis} />
          <Detalle titulo="Cómo se acompañó" texto={r.manejo} />
          <Detalle titulo="Logros" texto={r.logros} />
          <Detalle titulo="Notas" texto={r.notas} />
          <Detalle titulo="Registrado por" texto={`Prof. ${docente.nombre}`} />
        </dl>
      </details>
    </article>
  );
}

export default function BitacoraPage() {
  const [reportes, setReportes] = useState<ReporteDiario[]>(reportesMock);
  const [locales, setLocales] = useState<Set<string>>(new Set());
  const [filtro, setFiltro] = useState<"todos" | "crisis">("todos");

  useEffect(() => {
    const cargar = () => {
      setReportes(todosLosReportes());
      setLocales(new Set(leerReportesLocales().map((r) => r.id)));
    };
    cargar();
    window.addEventListener(EVENTO_REPORTES, cargar);
    window.addEventListener("storage", cargar);
    return () => {
      window.removeEventListener(EVENTO_REPORTES, cargar);
      window.removeEventListener("storage", cargar);
    };
  }, []);

  const visibles = filtro === "crisis" ? reportes.filter((r) => r.huboCrisis) : reportes;

  return (
    <PageShell
      etiqueta="Bitácora de Tomi"
      titulo="Así le fue a Tomi"
      bajada="Cada día la profesora registra cómo estuvo Tomi y TINA te lo cuenta en simple. Las crisis moderadas o altas te llegan al instante."
      accion={
        <Link href="/docente" className="flex items-center gap-2 rounded-full border border-tina-line bg-white px-4 py-2 text-[13.5px] font-medium text-tina-ink shadow-sm hover:border-tina-violet/40">
          <Icon name="school" className="h-4 w-4 text-tina-violet" /> Vista docente
        </Link>
      }
    >
      <div className="mb-4 flex flex-wrap items-center gap-2">
        {(["todos", "crisis"] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFiltro(f)}
            className={`rounded-full px-4 py-1.5 text-[13.5px] font-medium transition ${filtro === f ? "bg-tina-ink text-white" : "bg-white text-tina-muted shadow-sm hover:text-tina-ink"}`}
          >
            {f === "todos" ? "Todos los días" : "Solo con crisis"}
          </button>
        ))}
        {locales.size > 0 && (
          <button onClick={borrarReportesLocales} className="ml-auto text-[12.5px] text-tina-soft underline-offset-2 hover:underline">
            Restablecer datos de ejemplo
          </button>
        )}
      </div>
      <div className="flex flex-col gap-4 lg:max-w-3xl">
        {visibles.map((r) => (
          <TarjetaReporte key={r.id} r={r} nuevo={locales.has(r.id)} />
        ))}
        {!visibles.length && <p className="text-tina-muted">No hay días con crisis registradas. 💙</p>}
      </div>
    </PageShell>
  );
}
