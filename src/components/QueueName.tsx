// El nom de la cua que s'està mirant. Escrivim tots dos noms i el CSS amaga el que no toca:
// la classe in-data-[queue=flex]:... vol dir "si algun element de més amunt té data-queue=flex".
// Així funciona fins i tot a les parts de la pàgina que el servidor prepara sense saber la cua.

import { QUEUES } from "@/domain/queues.ts";

export function QueueName({ long = false }: { long?: boolean }) {
  const key = long ? "longLabel" : "label";
  return (
    <>
      <span className="in-data-[queue=flex]:hidden">{QUEUES.soloq[key]}</span>
      <span className="hidden in-data-[queue=flex]:inline">{QUEUES.flex[key]}</span>
    </>
  );
}
