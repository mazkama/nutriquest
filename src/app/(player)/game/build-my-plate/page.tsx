import { BuildMyPlate } from "@/features/game/BuildMyPlate";
import { getFoods, getPlateRule } from "@/lib/content/catalog";
import { UnavailableLevel } from "@/components/game/UnavailableLevel";

export default async function Page() {
  const [foods, rule] = await Promise.all([getFoods(), getPlateRule()]);
  if (!foods.length || !rule) return <UnavailableLevel />;
  return <BuildMyPlate foods={foods} activeRule={rule} />;
}
