import { opggUrl, type RiotId } from "@/domain/riotId.ts";

/** Botó que obre el perfil d'OP.GG en una pestanya nova. */
export function OpggLink({ riotId }: { riotId: RiotId }) {
  return (
    <a
      href={opggUrl(riotId)}
      target="_blank" // pestanya nova
      rel="noreferrer" // OP.GG no sap des de quina web véns
      className="rounded-md border border-zinc-700 px-2 py-1 text-xs text-zinc-300 transition hover:border-gold hover:text-gold"
    >
      OP.GG ↗
    </a>
  );
}
