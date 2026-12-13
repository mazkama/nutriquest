import test from "node:test";
import assert from "node:assert/strict";
import {
  computePrePostComparison,
  evaluateKnowledgeAssessment,
  evaluateSkillAssessmentItems,
} from "../engine.ts";

test("evaluateKnowledgeAssessment menghitung persentase dan jawaban benar di server", () => {
  const questions = [
    { id: "q1", points: 20, correctOptionId: "a" },
    { id: "q2", points: 20, correctOptionId: "b" },
    { id: "q3", points: 20, correctOptionId: "c" },
    { id: "q4", points: 20, correctOptionId: "a" },
    { id: "q5", points: 20, correctOptionId: "b" },
  ];

  const out = evaluateKnowledgeAssessment(questions, {
    q1: "a",
    q2: "b",
    q3: "x",
    q4: "a",
    q5: "b",
  });

  assert.equal(out.correctCount, 4);
  assert.equal(out.totalQuestions, 5);
  assert.equal(out.percentageScore, 80);
  assert.equal(out.pointsEarned, 80);
});

test("computePrePostComparison menghitung selisih skor dengan benar", () => {
  assert.deepEqual(computePrePostComparison(60, 85), {
    difference: 25,
    status: "meningkat",
  });
  assert.deepEqual(computePrePostComparison(80, 80), {
    difference: 0,
    status: "tetap",
  });
  assert.deepEqual(computePrePostComparison(60, null), {
    difference: null,
    status: "belum_lengkap",
  });
});

test("evaluateSkillAssessmentItems menjepit nilai di luar skala dan menjumlah total", () => {
  const indicators = [
    { id: "i1", indicatorName: "Indikator 1", maxScale: 4 },
    { id: "i2", indicatorName: "Indikator 2", maxScale: 4 },
    { id: "i3", indicatorName: "Indikator 3", maxScale: 4 },
  ];

  const out = evaluateSkillAssessmentItems(indicators, [
    { indicatorId: "i1", score: 4 },
    { indicatorId: "i2", score: 99 }, // melebihi batas skala -> dijepit ke 4
    { indicatorId: "i3", score: 2 },
  ]);

  assert.equal(out.totalScore, 10);
  assert.equal(out.maxPossibleScore, 12);
  assert.equal(out.percentageScore, 83);
});

test("evaluateKnowledgeAssessment menangani jawaban kosong dan daftar soal kosong", () => {
  const emptyAns = evaluateKnowledgeAssessment(
    [{ id: "q1", points: 20, correctOptionId: "a" }],
    {}
  );
  assert.equal(emptyAns.correctCount, 0);
  assert.equal(emptyAns.percentageScore, 0);

  const noQuestions = evaluateKnowledgeAssessment([], { q1: "a" });
  assert.equal(noQuestions.totalQuestions, 0);
  assert.equal(noQuestions.percentageScore, 0);
});

test("computePrePostComparison menangani penurunan skor dan preScore null", () => {
  assert.deepEqual(computePrePostComparison(80, 65), {
    difference: -15,
    status: "menurun",
  });
  assert.deepEqual(computePrePostComparison(null, 85), {
    difference: null,
    status: "belum_lengkap",
  });
});

test("evaluateSkillAssessmentItems menjepit skor di bawah 1 ke minimal 1", () => {
  const out = evaluateSkillAssessmentItems(
    [{ id: "i1", indicatorName: "Ind 1", maxScale: 4 }],
    [{ indicatorId: "i1", score: -5 }]
  );
  assert.equal(out.totalScore, 1);
  assert.equal(out.validatedItems[0]?.score, 1);
});
