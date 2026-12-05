import { PageShell, Proximamente } from "@/components/PageShell";

const tramites = [
  {
    titulo: "Matrícula 2027",
    estado: "9 al 22 de diciembre",
    paso: 0,
    pasos: ["Revisar datos de Tomi", "Adjuntar documentos", "Confirmar matrícula"],
    accion: "Preparar",
  },
  {
    titulo: "Credencial de discapacidad",
    estado: "Paso 1 de 4",
    paso: 1,
    pasos: ["Solicitar hora en COMPIN", "Reunir informe del médico tratante", "Evaluación", "Retiro en Registro Civil"],
    accion: "Seguir",
  },
  {
    titulo: "Correo a Prof. Carolina",
    estado: "Esperando tu sí",
    paso: 1,
    pasos: ["TINA redactó el borrador", "Tú lo apruebas", "Enviado"],
    accion: "Revisar",
  },
];

export default function TramitesPage() {
  return (
    <PageShell etiqueta="Trámites" titulo="TINA te ayuda con el papeleo" bajada="Te dejamos cada trámite listo por pasos para que solo tengas que confirmar.">
      <div className="grid gap-4 lg:max-w-3xl">
        {tramites.map((t) => (
          <article key={t.titulo} className="card p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-[17px] font-bold">{t.titulo}</h2>
                <p className="text-[13.5px] text-tina-muted">{t.estado}</p>
              </div>
              <span className="shrink-0 rounded-full bg-tina-cyan/10 px-3 py-1 text-[13px] font-semibold text-tina-cyan">{t.accion} ›</span>
            </div>
            <ol className="mt-4 grid gap-2">
              {t.pasos.map((p, i) => (
                <li key={p} className="flex items-center gap-3 text-[14px]">
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[12px] font-bold ${
                      i < t.paso ? "bg-tina-cyan text-white" : i === t.paso ? "border-2 border-tina-violet text-tina-violet" : "bg-[#f3f4fa] text-tina-soft"
                    }`}
                  >
                    {i + 1}
                  </span>
                  <span className={i === t.paso ? "font-semibold" : "text-tina-muted"}>{p}</span>
                </li>
              ))}
            </ol>
          </article>
        ))}
      </div>
      <Proximamente texto="TINA completará formularios por ti con tu permiso (Mineduc, Registro Civil, COMPIN)." />
    </PageShell>
  );
}
