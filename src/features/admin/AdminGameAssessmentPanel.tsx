"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import {
  getAdminCatalogAction, updateLevelConfigAction, upsertAssessmentQuestionAction,
  upsertGameQuestionAction, upsertPlateRuleAction, upsertSkillIndicatorAction,
} from "@/features/admin/actions";
import type { AssessmentQuestion, ChallengeScenario, FoodCategory, GameLevel, PlateEvaluationRule, QuizOption, SkillIndicator, ToddlerProfileScenario } from "@/types";
import { FOOD_CATEGORY_META } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Select, Textarea } from "@/components/ui/input";
import { FeedbackBanner } from "@/components/ui/toast-banner";
import { FieldLabel, HelpTip } from "@/components/help/Tip";
import { ContentManager } from "@/features/admin/ContentManager";
import { AssessmentImport } from "@/features/admin/AssessmentImport";

type Catalog = NonNullable<Awaited<ReturnType<typeof getAdminCatalogAction>>["data"]>;
type Message = { ok: boolean; message: string };
type Option = Omit<QuizOption, "id"> & { id?: string };

const formStyle = "space-y-3";
const categories = Object.keys(FOOD_CATEGORY_META) as FoodCategory[];

function useFormStatus() {
  const [message, setMessage] = useState<Message | null>(null);
  const [pending, setPending] = useState(false);

  async function run(save: () => Promise<Message>) {
    setPending(true);
    setMessage(null);
    try {
      setMessage(await save());
    } catch {
      setMessage({ ok: false, message: "Perubahan gagal diproses. Coba lagi." });
    } finally {
      setPending(false);
    }
  }

  return {
    run, pending,
    feedback: message && <FeedbackBanner variant={message.ok ? "success" : "error"} title={message.message} />,
  };
}

function initialOptions(options?: QuizOption[]): Option[] {
  return options?.length ? options : [
    { text: "", isCorrect: true }, { text: "", isCorrect: false }, { text: "", isCorrect: false },
  ];
}

function AnswerFields({ options, change }: { options: Option[]; change: (options: Option[]) => void }) {
  return (
    <fieldset className="space-y-2">
      <legend className="mb-2 flex items-center gap-1 text-sm font-bold">Pilihan jawaban. Tandai jawaban benar.<HelpTip text="Klik bulatan di kiri untuk menandai jawaban yang benar. Minimal 2 pilihan, maksimal 10." /></legend>
      {options.map((option, index) => (
        <div key={index} className="flex items-center gap-2">
          <input type="radio" name="correct" checked={option.isCorrect} aria-label={`Pilihan ${index + 1} benar`}
            onChange={() => change(options.map((field, i) => ({ ...field, isCorrect: i === index })))} />
          <Input aria-label={`Pilihan ${index + 1}`} value={option.text} required
            onChange={(event) => change(options.map((field, i) => i === index ? { ...field, text: event.target.value } : field))} />
          <Button type="button" variant="outline" size="sm" disabled={options.length <= 2}
            onClick={() => {
              const next = options.filter((_, i) => i !== index);
              change(next.some((field) => field.isCorrect) ? next : next.map((field, i) => ({ ...field, isCorrect: i === 0 })));
            }}>Hapus</Button>
        </div>
      ))}
      <Button type="button" variant="outline" size="sm" disabled={options.length >= 10}
        onClick={() => change([...options, { text: "", isCorrect: false }])}>Tambah pilihan</Button>
    </fieldset>
  );
}

function LevelForm({ level }: { level: GameLevel }) {
  const { run, pending, feedback } = useFormStatus();
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    void run(() => updateLevelConfigAction({
      id: level.id, title: data.get("title"), description: data.get("description"),
      passingScore: Number(data.get("score")), isActive: data.has("active"),
    }));
  }

  return <form onSubmit={submit} className={formStyle}>
    {feedback}
    <FieldLabel label="Judul misi" help="Nama level yang tampil di peta petualangan."><Input name="title" defaultValue={level.title} required /></FieldLabel>
    <FieldLabel label="Deskripsi" help="Penjelasan singkat misi di kartu peta."><Textarea name="description" defaultValue={level.description} required /></FieldLabel>
    <FieldLabel label="Ambang lulus (%)" help="Nilai minimal agar level dianggap selesai dan level berikutnya terbuka."><Input name="score" type="number" min="0" max="100" defaultValue={level.passingScore} required /></FieldLabel>
    <label className="flex items-center gap-2 text-sm font-bold"><input name="active" type="checkbox" defaultChecked={level.isActive !== false} />Misi aktif<HelpTip text="Misi nonaktif disembunyikan dari peta dan tidak wajib diselesaikan." /></label>
    <Button type="submit" disabled={pending}>Simpan misi</Button>
  </form>;
}

