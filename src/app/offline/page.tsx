import Link from "next/link";
import { WifiOff } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function OfflinePage() {
  return (
    <main className="min-h-screen bg-[#FFF9ED] flex items-center justify-center p-4">
      <Card className="max-w-md w-full text-center">
        <CardContent className="p-8 space-y-4">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#FFD166]/45 text-[#6E4B00]">
            <WifiOff className="h-8 w-8" />
          </div>
          <h1 className="text-2xl font-black text-[#26352B]">
            Sedang Offline
          </h1>
          <p className="text-sm font-semibold text-[#5A6D60]">
            Koneksi internet tidak tersedia. Aset statis dan materi edukasi
            yang sudah dibuka tetap dapat diakses, sedangkan progres game dan
            asesmen memerlukan koneksi internet.
          </p>
          <Link
            href="/education"
            className={buttonVariants({ variant: "primary", size: "md" })}
          >
            Buka Materi Edukasi
          </Link>
        </CardContent>
      </Card>
    </main>
  );
}
