"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { IconCircleCheckFilled, IconCircleXFilled } from "@tabler/icons-react";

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
            <Button
              type="button"
              variant={
                isCorrect
                  ? "outline"
                  : isWrong
                  ? "danger"
                  : isSelected
                  ? "outline"
                  : "outline"
              }
              disabled={disabled}
              onClick={() => onSelect(option)}
              className={cn(
                "w-full flex items-center gap-2 justify-start px-4 py-3 text-left text-sm border transition-all",
                isCorrect &&
                  "border-green-500 bg-green-50 font-medium text-green-800",
                isWrong &&
                  "border-red-400 bg-red-50 text-red-800",
                isSelected && !correct && "border-blue-500 bg-blue-50 font-medium",
                !isSelected && !isCorrect && !isWrong && "border-zinc-200 bg-white",
                disabled && "cursor-default"
              )}
            >
              {isCorrect ? (
                <IconCircleCheckFilled size={20} className="text-green-500" />
              ) : isWrong ? (
                <IconCircleXFilled size={20} className="text-red-400" />
              ) : null}
              {option}
            </Button>
          </motion.li>
        );
      })}
    </ul>
  );
}
