// LLM-powered review pass for a single question
async function reviewQuestionLLM(q: Question): Promise<Question> {
  const reviewPrompt = `You are a GMAT question validator. Here is a question object in JSON:
${JSON.stringify(q, null, 2)}

Instructions:
- If the question is valid, unambiguous, and the correct answer is truly correct, return the object unchanged.
- If there are any issues (ambiguous, unsolvable, duplicate options, wrong answer, missing explanation, etc.), fix them and return the corrected object.
- Always return a single valid JSON object, no prose, no markdown.
`;
  let text = "";
  if (AI_PROVIDER === "ollama") {
    const response = await fetch(`${OLLAMA_BASE_URL}/api/generate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: OLLAMA_MODEL,
        prompt: reviewPrompt,
        stream: false,
        format: "json",
        options: {
          temperature: 0.2,
          num_predict: 1024,
        },
      }),
    });
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Ollama review failed with status ${response.status}: ${errorText}`);
    }
    const data = await response.json();
    text = data?.response ?? "";
  } else {
    if (!GEMMA_API_KEY) {
      throw new Error("GEMMA_API_KEY environment variable is not set");
    }
    const response = await fetch(`${GEMMA_API_URL}?key=${GEMMA_API_KEY}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: reviewPrompt }] }],
        generationConfig: {
          temperature: 0.2,
          maxOutputTokens: 1024,
          responseMimeType: "application/json",
        },
      }),
    });
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`AI review failed with status ${response.status}: ${errorText}`);
    }
    const data = await response.json();
    text = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
  }
  try {
    const reviewed = JSON.parse(extractJsonObject(text));
    return reviewed;
  } catch {
    // If parsing fails, return the original
    return q;
  }
}
// Batch generation for test mode
export async function batchGenerateQuestions(
  req: GenerateRequest,
  count: number = 50
): Promise<Question[]> {
  // Few-shot example (realistic, high-quality)
  const example = `[
    {
      "question": "If x and y are integers such that x + y = 10 and x > y, what is the value of x?",
      "options": [
        "(A) 3",
        "(B) 4",
        "(C) 5",
        "(D) 6",
        "(E) 7"
      ],
      "correctAnswer": "(D)",
      "explanation": "Since x + y = 10 and x > y, the only integer solution with x > y is x = 6, y = 4.",
      "trapExplanation": "A common trap is to pick (C) 5, assuming x and y are equal, but x must be greater than y.",
      "difficulty": "easy",
      "topic": "Algebra",
      "section": "Quantitative"
    },
    {
      "question": "Which of the following is NOT a prime number?",
      "options": [
        "(A) 2",
        "(B) 3",
        "(C) 5",
        "(D) 9",
        "(E) 11"
      ],
      "correctAnswer": "(D)",
      "explanation": "9 is not a prime number because it is divisible by 3.",
      "trapExplanation": "Some test-takers may mistakenly pick (A) 2, thinking it is not prime because it is even.",
      "difficulty": "easy",
      "topic": "Number Properties",
      "section": "Quantitative"
    }
  ]`;

  const batchPrompt = `You are a GMAT Focus Edition expert question writer. Generate an array of ${count} high-quality GMAT-style questions as JSON.

Section: ${req.section}
Topic: ${req.topic}
Difficulty: ${req.difficulty}

Requirements:
- Each question must match the GMAT Focus Edition style precisely
- Each must have exactly 5 answer options labeled (A) through (E)
- Only one answer must be correct and unambiguous
- No duplicate or nonsensical options
- No ambiguous or unsolvable questions
- Show all work in explanations
- Include at least one subtle trap per question
- Avoid trivial or purely formula-recall questions
- Ensure each question tests reasoning, not just calculation
- Keep explanations concise (max 120 words)
- Keep trapExplanation concise (max 60 words)

Strictly follow this JSON schema for each question:
{
  "question": string,
  "options": [string, string, string, string, string],
  "correctAnswer": string, // must match one of the options
  "explanation": string,
  "trapExplanation": string,
  "difficulty": "${req.difficulty}",
  "topic": "${req.topic}",
  "section": "${req.section}"
}

Here are a few high-quality examples:
${example}

Now generate the array as described above. Respond ONLY with valid JSON (no prose, no markdown).`;

  let text = "";
  if (AI_PROVIDER === "ollama") {
    const response = await fetch(`${OLLAMA_BASE_URL}/api/generate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: OLLAMA_MODEL,
        prompt: batchPrompt,
        stream: false,
        format: "json",
        options: {
          temperature: 0.7,
          num_predict: 8192,
        },
      }),
    });
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Ollama request failed with status ${response.status}: ${errorText}`);
    }
    const data = await response.json();
    text = data?.response ?? "";
  } else {
    if (!GEMMA_API_KEY) {
      throw new Error("GEMMA_API_KEY environment variable is not set");
    }
    const response = await fetch(`${GEMMA_API_URL}?key=${GEMMA_API_KEY}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: batchPrompt }] }],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 8192,
          responseMimeType: "application/json",
        },
      }),
    });
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`AI API request failed with status ${response.status}: ${errorText}`);
    }
    const data = await response.json();
    text = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
  }

  let parsed: Question[];
  try {
    parsed = JSON.parse(extractJsonObject(text));
  } catch {
    throw new Error(`Failed to parse AI batch response as JSON: ${text}`);
  }

  if (!Array.isArray(parsed)) throw new Error("Batch response is not an array");

  // --- Validation ---
  function isValidQuestion(q: any): boolean {
    if (!q) return false;
    const required = ["question", "options", "correctAnswer", "explanation", "trapExplanation", "difficulty", "topic", "section"];
    for (const f of required) if (!q[f]) return false;
    if (!Array.isArray(q.options) || q.options.length !== 5) return false;
    // No duplicate options
    const optSet = new Set(q.options.map((s: string) => s.trim()));
    if (optSet.size !== 5) return false;
    // Correct answer must match one of the options
    if (!q.options.includes(q.correctAnswer)) return false;
    // No empty fields
    if ([q.question, ...q.options, q.correctAnswer, q.explanation, q.trapExplanation].some((s: string) => !s || typeof s !== "string" || s.trim() === "")) return false;
    return true;
  }
  let filtered = parsed.filter(isValidQuestion);
  if (filtered.length < parsed.length) {
    // Optionally: log or return info about dropped questions
  }

  // LLM review pass for each question (sequential for reliability)
  const reviewed: Question[] = [];
  for (const q of filtered) {
    try {
      // eslint-disable-next-line no-await-in-loop
      const checked = await reviewQuestionLLM(q);
      if (isValidQuestion(checked)) reviewed.push(checked);
    } catch {
      reviewed.push(q); // fallback to original if review fails
    }
  }
  return reviewed;
}
import { Question, GenerateRequest } from "@/types";

