import { FoodHunter } from "@/features/game/FoodHunter";
import { getFoods, getHunterFoods } from "@/lib/content/catalog";
import { UnavailableLevel } from "@/components/game/UnavailableLevel";

export default async function Page() {
  const foods = getHunterFoods(await getFoods());
  if (!foods.length) return <UnavailableLevel />;
  return <FoodHunter foods={foods} />;
}
