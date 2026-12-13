import test from "node:test";
import assert from "node:assert/strict";
import {
  upsertArticleSchema,
  upsertGameQuestionSchema,
  validateImageUploadFile,
} from "../admin.ts";

test("validateImageUploadFile menerima PNG valid dan menolak SVG/ekstensi berbahaya", () => {
  const validPng = validateImageUploadFile({
    name: "piring-sehat.png",
    mimeType: "image/png",
    sizeBytes: 1024,
    headerBytes: new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  });
  assert.equal(validPng.valid, true);
  assert.equal(validPng.safeExtension, "png");

  const rejectedSvg = validateImageUploadFile({
    name: "xss.svg",
    mimeType: "image/svg+xml",
    sizeBytes: 512,
  });
  assert.equal(rejectedSvg.valid, false);

  const rejectedMagic = validateImageUploadFile({
    name: "palsu.png",
    mimeType: "image/png",
    sizeBytes: 512,
    headerBytes: new Uint8Array([0x3c, 0x73, 0x63, 0x72]), // "<scr"
  });
  assert.equal(rejectedMagic.valid, false);
});

test("upsertGameQuestionSchema mewajibkan minimal satu opsi jawaban benar", () => {
  const invalid = upsertGameQuestionSchema.safeParse({
    levelSlug: "solve-challenge",
    questionText: "Bagaimana mengatasi picky eater?",
    explanation: "Tawarkan bertahap tanpa paksaan.",
    points: 20,
    options: [
      { text: "Paksa makan", isCorrect: false },
      { text: "Beri camilan manis terus", isCorrect: false },
    ],
  });
  assert.equal(invalid.success, false);

  const valid = upsertGameQuestionSchema.safeParse({
    levelSlug: "solve-challenge",
    questionText: "Bagaimana mengatasi picky eater?",
    explanation: "Tawarkan bertahap tanpa paksaan.",
    points: 20,
    options: [
      { text: "Tawarkan porsi kecil berulang", isCorrect: true },
      { text: "Paksa makan", isCorrect: false },
    ],
  });
  assert.equal(valid.success, true);
});

test("upsertArticleSchema memvalidasi slug dan sumber referensi", () => {
  const badSlug = upsertArticleSchema.safeParse({
    title: "Judul Artikel Gizi",
    slug: "Judul Dengan Spasi!",
    summary: "Ringkasan artikel gizi balita.",
    content: "Konten lengkap edukasi gizi balita usia 1-5 tahun.",
    category: "kebutuhan_gizi_balita",
    sourceReference: "Kemenkes RI",
  });
  assert.equal(badSlug.success, false);
});
