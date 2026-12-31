// El nom de la galeta i el script que la llegeix abans de pintar la pàgina.
// Fitxer a part (sense "use client") perquè el llegeixin tant el servidor com el navegador.

export const QUEUE_COOKIE = "cola";

/**
 * S'executa al navegador ABANS de pintar: posa <html data-queue="flex"> si la galeta ho diu,
 * perquè els colors de Flex surtin des del primer moment (sense veure un instant el lila).
 */
export const QUEUE_SCRIPT = `try{if(/(?:^|; )${QUEUE_COOKIE}=flex(?:;|$)/.test(document.cookie))document.documentElement.dataset.queue="flex"}catch(e){}`;
