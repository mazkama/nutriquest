"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft, UserPlus } from "lucide-react";
import { registerParticipantAction } from "@/features/auth/actions";
import { NutriLogo } from "@/components/illustrations/NutriIllustrations";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Select } from "@/components/ui/input";
import { FeedbackBanner } from "@/components/ui/toast-banner";
import type { ToddlerAgeGroup } from "@/types";

export function RegisterForm() {
  const [fullName, setFullName] = React.useState("");
  const [ageGroup, setAgeGroup] = React.useState<ToddlerAgeGroup | "">("");
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setBusy(true);
    const res = await registerParticipantAction({ fullName, toddlerAgeGroup: ageGroup });
    if (!res.ok) {
      setBusy(false);
      setError(res.message);
      return;
    }
    window.location.assign(res.redirectTo ?? "/profil?baru=1");
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#F4F6F3] px-4 py-8">
      <div className="w-full max-w-md space-y-5">
        <Link href="/" className="inline-flex items-center gap-2 text-sm font-bold text-[#5A6D60] hover:text-[#26352B]">
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Halaman Awal
        </Link>
        <Card>
          <CardHeader className="text-center">
            <div className="mx-auto mb-2"><NutriLogo className="h-14 w-14" /></div>
            <CardTitle className="text-2xl">Daftar NutriQuest</CardTitle>
            <CardDescription>Gratis dan cepat. Setelah daftar, Ibu langsung mendapat kode dan QR untuk masuk lagi.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={onSubmit} className="space-y-4">
              {error ? <FeedbackBanner variant="error" title={error} /> : null}
              <div className="space-y-1.5">
                <label htmlFor="reg-name" className="block text-sm font-bold text-[#26352B]">Nama Ibu (atau nama panggilan)</label>
                <Input id="reg-name" value={fullName} onChange={(e) => setFullName(e.target.value)}
                  placeholder="Mis. Bu Rina" autoComplete="nickname" maxLength={40} />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="reg-age" className="block text-sm font-bold text-[#26352B]">Usia Balita</label>
                <Select id="reg-age" value={ageGroup} onChange={(e) => setAgeGroup(e.target.value as ToddlerAgeGroup)}>
                  <option value="" disabled>Pilih usia balita</option>
                  <option value="1-2_tahun">1–2 tahun</option>
                  <option value="2-3_tahun">2–3 tahun</option>
                  <option value="3-5_tahun">3–5 tahun</option>
                </Select>
              </div>
              <Button type="submit" variant="primary" className="w-full" disabled={busy || fullName.trim().length < 2 || !ageGroup}>
                <UserPlus className="h-5 w-5" />
                {busy ? "Membuat akun..." : "Daftar dan Mulai"}
              </Button>
              <p className="text-center text-sm font-semibold text-[#5A6D60]">
                Sudah punya kode?{" "}
                <Link href="/login" className="font-extrabold text-[#2F7A48] hover:underline">Masuk di sini</Link>
              </p>
            </form>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
