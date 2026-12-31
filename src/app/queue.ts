// Quina cua (SoloQ o Flex) està mirant el visitant.
//
// Es guarda en una galeta (cookie): un text petit que el navegador desa i envia al servidor a
// cada petició. La posa el botó lateral (QueueSwitch) i aquí la llegim. Si no n'hi ha, SoloQ.

import { cookies } from "next/headers";
import { DEFAULT_QUEUE, isQueue, type Queue } from "@/domain/queues.ts";
import { QUEUE_COOKIE } from "@/components/queueCookie.ts";

export async function getQueue(): Promise<Queue> {
  const value = (await cookies()).get(QUEUE_COOKIE)?.value;
  return isQueue(value) ? value : DEFAULT_QUEUE;
}
