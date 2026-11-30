import type { DetectedFoodItem, FoodId, IndianFoodItem, NutritionTotals } from '../types/nutrition';

/**
 * Transparent household-serving reference values for common Indian home foods.
 * All nutrition math in NutriGhar comes strictly from this dataset.
 * Ghee/oil addition adds +45 kcal and +5g fat per serving when selected (approx. 1 tsp ghee/oil).
 */
export const GHEE_EXTRA_CALORIES = 45;
export const GHEE_EXTRA_FAT = 5;

export const INDIAN_FOODS: Record<FoodId, IndianFoodItem> = {
  roti: {
    id: 'roti',
    name: 'Roti / Chapati',
    hindiName: 'रोटी',
    servingLabel: '1 medium roti',
    servingGrams: '~35g whole wheat',
    calories: 105,
    protein: 3.5,
    carbs: 20,
    fat: 1.2,
    assumption: '1 medium whole-wheat phulka (~35g) without extra ghee',
    supportsGhee: true,
    aliases: ['roti', 'rotis', 'rotiya', 'rotiyan', 'chapati', 'chapatis', 'chapatti', 'chapathi', 'phulka', 'phulke', 'fulka', 'tandoori roti', 'रोटी', 'रोटियां', 'रोटियाँ', 'रोटियों', 'चपाती', 'चपातियां', 'फुल्का', 'फुल्के'],
  },
  rice: {
    id: 'rice',
    name: 'Steamed Rice',
    hindiName: 'चावल',
    servingLabel: '1 katori',
    servingGrams: '~150g cooked',
    calories: 195,
    protein: 4.0,
    carbs: 42,
    fat: 0.5,
    assumption: '1 medium katori cooked white rice (~150g)',
    supportsGhee: true,
    aliases: ['rice', 'chawal', 'chaawal', 'chaval', 'bhat', 'steamed rice', 'jeera rice', 'white rice', 'boiled rice', 'चावल'],
  },
  dal: {
    id: 'dal',
    name: 'Dal (Lentils)',
    hindiName: 'दाल',
    servingLabel: '1 katori',
    servingGrams: '~150ml cooked',
    calories: 145,
    protein: 8.5,
    carbs: 20,
    fat: 3.2,
    assumption: '1 medium katori home-style toor/moong dal (~150ml) with light tadka',
    supportsGhee: true,
    aliases: ['dal', 'daal', 'dhal', 'tadka dal', 'dal tadka', 'dal fry', 'moong dal', 'toor dal', 'masoor dal', 'arhar dal', 'yellow dal', 'lentils', 'दाल'],
  },
  rajma: {
    id: 'rajma',
    name: 'Rajma Curry',
    hindiName: 'राजमा',
    servingLabel: '1 katori',
    servingGrams: '~160g cooked',
    calories: 210,
    protein: 10.5,
    carbs: 28,
    fat: 6.0,
    assumption: '1 medium katori Punjabi rajma masala (~160g)',
    supportsGhee: true,
    aliases: ['rajma', 'rajmah', 'kidney beans', 'राजमा'],
  },
  chole: {
    id: 'chole',
    name: 'Chole / Chana',
    hindiName: 'छोले',
    servingLabel: '1 katori',
    servingGrams: '~160g cooked',
    calories: 225,
    protein: 10.0,
    carbs: 30,
    fat: 7.0,
    assumption: '1 medium katori spiced chickpea curry (~160g)',
    supportsGhee: true,
    aliases: ['chole', 'chhole', 'chana masala', 'chana', 'chickpeas', 'छोले', 'चना'],
  },
  aloo_gobi: {
    id: 'aloo_gobi',
    name: 'Aloo Gobi',
    hindiName: 'आलू गोभी',
    servingLabel: '1 katori',
    servingGrams: '~150g cooked',
    calories: 140,
    protein: 3.2,
    carbs: 18,
    fat: 6.0,
    assumption: '1 medium katori dry potato-cauliflower sabzi (~150g)',
    supportsGhee: false,
    aliases: ['aloo gobi', 'aloo gobhi', 'alu gobi', 'alu gobhi', 'gobhi', 'gobi', 'aloo sabzi', 'आलू गोभी', 'गोभी'],
  },
  palak_paneer: {
    id: 'palak_paneer',
    name: 'Palak Paneer',
    hindiName: 'पालक पनीर',
    servingLabel: '1 katori',
    servingGrams: '~160g cooked',
    calories: 245,
    protein: 12.0,
    carbs: 9,
    fat: 18.0,
    assumption: '1 medium katori spinach & paneer curry (~160g)',
    supportsGhee: true,
    aliases: ['palak paneer', 'saag paneer', 'पालक पनीर'],
  },
  poha: {
    id: 'poha',
    name: 'Poha',
    hindiName: 'पोहा',
    servingLabel: '1 medium plate',
    servingGrams: '~180g cooked',
    calories: 250,
    protein: 5.0,
    carbs: 42,
    fat: 6.5,
    assumption: '1 medium plate kanda/batata poha (~180g) with light peanuts',
    supportsGhee: false,
    aliases: ['poha', 'pohe', 'kanda poha', 'batata poha', 'flattened rice', 'chivda', 'पोहा'],
  },
  idli: {
    id: 'idli',
    name: 'Idli',
    hindiName: 'इडली',
    servingLabel: '1 medium idli',
    servingGrams: '~45g steamed',
    calories: 65,
    protein: 2.2,
    carbs: 13,
    fat: 0.4,
    assumption: '1 medium steamed rice-lentil idli (~45g, without sambar/chutney)',
    supportsGhee: true,
    aliases: ['idli', 'idlis', 'idly', 'idlies', 'rava idli', 'इडली'],
  },
  dosa: {
    id: 'dosa',
    name: 'Dosa',
    hindiName: 'डोसा',
    servingLabel: '1 medium dosa',
    servingGrams: '~90g cooked',
    calories: 165,
    protein: 4.0,
    carbs: 26,
    fat: 5.0,
    assumption: '1 medium plain dosa (~90g) cooked with light oil',
    supportsGhee: true,
    aliases: ['dosa', 'dosas', 'dhosa', 'masala dosa', 'plain dosa', 'rava dosa', 'ghee roast', 'डोसा'],
  },
  paneer: {
    id: 'paneer',
    name: 'Paneer',
    hindiName: 'पनीर',
    servingLabel: '1 serving (50g)',
    servingGrams: '~50g cubes',
    calories: 145,
    protein: 9.5,
    carbs: 2,
    fat: 11.0,
    assumption: '50g fresh home-style paneer (approx. 5-6 cubes)',
    supportsGhee: false,
    aliases: ['paneer', 'panir', 'paneer bhurji', 'paneer tikka', 'kadai paneer', 'matar paneer', 'shahi paneer', 'cottage cheese', 'पनीर'],
  },
  khichdi: {
    id: 'khichdi',
    name: 'Khichdi',
    hindiName: 'खिचड़ी',
    servingLabel: '1 katori',
    servingGrams: '~180g cooked',
    calories: 210,
    protein: 7.5,
    carbs: 34,
    fat: 4.5,
    assumption: '1 medium katori moong dal khichdi (~180g)',
    supportsGhee: true,
    aliases: ['khichdi', 'khichri', 'khichadi', 'dal khichdi', 'खिचड़ी', 'दाल खिचड़ी'],
  },
};

