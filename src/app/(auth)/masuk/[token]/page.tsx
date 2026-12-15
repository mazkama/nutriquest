import Link from "next/link";
import { redirect } from "next/navigation";
import { findByLoginToken } from "@/lib/auth/participant-account";
import { getServerAuthContext } from "@/lib/auth/session";
import { NutriLogo } from "@/components/illustrations/NutriIllustrations";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { QrLoginConfirm } from "@/features/auth/QrLoginConfirm";

export const metadata = { robots: { index: false } };

/**
 * Landing page of a participant's QR code. It asks before signing in, so link previews
 * (chat apps fetching the URL) never create a session and the person sees whose account it is.
 */
export default async function QrLoginPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const account = findByLoginToken(token);
  const session = await getServerAuthContext();
  if (account && session?.email === `${account.code.toLowerCase()}@peserta.nutriquest.local`) redirect("/dashboard");

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F4F6F3] px-4 py-8">
      <Card className="w-full max-w-md text-center">
        <CardHeader>
          <div className="mx-auto mb-2"><NutriLogo className="h-14 w-14" /></div>
          <CardTitle className="text-2xl">{account ? `Masuk sebagai ${account.fullName}?` : "QR Tidak Berlaku"}</CardTitle>
          <CardDescription>
            {account
              ? `Kode peserta ${account.code}. Pastikan ini akun Ibu sendiri.`
              : "QR ini sudah diganti atau tidak dikenal. Masuk dengan kode peserta, atau daftar baru."}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {account ? (
            <QrLoginConfirm token={token} />
          ) : (
            <Link href="/login" className={buttonVariants({ variant: "primary", className: "w-full" })}>Masuk dengan Kode</Link>
          )}
          <Link href="/" className="inline-block text-sm font-bold text-[#5A6D60] hover:text-[#26352B]">Bukan akun saya</Link>
        </CardContent>
      </Card>
    </main>
  );
}
