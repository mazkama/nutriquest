import test from "node:test";
import assert from "node:assert/strict";
import { TEMPLATE_EXAMPLES, TEMPLATE_HEADERS, parseQuestionRows } from "../import.ts";

const header = [...TEMPLATE_HEADERS];

test("parseQuestionRows membaca contoh template dengan benar", () => {
  const { questions, errors } = parseQuestionRows([header, ...TEMPLATE_EXAMPLES]);
  assert.deepEqual(errors, []);
  assert.equal(questions.length, 2);
  assert.equal(questions[0]!.assessmentType, "both");
  assert.equal(questions[0]!.options.length, 4);
  assert.deepEqual(questions[0]!.options.filter((o) => o.isCorrect).map((o) => o.text), ["3 kali"]);
  assert.equal(questions[1]!.assessmentType, "pre_test");
  assert.equal(questions[1]!.row, 3);
});

test("parseQuestionRows memberi bawaan jenis keduanya dan bobot 10, serta melewati baris kosong", () => {
  const { questions, errors } = parseQuestionRows([
    header,
    [],
    ["  Apa itu   gizi seimbang? ", "", "", "Ya", "Tidak", "", "", "", "", "b"],
  ]);
  assert.deepEqual(errors, []);
  assert.equal(questions[0]!.questionText, "Apa itu gizi seimbang?");
  assert.equal(questions[0]!.assessmentType, "both");
  assert.equal(questions[0]!.points, 10);
  assert.equal(questions[0]!.row, 3);
  assert.equal(questions[0]!.options[1]!.isCorrect, true);
});

test("parseQuestionRows melaporkan baris bermasalah tanpa menggagalkan baris lain", () => {
  const { questions, errors } = parseQuestionRows([
    header,
    ["Soal valid nomor satu", "post", 20, "A1", "B1", "", "", "", "", "A"],
    ["Pendek", "lainnya", 0, "Satu", "", "", "", "", "", "C"],
    ["Soal dengan jawaban ke pilihan kosong", "pre", 5, "X", "Y", "", "", "", "", "D"],
    ["Soal valid nomor satu", "pre", 5, "X", "Y", "", "", "", "", "A"],
    ["Soal pilihan kembar", "", "", "Sama", "sama", "", "", "", "", "A"],
  ]);
  assert.equal(questions.length, 1);
  assert.equal(questions[0]!.points, 20);
  assert.deepEqual(errors.map((e) => e.row), [3, 4, 5, 6]);
  assert.match(errors[0]!.message, /jenis "lainnya"/);
  assert.match(errors[0]!.message, /bobot/);
  assert.match(errors[0]!.message, /minimal 2 pilihan/);
  assert.match(errors[1]!.message, /pilihan yang kosong/);
  assert.match(errors[2]!.message, /baris 2/);
  assert.match(errors[3]!.message, /pilihan jawaban yang sama/);
});

test("parseQuestionRows menolak soal yang sudah ada dan judul kolom yang salah", () => {
  const dup = parseQuestionRows([header, ["Apa Itu Gizi?", "", "", "A", "B", "", "", "", "", "A"]], ["apa itu  gizi?"]);
  assert.equal(dup.questions.length, 0);
  assert.match(dup.errors[0]!.message, /sudah ada/);

  const wrong = parseQuestionRows([["Soal", "Jawaban"], ["x", "y"]]);
  assert.equal(wrong.errors[0]!.row, 1);

  const empty = parseQuestionRows([header]);
  assert.match(empty.errors[0]!.message, /Belum ada soal/);
});