export const INDIAN_FOOD_LIST: IndianFoodItem[] = Object.values(INDIAN_FOODS);

export function calculateItemNutrition(item: DetectedFoodItem): NutritionTotals {
  const food = INDIAN_FOODS[item.foodId];
  const qty = Math.max(0.25, item.quantity);
  const gheeCal = item.withGhee && food.supportsGhee ? GHEE_EXTRA_CALORIES * qty : 0;
  const gheeFat = item.withGhee && food.supportsGhee ? GHEE_EXTRA_FAT * qty : 0;

  return {
    calories: Math.round(food.calories * qty + gheeCal),
    protein: Math.round((food.protein * qty) * 10) / 10,
    carbs: Math.round((food.carbs * qty) * 10) / 10,
    fat: Math.round((food.fat * qty + gheeFat) * 10) / 10,
  };
}

export function calculateMealTotals(items: DetectedFoodItem[]): NutritionTotals {
  return items.reduce<NutritionTotals>(
    (acc, item) => {
      const itemTotals = calculateItemNutrition(item);
      return {
        calories: Math.round(acc.calories + itemTotals.calories),
        protein: Math.round((acc.protein + itemTotals.protein) * 10) / 10,
        carbs: Math.round((acc.carbs + itemTotals.carbs) * 10) / 10,
        fat: Math.round((acc.fat + itemTotals.fat) * 10) / 10,
      };
    },
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  );
}

export function buildMealAssumptions(items: DetectedFoodItem[]): string[] {
  return items.map((item) => {
    const food = INDIAN_FOODS[item.foodId];
    const gheeText = item.withGhee && food.supportsGhee ? ' + 1 tsp ghee/oil per serving' : '';
    return `${food.name}: ${food.assumption}${gheeText}`;
  });
}

export function formatQuantity(qty: number): string {
  if (qty === 0.5) return '½';
  if (qty === 1.5) return '1½';
  if (qty === 2.5) return '2½';
  return Number.isInteger(qty) ? String(qty) : qty.toFixed(1);
}
