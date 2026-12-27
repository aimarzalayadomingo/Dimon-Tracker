import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Dimon Tracker",
  description: "Competició de SoloQ entre amics, 2027",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ca">
      <body>{children}</body>
    </html>
  );
}
