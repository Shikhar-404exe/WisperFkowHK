import { INDIAN_FOODS } from '../data/indianFoods';
import type { DetectedFoodItem, FoodId, MealAnalysisResult } from '../types/nutrition';

/**
 * Validation shared by the AI endpoint and the browser client.
 * Only whitelisted fields survive, so model-generated calories or macros can never reach the UI.
 */
export type ExtractedMeal = Pick<
  MealAnalysisResult,
  'mealName' | 'items' | 'clarifyingQuestion' | 'unmatchedFoods'
>;

const GHEE_TOPIC = /ghee|oil|butter|makhan|\btel\b|घी|तेल|मक्खन/i;

export function generateMealName(items: DetectedFoodItem[]): string {
  if (items.length === 0) return 'Indian Meal';
  const names = items.slice(0, 3).map((item) => INDIAN_FOODS[item.foodId].name.split(' / ')[0]);
  if (items.length > 3) {
    return `${names.join(', ')} + ${items.length - 3} more`;
  }
  if (names.length === 1) return names[0];
  if (names.length === 2) return `${names[0]} & ${names[1]}`;
  return `${names[0]}, ${names[1]} & ${names[2]}`;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isFoodId(value: unknown): value is FoodId {
  return typeof value === 'string' && Object.prototype.hasOwnProperty.call(INDIAN_FOODS, value);
}

function cleanText(value: unknown, maxLength: number): string {
  return typeof value === 'string' ? value.trim().slice(0, maxLength) : '';
}

/** Returns null when the payload is not a usable extraction, so callers can fall back. */
export function normalizeExtractedMeal(
  raw: unknown,
  hasClarificationAnswer: boolean
): ExtractedMeal | null {
  if (!isRecord(raw) || !Array.isArray(raw.items)) return null;

  const found = new Map<FoodId, DetectedFoodItem>();
  for (const entry of raw.items) {
    if (!isRecord(entry) || !isFoodId(entry.foodId)) continue;
    const quantity = Number(entry.quantity);
    if (!Number.isFinite(quantity) || quantity <= 0) continue;

    // Match the half-serving steps used by the quantity stepper.
    const rounded = Math.max(0.5, Math.round(quantity * 2) / 2);
    const withGhee = INDIAN_FOODS[entry.foodId].supportsGhee && entry.withGhee === true;
    const existing = found.get(entry.foodId);
    found.set(entry.foodId, {
      foodId: entry.foodId,
      quantity: Math.min(20, rounded + (existing?.quantity ?? 0)),
      withGhee: withGhee || (existing?.withGhee ?? false),
    });
  }

  const items = Array.from(found.values());
  const unmatchedFoods = Array.isArray(raw.unmatchedFoods)
    ? raw.unmatchedFoods
        .map((food) => cleanText(food, 40))
        .filter(Boolean)
        .slice(0, 10)
    : [];

  // The UI offers ghee/oil quick replies, so only that kind of follow-up is accepted, once.
  const question = cleanText(raw.clarifyingQuestion, 160);
  const canAsk =
    !hasClarificationAnswer &&
    GHEE_TOPIC.test(question) &&
    items.some((item) => INDIAN_FOODS[item.foodId].supportsGhee);

  return {
    mealName: cleanText(raw.mealName, 60) || generateMealName(items),
    items,
    clarifyingQuestion: canAsk ? question : null,
    unmatchedFoods,
  };
}
