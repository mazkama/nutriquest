import { NutritionPlan } from "@/features/game/NutritionPlan";
import { getFoods, getPortions } from "@/lib/content/catalog";
import { UnavailableLevel } from "@/components/game/UnavailableLevel";

export default async function Page() {
  const [foods, guidelines] = await Promise.all([getFoods(), getPortions()]);
  if (!foods.length) return <UnavailableLevel />;
  return <NutritionPlan foods={foods} guidelines={guidelines} />;
}
