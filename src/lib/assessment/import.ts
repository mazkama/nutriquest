/**
 * Bulk import of pre-test/post-test questions from a spreadsheet.
 * Pure functions only: the browser reads the file into rows, this module turns rows into
 * questions plus per-row errors, and the server re-validates before saving.
 */

export type ImportAssessmentType = "pre_test" | "post_test" | "both";

export interface ImportedQuestion {
  /** Spreadsheet row number (1-based, header is row 1), for messages. */
  row: number;
  questionText: string;
  assessmentType: ImportAssessmentType;
  points: number;
  options: { text: string; isCorrect: boolean }[];
}

export interface ImportRowError {
  row: number;
  message: string;
}

export const OPTION_LETTERS = ["A", "B", "C", "D", "E", "F"] as const;
export const DEFAULT_POINTS = 10;
export const MAX_IMPORT_ROWS = 200;

export const TEMPLATE_HEADERS = [
  "Pertanyaan",
  "Jenis (keduanya/pre/post)",
  "Bobot (1-100)",
  ...OPTION_LETTERS.map((letter) => `Pilihan ${letter}`),
  "Jawaban Benar (A-F)",
] as const;

export const TEMPLATE_EXAMPLES: (string | number)[][] = [
  ["Berapa kali sebaiknya balita usia 1-3 tahun makan utama dalam sehari?", "keduanya", 10,
    "1 kali", "2 kali", "3 kali", "5 kali", "", "", "C"],
  ["Sumber protein hewani yang baik untuk balita adalah ...", "pre", 10,
    "Telur", "Keripik", "Permen", "", "", "", "A"],
];

const TYPE_ALIASES: Record<string, ImportAssessmentType> = {
  "": "both", keduanya: "both", both: "both", "pre & post": "both", "pre dan post": "both",
  "pre-test dan post-test": "both", "pretest dan posttest": "both",
  pre: "pre_test", "pre-test": "pre_test", pretest: "pre_test", pre_test: "pre_test",
  post: "post_test", "post-test": "post_test", posttest: "post_test", post_test: "post_test",
};

const cell = (value: unknown) => (value === null || value === undefined ? "" : String(value).replace(/\s+/g, " ").trim());

/** Normalizes question text for duplicate detection (case and spacing insensitive). */
export const questionKey = (text: string) => text.replace(/\s+/g, " ").trim().toLowerCase();

/**
 * Parses sheet rows (first row = header) into questions.
 * Rows with any problem are reported in `errors` and left out of `questions`.
 * `existingTexts` are questions already in the bank; matching rows are reported as duplicates.
 */
export function parseQuestionRows(rows: unknown[][], existingTexts: string[] = []): {
  questions: ImportedQuestion[];
  errors: ImportRowError[];
} {
  const questions: ImportedQuestion[] = [];
  const errors: ImportRowError[] = [];
  const seen = new Map<string, number>();
  const existing = new Set(existingTexts.map(questionKey));

  const header = (rows[0] ?? []).map(cell);
  if (!header[0]?.toLowerCase().startsWith("pertanyaan")) {
    return { questions, errors: [{ row: 1, message: "Baris pertama harus judul kolom dari template (kolom A: Pertanyaan). Unduh template lalu isi ulang." }] };
  }

  const body = rows.slice(1);
  const filled = body.filter((row) => row.some((value) => cell(value)));
  if (filled.length > MAX_IMPORT_ROWS) {
    return { questions, errors: [{ row: 1, message: `Maksimal ${MAX_IMPORT_ROWS} soal sekali impor. Bagi file menjadi beberapa bagian.` }] };
  }

  body.forEach((raw, index) => {
    const row = index + 2;
    const values = Array.from({ length: TEMPLATE_HEADERS.length }, (_, i) => cell(raw[i]));
    if (values.every((value) => !value)) return;

    const [questionText, typeText, pointsText] = values;
    const optionCells = values.slice(3, 3 + OPTION_LETTERS.length);
    const answer = values[3 + OPTION_LETTERS.length]!.toUpperCase();
    const problems: string[] = [];

    if (questionText!.length < 5) problems.push("pertanyaan kosong atau kurang dari 5 karakter");

    const assessmentType = TYPE_ALIASES[typeText!.toLowerCase()];
    if (!assessmentType) problems.push(`jenis "${typeText}" tidak dikenal (isi keduanya, pre, atau post)`);

    let points = DEFAULT_POINTS;
    if (pointsText) {
      points = Number(pointsText.replace(",", "."));
      if (!Number.isInteger(points) || points < 1 || points > 100) problems.push(`bobot "${pointsText}" harus angka bulat 1-100`);
    }

    const options = optionCells.flatMap((text, i) => (text ? [{ letter: OPTION_LETTERS[i]!, text }] : []));
    if (options.length < 2) problems.push("minimal 2 pilihan jawaban");
    const optionKeys = options.map((option) => option.text.toLowerCase());
    if (new Set(optionKeys).size !== optionKeys.length) problems.push("ada pilihan jawaban yang sama");

    if (!answer) problems.push("jawaban benar kosong");
    else if (!OPTION_LETTERS.includes(answer as (typeof OPTION_LETTERS)[number])) problems.push(`jawaban benar "${answer}" harus huruf A-F`);
    else if (!options.some((option) => option.letter === answer)) problems.push(`jawaban benar ${answer} menunjuk pilihan yang kosong`);

    const key = questionKey(questionText!);
    if (questionText && existing.has(key)) problems.push("soal ini sudah ada di bank soal");
    else if (questionText && seen.has(key)) problems.push(`sama dengan soal di baris ${seen.get(key)}`);
    if (questionText && !seen.has(key)) seen.set(key, row);

    if (problems.length) {
      errors.push({ row, message: problems.join("; ") });
      return;
    }
    questions.push({
      row, questionText: questionText!, assessmentType: assessmentType!, points,
      options: options.map((option) => ({ text: option.text, isCorrect: option.letter === answer })),
    });
  });

  if (!questions.length && !errors.length) errors.push({ row: 2, message: "Belum ada soal. Isi mulai baris 2 di bawah judul kolom." });
  return { questions, errors };
}
