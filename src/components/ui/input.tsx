import * as React from "react"
import { cn } from "cn"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "h-11.5 min-w-0 w-full rounded-md border border-input bg-surface px-3.5 text-base text-foreground placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:border-border disabled:bg-(--disabled) disabled:text-(--disabled-text) aria-invalid:border-destructive aria-invalid:shadow-[0_0_0_1px_var(--danger)]",
        className
      )}
      {...props}
    />
  )
}

export { Input }
