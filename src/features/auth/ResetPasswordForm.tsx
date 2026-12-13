"use client";

import { useActionState } from "react";
import { resetPasswordAction } from "@/features/auth/actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export function ResetPasswordForm({ token }: { token: string }) {
  const [state, action, pending] = useActionState(
    (_previous: { message: string }, formData: FormData) =>
      resetPasswordAction({
        token,
        password: formData.get("password"),
        confirmPassword: formData.get("confirmPassword"),
      }),
    { ok: false, message: "" }
  );

  return (
    <main className="grid min-h-screen place-items-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader><CardTitle>Atur kata sandi baru</CardTitle></CardHeader>
        <CardContent>
          <form action={action} className="space-y-4">
            {state.message && <p role="alert" className="text-sm text-red-700">{state.message}</p>}
            <label className="block space-y-1 text-sm font-bold">
              Kata sandi baru
              <Input name="password" type="password" autoComplete="new-password" minLength={8} required />
            </label>
            <label className="block space-y-1 text-sm font-bold">
              Konfirmasi kata sandi
              <Input name="confirmPassword" type="password" autoComplete="new-password" minLength={8} required />
            </label>
            <Button type="submit" disabled={pending}>{pending ? "Menyimpan…" : "Simpan kata sandi"}</Button>
          </form>
        </CardContent>
      </Card>
    </main>
  );
}
