import { NextResponse } from "next/server";

const AI_PROVIDER = process.env.AI_PROVIDER ?? "ollama";
const OLLAMA_BASE_URL = process.env.OLLAMA_BASE_URL ?? "http://localhost:11434";
const OLLAMA_MODEL = process.env.OLLAMA_MODEL ?? "gemma3:4b";

export async function GET() {
  if (AI_PROVIDER !== "ollama") {
    return NextResponse.json(
      {
        ok: true,
        provider: AI_PROVIDER,
        message:
          "Health check is only implemented for local Ollama provider in this endpoint.",
      },
      { status: 200 }
    );
  }

  try {
    const response = await fetch(`${OLLAMA_BASE_URL}/api/tags`);
    if (!response.ok) {
      const errorText = await response.text();
      return NextResponse.json(
        {
          ok: false,
          provider: AI_PROVIDER,
          reachable: false,
          model: OLLAMA_MODEL,
          modelAvailable: false,
          error: `Ollama responded with status ${response.status}: ${errorText}`,
        },
        { status: 503 }
      );
    }

    const data = await response.json();
    const models: Array<{ name?: string; model?: string }> =
      data?.models ?? [];

    const modelAvailable = models.some(
      (m) => m.name === OLLAMA_MODEL || m.model === OLLAMA_MODEL
    );

    return NextResponse.json(
      {
        ok: modelAvailable,
        provider: AI_PROVIDER,
        reachable: true,
        model: OLLAMA_MODEL,
        modelAvailable,
      },
      { status: modelAvailable ? 200 : 503 }
    );
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        provider: AI_PROVIDER,
        reachable: false,
        model: OLLAMA_MODEL,
        modelAvailable: false,
        error:
          error instanceof Error
            ? error.message
            : "Failed to connect to Ollama",
      },
      { status: 503 }
    );
  }
}