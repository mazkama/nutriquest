"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import {
  upsertArticleAction, upsertFoodItemAction, upsertPortionAction, type getAdminCatalogAction,
} from "@/features/admin/actions";
import { ContentManager } from "@/features/admin/ContentManager";
import { FieldLabel } from "@/components/help/Tip";
import type { EducationalArticle, FoodItem, PortionGuideline } from "@/types";
import { AGE_GROUP_LABELS, EDUCATION_CATEGORY_LABELS, FOOD_CATEGORY_META } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/input";
import { FeedbackBanner } from "@/components/ui/toast-banner";

type Catalog = NonNullable<Awaited<ReturnType<typeof getAdminCatalogAction>>["data"]>;

function FoodCategories({ value }: { value?: FoodItem["category"] }) {
  return <Select name="category" defaultValue={value}>
    {Object.entries(FOOD_CATEGORY_META).map(([key, { label }]) => <option key={key} value={key}>{label}</option>)}
  </Select>;
}

function ArticleEditor({ article, saved }: {
  article?: EducationalArticle;
  saved: (article: EducationalArticle) => void;
}) {
  const [status, setStatus] = useState<{ ok: boolean; message: string } | null>(null);
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const title = String(form.get("title"));
    const slug = article?.slug ?? title.toLowerCase().normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 120);

    setPending(true);
    try {
      const result = await upsertArticleAction({
        id: article?.id, title, slug, category: form.get("category"), summary: form.get("summary"),
        content: form.get("content"), sourceReference: form.get("reference"), isPublished: form.has("published"),
      });
      setStatus(result);
      if (result.ok && result.data) saved(result.data);
    } catch {
      setStatus({ ok: false, message: "Artikel gagal disimpan." });
    } finally {
      setPending(false);
    }
  }

  return <form className="space-y-3" onSubmit={submit}>
    {status && <FeedbackBanner variant={status.ok ? "success" : "error"} title={status.message} />}
    <FieldLabel label="Judul" help="Judul materi yang tampil di daftar Edukasi peserta."><Input name="title" defaultValue={article?.title} required /></FieldLabel>
    <FieldLabel label="Kategori" help="Peserta bisa menyaring materi berdasarkan kategori ini."><Select name="category" defaultValue={article?.category}>
      {Object.entries(EDUCATION_CATEGORY_LABELS).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
    </Select></FieldLabel>
    <FieldLabel label="Ringkasan" help="Satu sampai dua kalimat yang tampil di kartu materi."><Textarea name="summary" defaultValue={article?.summary} required /></FieldLabel>
    <FieldLabel label="Isi materi" help="Pisahkan paragraf dengan satu baris kosong (tekan Enter dua kali)."><Textarea name="content" rows={8} defaultValue={article?.content.join("\n\n")} required /></FieldLabel>
    <FieldLabel label="Referensi" help="Sumber ilmiah, misalnya pedoman Kemenkes, WHO, atau Buku KIA."><Input name="reference" defaultValue={article?.sourceReference} required /></FieldLabel>
    <label className="flex gap-2 text-sm font-bold">
      <input name="published" type="checkbox" defaultChecked={Boolean(article && article.isPublished !== false)} />Terbitkan untuk peserta (jika tidak dicentang, tersimpan sebagai draf)
    </label>
    <Button type="submit" disabled={pending}>{pending ? "Menyimpan..." : "Simpan artikel"}</Button>
  </form>;
}

