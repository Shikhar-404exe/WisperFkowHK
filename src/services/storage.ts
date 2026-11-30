import type { DailyGoals, SavedMeal, VoiceMode } from '../types/nutrition';

const KEYS = {
  voiceMode: 'nutrighar_voice_mode',
  meals: 'nutrighar_meals',
};

export const DEFAULT_GOALS: DailyGoals = {
  calories: 2000,
  protein: 75,
};

export function loadVoiceMode(): VoiceMode | null {
  try {
    const raw = localStorage.getItem(KEYS.voiceMode);
    if (raw === 'wispr' || raw === 'builtin') return raw;
    return null;
  } catch {
    return null;
  }
}

export function saveVoiceMode(mode: VoiceMode): void {
  try {
    localStorage.setItem(KEYS.voiceMode, mode);
  } catch {
    // Ignore storage quota errors in restricted environments
  }
}

export function loadSavedMeals(): SavedMeal[] {
  try {
    const raw = localStorage.getItem(KEYS.meals);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveMealsList(meals: SavedMeal[]): void {
  try {
    localStorage.setItem(KEYS.meals, JSON.stringify(meals));
  } catch {
    // Ignore storage quota errors
  }
}

export function resetAllDemoData(): void {
  try {
    localStorage.removeItem(KEYS.voiceMode);
    localStorage.removeItem(KEYS.meals);
  } catch {
    // Ignore
  }
}

export function isSameLocalDay(isoDate: string, referenceDate = new Date()): boolean {
  const d = new Date(isoDate);
  return (
    d.getFullYear() === referenceDate.getFullYear() &&
    d.getMonth() === referenceDate.getMonth() &&
    d.getDate() === referenceDate.getDate()
  );
}
