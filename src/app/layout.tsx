import type { Metadata, Viewport } from "next";
import "./globals.css";
import { QueryProvider } from "@/components/providers/QueryProvider";
import { PwaRegister } from "@/components/pwa/PwaRegister";
import { NavigationProgress } from "@/components/layout/NavigationProgress";

export const metadata: Metadata = {
  title: "NutriQuest — Petualangan Piring Sehat",
  description:
    "Game edukasi gizi balita usia 1–5 tahun untuk ibu, fasilitator, dan tenaga kesehatan.",
  manifest: "/manifest.webmanifest",
};

export const viewport: Viewport = {
  themeColor: "#2F7A48",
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
      <body className="min-h-screen bg-[#F4F6F3] text-[#26352B] antialiased">
        <NavigationProgress />
        <QueryProvider>
          {children}
          <PwaRegister />
        </QueryProvider>
      </body>
    </html>
  );
}
