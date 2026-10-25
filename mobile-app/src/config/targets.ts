/**
 * Daily nutrition targets. Single source for the home dashboard ring and the
 * nutrition macro bars, which previously carried two unrelated hardcoded sets.
 */
export const MACRO_TARGETS = { protein: 180, carbs: 250, fats: 70 }

/** Derived so the ring and the bars can never disagree. 4/4/9 kcal per gram. */
export const CALORIE_TARGET = Math.round(
  MACRO_TARGETS.protein * 4 + MACRO_TARGETS.carbs * 4 + MACRO_TARGETS.fats * 9
)
