import { KnowledgeTestRunner } from "@/features/assessment/KnowledgeTestRunner";

import { getAssessmentSnapshotAction, getKnowledgeQuestionsAction } from "@/features/assessment/actions";

export default async function PostTestPage() {
  const [bank, snapshot] = await Promise.all([getKnowledgeQuestionsAction("post_test"), getAssessmentSnapshotAction()]);
  return (
    <KnowledgeTestRunner
      questions={bank.questions}
      initialHistory={snapshot.history ?? []}
      type="post_test"
      title="Post-Test Pengetahuan Gizi Balita"
      subtitle="Ukur peningkatan pengetahuan Ibu setelah mempelajari materi dan menyelesaikan 5 level NutriQuest."
    />
  );
}
