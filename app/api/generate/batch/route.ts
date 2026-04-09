import { NextRequest, NextResponse } from "next/server";
import { batchGenerateQuestions } from "@/services/ai";
import { GenerateRequest, Section, Difficulty } from "@/types";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { section, topic, difficulty, count } = body as GenerateRequest & { count?: number };

    if (!section || !topic || !difficulty) {
      return NextResponse.json(
        { error: "Missing required fields: section, topic, difficulty" },
        { status: 400 }
      );
    }

    const validSections: Section[] = [
      "Quantitative",
      "Verbal",
      "Data Insights",
    ];
    const validDifficulties: Difficulty[] = ["easy", "medium", "hard"];

    if (!validSections.includes(section)) {
      return NextResponse.json(
        { error: `Invalid section. Must be one of: ${validSections.join(", ")}` },
        { status: 400 }
      );
    }

    if (!validDifficulties.includes(difficulty)) {
      return NextResponse.json(
        {
          error: `Invalid difficulty. Must be one of: ${validDifficulties.join(", ")}`,
        },
        { status: 400 }
      );
    }

    const questions = await batchGenerateQuestions({ section, topic, difficulty }, count ?? 50);
    return NextResponse.json(questions, { status: 200 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Internal server error";
    console.error("[/api/generate/batch]", error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
