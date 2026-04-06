"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

interface TimerProps {
  running: boolean;
  onTick?: (seconds: number) => void;
  className?: string;
}

export function Timer({ running, onTick, className }: TimerProps) {
  const [seconds, setSeconds] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const onTickRef = useRef(onTick);

  // Keep the ref up-to-date without re-triggering the interval effect
  useEffect(() => {
    onTickRef.current = onTick;
  }, [onTick]);

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => {
        setSeconds((s) => {
          const next = s + 1;
          onTickRef.current?.(next);
          return next;
        });
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [running]);

  const minutes = Math.floor(seconds / 60);
  const secs = seconds % 60;
  const display = `${String(minutes).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;

  const isWarning = seconds >= 120;

  return (
    <span
      className={cn(
        "font-mono text-sm font-semibold tabular-nums",
        isWarning ? "text-red-500" : "text-zinc-500 dark:text-zinc-400",
        className
      )}
    >
      {display}
    </span>
  );
}