function PlateRuleForm({ rule }: { rule: PlateEvaluationRule | null }) {
  const [id, setId] = useState(rule?.id);
  const { run, pending, feedback } = useFormStatus();
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    void run(async () => {
      const result = await upsertPlateRuleAction({
        id, ruleName: data.get("name"), requiredCategories: data.getAll("categories"),
        minCategoriesCount: Number(data.get("min")), feedbackSuccess: data.get("success"),
        feedbackIncomplete: data.get("incomplete"), referenceNote: data.get("reference"),
      });
      if (result.ok) setId(result.data?.id);
      return result;
    });
  }

  return <form onSubmit={submit} className={formStyle}>
    {feedback}
    <FieldLabel label="Nama aturan" help="Hanya satu aturan piring yang aktif. Menyimpan aturan ini menggantikan aturan sebelumnya."><Input name="name" defaultValue={rule?.ruleName} required /></FieldLabel>
    <fieldset className="grid gap-1 text-sm">
      <legend className="mb-1 flex items-center gap-1 font-bold">Kelompok pangan wajib<HelpTip text="Piring dianggap seimbang jika memuat semua kelompok yang dicentang." /></legend>
      {categories.map((category) => (
        <label key={category} className="flex gap-2">
          <input type="checkbox" name="categories" value={category} defaultChecked={rule?.requiredCategories.includes(category)} />
          {FOOD_CATEGORY_META[category].label}
        </label>
      ))}
    </fieldset>
    <FieldLabel label="Jumlah kelompok minimum" help="Jumlah kelompok pangan berbeda yang minimal harus ada di piring."><Input name="min" type="number" min="1" max="5" defaultValue={rule?.minCategoriesCount ?? 1} required /></FieldLabel>
    <FieldLabel label="Umpan balik berhasil" help="Pesan yang tampil saat piring sudah seimbang."><Textarea name="success" defaultValue={rule?.feedbackSuccess} required /></FieldLabel>
    <FieldLabel label="Umpan balik untuk revisi" help="Pesan yang tampil saat piring belum lengkap."><Textarea name="incomplete" defaultValue={rule?.feedbackIncomplete} required /></FieldLabel>
    <FieldLabel label="Referensi" help="Sumber pedoman gizi seimbang yang dipakai."><Input name="reference" defaultValue={rule?.referenceNote} required /></FieldLabel>
    <Button type="submit" disabled={pending}>Simpan aturan piring</Button>
  </form>;
}

