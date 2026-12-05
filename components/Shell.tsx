"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon, type IconName } from "./Icon";
import { TinaLogoMark } from "./TinaFace";
import { curso, escuela, estudiante } from "@/lib/data";

const nino = estudiante.apodo ?? estudiante.nombre;

const NAV: { href: string; label: string; icon: IconName }[] = [
  { href: "/", label: "Hablar con TINA", icon: "chat" },
  { href: "/correos", label: "Correos", icon: "mail" },
  { href: "/agenda", label: "Agenda", icon: "calendar" },
  { href: "/animo", label: `Ánimo de ${nino}`, icon: "smile" },
  { href: "/bitacora", label: "Bitácora", icon: "book" },
  { href: "/tramites", label: "Trámites", icon: "file" },
];

const TABS: { href: string; label: string; icon: IconName }[] = [
  { href: "/", label: "Hablar", icon: "chat" },
  { href: "/bitacora", label: "Bitácora", icon: "book" },
  { href: "/animo", label: "Ánimo", icon: "smile" },
  { href: "/tramites", label: "Trámites", icon: "file" },
  { href: "/mas", label: "Más", icon: "more" },
];

function activo(path: string, href: string) {
  return href === "/" ? path === "/" : path.startsWith(href);
}

function MiniOndas() {
  const lineas = Array.from({ length: 9 }, (_, i) => {
    let d = "";
    for (let x = 0; x <= 200; x += 4) {
      const y = 22 + Math.sin(x / 26 + i * 0.5) * (6 + i * 0.6) * Math.sin((x / 200) * Math.PI) - (x / 200) * 6;
      d += `${x === 0 ? "M" : "L"}${x} ${y.toFixed(2)}`;
    }
    return d;
  });
  return (
    <svg viewBox="0 0 200 44" preserveAspectRatio="none" className="h-12 w-full" aria-hidden="true">
      <defs>
        <linearGradient id="fam-ondas" x1="0" x2="1">
          <stop offset="0" stopColor="#7c6cf0" />
          <stop offset="1" stopColor="#22b8cf" />
        </linearGradient>
      </defs>
      <g fill="none" stroke="url(#fam-ondas)" strokeWidth="0.7" opacity="0.55">
        {lineas.map((d, i) => (
          <path key={i} d={d} vectorEffect="non-scaling-stroke" />
        ))}
      </g>
    </svg>
  );
}

export function FamiliaCard({ compact = false }: { compact?: boolean }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-tina-line bg-white">
      <div className={compact ? "px-4 pt-4" : "px-5 pt-5"}>
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold uppercase tracking-label text-tina-cyan">Familia</span>
          <span className="flex items-center gap-1 text-[12px] font-medium text-tina-cyan">
            <span className="h-1.5 w-1.5 rounded-full bg-tina-cyan" /> En línea
          </span>
        </div>
        <p className="mt-2 text-[14.5px] text-tina-ink/85">
          {nino} · {curso.nombre}
        </p>
        <p className="mt-1 text-[14.5px] text-tina-ink/85">{escuela.nombre}</p>
      </div>
      <MiniOndas />
    </div>
  );
}

export function Sidebar() {
  const path = usePathname();
  return (
    <aside className="hidden w-[228px] shrink-0 flex-col rounded-[22px] bg-white/80 py-5 shadow-card lg:flex">
      <Link href="/" className="flex items-center gap-3 px-4">
        <TinaLogoMark size={36} />
        <div className="leading-tight">
          <div className="text-[22px] font-extrabold tracking-[0.22em] text-tina-ink">TINA</div>
          <div className="text-[11px] text-tina-soft">cuida a quien cuida</div>
        </div>
      </Link>

      <nav className="mt-7 flex flex-col gap-1.5" aria-label="Principal">
        {NAV.map((item) => {
          const on = activo(path, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={on ? "page" : undefined}
              className={`relative flex items-center gap-3.5 py-3 pl-6 pr-3 text-[15.5px] transition-colors ${
                on ? "rounded-r-2xl bg-tina-lav font-semibold text-tina-ink" : "text-tina-ink/75 hover:bg-tina-lav/60"
              }`}
            >
              {on && <span className="absolute inset-y-0 left-0 w-[3px] rounded-full bg-tina-cyan" />}
              <Icon name={item.icon} className="h-[19px] w-[19px]" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto px-3">
        <Link
          href="/docente"
          className="mb-3 flex items-center gap-2 rounded-xl px-3 py-2 text-[12.5px] text-tina-soft hover:bg-tina-lav/60 hover:text-tina-violet"
        >
          <Icon name="school" className="h-4 w-4" /> Acceso docente
        </Link>
        <FamiliaCard />
      </div>
    </aside>
  );
}

export function MobileHeader() {
  return (
    <header className="sticky top-0 z-30 flex items-center justify-between bg-tina-bg/85 px-4 pb-2 pt-[max(12px,env(safe-area-inset-top))] backdrop-blur-md lg:hidden">
      <Link href="/" className="flex items-center gap-2.5">
        <TinaLogoMark size={32} />
        <div className="leading-tight">
          <div className="text-[18px] font-extrabold tracking-[0.2em] text-tina-ink">TINA</div>
          <div className="text-[10.5px] text-tina-soft">cuida a quien cuida</div>
        </div>
      </Link>
      <Link href="/mas" className="flex items-center gap-2 rounded-full bg-white py-1 pl-1 pr-3 shadow-card" aria-label="Familia de Tomi">
        <span className="relative flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-tina-violet to-tina-pink text-[13px] font-bold text-white">
          G
          <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-400" />
        </span>
        <span className="text-[12.5px] font-semibold text-tina-ink">{nino} · 3°</span>
      </Link>
    </header>
  );
}

export function TabBar() {
  const path = usePathname();
  return (
    <nav
      aria-label="Navegación"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-tina-line bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden"
    >
      <ul className="mx-auto grid max-w-md grid-cols-5">
        {TABS.map((t) => {
          const on = activo(path, t.href) || (t.href === "/mas" && ["/correos", "/agenda", "/docente", "/mas"].some((p) => path.startsWith(p)));
          return (
            <li key={t.href}>
              <Link
                href={t.href}
                aria-current={on ? "page" : undefined}
                className={`flex flex-col items-center gap-1 pb-2 pt-2.5 text-[11px] font-medium ${on ? "text-tina-violet" : "text-tina-soft"}`}
              >
                <span className={`flex h-8 w-12 items-center justify-center rounded-full ${on ? "bg-tina-lav" : ""}`}>
                  <Icon name={t.icon} className="h-[21px] w-[21px]" />
                </span>
                {t.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
