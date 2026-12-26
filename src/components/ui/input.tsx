"use client"

import { useEarlyText } from "@/lib/use-early-text"
import * as React from "react"
import { cn } from "cn"

function Input({ className, type, ref, ...props }: React.ComponentProps<"input">) {
  const input = useEarlyText({ ref, value: props.value, onChange: props.onChange })
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "h-11.5 min-w-0 w-full rounded-md border border-input bg-surface px-3.5 text-base text-foreground placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:border-border disabled:bg-(--disabled) disabled:text-(--disabled-text) aria-invalid:border-destructive aria-invalid:shadow-[0_0_0_1px_var(--danger)]",
        className
      )}
      {...props}
      ref={input}
    />
  )
}

export { Input }
