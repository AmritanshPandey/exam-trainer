import { NextRequest, NextResponse } from "next/server";
import { generateQuestion } from "@/services/ai";
import { GenerateRequest, Section, Difficulty } from "@/types";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { section, topic, difficulty } = body as GenerateRequest;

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

    const question = await generateQuestion({ section, topic, difficulty });
    return NextResponse.json(question, { status: 200 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Internal server error";
    console.error("[/api/generate]", error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
