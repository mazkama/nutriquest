"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  AssessmentSummary,
  BadgeItem,
  GameLevel,
  MealPlan,
  SkillAssessmentRecord,
  UserProfile,
  UserRole,
} from "@/types";
import {
  INITIAL_BADGES,
  INITIAL_LEVELS,
  INITIAL_MEAL_PLANS,
  INITIAL_SKILL_RECORDS,
} from "@/data/mock-data";

interface GameState {
  preview: boolean;
  profile: UserProfile;
  levels: GameLevel[];
  badges: BadgeItem[];
  mealPlans: MealPlan[];
  preTest: AssessmentSummary | null;
  postTest: AssessmentSummary | null;
  skillRecords: SkillAssessmentRecord[];
  enterPreview: (role: UserRole) => void;
  completeLevel: (slug: GameLevel["slug"], score: number, pointsAwarded: number, passed: boolean) => void;
  saveMealPlan: (plan: MealPlan) => void;
  deleteMealPlan: (planId: string) => void;
  saveAssessmentResult: (summary: AssessmentSummary) => void;
  addSkillAssessment: (record: SkillAssessmentRecord) => void;
  hydrateFromServer: (payload: {
    profile?: Partial<UserProfile>;
    totalPoints: number;
    levels: GameLevel[];
    earnedBadgeCodes: BadgeItem["code"][];
    mealPlans: MealPlan[];
    preTest?: AssessmentSummary | null;
    postTest?: AssessmentSummary | null;
  }) => void;
  resetDemoProgress: () => void;
}

const DEFAULT_PROFILE: UserProfile = {
  id: "demo-user-1",
  fullName: "Ibu Siti Rahmawati",
  email: "siti.rahmawati@contoh.id",
  role: "participant",
  participantCode: "NQ-2026-001",
  toddlerAgeGroup: "2-3_tahun",
  totalPoints: 0,
};

export const useGameStore = create<GameState>()(
  persist(
    (set) => ({
      preview: false,
      profile: DEFAULT_PROFILE,
      levels: INITIAL_LEVELS,
      badges: INITIAL_BADGES,
      mealPlans: INITIAL_MEAL_PLANS,
      preTest: null,
      postTest: null,
      skillRecords: INITIAL_SKILL_RECORDS,

      enterPreview: (role) =>
        set((state) => ({
          preview: true,
          profile: {
            ...state.profile,
            role,
            fullName:
              role === "admin"
                ? "Admin NutriQuest"
                : role === "facilitator"
                ? "Bidan Ratna Sari"
                : "Ibu Siti Rahmawati",
          },
        })),

      completeLevel: (slug, score, pointsAwarded, passed) =>
        set((state) => {
          const targetIdx = state.levels.findIndex((l) => l.slug === slug);
          if (targetIdx === -1) return state;

          const target = state.levels[targetIdx]!;
          const alreadyCompleted = target.isCompleted;
          // Mencegah klaim poin berulang pada aktivitas yang sudah diselesaikan
          const actualPointsAdded = alreadyCompleted || !passed ? 0 : pointsAwarded;

          const updatedLevels = state.levels.map((lvl, idx) => {
            if (idx === targetIdx) {
              return {
                ...lvl,
                isCompleted: alreadyCompleted || passed,
                bestScore: Math.max(lvl.bestScore, score),
                attemptsCount: lvl.attemptsCount + 1,
              };
            }
            if (idx === targetIdx + 1 && passed) {
              return { ...lvl, isUnlocked: true };
            }
            return lvl;
          });

          const lvl2Done = updatedLevels.find((l) => l.slug === "food-hunter")?.isCompleted;
          const lvl3Done = updatedLevels.find((l) => l.slug === "build-my-plate")?.isCompleted;
          const allDone = updatedLevels.every((l) => l.isCompleted);

          const updatedBadges = state.badges.map((b) => {
            if (b.code === "food_explorer" && lvl2Done && !b.earned) {
              return { ...b, earned: true, earnedAt: new Date().toISOString() };
            }
            if (b.code === "healthy_plate" && lvl3Done && !b.earned) {
              return { ...b, earned: true, earnedAt: new Date().toISOString() };
            }
            if (b.code === "nutrition_hero" && allDone && !b.earned) {
              return { ...b, earned: true, earnedAt: new Date().toISOString() };
            }
            return b;
          });

          return {
            levels: updatedLevels,
            badges: updatedBadges,
            profile: {
              ...state.profile,
              totalPoints: state.profile.totalPoints + actualPointsAdded,
            },
          };
        }),

      saveMealPlan: (plan) =>
        set((state) => {
          const exists = state.mealPlans.some((p) => p.id === plan.id);
          return {
            mealPlans: exists
              ? state.mealPlans.map((p) => (p.id === plan.id ? plan : p))
              : [plan, ...state.mealPlans],
          };
        }),

      deleteMealPlan: (planId) =>
        set((state) => ({
          mealPlans: state.mealPlans.filter((p) => p.id !== planId),
        })),

      saveAssessmentResult: (summary) =>
        set(() =>
          summary.type === "pre_test"
            ? { preTest: summary }
            : { postTest: summary }
        ),

      addSkillAssessment: (record) =>
        set((state) => ({
          skillRecords: [record, ...state.skillRecords],
        })),

      hydrateFromServer: ({
        profile,
        totalPoints,
        levels,
        earnedBadgeCodes,
        mealPlans,
        preTest,
        postTest,
      }) =>
        set({
          preview: false,
          profile: { ...DEFAULT_PROFILE, participantCode: undefined, toddlerAgeGroup: undefined, ...(profile ?? {}), totalPoints },
          levels,
          badges: INITIAL_BADGES.map((b) => ({
            ...b,
            earned: earnedBadgeCodes.includes(b.code),
          })),
          mealPlans,
          preTest: preTest ?? null,
          postTest: postTest ?? null,
          skillRecords: [],
        }),

      resetDemoProgress: () =>
        set({
          levels: INITIAL_LEVELS,
          badges: INITIAL_BADGES,
          preTest: null,
          postTest: null,
          profile: DEFAULT_PROFILE,
          mealPlans: INITIAL_MEAL_PLANS,
        }),
    }),
    {
      name: "nutriquest-preview-v2",
      skipHydration: true,
      partialize: (state) => state.preview ? {
        levels: state.levels,
        badges: state.badges,
        mealPlans: state.mealPlans,
        preTest: state.preTest,
        postTest: state.postTest,
        skillRecords: state.skillRecords,
        profile: { ...DEFAULT_PROFILE, totalPoints: state.profile.totalPoints },
      } : {},
    }
  )
);
