import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function UnavailableLevel() {
  return (
    <Card>
      <CardHeader><CardTitle>Misi belum tersedia</CardTitle></CardHeader>
      <CardContent className="space-y-4">
        <p>Fasilitator atau administrator dapat menyiapkan materi misi ini.</p>
        <Link href="/game" className={buttonVariants()}>Kembali ke peta</Link>
      </CardContent>
    </Card>
  );
}
