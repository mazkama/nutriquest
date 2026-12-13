export type UserRole = "participant" | "facilitator" | "admin";

export type FoodCategory =
  | "karbohidrat"
  | "protein_hewani"
  | "protein_nabati"
  | "sayuran"
  | "buah_buahan";

export type ToddlerAgeGroup = "1-2_tahun" | "2-3_tahun" | "3-5_tahun";

export type MealTime =
  | "sarapan"
  | "selingan_pagi"
  | "makan_siang"
  | "selingan_sore"
  | "makan_malam";

export type EducationCategory =
  | "kebutuhan_gizi_balita"
  | "kelompok_bahan_makanan"
  | "prinsip_gizi_seimbang"
  | "variasi_makanan"
  | "pemberian_makan_sesuai_usia"
  | "responsive_feeding"
  | "mengatasi_picky_eater"
  | "perencanaan_menu_harian";

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  participantCode?: string;
  toddlerAgeGroup?: ToddlerAgeGroup;
  totalPoints: number;
}

export interface GameLevel {
  id: string;
  orderNumber: number;
  slug:
    | "kenali-balita"
    | "food-hunter"
    | "build-my-plate"
    | "solve-challenge"
    | "nutrition-plan";
  title: string;
  subtitle: string;
  description: string;
  passingScore: number;
  isActive?: boolean;
  isCompleted: boolean;
  isUnlocked: boolean;
  bestScore: number;
  attemptsCount: number;
}

export interface BadgeItem {
  id: string;
  code: "food_explorer" | "healthy_plate" | "nutrition_hero";
  name: string;
  description: string;
  earned: boolean;
  earnedAt?: string;
}

export interface FoodItem {
  id: string;
  name: string;
  category: FoodCategory;
  illustrationKey: string;
  description: string;
  defaultPortionHint: string;
  isActive?: boolean;
}

export interface QuizOption {
  id: string;
  text: string;
  isCorrect: boolean;
}

export interface ToddlerProfileScenario {
  id: string;
  childName: string;
  ageLabel: string;
  avatarKey: string;
  eatingHabits: string;
  favoriteFoods: string[];
  dislikedFoods: string[];
  feedingDifficulties: string;
  question: string;
  options: QuizOption[];
  explanation: string;
  points: number;
  isActive?: boolean;
}

export interface PlateEvaluationRule {
  id: string;
  ruleName: string;
  requiredCategories: FoodCategory[];
  minCategoriesCount: number;
  feedbackSuccess: string;
  feedbackIncomplete: string;
  referenceNote: string;
}

export interface ChallengeScenario {
  id: string;
  topicTag: string;
  title: string;
  situation: string;
  illustrationKey: string;
  options: QuizOption[];
  explanation: string;
  points: number;
  isActive?: boolean;
}

export interface PortionGuideline {
  id?: string;
  ageGroup: ToddlerAgeGroup;
  category: FoodCategory;
  recommendedPortionText: string;
  referenceNote: string;
}

export interface MealPlanItem {
  id: string;
  mealTime: MealTime;
  foodItemId: string;
  portionDescription: string;
  foodName?: string;
}

export interface MealPlan {
  id: string;
  planName: string;
  toddlerAgeGroup: ToddlerAgeGroup;
  items: MealPlanItem[];
  updatedAt: string;
}

export interface EducationalArticle {
  id: string;
  slug: string;
  title: string;
  summary: string;
  content: string[];
  category: EducationCategory;
  sourceReference: string;
  readTimeMinutes: number;
  publishedAt: string;
  isPublished?: boolean;
}

export interface AssessmentQuestion {
  assessmentType?: "pre_test" | "post_test" | "both";
  isActive?: boolean;
  id: string;
  orderNumber: number;
  questionText: string;
  options: QuizOption[];
  points: number;
}

export interface AssessmentSummary {
  type: "pre_test" | "post_test";
  totalScore: number;
  correctCount: number;
  totalQuestions: number;
  completedAt: string;
}

export interface SkillIndicator {
  id: string;
  indicatorName: string;
  description: string;
  maxScale: number;
  scaleLabels: string[];
  isActive?: boolean;
}

export interface SkillAssessmentRecord {
  id: string;
  participantId: string;
  participantName: string;
  participantCode: string;
  facilitatorName: string;
  totalScore: number;
  maxPossibleScore: number;
  notes: string;
  assessedAt: string;
  items: {
    indicatorId: string;
    indicatorName: string;
    score: number;
    notes?: string;
  }[];
}

export interface StaffParticipantSummary {
  id: string;
  profileId: string;
  participantCode: string;
  fullName: string;
  toddlerAgeGroup: ToddlerAgeGroup;
  completedLevels: number;
  totalPoints: number;
  preTestScore: number | null;
  postTestScore: number | null;
}