function FoodEditor({ food, saved }: { food?: FoodItem; saved: (food: FoodItem) => void }) {
  const [status, setStatus] = useState<{ ok: boolean; message: string } | null>(null);
  const [pending, setPending] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [illustration, setIllustration] = useState(food?.illustrationKey ?? "");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setPending(true);
    try {
      const result = await upsertFoodItemAction({
        id: food?.id, name: form.get("name"), category: form.get("category"), illustrationKey: illustration,
        description: form.get("description"), defaultPortionHint: form.get("hint"), isActive: form.has("active"),
      });
      setStatus(result);
      if (result.ok && result.data) saved(result.data);
    } catch {
      setStatus({ ok: false, message: "Bahan pangan gagal disimpan." });
    } finally {
      setPending(false);
    }
  }

  async function upload(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.set("file", file);
      const response = await fetch("/api/upload", { method: "POST", body: formData });
      const result: { url?: string; error?: string; message?: string } = await response.json();
      if (response.ok && result.url) setIllustration(result.url);
      setStatus({ ok: response.ok, message: result.error ?? result.message ?? "Ilustrasi siap disimpan." });
    } catch {
      setStatus({ ok: false, message: "Ilustrasi gagal diunggah." });
    } finally {
      setUploading(false);
    }
  }

  return <form className="space-y-3" onSubmit={submit}>
    {status && <FeedbackBanner variant={status.ok ? "success" : "error"} title={status.message} />}
    <FieldLabel label="Nama bahan" help="Nama yang tampil di kartu Food Hunter, Build My Plate, dan menu."><Input name="name" defaultValue={food?.name} required /></FieldLabel>
    <FieldLabel label="Kelompok pangan" help="Jawaban yang dianggap benar di Food Hunter."><FoodCategories value={food?.category} /></FieldLabel>
    <FieldLabel label="Deskripsi" help="Penjelasan singkat kandungan atau manfaat bahan."><Textarea name="description" defaultValue={food?.description} required /></FieldLabel>
    <FieldLabel label="Catatan porsi" help="Contoh porsi yang disarankan saat menyusun menu, misalnya 2 sendok makan."><Input name="hint" defaultValue={food?.defaultPortionHint} /></FieldLabel>
    <FieldLabel label="Ilustrasi bawaan atau URL" help="Terisi otomatis setelah unggah gambar. Bisa juga diisi kode ilustrasi bawaan."><Input value={illustration} onChange={(event) => setIllustration(event.target.value)} /></FieldLabel>
    <FieldLabel label="Unggah gambar" help="PNG, JPEG, atau WebP hingga 2 MB. Setelah unggah, tekan Simpan.">
      <Input type="file" accept="image/png,image/jpeg,image/webp" disabled={uploading}
        onChange={(event) => { void upload(event.target.files?.[0]); }} />
    </FieldLabel>
    <label className="flex items-center gap-2 text-sm font-bold">
      <input name="active" type="checkbox" defaultChecked={food?.isActive !== false} />Tampilkan di permainan (hapus centang untuk menyembunyikan)
    </label>
    <Button type="submit" disabled={pending || uploading}>Simpan bahan pangan</Button>
  </form>;
}

function PortionEditor({ portion, saved }: { portion?: PortionGuideline; saved: (portion: PortionGuideline) => void }) {
  const [status, setStatus] = useState<{ ok: boolean; message: string } | null>(null);
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setPending(true);
    try {
      const result = await upsertPortionAction({
        id: portion?.id, ageGroup: form.get("age"), category: form.get("category"),
        recommendedPortionText: form.get("portion"), referenceNote: form.get("reference"),
      });
      setStatus(result);
      if (result.ok && result.data) saved(result.data);
    } catch {
      setStatus({ ok: false, message: "Panduan porsi gagal disimpan." });
    } finally {
      setPending(false);
    }
  }

  return <form className="space-y-3" onSubmit={submit}>
    {status && <FeedbackBanner variant={status.ok ? "success" : "error"} title={status.message} />}
    <FieldLabel label="Kelompok usia" help="Satu panduan untuk tiap pasangan usia dan kelompok pangan."><Select name="age" defaultValue={portion?.ageGroup}>
      {Object.entries(AGE_GROUP_LABELS).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
    </Select></FieldLabel>
    <FieldLabel label="Kelompok pangan"><FoodCategories value={portion?.category} /></FieldLabel>
    <FieldLabel label="Panduan porsi" help="Tampil sebagai acuan saat ibu menyusun My Nutrition Plan."><Textarea name="portion" defaultValue={portion?.recommendedPortionText} required /></FieldLabel>
    <FieldLabel label="Referensi" help="Sumber acuan porsi."><Input name="reference" defaultValue={portion?.referenceNote} required /></FieldLabel>
    <Button type="submit" disabled={pending}>Simpan panduan porsi</Button>
  </form>;
}

type Tab = "articles" | "foods" | "portions";
const TABS: { id: Tab; label: string }[] = [
  { id: "articles", label: "Materi Edukasi" }, { id: "foods", label: "Bahan Pangan" }, { id: "portions", label: "Panduan Porsi" },
];

