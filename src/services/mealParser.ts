import { INDIAN_FOODS, INDIAN_FOOD_LIST } from '../data/indianFoods';
import type { DetectedFoodItem, FoodId, MealAnalysisResult } from '../types/nutrition';

const NUMBER_WORDS: Record<string, number> = {
  ek: 1,
  one: 1,
  a: 1,
  an: 1,
  single: 1,
  do: 2,
  two: 2,
  double: 2,
  teen: 3,
  three: 3,
  char: 4,
  chaar: 4,
  four: 4,
  paanch: 5,
  panch: 5,
  five: 5,
  chhe: 6,
  six: 6,
  aadha: 0.5,
  adha: 0.5,
  half: 0.5,
  thodi: 0.5,
  thoda: 0.5,
  little: 0.5,
  small: 0.5,
  dedh: 1.5,
  dhai: 2.5,
  एक: 1,
  दो: 2,
  तीन: 3,
  चार: 4,
  पांच: 5,
  आधा: 0.5,
  आधी: 0.5,
  थोड़ी: 0.5,
  थोड़ा: 0.5,
};

const CONTAINER_WORDS = '(?:katori|katoris|कटोरी|bowl|bowls|plate|plates|प्लेट|cup|cups|piece|pieces|serving|servings)?';

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function parseQuantityBeforeFood(snippet: string): number {
  const numMatch = snippet.match(/(\d+(?:\.\d+)?)\s*$/);
  if (numMatch) {
    const parsed = Number(numMatch[1]);
    if (!Number.isNaN(parsed) && parsed > 0) return Math.min(20, parsed);
  }

  const tokens = snippet.trim().toLowerCase().split(/\s+/);
  for (let i = tokens.length - 1; i >= Math.max(0, tokens.length - 3); i--) {
    const word = tokens[i].replace(/[.,!?;:"'()]/g, '');
    if (word in NUMBER_WORDS) {
      return NUMBER_WORDS[word];
    }
  }
  return 1;
}

function generateMealName(items: DetectedFoodItem[]): string {
  if (items.length === 0) return 'Indian Meal';
  const names = items.slice(0, 3).map((item) => INDIAN_FOODS[item.foodId].name.split(' / ')[0]);
  if (items.length > 3) {
    return `${names.join(', ')} + ${items.length - 3} more`;
  }
  if (names.length === 1) return names[0];
  if (names.length === 2) return `${names[0]} & ${names[1]}`;
  return `${names[0]}, ${names[1]} & ${names[2]}`;
}

function buildClarifyingQuestion(items: DetectedFoodItem[], rawLower: string): string | null {
  const mentionsGheeExplicitly = /\b(ghee|makhan|butter|oil|tel|plain|bina ghee|no ghee|without ghee|normal)\b/i.test(
    rawLower
  );
  if (mentionsGheeExplicitly) return null;

  const hasDal = items.some((i) => i.foodId === 'dal');
  if (hasDal) {
    return 'Was the dal made with a normal amount of ghee or oil?';
  }

  const hasRoti = items.some((i) => i.foodId === 'roti');
  if (hasRoti) {
    return 'Were the rotis plain phulkas or brushed with ghee/butter?';
  }

  const hasKhichdi = items.some((i) => i.foodId === 'khichdi');
  if (hasKhichdi) {
    return 'Did you add ghee on top of the khichdi?';
  }

  return null;
}

function applyClarificationToItems(
  items: DetectedFoodItem[],
  question: string,
  answer: string
): DetectedFoodItem[] {
  const lower = answer.toLowerCase();
  const wantsGhee = /\b(yes|haan|ha|ji|normal|thoda|ghee|butter|makhan|oil|tadka|with|added)\b/i.test(lower) &&
    !/\b(no|nahi|nahin|plain|bina|without|zero)\b/i.test(lower);

  const isRotiQuestion = /roti/i.test(question);
  const isDalQuestion = /dal/i.test(question);
  const isKhichdiQuestion = /khichdi/i.test(question);

  return items.map((item) => {
    if (isDalQuestion && item.foodId === 'dal') {
      return { ...item, withGhee: wantsGhee, note: wantsGhee ? 'With normal ghee/tadka' : 'Light/plain dal' };
    }
    if (isRotiQuestion && item.foodId === 'roti') {
      return { ...item, withGhee: wantsGhee, note: wantsGhee ? 'With ghee/butter' : 'Plain phulka' };
    }
    if (isKhichdiQuestion && item.foodId === 'khichdi') {
      return { ...item, withGhee: wantsGhee, note: wantsGhee ? 'With ghee' : 'Plain khichdi' };
    }
    return item;
  });
}

export function parseMealLocally(
  description: string,
  clarificationQuestion?: string | null,
  clarificationAnswer?: string | null,
  statusNote?: string
): MealAnalysisResult {
  const normalized = description.toLowerCase().trim();
  const found = new Map<FoodId, DetectedFoodItem>();

  // Sort aliases longest-first so "palak paneer" matches before "paneer"
  const aliasEntries: Array<{ alias: string; foodId: FoodId }> = [];
  for (const food of INDIAN_FOOD_LIST) {
    for (const alias of food.aliases) {
      aliasEntries.push({ alias, foodId: food.id });
    }
  }
  aliasEntries.sort((a, b) => b.alias.length - a.alias.length);

  let workingText = ` ${normalized} `;
  const explicitGhee = /\b(ghee|makhan|butter|ghee roast|tadka)\b/i.test(normalized) &&
    !/\b(no ghee|without ghee|bina ghee)\b/i.test(normalized);

  for (const { alias, foodId } of aliasEntries) {
    const escaped = escapeRegex(alias);
    const pattern = new RegExp(`([^.,;]*?)(?<=^|[\\s,.;:!?()0-9])${escaped}(?=$|[\\s,.;:!?()])`, 'i');
    const match = pattern.exec(workingText);
    if (match && !found.has(foodId)) {
      const prefix = match[1].replace(new RegExp(`(?:^|\\s)${CONTAINER_WORDS}\\s*$`, 'i'), '');
      const quantity = parseQuantityBeforeFood(prefix);
      const supportsGhee = INDIAN_FOODS[foodId].supportsGhee;
      found.set(foodId, {
        foodId,
        quantity,
        withGhee: supportsGhee && explicitGhee,
      });
      // Blank out matched alias so shorter aliases (e.g. paneer inside palak paneer) don't double-count
      workingText = workingText.replace(
        new RegExp(`(^|[\\s,.;:!?()0-9])${escaped}(?=$|[\\s,.;:!?()])`, 'gi'),
        '$1 '
      );
    }
  }

  let items = Array.from(found.values());
  if (clarificationQuestion && clarificationAnswer) {
    items = applyClarificationToItems(items, clarificationQuestion, clarificationAnswer);
  }

  const nextClarifyingQuestion =
    items.length > 0 && !clarificationAnswer ? buildClarifyingQuestion(items, normalized) : null;

  return {
    mealName: generateMealName(items),
    items,
    clarifyingQuestion: nextClarifyingQuestion,
    unmatchedFoods: [],
    analysisMode: 'demo',
    statusNote:
      statusNote ||
      'Demo Mode (local Hinglish, Hindi & English rule-based parser). Connect an AI backend in analyzeMeal() when ready.',
  };
}

/**
 * Entry point for meal understanding.
 * Currently uses the local rule-based Demo Mode parser.
 * Replace or extend this function to call your backend AI endpoint.
 */
export async function analyzeMeal(params: {
  description: string;
  clarificationQuestion?: string | null;
  clarificationAnswer?: string | null;
}): Promise<MealAnalysisResult> {
  const { description, clarificationQuestion, clarificationAnswer } = params;
  return parseMealLocally(description, clarificationQuestion, clarificationAnswer);
}
