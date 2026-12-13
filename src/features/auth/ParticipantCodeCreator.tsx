"use client";

import * as React from "react";
import { KeyRound, UserPlus } from "lucide-react";
import { createParticipantCodeAction } from "@/features/auth/actions";
import { AGE_GROUP_LABELS } from "@/lib/utils";
import type { ToddlerAgeGroup } from "@/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Select } from "@/components/ui/input";
import { FeedbackBanner } from "@/components/ui/toast-banner";
import { HelpTip } from "@/components/help/Tip";

/** Facilitators create a code per mother; she signs in with only that code. */
export function ParticipantCodeCreator({ onCreated }: { onCreated?: () => void }) {
  const [initials, setInitials] = React.useState("");
  const [ageGroup, setAgeGroup] = React.useState<ToddlerAgeGroup>("2-3_tahun");
  const [busy, setBusy] = React.useState(false);
  const [result, setResult] = React.useState<{ ok: boolean; message: string; code?: string } | null>(null);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    const res = await createParticipantCodeAction({ initials, toddlerAgeGroup: ageGroup });
    setBusy(false);
    setResult(res);
    if (res.ok) {
      setInitials("");
      onCreated?.();
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><KeyRound className="h-5 w-5 text-[#2F7A48]" />Buat Kode Peserta<HelpTip text="Satu kode untuk satu ibu. Ibu masuk dengan kode ini di tab Peserta, tanpa email atau kata sandi." /></CardTitle>
        <CardDescription>
          Cukup isi inisial atau nama panggilan ibu, tanpa nama lengkap atau data pribadi lain. Berikan kode yang muncul kepada ibu.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <form onSubmit={submit} className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_auto_auto] sm:items-end">
          <div className="space-y-1.5">
            <label htmlFor="code-initials" className="block text-sm font-bold">Inisial / Nama Panggilan</label>
            <Input id="code-initials" value={initials} onChange={(e) => setInitials(e.target.value)} placeholder="Mis. Bu R." maxLength={40} />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="code-age" className="block text-sm font-bold">Usia Balita</label>
            <Select id="code-age" value={ageGroup} onChange={(e) => setAgeGroup(e.target.value as ToddlerAgeGroup)}>
              {Object.entries(AGE_GROUP_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </Select>
          </div>
          <Button type="submit" variant="primary" disabled={busy || !initials.trim()}>
            <UserPlus className="h-4 w-4" />{busy ? "Membuat..." : "Buat Kode"}
          </Button>
        </form>
        {result?.ok && result.code ? (
          <div className="rounded-2xl border-2 border-dashed border-[#55A66F] bg-[#A8D5A2]/20 p-4 text-center">
            <p className="text-sm font-bold text-[#5A6D60]">Kode peserta baru</p>
            <p className="text-3xl font-black tracking-widest text-[#1F5330]">{result.code}</p>
            <p className="mt-1 text-xs font-semibold text-[#5A6D60]">Ibu masuk di halaman Masuk → tab Peserta.</p>
          </div>
        ) : result ? <FeedbackBanner variant="error" title={result.message} /> : null}
      </CardContent>
    </Card>
  );
}