export function AdminEducationFoodPanel({ catalog }: { catalog: Catalog }) {
  const [tab, setTab] = useState<Tab>("articles");
  const [articles, setArticles] = useState(catalog.articles);
  const [foods, setFoods] = useState(catalog.foods);
  const [portions, setPortions] = useState(catalog.portions);
  const [articleId, setArticleId] = useState("");
  const [foodId, setFoodId] = useState("");
  const [portionId, setPortionId] = useState("");
  const portionKey = (item: PortionGuideline) => item.id ?? `${item.ageGroup}-${item.category}`;

  const tabs = <div role="tablist" className="flex flex-wrap gap-2">
    {TABS.map((item) => (
      <button key={item.id} type="button" role="tab" aria-selected={tab === item.id} onClick={() => setTab(item.id)}
        className={`cursor-pointer rounded-2xl border-2 px-4 py-2 text-sm font-extrabold ${tab === item.id
          ? "border-[#55A66F] bg-[#55A66F] text-white" : "border-[#DCE6D5] bg-white text-[#5A6D60] hover:border-[#55A66F]"}`}>
        {item.label}
      </button>
    ))}
  </div>;

  return <div className="space-y-4">
    {tabs}
    {tab === "articles" ? (
      <ContentManager title="Materi edukasi" addLabel="Tambah materi" deleteKind="article"
        help="Artikel yang dibaca peserta di menu Edukasi. Klik artikel untuk mengubah, atau Tambah untuk membuat baru."
        items={articles} getId={(item) => item.id} getTitle={(item) => item.title}
        getMeta={(item) => EDUCATION_CATEGORY_LABELS[item.category]}
        getStatus={(item) => item.isPublished === false ? { label: "Draf", tone: "muted" }
          : item.summary.includes("[DRAFT") || item.title.includes("[DRAFT") ? { label: "Konten draf", tone: "warn" } : null}
        selectedId={articleId} onSelect={setArticleId}
        onDeleted={(id, deactivated) => setArticles((current) => deactivated
          ? current.map((item) => item.id === id ? { ...item, isPublished: false } : item)
          : current.filter((item) => item.id !== id))}>
        <ArticleEditor key={articleId} article={articles.find((item) => item.id === articleId)} saved={(item) => {
          setArticles((current) => [item, ...current.filter((row) => row.id !== item.id)]);
          setArticleId(item.id);
        }} />
      </ContentManager>
    ) : null}
    {tab === "foods" ? (
      <ContentManager title="Bahan pangan" addLabel="Tambah bahan" deleteKind="food"
        help="Kartu makanan yang dipakai di Food Hunter, Build My Plate, dan My Nutrition Plan."
        items={foods} getId={(item) => item.id} getTitle={(item) => item.name}
        getMeta={(item) => FOOD_CATEGORY_META[item.category].label}
        getStatus={(item) => item.isActive === false ? { label: "Nonaktif", tone: "muted" } : null}
        selectedId={foodId} onSelect={setFoodId}
        onDeleted={(id, deactivated) => setFoods((current) => deactivated
          ? current.map((item) => item.id === id ? { ...item, isActive: false } : item)
          : current.filter((item) => item.id !== id))}>
        <FoodEditor key={foodId} food={foods.find((item) => item.id === foodId)} saved={(item) => {
          setFoods((current) => [item, ...current.filter((row) => row.id !== item.id)]);
          setFoodId(item.id);
        }} />
      </ContentManager>
    ) : null}
    {tab === "portions" ? (
      <ContentManager title="Panduan porsi" addLabel="Tambah panduan" deleteKind="portion"
        help="Acuan porsi per usia dan kelompok pangan, tampil di Level 5 My Nutrition Plan."
        items={portions} getId={portionKey}
        getTitle={(item) => `${AGE_GROUP_LABELS[item.ageGroup]} · ${FOOD_CATEGORY_META[item.category].label}`}
        getMeta={(item) => item.recommendedPortionText}
        selectedId={portionId} onSelect={setPortionId}
        onDeleted={(id) => setPortions((current) => current.filter((item) => portionKey(item) !== id))}>
        <PortionEditor key={portionId} portion={portions.find((item) => portionKey(item) === portionId)} saved={(item) => {
          setPortions((current) => [item, ...current.filter((row) =>
            portionKey(row) !== portionId && portionKey(row) !== portionKey(item))]);
          setPortionId(portionKey(item));
        }} />
      </ContentManager>
    ) : null}
  </div>;
}
