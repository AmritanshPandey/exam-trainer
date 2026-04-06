export type Difficulty = "easy" | "medium" | "hard";

export type Section = "Quantitative" | "Verbal" | "Data Insights";

export interface Question {
  id?: string;
  question: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
  trapExplanation: string;
  difficulty: Difficulty;
  topic: string;
  section: Section;
}

export interface Attempt {
  questionId: string;
  correct: boolean;
  timeTaken: number; // seconds
  errorType?: string;
  topic: string;
  section: Section;
  difficulty: Difficulty;
  timestamp?: number;
}

export interface TopicSkill {
  topic: string;
  accuracy: number; // 0-1
  avgTime: number; // seconds
  attempts: number;
  weaknessScore: number;
}

export interface GenerateRequest {
  section: Section;
  topic: string;
  difficulty: Difficulty;
}

export interface SubmitRequest {
  questionId: string;
  correct: boolean;
  timeTaken: number;
  errorType?: string;
  topic: string;
  section: Section;
  difficulty: Difficulty;
}
