import { PageShell, Proximamente } from "@/components/PageShell";

const eventos = [
  { dia: "26", mes: "nov", titulo: "Reunión PIE con la educadora diferencial", detalle: "Jueves · 15:30 · Sala de recursos", color: "bg-tina-violet" },
  { dia: "4", mes: "dic", titulo: "Salida pedagógica al Jardín Botánico", detalle: "Viernes · TINA te recordará anticiparlo con su calendario visual", color: "bg-tina-cyan" },
  { dia: "9", mes: "dic", titulo: "Abre la Matrícula 2027", detalle: "Del 9 al 22 de diciembre", color: "bg-tina-pink" },
  { dia: "18", mes: "dic", titulo: "Último día de clases", detalle: "Viernes · Salida a las 12:30", color: "bg-tina-cyan" },
];

export default function AgendaPage() {
  return (
    <PageShell etiqueta="Agenda" titulo="Lo que viene para Tomi" bajada="Fechas del colegio y del PIE. TINA te avisa con tiempo para anticipar los cambios de rutina.">
      <ol className="flex flex-col gap-3 lg:max-w-3xl">
        {eventos.map((e) => (
          <li key={e.titulo} className="card flex items-center gap-4 px-5 py-4">
            <div className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-2xl bg-tina-lav">
              <span className="text-[20px] font-bold leading-none">{e.dia}</span>
              <span className="text-[11.5px] uppercase tracking-wider text-tina-muted">{e.mes}</span>
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[15.5px] font-semibold">{e.titulo}</p>
              <p className="text-[13.5px] text-tina-muted">{e.detalle}</p>
            </div>
            <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${e.color}`} />
          </li>
        ))}
      </ol>
      <Proximamente texto="Sincronización con el calendario escolar y con tu Google Calendar." />
    </PageShell>
  );
}
