"use client";

import { motion } from "framer-motion";
import { IconCircleCheckFilled, IconCircleXFilled, IconAlertTriangleFilled } from "@tabler/icons-react";
import { cn } from "@/lib/utils";
import { Question } from "@/types";

interface ExplanationCardProps {
  question: Question;
  selectedAnswer: string;
  className?: string;
}

export function ExplanationCard({
  question,
  selectedAnswer,
  className,
}: ExplanationCardProps) {
  const isCorrect = selectedAnswer === question.correctAnswer;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className={cn("space-y-4", className)}
    >
      {/* Result banner */}
      <div
        className={cn(
          "flex items-center gap-3 rounded-xl px-4 py-3",
          isCorrect
            ? "bg-green-50 text-green-800 dark:bg-green-900/30 dark:text-green-200"
            : "bg-red-50 text-red-800 dark:bg-red-900/30 dark:text-red-200"
        )}
      >
        {isCorrect ? (
          <IconCircleCheckFilled size={20} className="text-green-500" />
        ) : (
          <IconCircleXFilled size={20} className="text-red-400" />
        )}
        <span className="font-semibold">
          {isCorrect ? "Correct!" : `Incorrect — Correct answer: ${question.correctAnswer}`}
        </span>
      </div>

      {/* Explanation */}
      <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-700 dark:bg-zinc-900">
        <h3 className="mb-2 text-sm font-semibold text-zinc-700 dark:text-zinc-300">
          Explanation
        </h3>
        <p className="text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
          {question.explanation}
        </p>
      </div>

      {/* Trap explanation */}
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-800/40 dark:bg-amber-900/20">
        <div className="mb-2 flex items-center gap-2">
          <IconAlertTriangleFilled size={18} className="text-amber-600" />
          <h3 className="text-sm font-semibold text-amber-800 dark:text-amber-300">
            Common Trap
          </h3>
        </div>
        <p className="text-sm leading-relaxed text-amber-800 dark:text-amber-300">
          {question.trapExplanation}
        </p>
      </div>

      {/* Why other options are wrong */}
      <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-700 dark:bg-zinc-900">
        <h3 className="mb-3 text-sm font-semibold text-zinc-700 dark:text-zinc-300">
          All Answer Choices
        </h3>
        <ul className="space-y-2">
          {question.options.map((opt) => (
            <li key={opt} className="flex items-start gap-2">
              <span
                className={cn(
                  "mt-0.5 shrink-0 rounded-full p-0.5",
                  opt === question.correctAnswer
                    ? "text-green-500"
                    : "text-red-400"
                )}
              >
                {opt === question.correctAnswer ? (
                  <IconCircleCheckFilled size={18} className="text-green-500" />
                ) : (
                  <IconCircleXFilled size={18} className="text-red-400" />
                )}
              </span>
              <span
                className={cn(
                  "text-sm",
                  opt === question.correctAnswer
                    ? "font-medium text-green-800"
                    : "text-zinc-600"
                )}
              >
                {opt}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </motion.div>
  );
}
