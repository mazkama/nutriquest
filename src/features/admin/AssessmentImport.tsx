"use client";

import * as React from "react";
import { Download, FileSpreadsheet, Upload } from "lucide-react";
import { importAssessmentQuestionsAction } from "@/features/admin/actions";
import {
  MAX_IMPORT_ROWS, TEMPLATE_EXAMPLES, TEMPLATE_HEADERS, parseQuestionRows,
  type ImportRowError, type ImportedQuestion,
} from "@/lib/assessment/import";
import type { AssessmentQuestion } from "@/types";
import { HelpTip } from "@/components/help/Tip";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FeedbackBanner } from "@/components/ui/toast-banner";

const TYPE_LABEL = { both: "Pre & Post", pre_test: "Pre-Test", post_test: "Post-Test" } as const;
const MAX_FILE_BYTES = 2 * 1024 * 1024;

type Preview = { fileName: string; questions: ImportedQuestion[]; errors: ImportRowError[] };

/** Download a template, upload a filled .xlsx/.csv, preview the rows, then save them all at once. */
export function AssessmentImport({ existing, imported }: {
  existing: AssessmentQuestion[];
  imported: (questions: AssessmentQuestion[]) => void;
}) {
  const fileRef = React.useRef<HTMLInputElement>(null);
  const [preview, setPreview] = React.useState<Preview | null>(null);
  const [message, setMessage] = React.useState<{ ok: boolean; message: string } | null>(null);
  const [busy, setBusy] = React.useState(false);

  async function downloadTemplate() {
    const XLSX = await import("xlsx");
    const book = XLSX.utils.book_new();
    const sheet = XLSX.utils.aoa_to_sheet([[...TEMPLATE_HEADERS]]);
    sheet["!cols"] = TEMPLATE_HEADERS.map((_, i) => ({ wch: i === 0 ? 60 : 18 }));
    XLSX.utils.book_append_sheet(book, sheet, "Soal");
    const guide = XLSX.utils.aoa_to_sheet([
      ["Petunjuk pengisian"],
      ["1. Isi soal di sheet \"Soal\", satu soal per baris, mulai baris 2. Jangan ubah judul kolom di baris 1."],
      ["2. Jenis: keduanya (pre-test dan post-test), pre, atau post. Kosong = keduanya."],
      ["3. Bobot: angka bulat 1-100. Kosong = 10."],
      ["4. Pilihan A-F: minimal 2 pilihan, isi berurutan. Kolom pilihan yang tidak dipakai biarkan kosong."],
      ["5. Jawaban Benar: satu huruf A-F yang menunjuk pilihan yang terisi."],
      [`6. Maksimal ${MAX_IMPORT_ROWS} soal sekali impor. Soal yang sudah ada di bank soal akan ditolak.`],
      [],
      ["Contoh baris (salin ke sheet Soal jika ingin memakainya):"],
      [...TEMPLATE_HEADERS],
      ...TEMPLATE_EXAMPLES,
    ]);
    guide["!cols"] = [{ wch: 70 }, ...TEMPLATE_HEADERS.slice(1).map(() => ({ wch: 16 }))];
    XLSX.utils.book_append_sheet(book, guide, "Petunjuk");
    XLSX.writeFile(book, "template-soal-nutriquest.xlsx");
  }

  async function readFile(file: File) {
    setMessage(null);
    setPreview(null);
    if (file.size > MAX_FILE_BYTES) {
      setMessage({ ok: false, message: "File terlalu besar (maksimal 2 MB)." });
      return;
    }
    try {
      const XLSX = await import("xlsx");
      const book = XLSX.read(await file.arrayBuffer(), { type: "array" });
      const name = book.SheetNames.find((sheet) => sheet.toLowerCase() === "soal") ?? book.SheetNames[0];
      if (!name) throw new Error("no sheet");
      const rows = XLSX.utils.sheet_to_json<unknown[]>(book.Sheets[name]!, { header: 1, blankrows: false, defval: "" });
      setPreview({ fileName: file.name, ...parseQuestionRows(rows, existing.map((q) => q.questionText)) });
    } catch {
      setMessage({ ok: false, message: "File tidak bisa dibaca. Pakai file .xlsx atau .csv dari template." });
    }
  }

  async function save() {
    if (!preview?.questions.length) return;
    setBusy(true);
    setMessage(null);
    try {
      const result = await importAssessmentQuestionsAction({
        questions: preview.questions.map(({ questionText, assessmentType, points, options }) => ({ questionText, assessmentType, points, options })),
      });
      if (result.ok && result.data) {
        imported(result.data.questions);
        setPreview(null);
        setMessage({ ok: true, message: `${result.data.count} soal berhasil ditambahkan.` });
      } else {
        setMessage({ ok: false, message: result.message });
      }
    } catch {
      setMessage({ ok: false, message: "Impor gagal diproses. Coba lagi." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-1.5">Impor soal dari Excel
          <HelpTip text="Tambah banyak soal sekaligus: unduh template, isi di Excel, lalu unggah. Soal baru langsung aktif." />
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {message && <FeedbackBanner variant={message.ok ? "success" : "error"} title={message.message} />}
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" onClick={() => void downloadTemplate()}>
            <Download className="h-4 w-4" />Unduh template
          </Button>
          <Button type="button" onClick={() => fileRef.current?.click()} disabled={busy}>
            <Upload className="h-4 w-4" />Impor dari Excel
          </Button>
          <input ref={fileRef} type="file" accept=".xlsx,.xls,.csv" className="hidden" aria-label="Pilih file soal"
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (file) void readFile(file);
            }} />
        </div>

        {preview && (
          <div className="space-y-3">
            <p className="flex items-center gap-2 text-sm font-bold">
              <FileSpreadsheet className="h-4 w-4 shrink-0" />
              <span className="min-w-0 break-all">{preview.fileName}</span>
            </p>
            <p className="text-sm">
              <span className="font-bold text-[#2E7D4F]">{preview.questions.length} soal siap disimpan</span>
              {preview.errors.length > 0 && <>, <span className="font-bold text-[#B3261E]">{preview.errors.length} baris bermasalah</span> (tidak ikut disimpan)</>}.
              Belum ada yang tersimpan.
            </p>

            {preview.errors.length > 0 && (
              <ul className="max-h-48 space-y-1 overflow-y-auto rounded-xl border border-[#F2B8B5] bg-[#FDF2F1] p-3 text-sm">
                {preview.errors.map((error) => (
                  <li key={error.row}><span className="font-bold">Baris {error.row}:</span> {error.message}</li>
                ))}
              </ul>
            )}

            {preview.questions.length > 0 && (
              <div className="max-h-96 overflow-auto rounded-xl border">
                <table className="w-full min-w-[560px] text-left text-sm">
                  <thead className="sticky top-0 bg-[#F3F7F1]">
                    <tr><th className="p-2">Baris</th><th className="p-2">Pertanyaan</th><th className="p-2">Jenis</th><th className="p-2">Bobot</th><th className="p-2">Jawaban benar</th></tr>
                  </thead>
                  <tbody>
                    {preview.questions.map((q) => (
                      <tr key={q.row} className="border-t align-top">
                        <td className="p-2">{q.row}</td>
                        <td className="p-2">{q.questionText}<div className="text-xs text-[#687A6E]">{q.options.length} pilihan</div></td>
                        <td className="p-2 whitespace-nowrap">{TYPE_LABEL[q.assessmentType]}</td>
                        <td className="p-2">{q.points}</td>
                        <td className="p-2">{q.options.find((o) => o.isCorrect)?.text}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              <Button type="button" onClick={() => void save()} disabled={busy || !preview.questions.length}>
                {busy ? "Menyimpan..." : `Simpan ${preview.questions.length} soal`}
              </Button>
              <Button type="button" variant="outline" onClick={() => setPreview(null)} disabled={busy}>Batal</Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
