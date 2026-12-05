import Link from "next/link";
import { PageShell } from "@/components/PageShell";
import { FamiliaCard } from "@/components/Shell";
import { Icon, type IconName } from "@/components/Icon";

const enlaces: { href: string; titulo: string; detalle: string; icon: IconName }[] = [
  { href: "/correos", titulo: "Correos", detalle: "Borradores y correos con la escuela", icon: "mail" },
  { href: "/agenda", titulo: "Agenda", detalle: "Reuniones, salidas y fechas clave", icon: "calendar" },
  { href: "/docente", titulo: "Vista docente", detalle: "Registrar el informe diario (demo)", icon: "school" },
];

export default function MasPage() {
  return (
    <PageShell etiqueta="Más" titulo="Tu familia en TINA">
      <div className="grid gap-4 lg:max-w-xl">
        <FamiliaCard />
        <ul className="card divide-y divide-tina-line overflow-hidden">
          {enlaces.map((e) => (
            <li key={e.href}>
              <Link href={e.href} className="flex items-center gap-4 px-5 py-4 hover:bg-tina-lav/50">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-tina-lav text-tina-violet">
                  <Icon name={e.icon} className="h-5 w-5" />
                </span>
                <span className="flex-1">
                  <span className="block text-[15.5px] font-semibold">{e.titulo}</span>
                  <span className="block text-[13px] text-tina-muted">{e.detalle}</span>
                </span>
                <Icon name="chevronRight" className="h-5 w-5 text-tina-soft" />
              </Link>
            </li>
          ))}
        </ul>
        <p className="px-1 text-[12.5px] leading-relaxed text-tina-soft">
          Los datos de salud y de menores son sensibles: solo los ven las personas con vínculo validado. Ley 21.719 de protección de datos y Ley 21.545 (Ley TEA).
        </p>
      </div>
    </PageShell>
  );
}
