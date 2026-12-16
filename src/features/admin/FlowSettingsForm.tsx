"use client";

import * as React from "react";
import { Save } from "lucide-react";
import { saveFlowSettingsAction } from "@/features/admin/actions";
import type { FlowSettings } from "@/lib/game/flow-rules";
import { FieldLabel } from "@/components/help/Tip";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { FeedbackBanner } from "@/components/ui/toast-banner";

/** Admin form for when the post-test opens: number of full rounds and waiting hours. */
export function FlowSettingsForm({ initial }: { initial: FlowSettings }) {
  const [minRounds, setMinRounds] = React.useState(String(initial.minRounds));
  const [delayHours, setDelayHours] = React.useState(String(initial.delayHours));
  const [busy, setBusy] = React.useState(false);
  const [notice, setNotice] = React.useState<{ ok: boolean; message: string } | null>(null);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    const res = await saveFlowSettingsAction({ minRounds, delayHours });
    setBusy(false);
    setNotice({ ok: res.ok, message: res.message });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Syarat Post-Test</CardTitle>
        <CardDescription>
          Post-test terbuka jika peserta sudah memainkan kelima misi sebanyak jumlah putaran ini
          dan jeda waktu sejak putaran pertama selesai sudah lewat.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={submit} className="space-y-4">
          {notice ? <FeedbackBanner variant={notice.ok ? "success" : "error"} title={notice.message} /> : null}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FieldLabel label="Jumlah putaran" help="Satu putaran = kelima misi selesai. 2 berarti semua misi dimainkan dua kali.">
              <Input type="number" inputMode="numeric" min={1} max={5} value={minRounds} onChange={(e) => setMinRounds(e.target.value)} />
            </FieldLabel>
            <FieldLabel label="Jeda (jam)" help="Dihitung dari saat kelima misi pertama kali selesai. 24 = satu hari. 0 = tanpa jeda.">
              <Input type="number" inputMode="numeric" min={0} max={168} value={delayHours} onChange={(e) => setDelayHours(e.target.value)} />
            </FieldLabel>
          </div>
          <Button type="submit" variant="primary" disabled={busy}>
            <Save className="h-4 w-4" />
            {busy ? "Menyimpan..." : "Simpan Syarat"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
