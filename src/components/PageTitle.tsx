import { QueueName } from "./QueueName.tsx";

export function PageTitle({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="mb-8 flex flex-wrap items-baseline gap-x-4 gap-y-1">
      <h1 className="font-display text-4xl font-extrabold italic tracking-tight uppercase">
        <span className="text-accent">/</span> {title}
      </h1>
      {/* la cua que s'està mirant, del color de la cua */}
      <span className="rounded-full bg-accent/15 px-3 py-0.5 font-display text-sm font-bold tracking-widest text-accent uppercase ring-1 ring-accent/40">
        <QueueName />
      </span>
      {subtitle && <p className="text-sm text-zinc-500">{subtitle}</p>}
    </div>
  );
}

/** El que es veu mentre una part de la pàgina espera les dades. */
export function Loading() {
  return <p className="animate-pulse font-display text-xl tracking-wide text-zinc-600 uppercase">Cargando…</p>;
}
