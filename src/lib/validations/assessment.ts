import { z } from "zod";

export const submitKnowledgeAssessmentSchema = z.object({
  assessmentType: z.enum(["pre_test", "post_test"]),
  answers: z.record(z.string().min(1), z.string().min(1)),
});

export const submitSkillAssessmentSchema = z.object({
  participantId: z.string().min(1, "Pilih peserta terlebih dahulu"),
  notes: z.string().max(1000).optional().default(""),
  items: z
    .array(
      z.object({
        indicatorId: z.string().min(1),
        score: z.number().min(1).max(100),
        notes: z.string().max(500).optional(),
      })
    )
    .min(1, "Minimal satu indikator keterampilan harus dinilai"),
});
