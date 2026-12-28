// Una partida dins del desplegable d'un jugador: franja verda si ha guanyat, vermella si ha perdut.

import { championIconUrl, itemIconUrl } from "@/app/ddragon.ts";
import { formatDateTime, formatDuration } from "@/domain/format.ts";
import { csPerMinute, matchKda } from "@/domain/stats.ts";
import type { MatchSummary } from "@/domain/types.ts";

const TONES = {
  win: { label: "Victoria", stripe: "bg-win", text: "text-win", bg: "bg-win/5" },
  loss: { label: "Derrota", stripe: "bg-loss", text: "text-loss", bg: "bg-loss/5" },
  remake: { label: "Remake", stripe: "bg-zinc-600", text: "text-zinc-500", bg: "" },
};

const MULTIKILLS: Record<number, string> = { 3: "Triple", 4: "Quadra", 5: "Penta" };

export function MatchCard({ match, version }: { match: MatchSummary; version: string }) {
  const tone = TONES[match.remake ? "remake" : match.win ? "win" : "loss"];
  const multikill = MULTIKILLS[match.largestMultiKill];

  return (
    <article className={`flex items-stretch overflow-hidden rounded-xl ${tone.bg}`}>
      <span className={`w-1 shrink-0 ${tone.stripe}`} />
      <div className="flex flex-1 flex-wrap items-center gap-x-6 gap-y-2 px-3 py-2">
        {/* Campió i resultat */}
        <div className="flex w-44 items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element -- imatges petites de Data Dragon */}
          <img
            src={championIconUrl(version, match.champion)}
            alt={match.champion}
            width={40}
            height={40}
            className="rounded-lg"
          />
          <div className="leading-tight">
            <p className={`font-display text-lg font-bold uppercase ${tone.text}`}>{tone.label}</p>
            <p className="font-stat text-xs text-zinc-500">
              {match.champion} · {formatDuration(match.durationSeconds)}
            </p>
          </div>
        </div>

        {/* KDA */}
        <div className="w-28 leading-tight">
          <p className="font-stat text-xl font-bold tabular-nums">
            {match.kills}/<span className="text-loss">{match.deaths}</span>/{match.assists}
          </p>
          <p className="font-stat text-xs text-zinc-500">{matchKda(match).toFixed(2)} KDA</p>
        </div>

        {/* CS i daño */}
        <div className="w-28 font-stat text-xs leading-5 text-zinc-400 tabular-nums">
          <p>{csPerMinute(match.cs, match.durationSeconds).toFixed(1)} CS/min</p>
          <p>{match.damageToChampions.toLocaleString("es-ES")} daño</p>
        </div>

        {/* Objectes: els 6 primers + el ward (l'últim) */}
        <div className="flex gap-0.5">
          {match.items.map((itemId, i) => (
            <ItemIcon key={i} version={version} itemId={itemId} trinket={i === 6} />
          ))}
        </div>

        <div className="ml-auto flex items-center gap-3">
          {multikill && (
            <span className="rounded-full bg-accent px-2.5 font-display text-sm font-extrabold italic text-ink uppercase">{multikill}</span>
          )}
          <p className="font-stat text-xs text-zinc-600 tabular-nums">{formatDateTime(match.playedAt)}</p>
        </div>
      </div>
    </article>
  );
}

function ItemIcon({ version, itemId, trinket }: { version: string; itemId: number; trinket: boolean }) {
  const url = itemIconUrl(version, itemId);
  const shape = trinket ? "ml-1.5 rounded-full" : "rounded-md";
  // Espai buit: un quadrat del mateix tamany
  if (url === null) return <span className={`block size-7 bg-line/60 ${shape}`} />;
  // eslint-disable-next-line @next/next/no-img-element -- imatges petites de Data Dragon
  return <img src={url} alt={`Objeto ${itemId}`} width={28} height={28} className={shape} />;
}
