"use client";

import * as React from "react";
import { LogIn } from "lucide-react";
import { qrLoginAction } from "@/features/auth/actions";
import { Button } from "@/components/ui/button";
import { FeedbackBanner } from "@/components/ui/toast-banner";

export function QrLoginConfirm({ token }: { token: string }) {
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const confirm = async () => {
    setBusy(true);
    setError(null);
    const res = await qrLoginAction({ token });
    if (!res.ok) {
      setBusy(false);
      setError(res.message);
      return;
    }
    window.location.assign(res.redirectTo ?? "/dashboard");
  };
  return (
    <div className="space-y-3">
      {error ? <FeedbackBanner variant="error" title={error} /> : null}
      <Button variant="primary" size="lg" className="w-full" onClick={confirm} disabled={busy}>
        <LogIn className="h-5 w-5" />
        {busy ? "Memproses..." : "Ya, Masuk"}
      </Button>
    </div>
  );
}
