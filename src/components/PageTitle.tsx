export function PageTitle({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="mb-6">
      <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
      {subtitle && <p className="mt-1 text-sm text-zinc-400">{subtitle}</p>}
    </div>
  );
}

/** El que es veu mentre una part de la pàgina espera les dades. */
export function Loading() {
  return <p className="animate-pulse text-zinc-500">Cargando...</p>;
}
