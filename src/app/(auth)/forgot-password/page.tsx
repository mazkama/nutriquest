import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";

export default function ForgotPasswordPage() {
  return (
    <main className="grid min-h-screen place-items-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader><CardTitle>Lupa kata sandi</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <p>Admin: hubungi administrator NutriQuest lainnya. Admin dapat membuat kata sandi baru untuk akun Anda di menu Peserta &amp; Peran.</p>
          <p>Peserta (ibu): tidak memakai kata sandi. Kode dan QR ada di Kartu Peserta (menu Profil). Jika kode hilang dan Ibu sudah keluar dari akun, hubungi admin, atau daftar baru.</p>
          <Link href="/login" className={buttonVariants({ variant: "outline" })}>Kembali ke Masuk</Link>
        </CardContent>
      </Card>
    </main>
  );
}
