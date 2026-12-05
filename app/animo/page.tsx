"use client";

import { useEffect, useState } from "react";
import { PageShell } from "@/components/PageShell";
import { MoodCard } from "@/components/HomeCards";
import { MoodFace, colorAnimo, etiquetaAnimo } from "@/components/MoodFace";
import { HOY, fechaCorta, perfilApoyo, reportesMock, type ReporteDiario } from "@/lib/data";
import { EVENTO_REPORTES, todosLosReportes } from "@/lib/reportes";

export default function AnimoPage() {
  const [reportes, setReportes] = useState<ReporteDiario[]>(reportesMock);
  useEffect(() => {
    const cargar = () => setReportes(todosLosReportes());
    cargar();
    window.addEventListener(EVENTO_REPORTES, cargar);
    return () => window.removeEventListener(EVENTO_REPORTES, cargar);
  }, []);

  const semana = reportes.slice(0, 5).reverse();

  return (
    <PageShell etiqueta="Ánimo de Tomi" titulo="Cómo se ha sentido Tomi" bajada="El ánimo que registra la profesora cada día (1 a 5), para que veas cómo va su semana.">
      <div className="grid gap-4 lg:max-w-3xl">
        <MoodCard reportes={reportes} />

        <section className="card p-5">
          <h2 className="label">Esta semana, día a día</h2>
          <div className="mt-5 flex h-48 items-end justify-between gap-3">
            {semana.map((r) => (
              <div key={r.id} className="flex flex-1 flex-col items-center gap-2">
                <MoodFace animo={r.animo} size={30} />
                <div
                  className="w-full max-w-[46px] rounded-t-xl"
                  style={{ height: `${((r.animo ?? 0) / 5) * 110}px`, background: colorAnimo(r.animo), opacity: 0.85 }}
                  title={etiquetaAnimo(r.animo)}
                />
                <span className="text-[12px] text-tina-muted">{r.fecha === HOY ? "Hoy" : fechaCorta(r.fecha)}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="card p-5">
          <h2 className="label">Lo que ayuda a Tomi</h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {perfilApoyo.estrategias.map((e) => (
              <li key={e} className="rounded-full bg-tina-cyan/10 px-3 py-1.5 text-[13.5px] text-[#138a9c]">
                {e}
              </li>
            ))}
          </ul>
          <h2 className="label mt-5">Lo que suele desregularlo</h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {perfilApoyo.desencadenantes.map((e) => (
              <li key={e} className="rounded-full bg-tina-pink/10 px-3 py-1.5 text-[13.5px] text-[#b83b84]">
                {e}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </PageShell>
  );
}
