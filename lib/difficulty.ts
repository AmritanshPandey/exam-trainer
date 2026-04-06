import { Difficulty } from "@/types";
import { difficultyFromAccuracy } from "@/lib/weakness";

/**
 * Determine the next difficulty level given current accuracy.
 * Re-exports the canonical implementation from weakness.ts.
 */
export const getNextDifficulty = difficultyFromAccuracy;

/**
 * Map difficulty string to a numeric weight for sorting / display.
 */
export const DIFFICULTY_WEIGHT: Record<Difficulty, number> = {
  easy: 1,
  medium: 2,
  hard: 3,
};
