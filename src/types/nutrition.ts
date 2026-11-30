export type VoiceMode = 'wispr' | 'builtin';

export type SpeechLanguage = 'en-IN' | 'hi-IN';

export type FoodId =
  | 'roti'
  | 'rice'
  | 'dal'
  | 'rajma'
  | 'chole'
  | 'aloo_gobi'
  | 'palak_paneer'
  | 'poha'
  | 'idli'
  | 'dosa'
  | 'paneer'
  | 'khichdi';

export interface IndianFoodItem {
  id: FoodId;
  name: string;
  hindiName: string;
  servingLabel: string;
  servingGrams: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  assumption: string;
  supportsGhee: boolean;
  aliases: string[];
}

export interface DetectedFoodItem {
  foodId: FoodId;
  quantity: number;
  withGhee: boolean;
  note?: string;
}

export interface NutritionTotals {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export type AnalysisMode = 'ai' | 'demo';

export interface MealAnalysisResult {
  mealName: string;
  items: DetectedFoodItem[];
  clarifyingQuestion: string | null;
  unmatchedFoods: string[];
  analysisMode: AnalysisMode;
  statusNote?: string;
}

export interface SavedMeal {
  id: string;
  description: string;
  mealName: string;
  items: DetectedFoodItem[];
  totals: NutritionTotals;
  analysisMode: AnalysisMode;
  assumptions: string[];
  createdAt: string;
}

export interface DailyGoals {
  calories: number;
  protein: number;
}