function ScenarioEditor({ slug, scenario, saved }: {
  slug: "kenali-balita" | "solve-challenge";
  scenario?: ToddlerProfileScenario | ChallengeScenario;
  saved: (item: ToddlerProfileScenario | ChallengeScenario) => Promise<void>;
}) {
  const profile = scenario && "childName" in scenario ? scenario : undefined;
  const challenge = scenario && "situation" in scenario ? scenario : undefined;
  const [options, setOptions] = useState(initialOptions(scenario?.options));
  const { run, pending, feedback } = useFormStatus();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const read = (field: string) => String(data.get(field) ?? "").trim();
    const list = (field: string) => read(field).split(",").map((value) => value.trim()).filter(Boolean);
    const title = read("title");
    const question = read("question");
    const explanation = read("explanation");
    const points = Number(data.get("points"));
    const isActive = data.has("active");
    const illustration = profile?.avatarKey ?? challenge?.illustrationKey;
    const details = slug === "kenali-balita" ? {
      childName: title, ageLabel: read("age"), eatingHabits: read("habits"),
      feedingDifficulties: read("difficulty"), favoriteFoods: list("likes"), dislikedFoods: list("dislikes"),
    } : { topicTag: read("topic") || "Pemberian makan" };

    void run(async () => {
      const result = await upsertGameQuestionAction({
        id: scenario?.id, levelSlug: slug, questionText: question,
        explanation, points, isActive, options, scenario: { title, illustration, details },
      });
      if (!result.ok || !result.data) return result;
      const common = {
        id: result.data.id, explanation, points, isActive,
        options: options.map((option) => ({ ...option, id: option.id ?? crypto.randomUUID() })),
      };
      const updated: ToddlerProfileScenario | ChallengeScenario = "childName" in details ? {
        ...common, childName: title, ageLabel: details.ageLabel ?? "", eatingHabits: details.eatingHabits ?? "",
        feedingDifficulties: details.feedingDifficulties ?? "", favoriteFoods: details.favoriteFoods ?? [],
        dislikedFoods: details.dislikedFoods ?? [], avatarKey: illustration ?? "", question,
      } : { ...common, title, situation: question, topicTag: details.topicTag, illustrationKey: illustration ?? "" };
      await saved(updated);
      return result;
    });
  }

  return <form onSubmit={submit} className={formStyle}>
    {feedback}
    <FieldLabel label={slug === "kenali-balita" ? "Nama balita fiktif" : "Judul kasus"}
      help={slug === "kenali-balita" ? "Gunakan nama fiktif, jangan nama anak sungguhan." : "Judul kartu tantangan, misalnya Balita Menolak Sayur."}>
      <Input name="title" defaultValue={profile?.childName ?? challenge?.title} required />
    </FieldLabel>
    {slug === "kenali-balita" ? <>
      <FieldLabel label="Usia" help="Contoh: Usia 18 Bulan (1–2 Tahun)."><Input name="age" defaultValue={profile?.ageLabel} /></FieldLabel>
      <FieldLabel label="Kebiasaan makan"><Textarea name="habits" defaultValue={profile?.eatingHabits} /></FieldLabel>
      <FieldLabel label="Kesulitan makan"><Textarea name="difficulty" defaultValue={profile?.feedingDifficulties} /></FieldLabel>
      <FieldLabel label="Makanan disukai" help="Pisahkan dengan koma, misalnya: Pisang, Telur, Nasi tim."><Input name="likes" defaultValue={profile?.favoriteFoods.join(", ")} /></FieldLabel>
      <FieldLabel label="Makanan tidak disukai" help="Pisahkan dengan koma."><Input name="dislikes" defaultValue={profile?.dislikedFoods.join(", ")} /></FieldLabel>
    </> : <FieldLabel label="Topik kasus" help="Label singkat topik, misalnya Picky eater atau Anggaran terbatas."><Input name="topic" defaultValue={challenge?.topicTag} /></FieldLabel>}
    <FieldLabel label={profile || slug === "kenali-balita" ? "Pertanyaan" : "Situasi dan pertanyaan"} help="Teks yang dibaca peserta sebelum memilih jawaban."><Textarea name="question" defaultValue={profile?.question ?? challenge?.situation} required /></FieldLabel>
    <AnswerFields options={options} change={setOptions} />
    <FieldLabel label="Penjelasan jawaban" help="Pembahasan yang tampil setelah peserta menjawab, benar atau salah."><Textarea name="explanation" defaultValue={scenario?.explanation} required /></FieldLabel>
    <FieldLabel label="Poin" help="Koin Nutri yang didapat jika jawaban benar."><Input name="points" type="number" min="0" max="100" defaultValue={scenario?.points ?? 10} required /></FieldLabel>
    <label className="flex gap-2 text-sm font-bold"><input name="active" type="checkbox" defaultChecked={scenario?.isActive !== false} />Skenario aktif</label>
    <Button type="submit" disabled={pending}>Simpan skenario</Button>
  </form>;
}

