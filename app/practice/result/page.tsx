"use client";

import { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { ChevronLeft, RotateCcw } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ExplanationCard } from "@/components/ExplanationCard";
import { Question } from "@/types";

function ResultContent() {
  const router = useRouter();
  const params = useSearchParams();

  const questionStr = params.get("question");
  const selected = params.get("selected");

  if (!questionStr || !selected) {
    return (
      <div className="py-24 text-center text-zinc-400">
        <p>No result data found.</p>
        <button
          onClick={() => router.push("/practice")}
          className="mt-4 rounded-xl bg-blue-600 px-6 py-2 text-sm font-semibold text-white hover:bg-blue-700"
        >
          Start Practice
        </button>
      </div>
    );
  }

  let question: Question;
  try {
    question = JSON.parse(questionStr);
  } catch {
    return (
      <div className="py-24 text-center text-red-400">
        Failed to parse question data.
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      {/* Question recap */}
      <Card className="mb-2">
        <p className="text-xs font-medium uppercase tracking-wide text-zinc-400">
          Question
        </p>
        <p className="mt-2 text-base text-zinc-800">
          {question.question}
        </p>
      </Card>

      {/* Explanation */}
      <ExplanationCard question={question} selectedAnswer={selected} />

      {/* Actions */}
      <div className="flex gap-3">
        <Button
          onClick={() => router.push("/practice")}
          className="flex-1 flex items-center justify-center gap-2"
        >
          <RotateCcw className="h-4 w-4" />
          Next Question
        </Button>
        <Button
          onClick={() => router.push("/")}
          variant="outline"
          className="flex items-center gap-1"
        >
          <ChevronLeft className="h-4 w-4" />
          Dashboard
        </Button>
      </div>
    </motion.div>
  );
}

export default function ResultPage() {
  const router = useRouter();

  return (
    <main className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
      <div className="mx-auto max-w-2xl px-4 py-8">
        {/* Top bar */}
        <div className="mb-6 flex items-center justify-between">
          <button
            onClick={() => router.push("/")}
            className="flex items-center gap-1 text-sm text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
          >
            <ChevronLeft className="h-4 w-4" />
            Dashboard
          </button>
          <h1 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
            Result
          </h1>
        </div>

        <Suspense fallback={<div className="text-zinc-400">Loading…</div>}>
          <ResultContent />
        </Suspense>
      </div>
    </main>
  );
}
