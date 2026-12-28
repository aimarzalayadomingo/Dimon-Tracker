import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Dimon Tracker",
  description: "Competició de SoloQ entre amics, 2027",
};

// El layout és el marc comú de totes les pàgines: el que hi ha aquí surt a totes,
// i el contingut de cada pàgina s'insereix on diu {children}.
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ca">
      <body>
        <header>
          <h1>Dimon Tracker</h1>
          {/* <Link> és com un enllaç <a>, però canvia de pàgina sense recarregar-la sencera */}
          <nav>
            <Link href="/">Rànquing</Link> | <Link href="/tops">Tops</Link>
          </nav>
          <hr />
        </header>
        {children}
      </body>
    </html>
  );
}
