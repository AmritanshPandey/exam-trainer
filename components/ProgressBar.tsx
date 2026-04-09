"use client";
import { Progress } from "@/components/ui/progress";

interface ProgressBarProps {
  value: number; // 0-100
  label?: string;
  className?: string;
  color?: "blue" | "green" | "red" | "amber";
}

export function ProgressBar({ value, label, className, color = "blue" }: ProgressBarProps) {
  return (
    <div className={className}>
      {label && (
        <div className="mb-1 flex justify-between text-xs text-zinc-500">
          <span>{label}</span>
          <span>{Math.min(100, Math.max(0, value)).toFixed(0)}%</span>
        </div>
      )}
      <Progress value={value} color={color} />
    </div>
  );
}
