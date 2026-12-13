"use client";

import * as React from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { LogIn, ArrowLeft, KeyRound, UserCog } from "lucide-react";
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

  const [mode, setMode] = React.useState<"participant" | "staff">(redirectTo?.startsWith("/facilitator") || redirectTo?.startsWith("/admin") ? "staff" : "participant");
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
    <main className="min-h-screen bg-[#FFF9ED] flex flex-col items-center justify-center px-4 py-8">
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
                ? "Masukkan kode peserta dari fasilitator untuk memulai."
                : "Masuk sebagai fasilitator atau administrator."}
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-5">
            {feedback ? (
              <FeedbackBanner
                variant={feedback.variant}
                title={feedback.title}
              />
            ) : null}

            <div role="tablist" className="grid grid-cols-2 gap-2 rounded-2xl bg-[#FFF9ED] p-1">
              {([
                ["participant", "Peserta", KeyRound],
                ["staff", "Fasilitator / Admin", UserCog],
              ] as const).map(([value, label, Icon]) => (
                <button key={value} type="button" role="tab" aria-selected={mode === value}
                  onClick={() => { setMode(value); setFeedback(null); }}
                  className={`flex min-h-11 items-center justify-center gap-1.5 rounded-xl text-sm font-extrabold transition-colors ${
                    mode === value ? "bg-[#55A66F] text-white" : "text-[#5A6D60] hover:bg-white"}`}>
                  <Icon className="h-4 w-4" />{label}
                </button>
              ))}
            </div>

            {mode === "participant" ? (
              <form onSubmit={onCodeSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <label htmlFor="participant-code" className="block text-sm font-bold text-[#26352B]">Kode Peserta</label>
                  <Input id="participant-code" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())}
                    placeholder="NQ-XXXXXX" autoComplete="off" autoCapitalize="characters" spellCheck={false}
                    className="text-center text-lg font-black tracking-widest" />
                  <p className="text-xs font-semibold text-[#5A6D60]">
                    Kode diberikan fasilitator saat sesi. Simpan kode agar Ibu bisa melanjutkan permainan.
                  </p>
                </div>
                <Button type="submit" variant="primary" className="w-full" disabled={codeBusy || code.trim().length < 9}>
                  <LogIn className="h-5 w-5" />
                  {codeBusy ? "Memproses..." : "Mulai Bermain"}
                </Button>
              </form>
            ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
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
                    className="text-xs font-bold text-[#55A66F] hover:underline"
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
