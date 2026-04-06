"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { Question } from "@/types";

interface QuestionCardProps {
  question: Question;
  className?: string;
}

export function QuestionCard({ question, className }: QuestionCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className={cn(
        "rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900",
        className
      )}
    >
      <div className="mb-3 flex flex-wrap gap-2">
        <span className="rounded-full bg-blue-100 px-3 py-0.5 text-xs font-medium text-blue-700 dark:bg-blue-900/30 dark:text-blue-300">
          {question.section}
        </span>
        <span className="rounded-full bg-purple-100 px-3 py-0.5 text-xs font-medium text-purple-700 dark:bg-purple-900/30 dark:text-purple-300">
          {question.topic}
        </span>
        <span
          className={cn(
            "rounded-full px-3 py-0.5 text-xs font-medium capitalize",
            question.difficulty === "easy" &&
              "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300",
            question.difficulty === "medium" &&
              "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300",
            question.difficulty === "hard" &&
              "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300"
          )}
        >
          {question.difficulty}
        </span>
      </div>
      <p className="text-base leading-relaxed text-zinc-800 dark:text-zinc-100">
        {question.question}
      </p>
    </motion.div>
  );
}
