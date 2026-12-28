import { opggUrl, type RiotId } from "@/domain/riotId.ts";

/** Enllaç que obre el perfil d'OP.GG en una pestanya nova. */
export function OpggLink({ riotId }: { riotId: RiotId }) {
  return (
    <a
      href={opggUrl(riotId)}
      target="_blank" // pestanya nova
      rel="noreferrer" // OP.GG no sap des de quina web véns
      className="rounded-full border border-line px-3 py-1 font-display text-sm font-semibold tracking-wide text-zinc-400 uppercase transition hover:border-accent hover:text-accent"
    >
      OP.GG ↗
    </a>
  );
}
