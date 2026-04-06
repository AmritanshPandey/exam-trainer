import { Question, GenerateRequest } from "@/types";

const GEMMA_API_URL =
  process.env.GEMMA_API_URL ?? "https://generativelanguage.googleapis.com/v1beta/models/gemma-3-27b-it:generateContent";

const GEMMA_API_KEY = process.env.GEMMA_API_KEY ?? "";

function buildPrompt(req: GenerateRequest): string {
  return `You are a GMAT Focus Edition expert question writer. Generate a single high-quality GMAT-style question.

Section: ${req.section}
Topic: ${req.topic}
Difficulty: ${req.difficulty}

Requirements:
- Match the GMAT Focus Edition style precisely
- Include exactly 5 answer options labeled (A) through (E)
- Only one answer must be correct
- Wrong answers must be logically tempting (not obviously wrong)
- Include at least one subtle trap that a careless test-taker would fall into
- Avoid trivial or purely formula-recall questions
- Ensure the question tests reasoning, not just calculation

Respond ONLY with valid JSON matching this exact schema:
{
  "question": "<full question text>",
  "options": ["(A) ...", "(B) ...", "(C) ...", "(D) ...", "(E) ..."],
  "correctAnswer": "(A)",
  "explanation": "<step-by-step explanation of the correct answer>",
  "trapExplanation": "<description of the most common trap and why test-takers fall for it>",
  "difficulty": "${req.difficulty}",
  "topic": "${req.topic}",
  "section": "${req.section}"
}`;
}

export async function generateQuestion(
  req: GenerateRequest
): Promise<Question> {
  if (!GEMMA_API_KEY) {
    throw new Error("GEMMA_API_KEY environment variable is not set");
  }

  const response = await fetch(`${GEMMA_API_URL}?key=${GEMMA_API_KEY}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: buildPrompt(req) }] }],
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 1024,
        responseMimeType: "application/json",
      },
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(
      `AI API request failed with status ${response.status}: ${errorText}`
    );
  }

  const data = await response.json();

  // Extract text from the Gemini/Gemma response format
  const text: string =
    data?.candidates?.[0]?.content?.parts?.[0]?.text ?? "";

  let parsed: Question;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error(`Failed to parse AI response as JSON: ${text}`);
  }

  // Validate required fields
  const required: (keyof Question)[] = [
    "question",
    "options",
    "correctAnswer",
    "explanation",
    "trapExplanation",
    "difficulty",
    "topic",
    "section",
  ];
  for (const field of required) {
    if (parsed[field] === undefined || parsed[field] === null) {
      throw new Error(`AI response is missing required field: ${field}`);
    }
  }

  return parsed;
}
