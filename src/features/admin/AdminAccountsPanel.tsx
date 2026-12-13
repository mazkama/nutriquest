"use client";

import * as React from "react";
import { KeyRound, Search, Trash2, UserPlus } from "lucide-react";
import {
  assignFacilitatorParticipantAction, createStaffAccountAction, deleteUserAction, getAdminUsersAction,
  setUserPasswordAction, updateUserRoleAction,
} from "@/features/admin/actions";
import { ParticipantCodeCreator } from "@/features/auth/ParticipantCodeCreator";
import { FieldLabel, HelpTip } from "@/components/help/Tip";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Select } from "@/components/ui/input";
import { FeedbackBanner } from "@/components/ui/toast-banner";
import { cn, ROLE_LABELS } from "@/lib/utils";
import type { StaffParticipantSummary, UserRole } from "@/types";

type Account = NonNullable<Awaited<ReturnType<typeof getAdminUsersAction>>["data"]>[number];
type Notice = { ok: boolean; message: string } | null;

function Notice({ notice }: { notice: Notice }) {
  return notice ? <FeedbackBanner variant={notice.ok ? "success" : "error"} title={notice.message} /> : null;
}

function StaffAccountForm({ created }: { created: () => void }) {
  const [notice, setNotice] = React.useState<Notice>(null);
  const [busy, setBusy] = React.useState(false);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setBusy(true);
    const result = await createStaffAccountAction({
      fullName: data.get("name"), email: data.get("email"), password: data.get("password"), role: data.get("role"),
    });
    setBusy(false);
    setNotice(result);
    if (result.ok) {
      form.reset();
      created();
    }
  }
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-1.5"><UserPlus className="h-5 w-5 text-[#55A66F]" />Buat akun staf
          <HelpTip text="Akun untuk fasilitator atau admin baru. Mereka masuk lewat tab Fasilitator / Admin dengan email dan kata sandi ini." />
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <Notice notice={notice} />
        <form onSubmit={submit} className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <FieldLabel label="Nama"><Input name="name" required placeholder="Mis. Sonya" /></FieldLabel>
          <FieldLabel label="Email" help="Dipakai untuk masuk. Tidak perlu email sungguhan selama hanya dipakai lokal.">
            <Input name="email" type="email" required placeholder="nama@nutriquest.test" />
          </FieldLabel>
          <FieldLabel label="Kata sandi awal" help="Minimal 8 karakter. Berikan langsung kepada pemilik akun.">
            <Input name="password" type="text" minLength={8} required autoComplete="off" />
          </FieldLabel>
          <FieldLabel label="Peran" help="Fasilitator mendampingi peserta. Admin bisa mengelola semua konten dan akun.">
            <Select name="role" defaultValue="facilitator">
              <option value="facilitator">Fasilitator</option><option value="admin">Administrator</option>
            </Select>
          </FieldLabel>
          <div className="sm:col-span-2"><Button type="submit" disabled={busy}>{busy ? "Membuat..." : "Buat akun"}</Button></div>
        </form>
      </CardContent>
    </Card>
  );
}

