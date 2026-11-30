import { INDIAN_FOODS, INDIAN_FOOD_LIST } from '../data/indianFoods';
import type { DetectedFoodItem, FoodId, MealAnalysisResult } from '../types/nutrition';
import { generateMealName, normalizeExtractedMeal } from './mealResult';

const NUMBER_WORDS = new Map<string, number>(
  (
    [
      ['ek', 1], ['one', 1], ['single', 1],
      ['do', 2], ['two', 2], ['double', 2],
      ['teen', 3], ['three', 3],
      ['char', 4], ['chaar', 4], ['four', 4],
      ['paanch', 5], ['panch', 5], ['five', 5],
      ['chhe', 6], ['six', 6],
      ['aadha', 0.5], ['adha', 0.5], ['half', 0.5],
      ['thodi', 0.5], ['thoda', 0.5], ['little', 0.5], ['small', 0.5],
      ['dedh', 1.5], ['dhai', 2.5],
      ['एक', 1], ['दो', 2], ['तीन', 3], ['चार', 4], ['पांच', 5], ['पाँच', 5], ['छह', 6], ['छः', 6],
      ['आधा', 0.5], ['आधी', 0.5], ['थोड़ी', 0.5], ['थोड़ा', 0.5], ['डेढ़', 1.5], ['ढाई', 2.5],
    ] as Array<[string, number]>
  ).map(([word, value]) => [word.normalize('NFC'), value])
);

const CONTAINER_SUFFIX =
  /(?:^|\s)(?:katori|katoris|कटोरी|bowls?|plates?|प्लेट|cups?|pieces?|servings?)\s*$/i;

/** Quantities belong to the nearest food, so text is cut at the last separator before it. */
const CLAUSE_BREAK = /[,;!?।&+]|\.(?!\d)|(?<![\p{L}\p{M}])(?:and|aur|with|plus|और)(?![\p{L}\p{M}])/u;

const ALIAS_BOUNDARY = '[\\s,.;:!?()।&+\\-]';

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function normalizeText(value: string): string {
  return value
    .normalize('NFC')
    .toLowerCase()
    .replace(/[०-९]/g, (digit) => String(digit.charCodeAt(0) - 0x0966))
    .trim();
}

/** Whole-word match that also works for Devanagari, where \b does not. */
function wordPattern(words: string[]): RegExp {
  const alternatives = words.map((word) => escapeRegex(word.normalize('NFC'))).join('|');
  return new RegExp(`(?<![\\p{L}\\p{M}])(?:${alternatives})(?![\\p{L}\\p{M}])`, 'u');
}

const GHEE_ADDED = wordPattern(['ghee', 'makhan', 'butter', 'tadka', 'घी', 'मक्खन', 'तड़का']);
const GHEE_REFUSED = wordPattern([
  'no ghee', 'without ghee', 'bina ghee', 'ghee nahi', 'बिना घी', 'घी नहीं', 'घी के बिना',
]);
const GHEE_MENTIONED = wordPattern([
  'ghee', 'makhan', 'butter', 'oil', 'tel', 'plain', 'normal', 'घी', 'मक्खन', 'तेल', 'सादा', 'सादी',
]);
const ANSWER_YES = wordPattern([
  'yes', 'haan', 'han', 'ha', 'ji', 'normal', 'thoda', 'ghee', 'butter', 'makhan', 'oil', 'tadka',
  'with', 'added', 'हाँ', 'हां', 'जी', 'घी', 'मक्खन', 'तेल', 'थोड़ा',
]);
const ANSWER_NO = wordPattern([
  'no', 'nahi', 'nahin', 'plain', 'bina', 'without', 'zero', 'नहीं', 'नही', 'बिना', 'सादा', 'सादी',
]);

