// Pàgina que es mostra quan una adreça no existeix (per exemple, /jugador/inventat).

import Link from "next/link";

export default function NotFound() {
  return (
    <div className="py-16 text-center">
      <p className="text-6xl font-black text-accent">404</p>
      <p className="mt-3 text-zinc-400">Esta página no existe.</p>
      <Link href="/" className="mt-6 inline-block text-sm text-zinc-300 hover:text-accent">
        ← Volver al ranking
      </Link>
    </div>
  );
}
