import { z } from "zod";

export const updateUserRoleSchema = z.object({
  profileId: z.string().min(1),
  role: z.enum(["participant", "admin"]),
});

export const updateLevelConfigSchema = z.object({
  id: z.string().min(1),
  title: z.string().trim().min(3, "Judul level minimal 3 karakter").max(80),
  description: z.string().trim().min(5, "Deskripsi minimal 5 karakter").max(400),
  passingScore: z.number().int().min(0).max(100),
  isActive: z.boolean(),
});

export const upsertGameQuestionSchema = z.object({
  id: z.string().optional(),
  levelSlug: z.enum(["kenali-balita", "solve-challenge"]),
  isActive: z.boolean().default(true),
  scenario: z.object({
    title: z.string().trim().min(2).max(120),
    illustration: z.string().max(80).optional(),
    details: z.object({
      childName: z.string().max(80).optional(),
      ageLabel: z.string().max(60).optional(),
      eatingHabits: z.string().max(500).optional(),
      feedingDifficulties: z.string().max(500).optional(),
      favoriteFoods: z.array(z.string().max(80)).max(12).optional(),
      dislikedFoods: z.array(z.string().max(80)).max(12).optional(),
      topicTag: z.string().max(60).optional(),
    }),
  }).optional(),
  questionText: z.string().trim().min(5, "Pertanyaan minimal 5 karakter"),
  explanation: z.string().trim().min(5, "Penjelasan edukatif wajib diisi"),
  points: z.number().int().min(0).max(100),
  options: z
    .array(
      z.object({
        id: z.string().optional(),
        text: z.string().trim().min(1, "Teks opsi wajib diisi"),
        isCorrect: z.boolean(),
      })
    )
    .min(2, "Minimal 2 pilihan jawaban")
    .max(10).refine((opts) => opts.filter((o) => o.isCorrect).length === 1, {
      message: "Tandai tepat satu pilihan jawaban benar",
    }),
});

export const upsertPlateRuleSchema = z.object({
  id: z.string().optional(),
  ruleName: z.string().trim().min(3, "Nama aturan minimal 3 karakter"),
  requiredCategories: z
    .array(
      z.enum([
        "karbohidrat",
        "protein_hewani",
        "protein_nabati",
        "sayuran",
        "buah_buahan",
      ])
    )
    .min(1, "Pilih minimal 1 kategori wajib"),
  minCategoriesCount: z.number().int().min(1).max(5),
  feedbackSuccess: z.string().trim().min(5),
  feedbackIncomplete: z.string().trim().min(5),
  referenceNote: z.string().trim().min(3),
});

export const upsertFoodItemSchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(2, "Nama bahan minimal 2 karakter").max(80),
  category: z.enum([
    "karbohidrat",
    "protein_hewani",
    "protein_nabati",
    "sayuran",
    "buah_buahan",
  ]),
  illustrationKey: z.string().trim().max(1000).refine(
    (value) => !value || /^\/api\/illustrations\/[a-f0-9-]{36}$/.test(value) || /^[a-z-]+$/.test(value) || /^https:\/\//.test(value) || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?\//.test(value),
    "Gunakan ilustrasi bawaan atau URL HTTPS."
  ),
  description: z.string().trim().min(5, "Deskripsi minimal 5 karakter").max(300),
  defaultPortionHint: z.string().trim().max(120),
  isActive: z.boolean().default(true),
});

export const upsertArticleSchema = z.object({
  id: z.string().optional(),
  title: z.string().trim().min(5, "Judul artikel minimal 5 karakter").max(160),
  slug: z
    .string()
    .trim()
    .min(3)
    .max(120)
    .regex(/^[a-z0-9-]+$/, "Slug hanya boleh huruf kecil, angka, dan tanda hubung"),
  summary: z.string().trim().min(10, "Ringkasan minimal 10 karakter").max(300),
  content: z.string().trim().min(15, "Isi artikel minimal 15 karakter"),
  category: z.enum([
    "kebutuhan_gizi_balita",
    "kelompok_bahan_makanan",
    "prinsip_gizi_seimbang",
    "variasi_makanan",
    "pemberian_makan_sesuai_usia",
    "responsive_feeding",
    "mengatasi_picky_eater",
    "perencanaan_menu_harian",
  ]),
  sourceReference: z.string().trim().min(3, "Sumber referensi wajib diisi").max(200),
  isPublished: z.boolean().default(true),
});

