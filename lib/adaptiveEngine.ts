import { TopicSkill, Difficulty, Section } from "@/types";
import { rankWeakestTopics, difficultyFromAccuracy } from "@/lib/weakness";

export interface NextQuestion {
  topic: string;
  difficulty: Difficulty;
  section: Section;
}

const DEFAULT_TOPICS: Array<{ topic: string; section: Section }> = [
  { topic: "Algebra", section: "Quantitative" },
  { topic: "Geometry", section: "Quantitative" },
  { topic: "Arithmetic", section: "Quantitative" },
  { topic: "Word Problems", section: "Quantitative" },
  { topic: "Critical Reasoning", section: "Verbal" },
  { topic: "Reading Comprehension", section: "Verbal" },
  { topic: "Sentence Correction", section: "Verbal" },
  { topic: "Data Sufficiency", section: "Data Insights" },
  { topic: "Table Analysis", section: "Data Insights" },
  { topic: "Multi-Source Reasoning", section: "Data Insights" },
];

/**
 * Given the current skill profile, select the next question parameters.
 * - Sort topics by weaknessScore (highest first)
 * - Pick the weakest topic
 * - Adjust difficulty based on accuracy
 */
export function selectNextQuestion(skills: TopicSkill[]): NextQuestion {
  if (skills.length === 0) {
    // No history → start with a default medium question
    const { topic, section } = DEFAULT_TOPICS[0];
    return { topic, difficulty: "medium", section };
  }

  const ranked = rankWeakestTopics(skills);
  const weakest = ranked[0];

  // Find which section this topic belongs to
  const entry = DEFAULT_TOPICS.find((t) => t.topic === weakest.topic);
  const section: Section = entry?.section ?? "Quantitative";

  const difficulty = difficultyFromAccuracy(weakest.accuracy);

  return {
    topic: weakest.topic,
    difficulty,
    section,
  };
}

/**
 * Return DEFAULT_TOPICS for seeding the topic list.
 */
export { DEFAULT_TOPICS };
