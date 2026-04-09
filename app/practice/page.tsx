"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ChevronLeft } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { QuestionCard } from "@/components/QuestionCard";
import { OptionsList } from "@/components/OptionsList";
import { Timer } from "@/components/Timer";
import { ProgressBar } from "@/components/ProgressBar";
import { Question, TopicSkill } from "@/types";
import { selectNextQuestion } from "@/lib/adaptiveEngine";

export default function PracticePage() {
  const router = useRouter();
  const [question, setQuestion] = useState<Question | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingProgress, setLoadingProgress] = useState(8);
  const [error, setError] = useState<string | null>(null);
  const [timerRunning, setTimerRunning] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const elapsedRef = useRef(0);

  const loadQuestion = useCallback(async () => {
    setLoading(true);
    setLoadingProgress(8);
    setError(null);
    setSelected(null);
    setRevealed(false);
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
      setLoadingProgress(100);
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

  useEffect(() => {
    if (!loading) return;

    const id = window.setInterval(() => {
      setLoadingProgress((prev) => {
        if (prev >= 92) return prev;
        const delta = prev < 60 ? 7 : 3;
        return Math.min(92, prev + delta);
      });
    }, 220);

    return () => window.clearInterval(id);
  }, [loading]);

  const handleSelect = (option: string) => {
    if (selected || submitting) return;
    setSelected(option);
    setTimerRunning(false);
  };

  const handleReveal = () => {
    if (!question || !selected) return;
    setRevealed(true);
    setTimerRunning(false);
  };

  const handleContinue = async () => {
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
          <Card>
            <p className="mb-3 text-sm font-medium text-zinc-600">
              Generating your question...
            </p>
            <ProgressBar value={loadingProgress} color="blue" />
            <p className="mt-2 text-xs text-zinc-400">
              Building adaptive question based on your skill profile
            </p>
          </Card>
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
              correct={revealed ? question.correctAnswer : null}
              onSelect={handleSelect}
              disabled={!!selected}
            />

            {revealed && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className={`mt-4 rounded-xl px-4 py-3 text-sm font-medium ${
                  selected === question.correctAnswer
                    ? "bg-green-50 text-green-800"
                    : "bg-red-50 text-red-800"
                }`}
              >
                {selected === question.correctAnswer
                  ? "Correct! The answer is " + question.correctAnswer
                  : `Incorrect. The correct answer is ${question.correctAnswer}`}
              </motion.div>
            )}

            <div className="mt-6 flex gap-3">
              {!revealed ? (
                <Button
                  onClick={handleReveal}
                  disabled={!selected}
                  className="flex-1"
                >
                  Submit Answer
                </Button>
              ) : (
                <Button
                  onClick={handleContinue}
                  disabled={submitting}
                  className="flex-1"
                >
                  {submitting ? "Loading…" : "See Full Explanation"}
                </Button>
              )}
              <Button
                onClick={loadQuestion}
                disabled={submitting}
                variant="outline"
                className=""
              >
                Skip
              </Button>
            </div>
          </motion.div>
        )}
      </div>
    </main>
  );
}
