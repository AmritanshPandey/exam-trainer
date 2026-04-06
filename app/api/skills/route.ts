import { NextResponse } from "next/server";
import { getTopicSkills } from "@/services/db";

export async function GET() {
  try {
    const skills = await getTopicSkills();
    return NextResponse.json(skills, { status: 200 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Internal server error";
    console.error("[/api/skills]", error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
