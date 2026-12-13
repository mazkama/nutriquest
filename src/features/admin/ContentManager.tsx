"use client";

import * as React from "react";
import { Plus, Search, Trash2 } from "lucide-react";
import { deleteContentAction } from "@/features/admin/actions";
import { HelpTip, Tip } from "@/components/help/Tip";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { FeedbackBanner } from "@/components/ui/toast-banner";
import { cn } from "@/lib/utils";

export type ContentKind = "article" | "food" | "portion" | "game_question" | "assessment_question" | "indicator";

type Status = { label: string; tone: "muted" | "warn" } | null;

/**
 * List + editor layout used for every admin content type:
 * search the list, click an item to edit it, "+ Tambah" for a new one, trash icon to delete.
 */
export function ContentManager<T>({
  title, help, items, getId, getTitle, getMeta, getStatus, selectedId, onSelect,
  deleteKind, onDeleted, addLabel = "Tambah", toolbar, children,
}: {
  title: string;
  help: string;
  items: T[];
  getId: (item: T) => string;
  getTitle: (item: T) => string;
  getMeta?: (item: T) => string;
  getStatus?: (item: T) => Status;
  selectedId: string;
  onSelect: (id: string) => void;
  deleteKind?: ContentKind;
  onDeleted?: (id: string, deactivated: boolean) => void;
  addLabel?: string;
  toolbar?: React.ReactNode;
  children: React.ReactNode;
}) {
  const [query, setQuery] = React.useState("");
  const [confirming, setConfirming] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);
  const [notice, setNotice] = React.useState<{ ok: boolean; message: string } | null>(null);

  const editorRef = React.useRef<HTMLDivElement>(null);
  // On narrow screens the editor sits below the list: bring it into view after picking an item.
  const select = (id: string) => {
    onSelect(id);
    if (window.innerWidth < 1024) {
      requestAnimationFrame(() => editorRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
    }
  };

  const q = query.trim().toLowerCase();
  const visible = items.filter((item) =>
    !q || getTitle(item).toLowerCase().includes(q) || (getMeta?.(item) ?? "").toLowerCase().includes(q));
  const selected = items.find((item) => getId(item) === selectedId);

  async function remove(id: string) {
    if (!deleteKind) return;
    setBusy(true);
    const result = await deleteContentAction({ kind: deleteKind, id });
    setBusy(false);
    setConfirming(null);
    setNotice({ ok: result.ok, message: result.message });
    if (result.ok) {
      onDeleted?.(id, Boolean(result.data?.deactivated));
      if (id === selectedId && !result.data?.deactivated) onSelect("");
    }
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex flex-wrap items-center justify-between gap-2 [&>*]:min-w-0">
          <CardTitle className="flex min-w-0 items-center gap-1.5"><span className="min-w-0">{title}</span><HelpTip text={help} /></CardTitle>
          {toolbar}
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {notice ? <FeedbackBanner variant={notice.ok ? "success" : "error"} title={notice.message} /> : null}
        <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(220px,300px)_minmax(0,1fr)] [&>*]:min-w-0">
          {/* List */}
          <div className="space-y-2">
            <div className="flex gap-2">
              <div className="relative min-w-0 flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A9C90]" />
                <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Cari..." className="pl-9" aria-label={`Cari ${title}`} />
              </div>
              <Tip text={`Buat ${title.toLowerCase()} baru. Isi formulir di sebelahnya lalu simpan.`}>
                <Button type="button" size="sm" variant={selectedId === "" ? "primary" : "outline"} onClick={() => select("")}>
                  <Plus className="h-4 w-4" />{addLabel}
                </Button>
              </Tip>
            </div>
            <p className="text-xs font-bold text-[#8A9C90]">{visible.length} dari {items.length} item</p>
            <ul className="max-h-[60vh] space-y-1.5 overflow-y-auto pr-1">
              {visible.length === 0 ? (
                <li className="rounded-2xl border-2 border-dashed border-[#E9EFE0] p-4 text-center text-sm font-semibold text-[#8A9C90]">
                  {items.length ? "Tidak ada yang cocok dengan pencarian." : "Belum ada data. Klik Tambah untuk membuat."}
                </li>
              ) : visible.map((item) => {
                const id = getId(item);
                const status = getStatus?.(item) ?? null;
                const active = id === selectedId;
                return (
                  <li key={id} className={cn("rounded-2xl border-2 transition-colors",
                    active ? "border-[#55A66F] bg-[#A8D5A2]/20" : "border-[#E9EFE0] bg-white hover:border-[#A8D5A2]")}>
                    {confirming === id ? (
                      <div className="flex flex-wrap items-center gap-2 p-2.5">
                        <span className="flex-1 text-xs font-extrabold text-[#B93838]">Hapus “{getTitle(item)}”?</span>
                        <Button type="button" size="sm" variant="outline" disabled={busy} onClick={() => setConfirming(null)}>Batal</Button>
                        <Button type="button" size="sm" disabled={busy} onClick={() => void remove(id)}
                          className="bg-[#C93B3B] text-white hover:bg-[#B03030]">{busy ? "Menghapus..." : "Ya, hapus"}</Button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1">
                        <button type="button" onClick={() => select(id)} title="Klik untuk mengubah item ini"
                          className="min-w-0 flex-1 cursor-pointer p-2.5 text-left">
                          <span className="block truncate text-sm font-extrabold text-[#26352B]">{getTitle(item)}</span>
                          <span className="flex min-w-0 items-center gap-1.5">
                            {getMeta ? <span className="truncate text-xs font-semibold text-[#5A6D60]">{getMeta(item)}</span> : null}
                            {status ? (
                              <span className={cn("shrink-0 rounded-full px-2 py-0.5 text-[10px] font-black",
                                status.tone === "warn" ? "bg-[#FFD166]/50 text-[#6E4B00]" : "bg-[#E9EFE0] text-[#5A6D60]")}>
                                {status.label}
                              </span>
                            ) : null}
                          </span>
                        </button>
                        {deleteKind ? (
                          // Native title tooltip: a custom bubble would be clipped by the scrolling list.
                          <button type="button" aria-label={`Hapus ${getTitle(item)}`} onClick={() => setConfirming(id)}
                            title="Hapus item ini. Jika sudah dipakai peserta, item hanya dinonaktifkan."
                            className="mr-1.5 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl text-[#8A9C90] hover:bg-[#F7C8C8]/50 hover:text-[#B93838]">
                            <Trash2 className="h-4 w-4" />
                          </button>
                        ) : null}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Editor */}
          <div ref={editorRef} className="scroll-mt-20 rounded-2xl border-2 border-[#E9EFE0] bg-[#FAFBF8] p-3 sm:p-4">
            <p className="mb-3 truncate text-xs font-black uppercase tracking-wider text-[#8A9C90]">
              {selected ? `Ubah: ${getTitle(selected)}` : `${addLabel} baru`}
            </p>
            {children}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
