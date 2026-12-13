import { jsPDF } from "jspdf";
import { AGE_GROUP_LABELS, MEAL_TIME_LABELS, formatDateID } from "@/lib/utils";
import type { MealPlan, MealTime } from "@/types";

const MEAL_TIMES: MealTime[] = ["sarapan", "selingan_pagi", "makan_siang", "selingan_sore", "makan_malam"];

/** Downloads a meal plan as a PDF the mother can take home. */
export function exportMealPlanPdf(plan: MealPlan, participantName: string, foodName: (id: string) => string | undefined) {
  const doc = new jsPDF();
  doc.setFontSize(18);
  doc.text("NutriQuest - Rencana Menu Harian Balita", 14, 20);
  doc.setFontSize(11);
  doc.text(`Nama Rencana: ${plan.planName}`, 14, 30);
  doc.text(`Peserta: ${participantName}`, 14, 37);
  doc.text(`Kelompok Usia: ${AGE_GROUP_LABELS[plan.toddlerAgeGroup]}`, 14, 44);
  doc.text(`Diperbarui: ${formatDateID(plan.updatedAt)}`, 14, 51);

  let y = 64;
  const ensureSpace = () => {
    if (y > 268) {
      doc.addPage();
      y = 20;
    }
  };
  for (const mealTime of MEAL_TIMES) {
    ensureSpace();
    const items = plan.items.filter((item) => item.mealTime === mealTime);
    doc.setFontSize(12);
    doc.text(MEAL_TIME_LABELS[mealTime], 14, y);
    y += 7;
    doc.setFontSize(10);
    if (items.length === 0) {
      doc.text("- Belum diisi", 18, y);
      y += 7;
    }
    for (const item of items) {
      ensureSpace();
      doc.text(`- ${foodName(item.foodItemId) ?? item.foodName ?? item.foodItemId} (${item.portionDescription})`, 18, y);
      y += 6;
    }
    y += 4;
  }

  doc.setFontSize(9);
  doc.text("Catatan: Panduan porsi bersifat edukatif. Konsultasikan kebutuhan khusus anak dengan tenaga kesehatan.", 14, 284);
  const filename = plan.planName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "rencana-menu";
  doc.save(`${filename}.pdf`);
}