const AI_PROVIDER = process.env.AI_PROVIDER ?? "ollama";

const OLLAMA_BASE_URL = process.env.OLLAMA_BASE_URL ?? "http://localhost:11434";
const OLLAMA_MODEL = process.env.OLLAMA_MODEL ?? "gemma3:4b";

const GEMMA_API_URL =
  process.env.GEMMA_API_URL ?? "https://generativelanguage.googleapis.com/v1beta/models/gemma-3-27b-it:generateContent";

const GEMMA_API_KEY = process.env.GEMMA_API_KEY ?? "";

function extractJsonObject(text: string): string {
  const trimmed = text.trim();
  if (trimmed.startsWith("{") && trimmed.endsWith("}")) {
    return trimmed;
  }

  const codeFenceMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
  if (codeFenceMatch?.[1]) {
    return codeFenceMatch[1].trim();
  }

  const firstBrace = trimmed.indexOf("{");
  const lastBrace = trimmed.lastIndexOf("}");
  if (firstBrace !== -1 && lastBrace !== -1 && firstBrace < lastBrace) {
    return trimmed.slice(firstBrace, lastBrace + 1);
  }

  return trimmed;
}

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
- Keep "explanation" concise (max 120 words)
- Keep "trapExplanation" concise (max 60 words)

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
  let text = "";

  if (AI_PROVIDER === "ollama") {
    const response = await fetch(`${OLLAMA_BASE_URL}/api/generate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: OLLAMA_MODEL,
        prompt: buildPrompt(req),
        stream: false,
        format: "json",
        options: {
          temperature: 0.7,
          num_predict: 2048,
        },
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(
        `Ollama request failed with status ${response.status}: ${errorText}`
      );
    }

    const data = await response.json();
    text = data?.response ?? "";
  } else {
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
    text = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
  }

  let parsed: Question;
  try {
    parsed = JSON.parse(extractJsonObject(text));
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