function AccountEditor({ account, isSelf, changed, removed }: {
  account: Account; isSelf: boolean; changed: () => void; removed: () => void;
}) {
  const [notice, setNotice] = React.useState<Notice>(null);
  const [role, setRole] = React.useState<UserRole>(account.role);
  const [password, setPassword] = React.useState("");
  const [confirmDelete, setConfirmDelete] = React.useState(false);
  const [busy, setBusy] = React.useState(false);

  async function run(action: () => Promise<{ ok: boolean; message: string }>, after?: () => void) {
    setBusy(true);
    const result = await action();
    setBusy(false);
    setNotice(result);
    if (result.ok) after?.();
  }

  return (
    <div className="space-y-4">
      <div>
        <p className="text-lg font-black text-[#26352B]">{account.fullName}</p>
        <p className="text-sm font-semibold text-[#5A6D60]">
          {account.role === "participant" ? `Kode peserta: ${account.participantCode ?? "-"}` : account.email}
        </p>
      </div>
      <Notice notice={notice} />

      <div className="grid gap-2 sm:grid-cols-[1fr_auto] sm:items-end">
        <FieldLabel label="Peran" help="Mengubah peran akan mengeluarkan akun dari sesinya. Akun yang sedang Anda pakai tetap admin.">
          <Select value={role} onChange={(event) => setRole(event.target.value as UserRole)} disabled={isSelf}>
            <option value="participant">Peserta</option><option value="facilitator">Fasilitator</option><option value="admin">Administrator</option>
          </Select>
        </FieldLabel>
        <Button type="button" variant="outline" disabled={busy || isSelf || role === account.role}
          onClick={() => void run(() => updateUserRoleAction({ profileId: account.id, role }), changed)}>Simpan peran</Button>
      </div>

      {account.role !== "participant" ? (
        <div className="grid gap-2 sm:grid-cols-[1fr_auto] sm:items-end">
          <FieldLabel label="Kata sandi baru" help="Minimal 8 karakter. Pemilik akun perlu masuk ulang setelah diganti.">
            <Input type="text" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="off" />
          </FieldLabel>
          <Button type="button" variant="outline" disabled={busy || password.length < 8}
            onClick={() => void run(() => setUserPasswordAction({ profileId: account.id, password }), () => setPassword(""))}>
            <KeyRound className="h-4 w-4" />Ganti kata sandi
          </Button>
        </div>
      ) : null}

      <div className="rounded-2xl border-2 border-[#F7C8C8] bg-white p-3">
        {confirmDelete ? (
          <div className="flex flex-wrap items-center gap-2">
            <span className="flex-1 text-sm font-extrabold text-[#B93838]">
              {account.role === "participant"
                ? "Hapus peserta beserta seluruh nilai, progres, dan menunya? Tindakan ini tidak bisa dibatalkan."
                : "Hapus akun ini? Tindakan ini tidak bisa dibatalkan."}
            </span>
            <Button type="button" size="sm" variant="outline" onClick={() => setConfirmDelete(false)}>Batal</Button>
            <Button type="button" size="sm" disabled={busy} className="bg-[#C93B3B] text-white hover:bg-[#B03030]"
              onClick={() => void run(() => deleteUserAction(account.id), removed)}>Ya, hapus</Button>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[#5A6D60]">Ekspor laporan terlebih dahulu sebelum menghapus peserta.</span>
            <Button type="button" size="sm" variant="outline" disabled={isSelf} onClick={() => setConfirmDelete(true)}
              className="border-[#F7C8C8] text-[#B93838]">
              <Trash2 className="h-4 w-4" />Hapus akun
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

export function AdminAccountsPanel({ initialUsers, participants, currentUserId }: {
  initialUsers: Account[];
  participants: StaffParticipantSummary[];
  currentUserId?: string;
}) {
  const [users, setUsers] = React.useState(initialUsers);
  const [selectedId, setSelectedId] = React.useState(initialUsers[0]?.id ?? "");
  const [query, setQuery] = React.useState("");
  const [roleFilter, setRoleFilter] = React.useState<"all" | UserRole>("all");
  const [facilitatorId, setFacilitatorId] = React.useState("");
  const [participantId, setParticipantId] = React.useState("");
  const [assignNotice, setAssignNotice] = React.useState<Notice>(null);

  const refresh = React.useCallback(async () => {
    const result = await getAdminUsersAction();
    if (result.data) setUsers(result.data);
  }, []);

  const q = query.trim().toLowerCase();
  const visible = users.filter((user) => (roleFilter === "all" || user.role === roleFilter)
    && (!q || user.fullName.toLowerCase().includes(q) || user.email.toLowerCase().includes(q)
      || (user.participantCode ?? "").toLowerCase().includes(q)));
  const selected = users.find((user) => user.id === selectedId);
  const facilitators = users.filter((user) => user.role === "facilitator");

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-2 [&>*]:min-w-0">
        <ParticipantCodeCreator onCreated={() => void refresh()} />
        <StaffAccountForm created={() => void refresh()} />
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-1.5">Semua akun
            <HelpTip text="Klik akun untuk mengubah peran, mengganti kata sandi staf, atau menghapusnya." />
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(220px,320px)_minmax(0,1fr)] [&>*]:min-w-0">
            <div className="space-y-2">
              <div className="flex gap-2">
                <div className="relative min-w-0 flex-1">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A9C90]" />
                  <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Cari nama, email, kode..." className="pl-9" />
                </div>
                <Select aria-label="Filter peran" className="w-28 shrink-0" value={roleFilter} onChange={(event) => setRoleFilter(event.target.value as "all" | UserRole)}>
                  <option value="all">Semua</option><option value="participant">Peserta</option>
                  <option value="facilitator">Fasilitator</option><option value="admin">Admin</option>
                </Select>
              </div>
              <ul className="max-h-[60vh] space-y-1.5 overflow-y-auto pr-1">
                {visible.map((user) => (
                  <li key={user.id}>
                    <button type="button" onClick={() => setSelectedId(user.id)}
                      className={cn("w-full cursor-pointer rounded-2xl border-2 p-2.5 text-left",
                        user.id === selectedId ? "border-[#55A66F] bg-[#A8D5A2]/20" : "border-[#E9EFE0] bg-white hover:border-[#A8D5A2]")}>
                      <span className="block truncate text-sm font-extrabold text-[#26352B]">{user.fullName}</span>
                      <span className="block truncate text-xs font-semibold text-[#5A6D60]">
                        {ROLE_LABELS[user.role]} · {user.role === "participant" ? user.participantCode : user.email}
                      </span>
                    </button>
                  </li>
                ))}
                {visible.length === 0 ? <li className="p-4 text-center text-sm font-semibold text-[#8A9C90]">Tidak ada akun yang cocok.</li> : null}
              </ul>
            </div>
            <div className="rounded-2xl border-2 border-[#E9EFE0] bg-[#FAFBF8] p-4">
              {selected ? (
                <AccountEditor key={selected.id} account={selected} isSelf={selected.id === currentUserId}
                  changed={() => void refresh()}
                  removed={() => { setSelectedId(""); void refresh(); }} />
              ) : <p className="text-sm font-semibold text-[#8A9C90]">Pilih akun di daftar.</p>}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-1.5">Tugaskan peserta ke fasilitator
            <HelpTip text="Fasilitator hanya melihat dan menilai peserta yang ditugaskan kepadanya. Kode yang dibuat fasilitator otomatis tertugaskan." />
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <Notice notice={assignNotice} />
          <div className="grid gap-3 md:grid-cols-3">
            <Select aria-label="Fasilitator" value={facilitatorId} onChange={(event) => setFacilitatorId(event.target.value)}>
              <option value="">Pilih fasilitator</option>
              {facilitators.map((user) => <option key={user.id} value={user.id}>{user.fullName}</option>)}
            </Select>
            <Select aria-label="Peserta" value={participantId} onChange={(event) => setParticipantId(event.target.value)}>
              <option value="">Pilih peserta</option>
              {participants.map((p) => <option key={p.id} value={p.id}>{p.fullName} · {p.participantCode}</option>)}
            </Select>
            <Button variant="secondary" disabled={!participantId || !facilitatorId} onClick={async () => {
              setAssignNotice(await assignFacilitatorParticipantAction({ participantId, facilitatorId }));
            }}>Tugaskan</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
