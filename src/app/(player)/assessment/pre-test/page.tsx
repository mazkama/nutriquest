import { KnowledgeTestRunner } from "@/features/assessment/KnowledgeTestRunner";

import { getAssessmentSnapshotAction, getKnowledgeQuestionsAction } from "@/features/assessment/actions";

export default async function PreTestPage() {
  const [bank, snapshot] = await Promise.all([getKnowledgeQuestionsAction("pre_test"), getAssessmentSnapshotAction()]);
  return (
    <KnowledgeTestRunner
      questions={bank.questions}
      initialHistory={snapshot.history ?? []}
      type="pre_test"
      title="Pre-Test Pengetahuan Gizi Balita"
      subtitle="Jawab pertanyaan berikut sebelum memulai game untuk mengukur pemahaman awal Ibu."
    />
  );
}
