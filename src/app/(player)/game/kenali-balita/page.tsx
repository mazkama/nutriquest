import { ToddlerQuiz } from "@/features/game/ToddlerQuiz";
import { getQuizContent, publicQuizQuestion } from "@/lib/content/catalog";
import { UnavailableLevel } from "@/components/game/UnavailableLevel";

export default async function Page() {
  const questions = (await getQuizContent("kenali-balita")).map(publicQuizQuestion);
  if (!questions.length) return <UnavailableLevel />;
  return <ToddlerQuiz questions={questions} />;
}