export const upsertAssessmentQuestionSchema = z.object({
  id: z.string().optional(),
  isActive: z.boolean().default(true),
  assessmentType: z.enum(["pre_test", "post_test", "both"]).default("both"),
  questionText: z.string().trim().min(5, "Pertanyaan minimal 5 karakter"),
  points: z.number().int().min(1).max(100),
  options: z
    .array(
      z.object({
        id: z.string().optional(),
        text: z.string().trim().min(1),
        isCorrect: z.boolean(),
      })
    )
    .min(2)
    .max(10).refine((opts) => opts.filter((o) => o.isCorrect).length === 1, {
      message: "Pilih tepat satu jawaban benar",
    }),
});

export const importAssessmentQuestionsSchema = z.object({
  questions: z.array(upsertAssessmentQuestionSchema.omit({ id: true, isActive: true }))
    .min(1, "Tidak ada soal untuk diimpor")
    .max(200, "Maksimal 200 soal sekali impor"),
});

export const upsertSkillIndicatorSchema = z.object({
  id: z.string().optional(),
  indicatorName: z.string().trim().min(5, "Nama indikator minimal 5 karakter"),
  description: z.string().trim().min(5),
  maxScale: z.number().int().min(2).max(10),
  scaleLabels: z.array(z.string().trim().min(1).max(80)).max(10).optional(),
  isActive: z.boolean().default(true),
});

export const upsertPortionSchema = z.object({
  id: z.string().optional(),
  ageGroup: z.enum(["1-2_tahun", "2-3_tahun", "3-5_tahun"]),
  category: upsertFoodItemSchema.shape.category,
  recommendedPortionText: z.string().trim().min(3).max(240),
  referenceNote: z.string().trim().min(3).max(240),
});

const ALLOWED_IMAGE_MIMES = new Set(["image/png", "image/jpeg", "image/webp"]);
const MAX_UPLOAD_BYTES = 2 * 1024 * 1024; // 2 MB

export interface FileValidationInput {
  name: string;
  mimeType: string;
  sizeBytes: number;
  headerBytes?: Uint8Array;
}

/**
 * Validasi aman unggahan gambar (MIME, ekstensi, ukuran <= 2MB, dan magic bytes).
 */
export function validateImageUploadFile(input: FileValidationInput): {
  valid: boolean;
  error?: string;
  safeExtension?: "png" | "jpg" | "webp";
} {
  if (!ALLOWED_IMAGE_MIMES.has(input.mimeType)) {
    return {
      valid: false,
      error: "Format file harus PNG, JPG/JPEG, atau WEBP.",
    };
  }

  if (input.sizeBytes <= 0 || input.sizeBytes > MAX_UPLOAD_BYTES) {
    return {
      valid: false,
      error: "Ukuran file maksimal 2 MB.",
    };
  }

  const lowerName = input.name.toLowerCase();
  const ext = lowerName.split(".").pop() ?? "";
  if (!["png", "jpg", "jpeg", "webp"].includes(ext)) {
    return {
      valid: false,
      error: "Ekstensi file gambar tidak diizinkan.",
    };
  }

  if (input.headerBytes && input.headerBytes.length >= 4) {
    const b = input.headerBytes;
    const isPng = b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47;
    const isJpg = b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff;
    const isRiff =
      b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46;

    if (input.mimeType === "image/png" && !isPng) {
      return { valid: false, error: "Header file tidak cocok dengan PNG." };
    }
    if (input.mimeType === "image/jpeg" && !isJpg) {
      return { valid: false, error: "Header file tidak cocok dengan JPEG." };
    }
    if (input.mimeType === "image/webp" && !isRiff) {
      return { valid: false, error: "Header file tidak cocok dengan WEBP." };
    }
  }

  const safeExtension =
    input.mimeType === "image/png"
      ? "png"
      : input.mimeType === "image/webp"
      ? "webp"
      : "jpg";

  return { valid: true, safeExtension };
}

export const deleteContentSchema = z.object({
  kind: z.enum(["article", "food", "portion", "game_question", "assessment_question", "indicator"]),
  id: z.string().min(1).max(200),
});

export const createStaffAccountSchema = z.object({
  fullName: z.string().trim().min(2, "Nama minimal 2 karakter").max(120),
  email: z.string().trim().toLowerCase().max(254).email("Masukkan email yang valid"),
  password: z.string().min(8, "Kata sandi minimal 8 karakter").max(128),
  role: z.enum(["admin"]),
});

export const setPasswordSchema = z.object({
  profileId: z.string().min(1),
  password: z.string().min(8, "Kata sandi minimal 8 karakter").max(128),
});

export const flowSettingsSchema = z.object({
  minRounds: z.coerce.number().int("Isi angka bulat").min(1, "Minimal 1 putaran").max(5, "Maksimal 5 putaran"),
  delayHours: z.coerce.number().int("Isi angka bulat").min(0, "Minimal 0 jam").max(168, "Maksimal 168 jam (7 hari)"),
});
