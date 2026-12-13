import Link from "next/link";
import { Home } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function NotFoundPage() {
  return (
    <main className="min-h-screen bg-[#F4F6F3] flex items-center justify-center p-4">
      <Card className="max-w-md w-full text-center">
        <CardContent className="p-8 space-y-4">
          <p className="text-4xl">🍽️</p>
          <h1 className="text-2xl font-black text-[#26352B]">
            Halaman Tidak Ditemukan
          </h1>
          <p className="text-sm font-semibold text-[#5A6D60]">
            Maaf, halaman yang Anda cari belum tersedia atau telah dipindahkan.
          </p>
          <Link
            href="/dashboard"
            className={buttonVariants({ variant: "primary", size: "md" })}
          >
            <Home className="h-4 w-4" />
            Kembali ke Beranda
          </Link>
        </CardContent>
      </Card>
    </main>
  );
}
