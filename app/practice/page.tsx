"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { RefreshCw, ChevronLeft } from "lucide-react";
import { QuestionCard } from "@/components/QuestionCard";
import { OptionsList } from "@/components/OptionsList";
import { Timer } from "@/components/Timer";
import { Question, TopicSkill } from "@/types";
import { selectNextQuestion } from "@/lib/adaptiveEngine";

export default function PracticePage() {
  const router = useRouter();
  const [question, setQuestion] = useState<Question | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [timerRunning, setTimerRunning] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const elapsedRef = useRef(0);

  const loadQuestion = useCallback(async () => {
    setLoading(true);
    setError(null);
    setSelected(null);
    elapsedRef.current = 0;

    try {
      // Fetch skill profile to determine next question parameters
      const skillsRes = await fetch("/api/skills");
      const skills: TopicSkill[] = skillsRes.ok ? await skillsRes.json() : [];

      const next = selectNextQuestion(skills);

      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(next),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error ?? "Failed to generate question");
      }

      const q: Question = await res.json();
      // Assign a temporary client-side ID if missing — avoid mutating the original
      const questionWithId: Question = q.id ? q : { ...q, id: `q_${Date.now()}` };
      setQuestion(questionWithId);
      setTimerRunning(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadQuestion();
  }, [loadQuestion]);

  const handleSelect = (option: string) => {
    if (selected || submitting) return;
    setSelected(option);
    setTimerRunning(false);
  };

  const handleSubmit = async () => {
    if (!question || !selected) return;
    setSubmitting(true);

    const correct = selected === question.correctAnswer;

    try {
      await fetch("/api/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          questionId: question.id ?? "unknown",
          correct,
          timeTaken: elapsedRef.current,
          topic: question.topic,
          section: question.section,
          difficulty: question.difficulty,
        }),
      });
    } catch {
      // Non-blocking — proceed to result even if submit fails
    }

    // Navigate to result page with question data
    const params = new URLSearchParams({
      question: JSON.stringify(question),
      selected,
    });
    router.push(`/practice/result?${params.toString()}`);
  };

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
          {question && (
            <Timer
              running={timerRunning}
              onTick={(s) => {
                elapsedRef.current = s;
              }}
            />
          )}
        </div>

        {loading && (
          <div className="flex flex-col items-center justify-center py-24 text-zinc-400">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
            >
              <RefreshCw className="h-8 w-8" />
            </motion.div>
            <p className="mt-4 text-sm">Generating your question…</p>
          </div>
        )}

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-800 dark:bg-red-900/20 dark:text-red-300">
            <p className="font-semibold">Error</p>
            <p className="mt-1">{error}</p>
            <button
              onClick={loadQuestion}
              className="mt-3 rounded-lg bg-red-100 px-3 py-1 text-xs font-medium text-red-700 hover:bg-red-200 dark:bg-red-900/40 dark:text-red-300"
            >
              Retry
            </button>
          </div>
        )}

        {!loading && !error && question && (
          <motion.div
            key={question.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <QuestionCard question={question} />
            <OptionsList
              options={question.options}
              selected={selected}
              onSelect={handleSelect}
              disabled={!!selected}
            />

            <div className="mt-6 flex gap-3">
              <button
                onClick={handleSubmit}
                disabled={!selected || submitting}
                className="flex-1 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white shadow transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting ? "Submitting…" : "Submit Answer"}
              </button>
              <button
                onClick={loadQuestion}
                className="rounded-xl border border-zinc-200 bg-white px-4 py-3 text-sm font-medium text-zinc-600 transition hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300"
              >
                Skip
              </button>
            </div>
          </motion.div>
        )}
      </div>
    </main>
  );
}
