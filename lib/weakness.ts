import { TopicSkill, Difficulty } from "@/types";

const AVG_TIME_THRESHOLD = 90; // seconds — above this is slow

/**
 * Compute weakness score for a topic.
 * weaknessScore = (1 - accuracy) + timePenalty
 */
export function computeWeaknessScore(
  accuracy: number,
  avgTime: number
): number {
  const timePenalty = avgTime > AVG_TIME_THRESHOLD ? 0.5 : 0;
  return 1 - accuracy + timePenalty;
}

/**
 * Update an existing TopicSkill with a new attempt result.
 */
export function updateTopicSkill(
  existing: TopicSkill | null,
  correct: boolean,
  timeTaken: number
): TopicSkill {
  const prev = existing ?? {
    topic: "",
    accuracy: 0,
    avgTime: 0,
    attempts: 0,
    weaknessScore: 1,
  };

  const newAttempts = prev.attempts + 1;
  const newAccuracy =
    (prev.accuracy * prev.attempts + (correct ? 1 : 0)) / newAttempts;
  const newAvgTime =
    (prev.avgTime * prev.attempts + timeTaken) / newAttempts;
  const newWeaknessScore = computeWeaknessScore(newAccuracy, newAvgTime);

  return {
    ...prev,
    accuracy: newAccuracy,
    avgTime: newAvgTime,
    attempts: newAttempts,
    weaknessScore: newWeaknessScore,
  };
}

/**
 * Return topics sorted from weakest to strongest.
 */
export function rankWeakestTopics(skills: TopicSkill[]): TopicSkill[] {
  return [...skills].sort((a, b) => b.weaknessScore - a.weaknessScore);
}

/**
 * Derive appropriate difficulty from accuracy for a topic.
 */
export function difficultyFromAccuracy(accuracy: number): Difficulty {
  if (accuracy >= 0.75) return "hard";
  if (accuracy <= 0.4) return "easy";
  return "medium";
}