export function AdminGamePanel({ catalog }: { catalog: Catalog }) {
  const [levelId, setLevelId] = useState(catalog.levels[0]?.id);
  const [slug, setSlug] = useState<"kenali-balita" | "solve-challenge">("kenali-balita");
  const [scenarioId, setScenarioId] = useState("");
  const [scenarios, setScenarios] = useState<(ToddlerProfileScenario | ChallengeScenario)[]>([...catalog.toddlers, ...catalog.challenges]);
  const selectedLevel = catalog.levels.find((level) => level.id === levelId);
  const visible = scenarios.filter((item) => slug === "kenali-balita" ? "childName" in item : "situation" in item);

  return <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-2 [&>*]:min-w-0">
    <Card><CardHeader><CardTitle className="flex items-center gap-1.5">Konfigurasi lima misi<HelpTip text="Pilih misi di daftar, ubah, lalu simpan. Lima misi tetap ada; nonaktifkan bila tidak dipakai." /></CardTitle></CardHeader>
      <CardContent className="space-y-3">
        <Select aria-label="Pilih misi" value={levelId ?? ""} onChange={(event) => setLevelId(event.target.value)}>
          {catalog.levels.map((level) => <option key={level.id} value={level.id}>{level.orderNumber}. {level.title}</option>)}
        </Select>
        {selectedLevel ? <LevelForm key={selectedLevel.id} level={selectedLevel} /> : <p>Belum ada misi.</p>}
      </CardContent>
    </Card>
    <Card><CardHeader><CardTitle className="flex items-center gap-1.5">Aturan Build My Plate<HelpTip text="Menentukan kapan piring di Level 3 dianggap seimbang." /></CardTitle></CardHeader>
      <CardContent><PlateRuleForm rule={catalog.rule} /></CardContent>
    </Card>
    <div className="xl:col-span-2">
      <ContentManager title={slug === "kenali-balita" ? "Profil balita (Level 1)" : "Kartu tantangan (Level 4)"}
        addLabel="Tambah skenario" deleteKind="game_question"
        help="Level 1 memakai profil balita fiktif, Level 4 memakai kartu kasus. Pilih jenisnya di kanan atas."
        toolbar={<Select aria-label="Jenis skenario" className="w-auto" value={slug} onChange={(event) => {
          setSlug(event.target.value === "kenali-balita" ? "kenali-balita" : "solve-challenge");
          setScenarioId("");
        }}>
          <option value="kenali-balita">Level 1 · Kenali Balitaku</option><option value="solve-challenge">Level 4 · Solve the Challenge</option>
        </Select>}
        items={visible} getId={(item) => item.id}
        getTitle={(item) => "childName" in item ? item.childName : item.title}
        getMeta={(item) => "childName" in item ? item.ageLabel : item.topicTag}
        getStatus={(item) => item.isActive === false ? { label: "Nonaktif", tone: "muted" } : null}
        selectedId={scenarioId} onSelect={setScenarioId}
        onDeleted={(id, deactivated) => setScenarios((current) => deactivated
          ? current.map((item) => item.id === id ? { ...item, isActive: false } : item)
          : current.filter((item) => item.id !== id))}>
        <ScenarioEditor key={`${slug}-${scenarioId}`} slug={slug} scenario={visible.find((item) => item.id === scenarioId)}
          saved={async (item) => {
            const { data } = await getAdminCatalogAction();
            if (data) setScenarios([...data.toddlers, ...data.challenges]);
            setScenarioId(item.id);
          }} />
      </ContentManager>
    </div>
  </div>;
}

function KnowledgeEditor({ question, saved }: { question?: AssessmentQuestion; saved: (value: AssessmentQuestion) => void }) {
  const [options, setOptions] = useState(initialOptions(question?.options));
  const { run, pending, feedback } = useFormStatus();
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    void run(async () => {
      const result = await upsertAssessmentQuestionAction({
        id: question?.id, assessmentType: data.get("type"), questionText: data.get("text"),
        points: Number(data.get("points")), isActive: data.has("active"), options,
      });
      if (result.ok && result.data) {
        setOptions(result.data.options);
        saved(result.data);
      }
      return result;
    });
  }
  return <form className={formStyle} onSubmit={submit}>
    {feedback}
    <FieldLabel label="Jenis asesmen" help="Pilih Pre-Test dan Post-Test agar soal yang sama dipakai di awal dan akhir, sehingga nilainya sebanding."><Select name="type" defaultValue={question?.assessmentType ?? "both"}>
      <option value="both">Pre-Test dan Post-Test</option><option value="pre_test">Pre-Test</option><option value="post_test">Post-Test</option>
    </Select></FieldLabel>
    <FieldLabel label="Pertanyaan"><Textarea name="text" defaultValue={question?.questionText} required /></FieldLabel>
    <AnswerFields options={options} change={setOptions} />
    <FieldLabel label="Bobot" help="Soal berbobot lebih besar menyumbang lebih banyak ke nilai akhir (dalam persen)."><Input name="points" type="number" min="1" max="100" defaultValue={question?.points ?? 10} required /></FieldLabel>
    <label className="flex gap-2 text-sm font-bold"><input name="active" type="checkbox" defaultChecked={question?.isActive !== false} />Soal aktif</label>
    <Button type="submit" disabled={pending}>Simpan soal</Button>
  </form>;
}

