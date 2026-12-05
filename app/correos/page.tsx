import { PageShell, Proximamente } from "@/components/PageShell";
import { Icon } from "@/components/Icon";

const correos = [
  { de: "TINA (borrador)", asunto: "Sobre lo que pasó hoy con Tomi en el recreo", cuando: "Hoy", estado: "Esperando tu sí", tono: "text-tina-pink" },
  { de: "Prof. Carolina Muñoz", asunto: "Materiales para la feria científica", cuando: "23 nov", estado: "Leído", tono: "text-tina-soft" },
  { de: "Escuela Los Aromos", asunto: "Reunión de apoderados 3° básico", cuando: "19 nov", estado: "Leído", tono: "text-tina-soft" },
  { de: "Equipo PIE", asunto: "Avance del plan de apoyo de Tomi", cuando: "16 nov", estado: "Leído", tono: "text-tina-soft" },
];

export default function CorreosPage() {
  return (
    <PageShell etiqueta="Correos" titulo="Tus correos con la escuela" bajada="TINA te prepara los correos y espera tu sí antes de enviar cualquiera.">
      <ul className="flex flex-col gap-2.5 lg:max-w-3xl">
        {correos.map((c) => (
          <li key={c.asunto} className="card flex items-center gap-4 px-5 py-4">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f3f4fa] text-tina-violet">
              <Icon name="mail" className="h-5 w-5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] text-tina-muted">{c.de}</p>
              <p className="truncate text-[15.5px] font-semibold">{c.asunto}</p>
            </div>
            <div className="shrink-0 text-right">
              <p className="text-[12.5px] text-tina-soft">{c.cuando}</p>
              <p className={`text-[12.5px] font-medium ${c.tono}`}>{c.estado}</p>
            </div>
          </li>
        ))}
      </ul>
      <Proximamente texto="Conexión con tu correo y respuestas de la profesora dentro de TINA. Para revisar el borrador de hoy, abre «TINA preparó» en Hablar con TINA." />
    </PageShell>
  );
}
