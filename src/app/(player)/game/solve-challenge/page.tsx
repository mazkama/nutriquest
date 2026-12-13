import { ChallengeQuiz } from "@/features/game/ChallengeQuiz";
import { getQuizContent, publicQuizQuestion } from "@/lib/content/catalog";
import { UnavailableLevel } from "@/components/game/UnavailableLevel";

export default async function Page() {
  const questions = (await getQuizContent("solve-challenge")).map(publicQuizQuestion);
  if (!questions.length) return <UnavailableLevel />;
  return <ChallengeQuiz questions={questions} />;
}
