"use client";
// La pestanya del lateral dret que canvia entre SoloQ i Flex.
//
// Com funciona un clic:
//  1. Comença l'onada: una franja del color de la cua de destí que creua la pantalla de dreta a esquerra.
//  2. Quan l'onada tapa la pantalla (a mig camí), desem la cua a la galeta, canviem el color de la web
//     (<html data-queue="flex">) i demanem al servidor que torni a preparar la pàgina (router.refresh()),
//     que ara llegirà la galeta nova i portarà les dades de l'altra cua.
//  3. L'onada acaba de sortir per l'esquerra i es treu.
//
// Hi ha dues pestanyes ("FLEX" i "SOLOQ") i el CSS en mostra només una, segons la cua actual:
// així el botó és correcte des del primer moment, sense haver de llegir la galeta aquí.

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { QUEUES, type Queue } from "@/domain/queues.ts";
import { QUEUE_COOKIE } from "./queueCookie.ts";

const ONE_YEAR = 60 * 60 * 24 * 365;
const WAVE_MS = 700; // la durada de l'animació (animate-wave a globals.css)

// Les classes de cada pestanya, senceres perquè Tailwind les trobi.
const TABS: Record<Queue, { visible: string; color: string; wave: string }> = {
  flex: {
    visible: "flex in-data-[queue=flex]:hidden",
    color: "bg-flex",
    // transparent a les vores (onada suau) i color sòlid entre el 25 % i el 75 %
    wave: "bg-[linear-gradient(90deg,transparent,var(--color-flex)_25%,var(--color-flex)_75%,transparent)]",
  },
  soloq: {
    visible: "hidden in-data-[queue=flex]:flex",
    color: "bg-soloq",
    wave: "bg-[linear-gradient(90deg,transparent,var(--color-soloq)_25%,var(--color-soloq)_75%,transparent)]",
  },
};

export function QueueSwitch() {
  const router = useRouter();
  const [wave, setWave] = useState<Queue | null>(null); // cua de destí mentre passa l'onada
  const [, startTransition] = useTransition();

  function switchTo(target: Queue) {
    if (wave !== null) return; // ja n'hi ha una en marxa
    setWave(target);
    setTimeout(() => {
      document.cookie = `${QUEUE_COOKIE}=${target}; path=/; max-age=${ONE_YEAR}; samesite=lax`;
      if (target === "flex") document.documentElement.dataset.queue = "flex";
      else delete document.documentElement.dataset.queue;
      // startTransition: mentre arriben les dades noves, es continua veient la pàgina d'abans.
      startTransition(() => router.refresh());
    }, WAVE_MS / 2);
    // Treiem l'onada amb un temporitzador i no amb "quan acabi l'animació": si l'usuari té
    // les animacions desactivades, l'onada no es mostra i aquell avís no arribaria mai.
    setTimeout(() => setWave(null), WAVE_MS);
  }

  return (
    <>
      {(["flex", "soloq"] as const).map((target) => (
        <button
          key={target}
          type="button"
          onClick={() => switchTo(target)}
          aria-label={`Ver ${QUEUES[target].longLabel}`}
          className={`fixed top-1/2 right-0 z-40 -translate-y-1/2 flex-col items-center gap-3 rounded-l-2xl py-5 pr-2 pl-2.5 text-ink shadow-[0_0_30px_-8px] shadow-black transition-all hover:pr-4 ${TABS[target].visible} ${TABS[target].color}`}
        >
          <span aria-hidden className="text-lg leading-none font-bold">
            ←
          </span>
          {/* writing-mode vertical + girar 180° = text de baix a dalt, és a dir, girat -90° */}
          <span className="rotate-180 font-display text-xl font-extrabold tracking-[0.25em] uppercase [writing-mode:vertical-rl]">
            {QUEUES[target].label}
          </span>
        </button>
      ))}

      {/* L'onada. pointer-events-none: no bloqueja els clics. motion-reduce: no surt si l'usuari no vol animacions. */}
      {wave !== null && (
        <div
          aria-hidden
          className={`pointer-events-none fixed inset-y-0 left-0 z-50 w-[200vw] animate-wave motion-reduce:hidden ${TABS[wave].wave}`}
        />
      )}
    </>
  );
}
