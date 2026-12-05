import type { ReactNode } from "react";

export function PageShell({
  etiqueta,
  titulo,
  bajada,
  accion,
  children,
}: {
  etiqueta: string;
  titulo: string;
  bajada?: string;
  accion?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="lg:card lg:h-full lg:overflow-y-auto lg:px-10 lg:py-9 scroll-fino">
      <header className="flex flex-wrap items-end justify-between gap-4 pb-5 pt-2 lg:pt-0">
        <div>
          <p className="text-[12px] font-semibold uppercase tracking-label text-tina-cyan">{etiqueta}</p>
          <h1 className="mt-2 text-[26px] font-bold leading-tight sm:text-[31px]">{titulo}</h1>
          {bajada && <p className="mt-2 max-w-2xl text-[15px] text-tina-muted">{bajada}</p>}
        </div>
        {accion}
      </header>
      {children}
    </section>
  );
}

export function Proximamente({ texto }: { texto: string }) {
  return (
    <div className="mt-6 rounded-2xl border border-dashed border-[#dcd8f6] bg-tina-lav/50 px-5 py-4 text-[14px] text-tina-muted">
      <span className="font-semibold text-tina-violet">Próximamente · </span>
      {texto}
    </div>
  );
}
