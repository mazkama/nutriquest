import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type {
  EducationCategory,
  FoodCategory,
  MealTime,
  ToddlerAgeGroup,
  UserRole,
} from "@/types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const FOOD_CATEGORY_META: Record<
  FoodCategory,
  { label: string; badgeClass: string; borderClass: string; description: string }
> = {
  karbohidrat: {
    label: "Karbohidrat",
    badgeClass: "bg-[#FFD166]/35 text-[#6E4B00] border-[#FFD166]",
    borderClass: "border-[#FFD166]",
    description: "Sumber energi utama untuk aktivitas bermain dan belajar balita.",
  },
  protein_hewani: {
    label: "Protein Hewani",
    badgeClass: "bg-[#F7C8C8]/60 text-[#7A2727] border-[#F7C8C8]",
    borderClass: "border-[#E99696]",
    description: "Mendukung pertumbuhan otot, otak, dan daya tahan tubuh balita.",
  },
  protein_nabati: {
    label: "Protein Nabati",
    badgeClass: "bg-[#FFA94D]/25 text-[#7B3B00] border-[#FFA94D]",
    borderClass: "border-[#FFA94D]",
    description: "Sumber protein nabati dan serat dari kacang-kacangan dan olahannya.",
  },
  sayuran: {
    label: "Sayuran",
    badgeClass: "bg-[#A8D5A2]/50 text-[#1F5330] border-[#55A66F]",
    borderClass: "border-[#55A66F]",
    description: "Kaya vitamin, mineral, dan serat untuk pencernaan sehat.",
  },
  buah_buahan: {
    label: "Buah-buahan",
    badgeClass: "bg-[#FFE5B4] text-[#7D4500] border-[#FFA94D]",
    borderClass: "border-[#FFA94D]",
    description: "Sumber vitamin, antioksidan, dan cairan alami yang disukai balita.",
  },
};

export const AGE_GROUP_LABELS: Record<ToddlerAgeGroup, string> = {
  "1-2_tahun": "Balita 1–2 Tahun",
  "2-3_tahun": "Balita 2–3 Tahun",
  "3-5_tahun": "Balita 3–5 Tahun",
};

export const MEAL_TIME_LABELS: Record<MealTime, string> = {
  sarapan: "Sarapan",
  selingan_pagi: "Selingan Pagi",
  makan_siang: "Makan Siang",
  selingan_sore: "Selingan Sore",
  makan_malam: "Makan Malam",
};

export const EDUCATION_CATEGORY_LABELS: Record<EducationCategory, string> = {
  kebutuhan_gizi_balita: "Kebutuhan Gizi Balita 1–5 Tahun",
  kelompok_bahan_makanan: "Kelompok Bahan Makanan",
  prinsip_gizi_seimbang: "Prinsip Gizi Seimbang",
  variasi_makanan: "Variasi Makanan",
  pemberian_makan_sesuai_usia: "Pemberian Makan Sesuai Usia",
  responsive_feeding: "Responsive Feeding",
  mengatasi_picky_eater: "Mengatasi Picky Eater",
  perencanaan_menu_harian: "Perencanaan Menu Harian",
};

export const ROLE_LABELS: Record<UserRole, string> = {
  participant: "Peserta (Ibu)",
  facilitator: "Fasilitator (nonaktif)",
  admin: "Administrator",
};

export function formatDateID(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}
