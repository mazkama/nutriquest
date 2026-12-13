import type { Metadata, Viewport } from "next";
import "./globals.css";
import { QueryProvider } from "@/components/providers/QueryProvider";
import { PwaRegister } from "@/components/pwa/PwaRegister";

export const metadata: Metadata = {
  title: "NutriQuest — Petualangan Piring Sehat",
  description:
    "Game edukasi gizi balita usia 1–5 tahun untuk ibu, fasilitator, dan tenaga kesehatan.",
  manifest: "/manifest.webmanifest",
};

export const viewport: Viewport = {
  themeColor: "#55A66F",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className="min-h-screen bg-[#FFF9ED] text-[#26352B] antialiased">
        <QueryProvider>
          {children}
          <PwaRegister />
        </QueryProvider>
      </body>
    </html>
  );
}
