// La targeta d'una partida, a l'estil d'OP.GG: verda si ha guanyat, vermella si ha perdut.

import { championIconUrl, itemIconUrl } from "@/app/ddragon.ts";
import { formatDateTime, formatDuration } from "@/domain/format.ts";
import { csPerMinute, matchKda } from "@/domain/stats.ts";
import type { MatchSummary } from "@/domain/types.ts";

const TONES = {
  win: { label: "Victoria", card: "border-emerald-500 bg-emerald-950/40", text: "text-emerald-400" },
  loss: { label: "Derrota", card: "border-red-500 bg-red-950/40", text: "text-red-400" },
  remake: { label: "Remake", card: "border-zinc-600 bg-zinc-900", text: "text-zinc-400" },
};

export function MatchCard({ match, version }: { match: MatchSummary; version: string }) {
  const tone = TONES[match.remake ? "remake" : match.win ? "win" : "loss"];

  return (
    <article className={`flex flex-wrap items-center gap-x-6 gap-y-3 rounded-xl border-l-4 p-3 ${tone.card}`}>
      {/* Campió */}
      <div className="flex items-center gap-3">
        {/* eslint-disable-next-line @next/next/no-img-element -- imatges petites de Data Dragon */}
        <img
          src={championIconUrl(version, match.champion)}
          alt={match.champion}
          width={48}
          height={48}
          className="rounded-lg"
        />
        <div className="w-24">
          <p className={`font-bold ${tone.text}`}>{tone.label}</p>
          <p className="text-xs text-zinc-400">{match.champion}</p>
          <p className="text-xs text-zinc-500">{formatDuration(match.durationSeconds)}</p>
        </div>
      </div>

      {/* KDA */}
      <div className="w-28">
        <p className="font-semibold tabular-nums">
          {match.kills} / <span className="text-red-400">{match.deaths}</span> / {match.assists}
        </p>
        <p className="text-xs text-zinc-400">{matchKda(match).toFixed(2)} KDA</p>
      </div>

      {/* CS */}
      <div className="w-24 text-sm">
        <p className="tabular-nums">{match.cs} CS</p>
        <p className="text-xs text-zinc-400">{csPerMinute(match.cs, match.durationSeconds).toFixed(1)} / min</p>
      </div>

      {/* Objectes: els 6 primers + el ward (l'últim) */}
      <div className="flex gap-1">
        {match.items.map((itemId, i) => (
          <ItemIcon key={i} version={version} itemId={itemId} trinket={i === 6} />
        ))}
      </div>

      <p className="ml-auto text-xs text-zinc-500">{formatDateTime(match.playedAt)}</p>
    </article>
  );
}

function ItemIcon({ version, itemId, trinket }: { version: string; itemId: number; trinket: boolean }) {
  const url = itemIconUrl(version, itemId);
  const shape = trinket ? "rounded-full ml-1" : "rounded";
  // Espai buit: un quadrat gris del mateix tamany
  if (url === null) return <span className={`block size-8 bg-zinc-800 ${shape}`} />;
  // eslint-disable-next-line @next/next/no-img-element -- imatges petites de Data Dragon
  return <img src={url} alt={`Objeto ${itemId}`} width={32} height={32} className={shape} />;
}
