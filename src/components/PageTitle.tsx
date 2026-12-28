export function PageTitle({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="mb-8 flex flex-wrap items-baseline gap-x-4 gap-y-1">
      <h1 className="font-display text-4xl font-extrabold italic tracking-tight uppercase">
        <span className="text-accent">/</span> {title}
      </h1>
      {subtitle && <p className="text-sm text-zinc-500">{subtitle}</p>}
    </div>
  );
}

/** El que es veu mentre una part de la pàgina espera les dades. */
export function Loading() {
  return <p className="animate-pulse font-display text-xl tracking-wide text-zinc-600 uppercase">Cargando…</p>;
}
