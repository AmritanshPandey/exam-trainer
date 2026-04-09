import * as React from "react"
import { cn } from "@/lib/utils"

export interface ProgressProps extends React.HTMLAttributes<HTMLDivElement> {
  value: number
  color?: "blue" | "green" | "red" | "amber"
}

export function Progress({ value, color = "blue", className, ...props }: ProgressProps) {
  const clamped = Math.min(100, Math.max(0, value))
  const colorMap = {
    blue: "bg-blue-500",
    green: "bg-green-500",
    red: "bg-red-500",
    amber: "bg-amber-500",
  }
  return (
    <div className={cn("w-full h-2 rounded-full bg-zinc-200", className)} {...props}>
      <div
        className={cn("h-full rounded-full transition-all duration-500", colorMap[color])}
        style={{ width: `${clamped}%` }}
      />
    </div>
  )
}
