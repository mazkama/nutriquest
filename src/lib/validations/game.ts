import { z } from "zod";

const foodCategorySchema = z.enum([
  "karbohidrat",
  "protein_hewani",
  "protein_nabati",
  "sayuran",
  "buah_buahan",
]);

export const submitQuizGameSchema = z.object({
  levelSlug: z.enum(["kenali-balita", "solve-challenge"]),
  answers: z.record(z.string().min(1), z.string().min(1)),
  alreadyCompletedLocally: z.boolean().optional(),
});

export const submitFoodHunterSchema = z.object({
  placements: z.record(z.string().min(1), foodCategorySchema),
  alreadyCompletedLocally: z.boolean().optional(),
});

export const submitBuildPlateSchema = z.object({
  foodIds: z.array(z.string().min(1)).min(1, "Pilih minimal 1 bahan makanan"),
  alreadyCompletedLocally: z.boolean().optional(),
});

export const saveMealPlanSchema = z.object({
  id: z.string().optional(),
  planName: z.string().trim().min(2, "Nama rencana menu minimal 2 karakter").max(120),
  toddlerAgeGroup: z.enum(["1-2_tahun", "2-3_tahun", "3-5_tahun"]),
  items: z
    .array(
      z.object({
        id: z.string().min(1),
        mealTime: z.enum([
          "sarapan",
          "selingan_pagi",
          "makan_siang",
          "selingan_sore",
          "makan_malam",
        ]),
        foodItemId: z.string().min(1),
        portionDescription: z.string().trim().min(1, "Catatan porsi wajib diisi").max(120),
      })
    )
    .min(1, "Tambahkan minimal 1 item menu"),
  alreadyCompletedLocally: z.boolean().optional(),
});

export const deleteMealPlanSchema = z.object({
  planId: z.string().min(1),
});
