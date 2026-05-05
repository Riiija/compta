import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SoftCOMPTA - Maquette ERP",
  description: "Prototype React de l'ERP comptable SoftCOMPTA compatible Vercel.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
