import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"
import { Slot } from "radix-ui"

const buttonVariants = cva(
  "inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-md border border-transparent font-bold whitespace-nowrap no-underline transition-colors select-none disabled:cursor-not-allowed [&:disabled:not([data-pending])]:border-border [&:disabled:not([data-pending])]:bg-(--disabled) [&:disabled:not([data-pending])]:text-(--disabled-text) [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary-hover",
        outline: "border-input bg-surface text-foreground hover:bg-muted aria-expanded:bg-secondary",
        secondary: "bg-secondary text-secondary-foreground hover:bg-primary-soft-hover",
        ghost: "text-foreground hover:bg-muted aria-expanded:bg-muted",
        destructive: "bg-destructive text-white hover:bg-danger-hover",
      },
      size: {
        default: "min-h-11 px-4.5",
        lg: "min-h-12 px-4.5 text-base",
        icon: "size-11",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

type ButtonProps = React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
    /** While set, the button is locked and shows a spinner with this text. */
    pending?: string | false
  }

function Button({
  className,
  variant,
  size,
  asChild = false,
  pending = false,
  disabled,
  children,
  ...props
}: ButtonProps) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="button"
      data-pending={pending ? "" : undefined}
      disabled={asChild ? undefined : disabled || Boolean(pending)}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    >
      {pending ? (
        <>
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" className="animate-spin motion-reduce:animate-none">
            <path d="M20 12a8 8 0 1 1-5-7.4" />
          </svg>
          {pending}
        </>
      ) : (
        children
      )}
    </Comp>
  )
}

export { Button, buttonVariants }