function parseQuantityBeforeFood(snippet: string): number {
  const trimmed = snippet.replace(CONTAINER_SUFFIX, '').trim();
  const tokens = trimmed.split(/\s+/);

  for (let i = tokens.length - 1; i >= Math.max(0, tokens.length - 3); i--) {
    const word = tokens[i].replace(/^[.:"'()-]+|[.:"'()-]+$/g, '');
    const numeric = /^\d+(?:\.\d+)?x?$/.test(word) ? parseFloat(word) : NaN;
    if (numeric > 0) return Math.min(20, numeric);

    const fromWord = NUMBER_WORDS.get(word);
    if (fromWord !== undefined) return fromWord;
  }
  return 1;
}

/** Finds each supported food once, in the order spoken. Longer aliases win over shorter ones. */
function findFoodMentions(text: string): Array<{ foodId: FoodId; start: number; end: number }> {
  const aliasEntries = INDIAN_FOOD_LIST.flatMap((food) =>
    food.aliases.map((alias) => ({ alias: alias.normalize('NFC'), foodId: food.id }))
  ).sort((a, b) => b.alias.length - a.alias.length);

  const mentions: Array<{ foodId: FoodId; start: number; end: number }> = [];
  // Matched spans are masked so "paneer" is not counted again inside "palak paneer".
  let masked = text;

  for (const { alias, foodId } of aliasEntries) {
    const pattern = new RegExp(
      `(?<=^|${ALIAS_BOUNDARY}|\\d)${escapeRegex(alias)}(?=$|${ALIAS_BOUNDARY})`,
      'g'
    );
    masked = masked.replace(pattern, (match: string, offset: number) => {
      mentions.push({ foodId, start: offset, end: offset + match.length });
      return '#'.repeat(match.length);
    });
  }

  return mentions.sort((a, b) => a.start - b.start);
}

function buildClarifyingQuestion(items: DetectedFoodItem[], text: string): string | null {
  if (GHEE_MENTIONED.test(text)) return null;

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
  const reply = normalizeText(answer);
  const wantsGhee = ANSWER_YES.test(reply) && !ANSWER_NO.test(reply);

  const asked = new Set(findFoodMentions(normalizeText(question)).map((m) => m.foodId));
  const supportsGhee = (item: DetectedFoodItem) => INDIAN_FOODS[item.foodId].supportsGhee;
  const namesAFood = items.some((item) => supportsGhee(item) && asked.has(item.foodId));

  return items.map((item) => {
    if (!supportsGhee(item) || (namesAFood && !asked.has(item.foodId))) return item;
    return { ...item, withGhee: wantsGhee, note: wantsGhee ? 'With ghee/oil' : 'Plain / light' };
  });
}

const DEMO_NOTE = 'Demo Mode: foods were detected by the local Hinglish, Hindi & English parser.';

export function parseMealLocally(
  description: string,
  clarificationQuestion?: string | null,
  clarificationAnswer?: string | null,
  statusNote: string = DEMO_NOTE
): MealAnalysisResult {
  const normalized = normalizeText(description);
  const explicitGhee = GHEE_ADDED.test(normalized) && !GHEE_REFUSED.test(normalized);

  const found = new Map<FoodId, DetectedFoodItem>();
  let previousEnd = 0;

  for (const { foodId, start, end } of findFoodMentions(normalized)) {
    const clause = normalized.slice(previousEnd, start).split(CLAUSE_BREAK).pop() ?? '';
    previousEnd = end;
    if (found.has(foodId)) continue;

    found.set(foodId, {
      foodId,
      quantity: parseQuantityBeforeFood(clause),
      withGhee: INDIAN_FOODS[foodId].supportsGhee && explicitGhee,
    });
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
    statusNote,
  };
}

const AI_ENDPOINT = '/api/analyze-meal';
const AI_TIMEOUT_MS = 60_000;

/**
 * Entry point for meal understanding.
 * Asks the server-side AI endpoint first and falls back to the local Demo Mode parser.
 * Either way, nutrition numbers come only from the local dataset.
 */
export async function analyzeMeal(params: {
  description: string;
  clarificationQuestion?: string | null;
  clarificationAnswer?: string | null;
}): Promise<MealAnalysisResult> {
  const { description, clarificationQuestion, clarificationAnswer } = params;
  let fallbackNote = `Live AI was unavailable. ${DEMO_NOTE}`;

  try {
    const response = await fetch(AI_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ description, clarificationQuestion, clarificationAnswer }),
      signal: AbortSignal.timeout(AI_TIMEOUT_MS),
    });

    if (response.ok) {
      const meal = normalizeExtractedMeal(await response.json(), Boolean(clarificationAnswer));
      if (meal) {
        return {
          ...meal,
          analysisMode: 'ai',
          statusNote:
            'Live AI identified the foods. Calories and macros come from the NutriGhar 12-food dataset.',
        };
      }
    } else if (response.status === 503) {
      fallbackNote = DEMO_NOTE;
    }
  } catch {
    // Offline, timed out, or not JSON: use the local parser below.
  }

  return parseMealLocally(description, clarificationQuestion, clarificationAnswer, fallbackNote);
}
