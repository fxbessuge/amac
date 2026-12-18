import type { Metadata } from "next";
import Navbar from "@/src/components/Navbar";
import "./globals.css";

export const metadata: Metadata = {
  title: "AMAC | Association Miréenne Artistique et Culturelle",
  description:
    "L'AMAC favorise la pratique artistique, la découverte culturelle et le partage créatif à Miré et dans ses environs.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <body className="min-h-screen bg-white text-slate-800">
        <Navbar />

        {children}
      </body>
    </html>
  );
}