function IndicatorEditor({ indicator, saved }: { indicator?: SkillIndicator; saved: (value: SkillIndicator) => void }) {
  const { run, pending, feedback } = useFormStatus();
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const labels = String(data.get("labels") ?? "").split("\n").map((line) => line.trim()).filter(Boolean);
    void run(async () => {
      const result = await upsertSkillIndicatorAction({
        id: indicator?.id, indicatorName: data.get("name"), description: data.get("description"),
        maxScale: Number(data.get("max")), scaleLabels: labels.length ? labels : undefined, isActive: data.has("active"),
      });
      if (result.ok && result.data) saved(result.data);
      return result;
    });
  }
  return <form className={formStyle} onSubmit={submit}>
    {feedback}
    <FieldLabel label="Nama indikator" help="Keterampilan yang diamati saat pendampingan, misalnya menyusun piring seimbang."><Input name="name" defaultValue={indicator?.indicatorName} required /></FieldLabel>
    <FieldLabel label="Deskripsi" help="Kriteria yang membantu penilai memberi skor."><Textarea name="description" defaultValue={indicator?.description} required /></FieldLabel>
    <FieldLabel label="Skor maksimum" help="Jumlah tingkat skala, misalnya 4 untuk skala 1 sampai 4."><Input name="max" type="number" min="2" max="10" defaultValue={indicator?.maxScale ?? 4} required /></FieldLabel>
    <FieldLabel label="Label skala, satu per baris" help="Jumlah baris harus sama dengan skor maksimum. Kosongkan untuk label otomatis."><Textarea name="labels" defaultValue={indicator?.scaleLabels.join("\n")} /></FieldLabel>
    <label className="flex gap-2 text-sm font-bold"><input name="active" type="checkbox" defaultChecked={indicator?.isActive !== false} />Indikator aktif</label>
    <Button type="submit" disabled={pending}>Simpan indikator</Button>
  </form>;
}

export function AdminAssessmentPanel({ catalog }: { catalog: Catalog }) {
  const [questions, setQuestions] = useState(catalog.questions);
  const [questionId, setQuestionId] = useState("");
  const [indicators, setIndicators] = useState(catalog.indicators);
  const [indicatorId, setIndicatorId] = useState("");
  const typeLabel = { both: "Pre & Post", pre_test: "Pre-Test", post_test: "Post-Test" } as const;

  return <div className="space-y-5">
    <AssessmentImport existing={questions} imported={setQuestions} />
    <ContentManager title="Bank soal pre-test dan post-test" addLabel="Tambah soal" deleteKind="assessment_question"
      help="Soal pilihan ganda untuk mengukur pengetahuan ibu sebelum dan sesudah bermain."
      items={questions} getId={(item) => item.id} getTitle={(item) => item.questionText}
      getMeta={(item) => `${typeLabel[item.assessmentType as keyof typeof typeLabel] ?? item.assessmentType} · bobot ${item.points}`}
      getStatus={(item) => item.isActive === false ? { label: "Nonaktif", tone: "muted" }
        : item.questionText.startsWith("[DRAFT]") ? { label: "Draf", tone: "warn" } : null}
      selectedId={questionId} onSelect={setQuestionId}
      onDeleted={(id, deactivated) => setQuestions((current) => deactivated
        ? current.map((item) => item.id === id ? { ...item, isActive: false } : item)
        : current.filter((item) => item.id !== id))}>
      <KnowledgeEditor key={questionId} question={questions.find((item) => item.id === questionId)} saved={(item) => {
        setQuestions((current) => [...current.filter((row) => row.id !== item.id), item]);
        setQuestionId(item.id);
      }} />
    </ContentManager>
    <ContentManager title="Indikator keterampilan" addLabel="Tambah indikator" deleteKind="indicator"
      help="Checklist observasi yang diisi admin di halaman Nilai Keterampilan."
      items={indicators} getId={(item) => item.id} getTitle={(item) => item.indicatorName}
      getMeta={(item) => `Skala 1–${item.maxScale}`}
      getStatus={(item) => item.isActive === false ? { label: "Nonaktif", tone: "muted" } : null}
      selectedId={indicatorId} onSelect={setIndicatorId}
      onDeleted={(id, deactivated) => setIndicators((current) => deactivated
        ? current.map((item) => item.id === id ? { ...item, isActive: false } : item)
        : current.filter((item) => item.id !== id))}>
      <IndicatorEditor key={indicatorId} indicator={indicators.find((item) => item.id === indicatorId)} saved={(item) => {
        setIndicators((current) => [...current.filter((row) => row.id !== item.id), item]);
        setIndicatorId(item.id);
      }} />
    </ContentManager>
  </div>;
}
