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
    <form action={action} className="flex items-center gap-3">
      {state && !pending && (
        <span className={`hidden text-xs sm:inline ${state.ok ? "text-emerald-400" : "text-amber-400"}`}>
          {state.message}
        </span>
      )}
      <button
        type="submit"
        disabled={pending}
        className="rounded-md border border-gold/60 px-3 py-2 text-sm font-medium text-gold transition hover:bg-gold hover:text-zinc-950 disabled:cursor-wait disabled:opacity-60"
      >
        {pending ? "Actualizando…" : "↻ Actualizar"}
      </button>
    </form>
  );
}
