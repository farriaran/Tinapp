"use client";

import Link from "next/link";
import { useState, type FormEvent, type ReactNode } from "react";
import { PageShell } from "@/components/PageShell";
import { MoodFace, etiquetaAnimo } from "@/components/MoodFace";
import { Icon } from "@/components/Icon";
import { HOY, NIVEL_CRISIS_INFO, curso, docente, estudiante, perfilApoyo, resumenLocal, type NivelCrisis, type ReporteDiario } from "@/lib/data";
import { guardarReporteLocal } from "@/lib/reportes";

const NIVELES: NivelCrisis[] = ["LEVE", "MODERADA", "ALTA"];

function Campo({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="text-[13.5px] font-semibold text-tina-ink">{label}</span>
      {hint && <span className="ml-1 text-[12.5px] text-tina-soft">{hint}</span>}
      <div className="mt-1.5">{children}</div>
    </label>
  );
}

export default function DocentePage() {
  const [fecha, setFecha] = useState(HOY);
  const [actividad, setActividad] = useState("");
  const [conducta, setConducta] = useState("");
  const [animo, setAnimo] = useState<number>(4);
  const [huboCrisis, setHuboCrisis] = useState(false);
  const [nivel, setNivel] = useState<NivelCrisis>("LEVE");
  const [detalleCrisis, setDetalleCrisis] = useState("");
  const [manejo, setManejo] = useState("");
  const [logros, setLogros] = useState("");
  const [notas, setNotas] = useState("");
  const [guardando, setGuardando] = useState(false);
  const [resultado, setResultado] = useState<{ reporte: ReporteDiario; fuente: string } | null>(null);

  const nivelCrisis: NivelCrisis = huboCrisis ? nivel : "NINGUNA";
  const urgente = nivelCrisis === "MODERADA" || nivelCrisis === "ALTA";

  async function guardar(e: FormEvent) {
    e.preventDefault();
    if (!conducta.trim()) return;
    setGuardando(true);
    const base: ReporteDiario = {
      id: `loc_${Date.now()}`,
      estudianteId: estudiante.id,
      autorId: docente.id,
      fecha,
      actividad: actividad.trim() || undefined,
      conducta: conducta.trim(),
      animo,
      huboCrisis,
      nivelCrisis,
      detalleCrisis: huboCrisis ? detalleCrisis.trim() || null : null,
      manejo: manejo.trim() || null,
      logros: logros.trim() || null,
      notas: notas.trim() || null,
      resumenTina: null,
      creadoEn: new Date().toISOString(),
    };
    let resumen = resumenLocal(base);
    let fuente = "local";
    try {
      const res = await fetch("/api/tina", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ modo: "resumen", reporte: base }),
      });
      const data = (await res.json()) as { resumen?: string; fuente?: string };
      if (data.resumen) {
        resumen = data.resumen;
        fuente = data.fuente ?? "mock";
      }
    } catch {
      /* se usa el resumen local */
    }
    const reporte = { ...base, resumenTina: resumen };
    guardarReporteLocal(reporte);
    setResultado({ reporte, fuente });
    setGuardando(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function nuevo() {
    setResultado(null);
    setActividad("");
    setConducta("");
    setAnimo(4);
    setHuboCrisis(false);
    setNivel("LEVE");
    setDetalleCrisis("");
    setManejo("");
    setLogros("");
    setNotas("");
  }

  return (
    <PageShell
      etiqueta="Vista docente · Prof. Carolina"
      titulo="Informe diario"
      bajada={`${estudiante.apodo} (${estudiante.nombre}) · ${curso.nombre}. Lo que registres aquí, TINA se lo cuenta a la familia de forma cálida y clara.`}
    >
      {resultado && (
        <div className="mb-6 space-y-3 lg:max-w-3xl">
          {(resultado.reporte.nivelCrisis === "MODERADA" || resultado.reporte.nivelCrisis === "ALTA") && (
            <div role="alert" className="flex items-start gap-3 rounded-2xl border border-orange-200 bg-orange-50 px-4 py-3.5 text-orange-800">
              <Icon name="alert" className="mt-0.5 h-5 w-5 shrink-0" />
              <div>
                <p className="font-semibold">Notificación inmediata a la familia</p>
                <p className="text-[14px]">TINA avisó de inmediato a Gisselle por la crisis {resultado.reporte.nivelCrisis.toLowerCase()} (simulado en esta demo).</p>
              </div>
            </div>
          )}
          <div className="card p-5">
            <p className="flex items-center gap-2 text-[14px] font-semibold text-emerald-600">
              <Icon name="check" className="h-5 w-5" /> Informe guardado y publicado en la bitácora
            </p>
            <p className="mt-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-tina-cyan">
              Así lo verá la familia {resultado.fuente === "llm" ? "· redactado por TINA" : "· resumen de ejemplo"}
            </p>
            <p className="mt-1 text-[15.5px] leading-relaxed">{resultado.reporte.resumenTina}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link href="/bitacora" className="rounded-full bg-tina-ink px-4 py-2 text-[14px] font-semibold text-white">
                Ver en la bitácora
              </Link>
              <button onClick={nuevo} className="rounded-full border border-tina-line px-4 py-2 text-[14px] font-medium">
                Registrar otro
              </button>
            </div>
          </div>
        </div>
      )}

      <form onSubmit={guardar} className="grid gap-6 lg:max-w-3xl">
        <div className="rounded-2xl bg-tina-lav/60 px-4 py-3 text-[13.5px] text-tina-muted">
          <span className="font-semibold text-tina-violet">Perfil de apoyo · </span>
          {perfilApoyo.condiciones.join(", ")}
          {perfilApoyo.enPIE ? " · PIE" : ""}. Le ayuda: {perfilApoyo.estrategias.slice(0, 2).join(", ")}.
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Campo label="Fecha">
            <input type="date" className="campo" value={fecha} onChange={(e) => setFecha(e.target.value)} required />
          </Campo>
          <Campo label="Actividad destacada" hint="(opcional)">
            <input className="campo" value={actividad} onChange={(e) => setActividad(e.target.value)} placeholder="Ej: Recreo, Prueba, Taller PIE" />
          </Campo>
        </div>

        <Campo label="¿Cómo estuvo hoy?" hint="conducta general">
          <textarea
            className="campo min-h-[110px]"
            value={conducta}
            onChange={(e) => setConducta(e.target.value)}
            placeholder="Describe su día: cómo llegó, cómo trabajó, cómo se relacionó…"
            required
          />
        </Campo>

        <fieldset>
          <legend className="text-[13.5px] font-semibold">
            Ánimo <span className="font-normal text-tina-soft">· {etiquetaAnimo(animo)}</span>
          </legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                type="button"
                key={n}
                onClick={() => setAnimo(n)}
                aria-pressed={animo === n}
                aria-label={`Ánimo ${n}: ${etiquetaAnimo(n)}`}
                className={`flex flex-col items-center gap-1 rounded-2xl border px-3 py-2 transition ${
                  animo === n ? "border-tina-violet bg-tina-lav" : "border-tina-line bg-white hover:border-tina-violet/40"
                }`}
              >
                <MoodFace animo={n} size={36} />
                <span className="text-[12px] text-tina-muted">{n}</span>
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset className="rounded-2xl border border-tina-line p-4">
          <legend className="px-1 text-[13.5px] font-semibold">¿Hubo crisis o desregulación?</legend>
          <div className="flex gap-2">
            {[false, true].map((v) => (
              <button
                type="button"
                key={String(v)}
                onClick={() => setHuboCrisis(v)}
                aria-pressed={huboCrisis === v}
                className={`rounded-full px-5 py-2 text-[14px] font-medium transition ${huboCrisis === v ? "bg-tina-ink text-white" : "bg-[#f3f4fa] text-tina-muted"}`}
              >
                {v ? "Sí" : "No"}
              </button>
            ))}
          </div>

          {huboCrisis && (
            <div className="mt-4 grid gap-4">
              <div>
                <span className="text-[13.5px] font-semibold">Nivel</span>
                <div className="mt-2 flex flex-wrap gap-2">
                  {NIVELES.map((n) => (
                    <button
                      type="button"
                      key={n}
                      onClick={() => setNivel(n)}
                      aria-pressed={nivel === n}
                      className={`rounded-full px-4 py-1.5 text-[13.5px] font-semibold ring-1 transition ${
                        nivel === n ? NIVEL_CRISIS_INFO[n].clase + " ring-2" : "bg-white text-tina-muted ring-tina-line"
                      }`}
                    >
                      {NIVEL_CRISIS_INFO[n].etiqueta.replace("Crisis ", "")}
                    </button>
                  ))}
                </div>
              </div>
              {urgente && (
                <p role="status" className="flex items-start gap-2 rounded-xl bg-orange-50 px-3.5 py-2.5 text-[13.5px] text-orange-800">
                  <Icon name="alert" className="mt-0.5 h-4 w-4 shrink-0" />
                  Al guardar, TINA enviará una notificación inmediata a la familia.
                </p>
              )}
              <Campo label="¿Qué pasó?" hint="gatillante, duración">
                <textarea className="campo min-h-[90px]" value={detalleCrisis} onChange={(e) => setDetalleCrisis(e.target.value)} />
              </Campo>
            </div>
          )}
        </fieldset>

        <Campo label="¿Cómo se acompañó?" hint="manejo / regulación">
          <textarea className="campo min-h-[80px]" value={manejo} onChange={(e) => setManejo(e.target.value)} placeholder="Ej: rincón de calma, pausa de movimiento…" />
        </Campo>
        <div className="grid gap-4 sm:grid-cols-2">
          <Campo label="Logros" hint="(opcional)">
            <textarea className="campo min-h-[80px]" value={logros} onChange={(e) => setLogros(e.target.value)} />
          </Campo>
          <Campo label="Notas" hint="(opcional)">
            <textarea className="campo min-h-[80px]" value={notas} onChange={(e) => setNotas(e.target.value)} placeholder="Ej: almorzó todo" />
          </Campo>
        </div>

        <div className="flex flex-wrap items-center gap-3 pb-4">
          <button
            type="submit"
            disabled={guardando || !conducta.trim()}
            className="rounded-full bg-gradient-to-r from-tina-violet to-tina-pink px-6 py-3 text-[15px] font-semibold text-white shadow-md shadow-tina-violet/20 disabled:opacity-50"
          >
            {guardando ? "TINA está redactando…" : "Guardar y enviar a la familia"}
          </button>
          <span className="text-[12.5px] text-tina-soft">Se guarda en este navegador (demo sin base de datos).</span>
        </div>
      </form>
    </PageShell>
  );
}
