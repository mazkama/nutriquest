"use client";

import * as React from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { LogIn, ArrowLeft, KeyRound, QrCode, UserCog, UserPlus } from "lucide-react";
import { loginSchema, type LoginInput } from "@/lib/validations/auth";
import { loginAction, participantCodeLoginAction } from "@/features/auth/actions";
import { NutriLogo } from "@/components/illustrations/NutriIllustrations";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { FeedbackBanner } from "@/components/ui/toast-banner";

export function LoginForm({ redirectTo, status }: {
  redirectTo?: string;
  status?: string;
}) {
  const [feedback, setFeedback] = React.useState<{
    variant: "success" | "error";
    title: string;
  } | null>(
    status === "password-updated"
      ? { variant: "success", title: "Kata sandi diperbarui. Silakan masuk kembali." }
      : status === "link-invalid"
        ? { variant: "error", title: "Tautan sudah tidak berlaku." }
        : null
  );

  const [mode, setMode] = React.useState<"participant" | "staff">(redirectTo?.startsWith("/admin") ? "staff" : "participant");
  const [code, setCode] = React.useState("");
  const [codeBusy, setCodeBusy] = React.useState(false);

  const onCodeSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setFeedback(null);
    setCodeBusy(true);
    const res = await participantCodeLoginAction({ code });
    setCodeBusy(false);
    if (!res.ok) {
      setFeedback({ variant: "error", title: res.message });
      return;
    }
    window.location.assign(res.redirectTo ?? "/dashboard");
  };

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = async (data: LoginInput) => {
    setFeedback(null);
    const res = await loginAction({ ...data, redirectTo });
    if (!res.ok) {
      setFeedback({ variant: "error", title: res.message });
      return;
    }

    window.location.assign(res.redirectTo ?? "/dashboard");
  };


  return (
    <main className="min-h-screen bg-[#F4F6F3] flex flex-col items-center justify-center px-4 py-8">
      <div className="w-full max-w-md space-y-5">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-bold text-[#5A6D60] hover:text-[#26352B]"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Halaman Awal
        </Link>

        <Card>
          <CardHeader className="text-center">
            <div className="mx-auto mb-2">
              <NutriLogo className="h-14 w-14" />
            </div>
            <CardTitle className="text-2xl">Masuk ke NutriQuest</CardTitle>
            <CardDescription>
              {mode === "participant"
                ? "Masukkan kode dari Kartu Peserta Ibu."
                : "Khusus administrator."}
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-5">
            {feedback ? (
              <FeedbackBanner
                variant={feedback.variant}
                title={feedback.title}
              />
            ) : null}

            <div role="tablist" className="grid grid-cols-2 gap-2 rounded-2xl bg-[#F4F6F3] p-1">
              {([
                ["participant", "Peserta", KeyRound],
                ["staff", "Admin", UserCog],
              ] as const).map(([value, label, Icon]) => (
                <button key={value} type="button" role="tab" aria-selected={mode === value}
                  onClick={() => { setMode(value); setFeedback(null); }}
                  className={`flex min-h-11 items-center justify-center gap-1.5 rounded-xl text-sm font-extrabold transition-colors ${
                    mode === value ? "bg-[#2F7A48] text-white" : "text-[#5A6D60] hover:bg-white"}`}>
                  <Icon className="h-4 w-4" />{label}
                </button>
              ))}
            </div>

            {mode === "participant" ? (
              <form key="participant" onSubmit={onCodeSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <label htmlFor="participant-code" className="block text-sm font-bold text-[#26352B]">Kode Peserta</label>
                  <Input id="participant-code" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())}
                    placeholder="NQ-XXXXXX" autoComplete="off" autoCapitalize="characters" spellCheck={false}
                    className="text-center text-lg font-black tracking-widest" />
                  <p className="text-xs font-semibold text-[#5A6D60]">
                    Kode tertulis di Kartu Peserta, menu Profil.
                  </p>
                </div>
                <Button type="submit" variant="primary" className="w-full" disabled={codeBusy || code.trim().length < 9}>
                  <LogIn className="h-5 w-5" />
                  {codeBusy ? "Memproses..." : "Masuk"}
                </Button>
                <p className="flex items-start gap-2 rounded-xl bg-[#F4F6F3] p-3 text-xs font-semibold text-[#5A6D60]">
                  <QrCode className="h-4 w-4 shrink-0 text-[#2F7A48]" />
                  Punya kartu ber-QR? Cukup scan QR-nya dengan kamera HP, tidak perlu mengetik kode.
                </p>
                <div className="border-t-2 border-[#E9EFE0] pt-4 text-center">
                  <p className="mb-2 text-sm font-semibold text-[#5A6D60]">Belum punya akun?</p>
                  <Link href="/register" className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-2xl border-2 border-[#A8D5A2] bg-white px-4 text-base font-bold text-[#1F5330] hover:bg-[#EAF3E7]">
                    <UserPlus className="h-5 w-5" />
                    Daftar Gratis
                  </Link>
                </div>
              </form>
            ) : (
            <form key="staff" onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-sm font-bold text-[#26352B]">
                  Alamat Email
                </label>
                <Input
                  type="email"
                  autoComplete="username"
                  placeholder="ibu@contoh.id"
                  {...register("email")}
                />
                {errors.email ? (
                  <p className="text-xs font-bold text-[#C93B3B]">
                    {errors.email.message}
                  </p>
                ) : null}
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="block text-sm font-bold text-[#26352B]">
                    Kata Sandi
                  </label>
                  <Link
                    href="/forgot-password"
                    className="text-xs font-bold text-[#2F7A48] hover:underline"
                  >
                    Lupa kata sandi?
                  </Link>
                </div>
                <Input
                  type="password"
                  autoComplete="current-password"
                  placeholder="Minimal 8 karakter"
                  {...register("password")}
                />
                {errors.password ? (
                  <p className="text-xs font-bold text-[#C93B3B]">
                    {errors.password.message}
                  </p>
                ) : null}
              </div>

              <Button
                type="submit"
                variant="primary"
                className="w-full"
                disabled={isSubmitting}
              >
                <LogIn className="h-5 w-5" />
                {isSubmitting ? "Memproses..." : "Masuk"}
              </Button>
            </form>
            )}

          </CardContent>
        </Card>
      </div>
    </main>
  );
}
