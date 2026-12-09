import * as React from "react"
import { ArrowUp, Brain, House, Paperclip } from "lucide-react"
import { product } from "@/data/nook"
import { cn } from "@/lib/utils"

interface AgentFrameProps {
  title?: string
  children: React.ReactNode
  /** Optional right-side panel (e.g. memory) shown inside the product frame. */
  panel?: React.ReactNode
  onOpenMemory?: () => void
  className?: string
}

/** A realistic product frame for the demos: Nook's conversation view. */
export function AgentFrame({ title = "Boiler clicking noise", children, panel, onOpenMemory, className }: AgentFrameProps) {
  return (
    <div className={cn("overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.03)]", className)}>
      <div className="flex h-11 items-center gap-3 border-b border-neutral-100 px-4">
        <span className="flex size-6 items-center justify-center rounded-md bg-neutral-900 text-white">
          <House className="size-3.5" aria-hidden />
        </span>
        <span className="text-sm font-medium text-neutral-900">{product.name}</span>
        <span className="text-sm text-neutral-300" aria-hidden>/</span>
        <span className="truncate text-sm text-neutral-500">{title}</span>
        <div className="ml-auto flex items-center gap-1">
          {onOpenMemory && (
            <button
              type="button"
              onClick={onOpenMemory}
              className="flex items-center gap-1.5 rounded-md px-2 py-1 text-xs text-neutral-500 outline-none hover:bg-neutral-100 hover:text-neutral-800 focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Brain className="size-3.5" aria-hidden /> Memory
            </button>
          )}
          <span className="ml-1 flex size-6 items-center justify-center rounded-full bg-neutral-100 text-[11px] font-medium text-neutral-600" aria-label={`Signed in as ${product.user.name}`}>
            {product.user.initials}
          </span>
        </div>
      </div>
      <div className="flex">
        <div className="min-w-0 flex-1">
          <div className="mx-auto max-w-[680px] space-y-7 px-5 py-7 sm:px-8">{children}</div>
          <div className="px-5 pb-5 sm:px-8">
            <div className="mx-auto flex max-w-[680px] items-center gap-2 rounded-xl border border-neutral-200 px-3 py-2.5 text-sm text-neutral-400">
              <Paperclip className="size-4" aria-hidden />
              <span className="flex-1">Ask {product.name} about your home</span>
              <span className="flex size-7 items-center justify-center rounded-lg bg-neutral-100 text-neutral-400">
                <ArrowUp className="size-4" aria-hidden />
              </span>
            </div>
          </div>
        </div>
        {panel}
      </div>
    </div>
  )
}

export function UserMessage({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex justify-end">
      <p className="max-w-[85%] rounded-2xl bg-neutral-100 px-4 py-2.5 text-[15px] leading-6 text-neutral-900">{children}</p>
    </div>
  )
}

export function AgentMessage({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("flex gap-3", className)}>
      <span className="mt-1 flex size-6 shrink-0 items-center justify-center rounded-md border border-neutral-200 text-neutral-700" aria-hidden>
        <House className="size-3.5" />
      </span>
      <div className="min-w-0 flex-1 space-y-4">
        <span className="sr-only">{product.name}:</span>
        {children}
      </div>
    </div>
  )
}

export function AgentText({ children }: { children: React.ReactNode }) {
  return <p className="text-[15px] leading-7 text-neutral-800">{children}</p>
}
