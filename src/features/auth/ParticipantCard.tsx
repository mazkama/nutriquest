"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import QRCode from "qrcode";
import { ArrowRight, Copy, Download, PartyPopper, RefreshCw, Save, ShieldAlert } from "lucide-react";
import { rotateLoginTokenAction, updateParticipantProfileAction } from "@/features/auth/actions";
import { AGE_GROUP_LABELS } from "@/lib/utils";
import type { ToddlerAgeGroup } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Select } from "@/components/ui/input";
import { FeedbackBanner } from "@/components/ui/toast-banner";

interface Props {
  fullName: string;
  code: string;
  ageGroup: ToddlerAgeGroup;
  qrUrl: string;
  qrSvg: string;
  isNew: boolean;
}

/** Draws the participant card (name, code, QR) on a canvas so it can be saved to the phone gallery. */
async function downloadCard({ fullName, code, qrUrl }: Pick<Props, "fullName" | "code" | "qrUrl">) {
  const width = 1000;
  const height = 560;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#F4F6F3";
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = "#FFFFFF";
  ctx.beginPath();
  ctx.roundRect(24, 24, width - 48, height - 48, 36);
  ctx.fill();
  ctx.fillStyle = "#2F7A48";
  ctx.beginPath();
  ctx.roundRect(24, 24, width - 48, 96, [36, 36, 0, 0]);
  ctx.fill();

  ctx.fillStyle = "#FFFFFF";
  ctx.font = "800 40px system-ui, sans-serif";
  ctx.fillText("NutriQuest", 64, 86);
  ctx.font = "600 26px system-ui, sans-serif";
  ctx.textAlign = "right";
  ctx.fillText("Kartu Peserta", width - 64, 84);
  ctx.textAlign = "left";

  ctx.fillStyle = "#5A6D60";
  ctx.font = "600 26px system-ui, sans-serif";
  ctx.fillText("Nama", 64, 180);
  ctx.fillStyle = "#1F2A22";
  ctx.font = "800 44px system-ui, sans-serif";
  ctx.fillText(fullName.length > 22 ? `${fullName.slice(0, 21)}…` : fullName, 64, 232);

  ctx.fillStyle = "#5A6D60";
  ctx.font = "600 26px system-ui, sans-serif";
  ctx.fillText("Kode masuk", 64, 300);
  ctx.fillStyle = "#2F7A48";
  ctx.font = "900 64px ui-monospace, monospace";
  ctx.fillText(code, 64, 370);

  ctx.fillStyle = "#5A6D60";
  ctx.font = "600 22px system-ui, sans-serif";
  ctx.fillText("Scan QR dengan kamera HP untuk masuk.", 64, 440);
  ctx.fillStyle = "#C2410C";
  ctx.fillText("Jangan bagikan kartu ini kepada orang lain.", 64, 476);

  const qr = document.createElement("canvas");
  await QRCode.toCanvas(qr, qrUrl, { width: 340, margin: 1, errorCorrectionLevel: "M" });
  ctx.drawImage(qr, width - 64 - 340, 150, 340, 340);

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
  if (!blob) return;
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = `kartu-nutriquest-${code.toLowerCase()}.png`;
  link.click();
  URL.revokeObjectURL(link.href);
}

