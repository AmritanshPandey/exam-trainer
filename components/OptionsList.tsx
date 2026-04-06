"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface OptionsListProps {
  options: string[];
  selected: string | null;
  correct?: string | null;
  onSelect: (option: string) => void;
  disabled?: boolean;
}

export function OptionsList({
  options,
  selected,
  correct,
  onSelect,
  disabled = false,
}: OptionsListProps) {
  return (
    <ul className="mt-4 space-y-3">
      {options.map((option, idx) => {
        const isSelected = selected === option;
        const isCorrect = correct === option;
        const isWrong = isSelected && correct !== null && !isCorrect;

        return (
          <motion.li
            key={idx}
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: idx * 0.06 }}
          >
            <button
              type="button"
              disabled={disabled}
              onClick={() => onSelect(option)}
              className={cn(
                "w-full rounded-xl border px-4 py-3 text-left text-sm transition-all",
                "hover:border-blue-400 hover:bg-blue-50 dark:hover:border-blue-600 dark:hover:bg-blue-900/20",
                isSelected &&
                  !correct &&
                  "border-blue-500 bg-blue-50 font-medium dark:border-blue-500 dark:bg-blue-900/30",
                isCorrect &&
                  "border-green-500 bg-green-50 font-medium text-green-800 dark:border-green-500 dark:bg-green-900/30 dark:text-green-200",
                isWrong &&
                  "border-red-400 bg-red-50 text-red-800 dark:border-red-500 dark:bg-red-900/30 dark:text-red-200",
                !isSelected &&
                  !isCorrect &&
                  "border-zinc-200 bg-white dark:border-zinc-700 dark:bg-zinc-900",
                disabled && "cursor-default"
              )}
            >
              {option}
            </button>
          </motion.li>
        );
      })}
    </ul>
  );
}
