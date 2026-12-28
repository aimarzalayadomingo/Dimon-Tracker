// Pàgina "/jugador/[puuid]": el detall d'un jugador i les seves últimes 5 partides.

import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { MatchCard } from "@/components/MatchCard.tsx";
import { OpggLink } from "@/components/OpggLink.tsx";
import { Loading } from "@/components/PageTitle.tsx";
import { RankBadge } from "@/components/RankBadge.tsx";
import { StatValue } from "@/components/StatValue.tsx";
import { getDdragonVersion } from "../../ddragon.ts";
import { loadPlayerDetail } from "../../data.ts";

// Aquí no podem fer generateStaticParams (els jugadors canvien), així que el `params`
// es llegeix DINS del Suspense: Next.js prepara la part fixa i espera la visita per a la resta.
export default function PlayerPage({ params }: PageProps<"/jugador/[puuid]">) {
  return (
    <>
      <Link href="/" className="text-sm text-zinc-400 hover:text-gold">
        ← Ranking
      </Link>
      <Suspense fallback={<Loading />}>
        <PlayerDetail params={params} />
      </Suspense>
    </>
  );
}

async function PlayerDetail({ params }: { params: Promise<{ puuid: string }> }) {
  const { puuid } = await params;
  // Promise.all: les dues coses es demanen alhora, en lloc d'una darrere l'altra.
  const [detail, version] = await Promise.all([loadPlayerDetail(puuid), getDdragonVersion()]);
  if (!detail) notFound();

  const { stats, recentMatches } = detail;
  const wins = recentMatches.filter((m) => m.win && !m.remake).length;
  const losses = recentMatches.filter((m) => !m.win && !m.remake).length;

  return (
    <div className="mt-3 space-y-8">
      {/* Capçalera del jugador */}
      <section className="flex flex-wrap items-center justify-between gap-6 rounded-xl border border-zinc-800 bg-zinc-900/60 p-6">
        <div>
          <h1 className="text-3xl font-bold">
            {stats.player.gameName}
            <span className="ml-2 text-lg font-normal text-zinc-500">#{stats.player.tagLine}</span>
          </h1>
          <div className="mt-3">
            <RankBadge rank={stats.rank} size="lg" />
          </div>
        </div>
        <div className="flex items-center gap-8">
          <Stat label="Partidas" value={<span className="tabular-nums">{stats.games}</span>} />
          <Stat label="Winrate" value={<StatValue stat="winrate" value={stats.winrate} />} />
          <Stat label="KDA" value={<StatValue stat="kda" value={stats.kda} />} />
          <OpggLink riotId={stats.player} />
        </div>
      </section>

      {/* Últimes partides */}
      <section>
        <div className="mb-3 flex items-baseline justify-between">
          <h2 className="text-xl font-bold">Últimas partidas</h2>
          {recentMatches.length > 0 && (
            <p className="text-sm">
              <span className="text-emerald-400">{wins}V</span>{" "}
              <span className="text-red-400">{losses}D</span>
            </p>
          )}
        </div>
        {recentMatches.length === 0 ? (
          <p className="text-zinc-400">Todavía no hay partidas desde el inicio de la competición.</p>
        ) : (
          <div className="space-y-2">
            {recentMatches.map((m) => (
              <MatchCard key={m.matchId} match={m} version={version} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="text-center">
      <p className="text-xs uppercase tracking-wider text-zinc-400">{label}</p>
      <p className="text-xl font-bold">{value}</p>
    </div>
  );
}
