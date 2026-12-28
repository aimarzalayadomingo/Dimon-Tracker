"use client";
// "use client": aquest component s'executa AL NAVEGADOR, perquè ha de reaccionar quan
// cliques (posar "Actualizando…", mostrar el missatge). Tots els altres components
// del projecte s'executen al servidor.

import { useActionState } from "react";
import { refreshNow, type RefreshState } from "@/app/actions.ts";

export function RefreshButton() {
  // useActionState connecta el formulari amb la Server Action i ens dona:
  //  - state:   el que ha retornat refreshNow l'últim cop (el missatge)
  //  - action:  el que cal posar al formulari
  //  - pending: true mentre el servidor està treballant
  const [state, action, pending] = useActionState<RefreshState | null>(refreshNow, null);

  return (
    <form action={action} className="relative">
      <button
        type="submit"
        disabled={pending}
        className="rounded-full bg-accent px-5 py-1.5 font-display text-lg font-bold tracking-wide text-ink uppercase transition hover:bg-white disabled:cursor-wait disabled:opacity-60"
      >
        {pending ? "Actualizando…" : "Actualizar"}
      </button>
      {state && !pending && (
        <p
          className={`absolute top-full right-0 mt-2 text-xs whitespace-nowrap ${state.ok ? "text-win" : "text-amber-400"}`}
        >
          {state.message}
        </p>
      )}
    </form>
  );
}