export function ParticipantCard({ fullName, code, ageGroup, qrUrl, qrSvg, isNew }: Props) {
  const router = useRouter();
  const [copied, setCopied] = React.useState(false);
  const [rotating, setRotating] = React.useState(false);
  const [notice, setNotice] = React.useState<{ variant: "success" | "error"; title: string } | null>(null);
  const [name, setName] = React.useState(fullName);
  const [age, setAge] = React.useState<ToddlerAgeGroup>(ageGroup);
  const [saving, setSaving] = React.useState(false);

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setNotice({ variant: "error", title: "Gagal menyalin. Catat kode secara manual." });
    }
  };

  const rotate = async () => {
    if (!window.confirm("Buat QR baru? QR dan kartu lama tidak bisa dipakai lagi. Kode masuk tetap sama.")) return;
    setRotating(true);
    const res = await rotateLoginTokenAction();
    setRotating(false);
    if (!res.ok) {
      setNotice({ variant: "error", title: res.message });
      return;
    }
    setNotice({ variant: "success", title: "QR baru dibuat. Unduh lagi kartu Ibu." });
    router.refresh();
  };

  const saveProfile = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    const res = await updateParticipantProfileAction({ fullName: name, toddlerAgeGroup: age });
    setSaving(false);
    if (!res.ok) {
      setNotice({ variant: "error", title: res.message });
      return;
    }
    window.location.reload();
  };

  return (
    <div className="space-y-6">
      {isNew ? (
        <section className="nq-card-soft flex flex-col gap-4 border-[#A8D5A2] p-5 sm:flex-row sm:items-center sm:p-6">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#A8D5A2]/50 text-[#1F5330]">
            <PartyPopper className="h-7 w-7" />
          </span>
          <div className="min-w-0 flex-1 space-y-1">
            <h1 className="text-2xl font-black text-[#26352B]">Selamat datang, {fullName}!</h1>
            <p className="font-semibold text-[#5A6D60]">
              Akun Ibu sudah jadi. <strong className="text-[#26352B]">Unduh atau foto kartu di bawah</strong> supaya bisa masuk lagi besok.
            </p>
          </div>
          <Link href="/assessment/pre-test" className={buttonVariants({ variant: "primary", className: "w-full sm:w-auto" })}>
            Mulai Pre-test
            <ArrowRight className="h-4 w-4" />
          </Link>
        </section>
      ) : (
        <section className="nq-card-soft space-y-1 p-5 sm:p-6">
          <h1 className="text-2xl font-black text-[#26352B] sm:text-3xl">Profil Saya</h1>
          <p className="font-semibold text-[#5A6D60]">Kartu peserta untuk masuk lagi di HP mana pun.</p>
        </section>
      )}

      {notice ? <FeedbackBanner variant={notice.variant} title={notice.title} /> : null}

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-5">
        {/* The card itself */}
        <Card className="overflow-hidden lg:col-span-3">
          <div className="flex items-center justify-between bg-[#2F7A48] px-5 py-3 text-white sm:px-6">
            <span className="text-lg font-black">NutriQuest</span>
            <span className="text-sm font-bold">Kartu Peserta</span>
          </div>
          <CardContent className="flex flex-col items-center gap-5 p-5 sm:flex-row sm:items-center sm:p-6">
            <div className="min-w-0 flex-1 space-y-3 text-center sm:text-left">
              <div>
                <p className="text-xs font-bold text-[#5A6D60]">Nama</p>
                <p className="truncate text-xl font-black text-[#26352B]">{fullName}</p>
              </div>
              <div>
                <p className="text-xs font-bold text-[#5A6D60]">Kode masuk</p>
                <p className="font-mono text-3xl font-black tracking-wider text-[#2F7A48]">{code}</p>
              </div>
              <Badge variant="green" className="w-fit">{AGE_GROUP_LABELS[ageGroup]}</Badge>
            </div>
            <div className="shrink-0 rounded-2xl border-2 border-[#E9EFE0] bg-white p-2">
              <div
                role="img"
                aria-label={`QR untuk masuk sebagai ${fullName}`}
                className="h-44 w-44 [&>svg]:h-full [&>svg]:w-full"
                dangerouslySetInnerHTML={{ __html: qrSvg }}
              />
            </div>
          </CardContent>
          <div className="flex flex-col gap-2 border-t-2 border-[#E9EFE0] p-4 sm:flex-row sm:flex-wrap sm:px-6">
            <Button variant="primary" onClick={() => downloadCard({ fullName, code, qrUrl })}>
              <Download className="h-4 w-4" />
              Unduh Kartu
            </Button>
            <Button variant="outline" onClick={copyCode}>
              <Copy className="h-4 w-4" />
              {copied ? "Kode disalin" : "Salin Kode"}
            </Button>
          </div>
        </Card>

        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Cara masuk lagi</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm font-semibold text-[#5A6D60]">
              <p>1. <strong className="text-[#26352B]">Scan QR</strong> dengan kamera HP, lalu tekan “Ya, Masuk”.</p>
              <p>2. Atau buka halaman Masuk dan <strong className="text-[#26352B]">ketik kode {code}</strong>.</p>
              <p className="flex gap-2 rounded-xl bg-[#FFD166]/20 p-2.5 text-[#6E4B00]">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
                Siapa pun yang memegang kode atau QR ini bisa membuka akun Ibu. Jika kartu tersebar, buat QR baru.
              </p>
              <Button variant="outline" size="sm" onClick={rotate} disabled={rotating}>
                <RefreshCw className="h-4 w-4" />
                {rotating ? "Membuat..." : "Buat QR Baru"}
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Ubah data</CardTitle>
              <CardDescription>Perbaiki nama atau usia balita bila salah ketik.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={saveProfile} className="space-y-3">
                <div className="space-y-1.5">
                  <label htmlFor="profile-name" className="block text-sm font-bold">Nama</label>
                  <Input id="profile-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={40} />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="profile-age" className="block text-sm font-bold">Usia Balita</label>
                  <Select id="profile-age" value={age} onChange={(e) => setAge(e.target.value as ToddlerAgeGroup)}>
                    <option value="1-2_tahun">1–2 tahun</option>
                    <option value="2-3_tahun">2–3 tahun</option>
                    <option value="3-5_tahun">3–5 tahun</option>
                  </Select>
                </div>
                <Button type="submit" variant="secondary" size="sm"
                  disabled={saving || name.trim().length < 2 || (name.trim() === fullName && age === ageGroup)}>
                  <Save className="h-4 w-4" />
                  {saving ? "Menyimpan..." : "Simpan"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
