import { NextRequest, NextResponse } from "next/server";
import { saveAttempt, updateSkillAfterAttempt } from "@/services/db";
import { SubmitRequest } from "@/types";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      questionId,
      correct,
      timeTaken,
      errorType,
      topic,
      section,
      difficulty,
    } = body as SubmitRequest;

    if (
      questionId === undefined ||
      correct === undefined ||
      timeTaken === undefined ||
      !topic ||
      !section ||
      !difficulty
    ) {
      return NextResponse.json(
        {
          error:
            "Missing required fields: questionId, correct, timeTaken, topic, section, difficulty",
        },
        { status: 400 }
      );
    }

    const attempt = {
      questionId,
      correct,
      timeTaken,
      errorType,
      topic,
      section,
      difficulty,
    };

    const [attemptId, updatedSkill] = await Promise.all([
      saveAttempt(attempt),
      updateSkillAfterAttempt(topic, correct, timeTaken),
    ]);

    return NextResponse.json(
      { attemptId, skill: updatedSkill },
      { status: 200 }
    );
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Internal server error";
    console.error("[/api/submit]", error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
