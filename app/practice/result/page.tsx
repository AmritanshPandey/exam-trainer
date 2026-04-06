"use client";

import { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { ChevronLeft, RotateCcw } from "lucide-react";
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
      <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
        <p className="text-xs font-medium uppercase tracking-wide text-zinc-400">
          Question
        </p>
        <p className="mt-2 text-base text-zinc-800 dark:text-zinc-100">
          {question.question}
        </p>
      </div>

      {/* Explanation */}
      <ExplanationCard question={question} selectedAnswer={selected} />

      {/* Actions */}
      <div className="flex gap-3">
        <button
          onClick={() => router.push("/practice")}
          className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white shadow transition hover:bg-blue-700"
        >
          <RotateCcw className="h-4 w-4" />
          Next Question
        </button>
        <button
          onClick={() => router.push("/")}
          className="flex items-center gap-1 rounded-xl border border-zinc-200 bg-white px-4 py-3 text-sm font-medium text-zinc-600 transition hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300"
        >
          <ChevronLeft className="h-4 w-4" />
          Dashboard
        </button>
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
