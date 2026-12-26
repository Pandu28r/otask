"use client"

import { isTouch } from "@/lib/touch"
import * as React from "react"
import { cn } from "cn"
import { Dialog as DialogPrimitive } from "radix-ui"

/**
 * Popup in the Otask folder shape. Radix handles focus, Esc, and screen readers.
 * The frame is in folder.css: centered on laptops, docked to the bottom on phones.
 */
const Dialog = DialogPrimitive.Root
const DialogClose = DialogPrimitive.Close

/** ink: project, member, role. danger: gone forever. Status colors: tasks. */
const tones = {
  ink: ["var(--ink)", "#FFFFFF"],
  danger: ["var(--danger)", "#FFFFFF"],
  TODO: ["var(--status-todo)", "var(--ink)"],
  IN_PROGRESS: ["var(--status-in-progress)", "var(--ink)"],
  DONE: ["var(--status-done)", "var(--ink)"],
} as const

type DialogContentProps = React.ComponentProps<typeof DialogPrimitive.Content> & {
  tab: string
  tone?: keyof typeof tones
  /** Set when the body has its own DialogTitle. Otherwise the tab is the title. */
  titled?: boolean
  /** Set for popups to type in. On phones they sit at the top, clear of the keyboard. */
  typing?: boolean
  /** In px. Phones always use the full width. */
  width?: number
}

/** On touch the popup itself gets the focus, not its first field, so the keyboard stays closed until a tap. */
function openWithoutKeyboard(event: Event) {
  if (!isTouch()) return
  event.preventDefault()
  ;(event.currentTarget as HTMLElement).focus()
}

function DialogContent({ tab, tone = "ink", titled = false, typing = false, width = 560, className, children, ...props }: DialogContentProps) {
  const [folder, color] = tones[tone]
  const Tab = titled ? "div" : DialogPrimitive.Title
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-(--backdrop) duration-100 data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0 motion-reduce:animate-none" />
      <DialogPrimitive.Content
        onOpenAutoFocus={openWithoutKeyboard}
        data-typing={typing || undefined}
        className={cn("folder folder-dialog duration-100 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95 motion-reduce:animate-none", className)}
        style={{ "--folder": folder, "--dialog-width": `${width}px` } as React.CSSProperties}
        {...props}
      >
        <Tab className="folder-tab" style={{ color }}>{tab}</Tab>
        <div className="folder-body">
          <div className="folder-paper">{children}</div>
        </div>
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  )
}

/** The part that scrolls when the popup is taller than the screen. */
function DialogBody({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4 sm:gap-4.5 sm:p-5", className)} {...props} />
}

/** Always visible. On phones the buttons fill the row. */
function DialogFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn("flex flex-wrap justify-end gap-2.5 px-4 pb-4 max-sm:[&>button]:min-h-12 max-sm:[&>button]:flex-[1_0_auto] sm:px-5 sm:pb-5", className)}
      {...props}
    />
  )
}

function DialogTitle({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Title>) {
  return <DialogPrimitive.Title className={cn("text-[21px] leading-[1.3] font-extrabold break-words", className)} {...props} />
}

function DialogDescription({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Description>) {
  return <DialogPrimitive.Description className={cn("mt-1 text-muted-foreground", className)} {...props} />
}

export { Dialog, DialogBody, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogTitle }
