import "server-only";

import {
  ASSESSMENT_QUESTIONS_DRAFT, EDUCATIONAL_ARTICLES, EXTRA_FOOD_ITEMS, FOOD_ITEMS, INITIAL_BADGES, INITIAL_LEVELS,
  LEVEL1_SCENARIOS, LEVEL4_CHALLENGES, PLATE_RULES, PORTION_GUIDELINES, SKILL_INDICATORS,
} from "@/data/mock-data";
import { one, transaction, write } from "./core";

const seedKey = "initial_catalog_v1";
const extraFoodsKey = "extra_foods_v1";

export function ensureCatalogSeeded() {
  seedInitialCatalog();
  seedExtraFoods();
}

/** Adds the extra local foods once; never touches foods the admin already edited or removed later. */
function seedExtraFoods() {
  if (one("SELECT 1 FROM app_settings WHERE key = ?", extraFoodsKey)) return;
  transaction(() => {
    if (one("SELECT 1 FROM app_settings WHERE key = ?", extraFoodsKey)) return;
    for (const item of EXTRA_FOOD_ITEMS) {
      write("INSERT OR IGNORE INTO food_items VALUES (?, ?, ?, ?, ?, ?, 1)",
        item.id, item.name, item.category, item.illustrationKey, item.description, item.defaultPortionHint);
    }
    write("INSERT INTO app_settings VALUES (?, '1')", extraFoodsKey);
  });
}

function seedInitialCatalog() {
  if (one("SELECT 1 FROM app_settings WHERE key = ?", seedKey)) return;

  transaction(() => {
    if (one("SELECT 1 FROM app_settings WHERE key = ?", seedKey)) return;
    for (const level of INITIAL_LEVELS) {
      write("INSERT OR IGNORE INTO levels VALUES (?, ?, ?, ?, ?, ?, 1)",
        level.id, level.slug, level.title, level.description, level.orderNumber, level.passingScore);
    }
    for (const item of INITIAL_BADGES) {
      write("INSERT OR IGNORE INTO badges VALUES (?, ?, ?)", item.code, item.name, item.description);
    }
    for (const item of FOOD_ITEMS) {
      write("INSERT OR IGNORE INTO food_items VALUES (?, ?, ?, ?, ?, ?, 1)",
        item.id, item.name, item.category, item.illustrationKey, item.description, item.defaultPortionHint);
    }
    for (const item of PLATE_RULES) {
      write("INSERT OR IGNORE INTO plate_evaluation_rules VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?)",
        item.id, item.ruleName, JSON.stringify(item.requiredCategories), item.minCategoriesCount,
        item.feedbackSuccess, item.feedbackIncomplete, item.referenceNote, new Date().toISOString());
    }
    for (const item of PORTION_GUIDELINES) {
      write("INSERT OR IGNORE INTO portion_guidelines VALUES (?, ?, ?, ?, ?, 1)",
        `${item.ageGroup}-${item.category}`, item.ageGroup, item.category, item.recommendedPortionText, item.referenceNote);
    }
    for (const item of EDUCATIONAL_ARTICLES) {
      write("INSERT OR IGNORE INTO educational_materials VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?)",
        item.id, item.slug, item.title, item.summary, item.content.join("\n\n"), item.category, item.sourceReference, item.publishedAt);
    }
    for (const [index, item] of SKILL_INDICATORS.entries()) {
      write("INSERT OR IGNORE INTO skill_indicators VALUES (?, ?, ?, ?, ?, ?, 1)",
        item.id, item.indicatorName, item.description, item.maxScale, JSON.stringify(item.scaleLabels), index + 1);
    }
    for (const [index, item] of LEVEL1_SCENARIOS.entries()) {
      const { childName, ageLabel, eatingHabits, feedingDifficulties, favoriteFoods, dislikedFoods } = item;
      const level = INITIAL_LEVELS[0]!;
      const scenario = `scenario-${item.id}`;
      write("INSERT OR IGNORE INTO game_scenarios VALUES (?, ?, ?, ?, ?)",
        scenario, level.id, childName, item.avatarKey,
        JSON.stringify({ childName, ageLabel, eatingHabits, feedingDifficulties, favoriteFoods, dislikedFoods }));
      write("INSERT OR IGNORE INTO questions VALUES (?, ?, ?, ?, ?, ?, ?, 1)",
        item.id, level.id, scenario, item.question, item.explanation, item.points, index + 1);
      for (const option of item.options) {
        write("INSERT OR IGNORE INTO answer_options VALUES (?, ?, ?, ?)", option.id, item.id, option.text, Number(option.isCorrect));
      }
    }
    for (const [index, item] of LEVEL4_CHALLENGES.entries()) {
      const level = INITIAL_LEVELS[3]!;
      const scenario = `scenario-${item.id}`;
      write("INSERT OR IGNORE INTO game_scenarios VALUES (?, ?, ?, ?, ?)",
        scenario, level.id, item.title, item.illustrationKey, JSON.stringify({ topicTag: item.topicTag }));
      write("INSERT OR IGNORE INTO questions VALUES (?, ?, ?, ?, ?, ?, ?, 1)",
        item.id, level.id, scenario, item.situation, item.explanation, item.points, index + 1);
      for (const option of item.options) {
        write("INSERT OR IGNORE INTO answer_options VALUES (?, ?, ?, ?)", option.id, item.id, option.text, Number(option.isCorrect));
      }
    }
    for (const item of ASSESSMENT_QUESTIONS_DRAFT) {
      const text = item.questionText.startsWith("[DRAFT]") ? item.questionText : `[DRAFT] ${item.questionText}`;
      write("INSERT OR IGNORE INTO assessment_questions VALUES (?, 'both', ?, ?, ?, 1)",
        item.id, text, item.orderNumber, item.points);
      for (const option of item.options) {
        write("INSERT OR IGNORE INTO assessment_options VALUES (?, ?, ?, ?)",
          option.id, item.id, option.text, Number(option.isCorrect));
      }
    }
    write("INSERT INTO app_settings VALUES (?, '1')", seedKey);
  });
}
