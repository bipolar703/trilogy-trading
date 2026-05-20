import * as React from "react"
import { cn } from "@/lib/utils"

interface ProgressProps extends React.HTMLAttributes<HTMLDivElement> {
  value?: number | null
  max?: number
}

function Progress({ className, value, max = 100, ...props }: ProgressProps) {
  const pct = value != null ? Math.min(100, Math.max(0, (value / max) * 100)) : 0
  return (
    <div
      role="progressbar"
      aria-valuenow={value ?? undefined}
      aria-valuemin={0}
      aria-valuemax={max}
      data-slot="progress"
      className={cn("relative overflow-hidden rounded-full", className)}
      {...props}
    >
      <div
        data-slot="progress-indicator"
        className="h-full transition"
        style={{ width: `${pct}%` }}
      />
    </div>
  )
}

export { Progress }
