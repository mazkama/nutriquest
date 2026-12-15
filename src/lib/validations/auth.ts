import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().max(254).email("Masukkan alamat email yang valid"),
  password: z.string().min(8, "Kata sandi minimal 8 karakter").max(128),
  redirectTo: z.string().max(2048).optional(),
});

export const registerSchema = z
  .object({
    fullName: z.string().trim().min(3, "Nama lengkap minimal 3 karakter").max(120),
    email: z.string().trim().max(254).email("Masukkan alamat email yang valid"),
    toddlerAgeGroup: z.enum(["1-2_tahun", "2-3_tahun", "3-5_tahun"], {
      errorMap: () => ({ message: "Pilih kelompok usia balita" }),
    }),
    password: z.string().min(8, "Kata sandi minimal 8 karakter").max(128),
    confirmPassword: z.string().min(6, "Konfirmasi kata sandi wajib diisi"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Konfirmasi kata sandi tidak cocok",
    path: ["confirmPassword"],
  });

export const forgotPasswordSchema = z.object({
  email: z.string().trim().max(254).email("Masukkan alamat email yang valid"),
});

export const resetPasswordSchema = z.object({
  token: z.string().regex(/^[A-Za-z0-9_-]{43}$/, "Tautan pemulihan tidak valid"),
  password: z.string().min(8, "Kata sandi minimal 8 karakter").max(128),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Konfirmasi kata sandi tidak cocok",
  path: ["confirmPassword"],
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;

/** Participant codes look like NQ-7K3P9X. Input is normalised to upper case without spaces. */
export const participantCodeSchema = z.object({
  code: z.string().trim().toUpperCase().regex(/^NQ-[A-Z0-9]{6}$/, "Kode peserta berformat NQ-XXXXXX"),
});

export const createParticipantCodeSchema = z.object({
  initials: z.string().trim().min(1, "Isi inisial atau nama panggilan").max(40),
  toddlerAgeGroup: z.enum(["1-2_tahun", "2-3_tahun", "3-5_tahun"], {
    errorMap: () => ({ message: "Pilih kelompok usia balita" }),
  }),
});

export const registerParticipantSchema = z.object({
  fullName: z.string().trim().min(2, "Nama minimal 2 huruf").max(40, "Nama maksimal 40 huruf"),
  toddlerAgeGroup: z.enum(["1-2_tahun", "2-3_tahun", "3-5_tahun"], {
    errorMap: () => ({ message: "Pilih kelompok usia balita" }),
  }),
});

export const loginTokenSchema = z.object({
  token: z.string().regex(/^[A-Za-z0-9_-]{43}$/, "Tautan QR tidak valid"),
});
