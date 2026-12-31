import { deeplolUrl, opggUrl, type RiotId } from "@/domain/riotId.ts";

/** Enllaços al perfil del jugador a OP.GG i a DeepLOL, en una pestanya nova. */
export function ProfileLinks({ riotId }: { riotId: RiotId }) {
  return (
    <div className="flex gap-2">
      <ExternalLink href={opggUrl(riotId)}>OP.GG</ExternalLink>
      <ExternalLink href={deeplolUrl(riotId)}>DeepLOL</ExternalLink>
    </div>
  );
}

function ExternalLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      target="_blank" // pestanya nova
      rel="noreferrer" // l'altra web no sap des de quina web véns
      className="rounded-full border border-line px-3 py-1 font-display text-sm font-semibold tracking-wide text-zinc-400 uppercase transition hover:border-accent hover:text-accent"
    >
      {children} ↗
    </a>
  );
}
