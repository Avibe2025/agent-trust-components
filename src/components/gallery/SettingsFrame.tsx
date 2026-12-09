import * as React from "react"
import { cn } from "@/lib/utils"

const sections = ["General", "Household", "Connected accounts", "Memory", "Notifications"]

/** Nook's settings window, used to frame the memory screen. */
export function SettingsFrame({
  section,
  children,
  id,
  className,
}: {
  section: string
  children: React.ReactNode
  id?: string
  className?: string
}) {
  return (
    <div id={id} className={cn("scroll-mt-6 overflow-hidden rounded-2xl border border-neutral-200 bg-white", className)}>
      <div className="flex h-11 items-center border-b border-neutral-100 px-4 text-sm text-neutral-500">Settings</div>
      <div className="flex">
        <nav aria-label="Settings sections" className="hidden w-48 shrink-0 space-y-0.5 border-r border-neutral-100 p-3 sm:block">
          {sections.map((s) => (
            <span
              key={s}
              aria-current={s === section ? "page" : undefined}
              className={cn(
                "block rounded-md px-2.5 py-1.5 text-sm",
                s === section ? "bg-neutral-100 font-medium text-neutral-900" : "text-neutral-500",
              )}
            >
              {s}
            </span>
          ))}
        </nav>
        <div className="min-w-0 flex-1 px-6 py-6 sm:px-8">{children}</div>
      </div>
    </div>
  )
}
