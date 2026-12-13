import { jsPDF } from "jspdf";
import * as XLSX from "xlsx";

export interface ParticipantReportRow {
  participantCode: string;
  fullName: string;
  toddlerAgeGroup: string;
  completedLevels: number;
  totalPoints: number;
  preTestScore: number | null;
  postTestScore: number | null;
}

export function exportParticipantsToExcel(
  rows: ParticipantReportRow[],
  filename = "laporan-nutriquest.xlsx"
) {
  const sheetData = rows.map((r) => ({
    "Kode Peserta": r.participantCode,
    "Nama Peserta": r.fullName,
    "Usia Balita": r.toddlerAgeGroup,
    "Level Selesai": `${r.completedLevels}/5`,
    "Total Poin": r.totalPoints,
    "Skor Pre-Test (%)": r.preTestScore ?? "-",
    "Skor Post-Test (%)": r.postTestScore ?? "-",
    "Selisih Skor":
      r.preTestScore !== null && r.postTestScore !== null
        ? r.postTestScore - r.preTestScore
        : "-",
  }));

  const worksheet = XLSX.utils.json_to_sheet(sheetData);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Laporan NutriQuest");
  XLSX.writeFile(workbook, filename);
}

export function exportParticipantsToPdf(
  rows: ParticipantReportRow[],
  title = "Laporan Progres & Asesmen NutriQuest",
  filename = "laporan-nutriquest.pdf"
) {
  const doc = new jsPDF();
  doc.setFontSize(16);
  doc.text(title, 14, 18);
  doc.setFontSize(10);
  doc.text(
    `Tanggal Cetak: ${new Date().toLocaleDateString("id-ID")} • Total Peserta: ${rows.length}`,
    14,
    26
  );

  let y = 38;
  rows.forEach((r, idx) => {
    const pre = r.preTestScore !== null ? `${r.preTestScore}%` : "-";
    const post = r.postTestScore !== null ? `${r.postTestScore}%` : "-";
    doc.setFontSize(10);
    doc.text(
      `${idx + 1}. [${r.participantCode}] ${r.fullName} | Level: ${r.completedLevels}/5 | Poin: ${r.totalPoints} | Pre: ${pre} | Post: ${post}`,
      14,
      y
    );
    y += 8;
    if (y > 275) {
      doc.addPage();
      y = 20;
    }
  });

  doc.save(filename);
}
