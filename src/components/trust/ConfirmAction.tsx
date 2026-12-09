import * as React from "react"
import { AlertCircle, ArrowRight, Check, Loader2, Minus, Pencil, Plus, RotateCcw, Undo2, Users } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export interface FieldChange {
  field: string
  before?: string
  after: string
}

export interface ActionItem {
  id: string
  kind: "create" | "update" | "delete"
  title: string
  detail?: string
  changes?: FieldChange[]
  /** Other users who will see this change or be notified. */
  sharedWith?: string[]
}

export type ItemResult = { status: "done" } | { status: "failed"; reason: string }

export type ConfirmPhase = "proposed" | "running" | "done" | "partial" | "cancelled" | "undone"

export interface ConfirmActionProps {
  /** Verb phrase for the whole change, e.g. "Book the boiler service". */
  title: string
  items: ActionItem[]
  /**
   * low: compact inline row, one click to approve.
   * high: full preview, user must acknowledge who is affected before approving.
   */
  risk: "low" | "high"
  /** How the change can be reversed. Shown before and after approval. */
  reversibility: "undo" | "manual" | "none"
  /** Seconds the Undo control stays available after approval. */
  undoSeconds?: number
  /** Runs the change. Return per-item results; any failure shows the partial state. */
  onApprove: () => Promise<Record<string, ItemResult>>
  onEdit?: () => void
  onCancel?: () => void
  onUndo?: () => void
  onRetry?: (itemId: string) => Promise<ItemResult>
  /** Starting phase, for demos and tests. Remount with a new key to reset. */
  phase?: ConfirmPhase
  initialResults?: Record<string, ItemResult>
  className?: string
}

const EMPTY: Record<string, ItemResult> = {}

const reversibilityCopy = {
  undo: "You can undo this",
  manual: "You can change it back by hand",
  none: "This cannot be undone",
} as const

const kindMeta = {
  create: { icon: Plus, label: "Add" },
  update: { icon: Pencil, label: "Change" },
  delete: { icon: Minus, label: "Remove" },
} as const

function scopeLine(items: ActionItem[]) {
  const shared = new Set(items.flatMap((i) => i.sharedWith ?? []))
  const sharedCount = items.filter((i) => i.sharedWith?.length).length
  const n = items.length
  const base = `${n} ${n === 1 ? "change" : "changes"}`
  if (!sharedCount) return { text: `${base}, only you are affected`, shared: [] as string[] }
  return { text: `${base}, ${sharedCount} shared with ${[...shared].join(" and ")}`, shared: [...shared] }
}

/**
 * Preview of exactly what an agent is about to change, with scope and reversibility,
 * then a done state with a timed Undo. Handles partial failure item by item.
 */
export function ConfirmAction({
  title,
  items,
  risk,
  reversibility,
  undoSeconds = 10,
  onApprove,
  onEdit,
  onCancel,
  onUndo,
  onRetry,
  phase: controlledPhase,
  initialResults = EMPTY,
  className,
}: ConfirmActionProps) {
  const [phase, setPhase] = React.useState<ConfirmPhase>(controlledPhase ?? "proposed")
  const [results, setResults] = React.useState<Record<string, ItemResult>>(initialResults)
  const [ack, setAck] = React.useState(false)
  const [retrying, setRetrying] = React.useState<string | null>(null)
  const scope = scopeLine(items)
  const headingId = React.useId()
  const ackId = React.useId()

  const approve = async () => {
    setPhase("running")
    const r = await onApprove()
    setResults(r)
    setPhase(Object.values(r).some((x) => x.status === "failed") ? "partial" : "done")
  }

  const retry = async (id: string) => {
    if (!onRetry) return
    setRetrying(id)
    const r = await onRetry(id)
    setRetrying(null)
    const next = { ...results, [id]: r }
    setResults(next)
    if (Object.values(next).every((x) => x.status === "done")) setPhase("done")
  }

  const undo = () => {
    onUndo?.()
    setPhase("undone")
  }

  if (phase === "cancelled" || phase === "undone") {
    return (
      <p role="status" className={cn("fade-in flex items-center gap-2 text-sm text-neutral-500", className)}>
        <RotateCcw className="size-3.5" aria-hidden />
        {phase === "cancelled" ? "Cancelled. Nothing was changed." : `Undone. ${title} was reverted.`}
      </p>
    )
  }

  if (phase === "done") {
    return (
      <DoneRow
        title={title}
        count={items.length}
        canUndo={reversibility === "undo" && !!onUndo}
        seconds={undoSeconds}
        onUndo={undo}
        className={className}
      />
    )
  }

  // Low-risk: one compact row in the conversation.
  if (risk === "low" && phase !== "partial") {
    const item = items[0]
    const change = item.changes?.[0]
    return (
      <div
        role="group"
        aria-labelledby={headingId}
        className={cn("fade-in flex flex-wrap items-center gap-x-3 gap-y-2 rounded-lg border border-neutral-200 px-3.5 py-2.5", className)}
      >
        <div className="min-w-0 flex-1 text-sm">
          <p id={headingId} className="font-medium text-neutral-900">{item.title}</p>
          {change && (
            <p className="flex flex-wrap items-center gap-1.5 text-neutral-500">
              {change.before && <span className="line-through decoration-neutral-300">{change.before}</span>}
              {change.before && <ArrowRight className="size-3" aria-label="to" />}
              <span className="text-neutral-800">{change.after}</span>
            </p>
          )}
        </div>
        <div className="flex items-center gap-1.5">
          <Button variant="ghost" size="sm" onClick={() => { setPhase("cancelled"); onCancel?.() }}>Skip</Button>
          <Button size="sm" onClick={approve} disabled={phase === "running"}>
            {phase === "running" ? <Loader2 className="animate-spin" /> : <Check />} Do it
          </Button>
        </div>
      </div>
    )
  }

  const running = phase === "running"
  const failed = Object.entries(results).filter(([, r]) => r.status === "failed")
  const doneCount = Object.values(results).filter((r) => r.status === "done").length

  return (
    <section
      aria-labelledby={headingId}
      className={cn("fade-in overflow-hidden rounded-xl border border-neutral-200 bg-white", className)}
    >
      <header className="space-y-1 border-b border-neutral-100 px-4 py-3">
        <h3 id={headingId} className="text-sm font-medium text-neutral-900">
          {phase === "partial" ? `${doneCount} of ${items.length} changes made` : title}
        </h3>
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-neutral-500">
          <span className="flex items-center gap-1.5">
            {scope.shared.length > 0 && <Users className="size-3.5" aria-hidden />}
            {scope.text}
          </span>
          <span aria-hidden className="text-neutral-300">|</span>
          <span>{reversibilityCopy[reversibility]}</span>
        </p>
      </header>

      <ul className="divide-y divide-neutral-100">
        {items.map((item) => {
          const r = results[item.id]
          const Meta = kindMeta[item.kind]
          return (
            <li key={item.id} className="px-4 py-3">
              <div className="flex items-start gap-3">
                <span
                  className={cn(
                    "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-md",
                    r?.status === "done" ? "bg-brand-soft text-brand-strong" : r?.status === "failed" ? "bg-red-50 text-red-600" : "bg-neutral-100 text-neutral-500",
                  )}
                  aria-hidden
                >
                  {r?.status === "done" ? <Check className="size-3" /> : r?.status === "failed" ? <AlertCircle className="size-3" /> : <Meta.icon className="size-3" />}
                </span>
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex flex-wrap items-baseline gap-x-2">
                    <span className="sr-only">{Meta.label}:</span>
                    <span className="text-sm font-medium text-neutral-900">{item.title}</span>
                    {item.detail && <span className="text-[13px] text-neutral-500">{item.detail}</span>}
                  </div>
                  {item.changes && (
                    <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-[13px]">
                      {item.changes.map((c) => (
                        <React.Fragment key={c.field}>
                          <dt className="text-neutral-500">{c.field}</dt>
                          <dd className="flex flex-wrap items-center gap-1.5">
                            {c.before && (
                              <>
                                <del className="text-neutral-400 decoration-neutral-300">{c.before}</del>
                                <ArrowRight className="size-3 text-neutral-400" aria-label="to" />
                              </>
                            )}
                            <ins className="no-underline text-neutral-900">{c.after}</ins>
                          </dd>
                        </React.Fragment>
                      ))}
                    </dl>
                  )}
                  {item.sharedWith?.length ? (
                    <p className="flex items-center gap-1.5 text-[13px] text-neutral-500">
                      <Users className="size-3.5" aria-hidden />
                      {item.sharedWith.join(" and ")} will see this and get a notification
                    </p>
                  ) : null}
                  {r?.status === "failed" && (
                    <div className="flex flex-wrap items-center gap-2 pt-0.5 text-[13px]">
                      <span className="text-red-600">{r.reason}</span>
                      {onRetry && (
                        <Button variant="outline" size="xs" onClick={() => retry(item.id)} disabled={retrying === item.id}>
                          {retrying === item.id ? <Loader2 className="animate-spin" /> : <RotateCcw />} Try again
                        </Button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </li>
          )
        })}
      </ul>

      {phase === "partial" ? (
        <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-neutral-100 bg-neutral-50/60 px-4 py-3">
          <p className="text-[13px] text-neutral-600" role="status">
            {failed.length} {failed.length === 1 ? "change" : "changes"} did not go through. The rest are saved.
          </p>
          {onUndo && reversibility === "undo" && (
            <Button variant="ghost" size="sm" onClick={undo}>
              <Undo2 /> Undo the {doneCount} that worked
            </Button>
          )}
        </footer>
      ) : (
        <footer className="space-y-3 border-t border-neutral-100 bg-neutral-50/60 px-4 py-3">
          {risk === "high" && scope.shared.length > 0 && (
            <label htmlFor={ackId} className="flex cursor-pointer items-start gap-2.5 text-[13px] text-neutral-700">
              <input
                id={ackId}
                type="checkbox"
                checked={ack}
                onChange={(e) => setAck(e.target.checked)}
                className="mt-0.5 size-4 rounded border-neutral-300 accent-[#4d97cb] outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
              I know {scope.shared.join(" and ")} will be notified about this
            </label>
          )}
          <div className="flex flex-wrap items-center justify-end gap-2">
            <Button variant="ghost" size="sm" onClick={() => { setPhase("cancelled"); onCancel?.() }} disabled={running}>
              Cancel
            </Button>
            {onEdit && (
              <Button variant="outline" size="sm" onClick={onEdit} disabled={running}>
                <Pencil /> Edit
              </Button>
            )}
            <Button
              size="sm"
              onClick={approve}
              disabled={running || (risk === "high" && scope.shared.length > 0 && !ack)}
              aria-describedby={risk === "high" && !ack ? ackId : undefined}
            >
              {running ? <Loader2 className="animate-spin" /> : <Check />}
              {running ? "Making changes" : `Make ${items.length} ${items.length === 1 ? "change" : "changes"}`}
            </Button>
          </div>
        </footer>
      )}
    </section>
  )
}

interface DoneRowProps {
  title: string
  count: number
  canUndo: boolean
  seconds: number
  onUndo: () => void
  className?: string
}

/** Done state. Undo stays for a fixed window; a thin bar shows the time left. */
function DoneRow({ title, count, canUndo, seconds, onUndo, className }: DoneRowProps) {
  const [left, setLeft] = React.useState(seconds)
  const [paused, setPaused] = React.useState(false)

  React.useEffect(() => {
    if (!canUndo || paused || left <= 0) return
    const t = setTimeout(() => setLeft((l) => l - 1), 1000)
    return () => clearTimeout(t)
  }, [left, paused, canUndo])

  const showUndo = canUndo && left > 0
  return (
    <div
      className={cn("fade-in relative overflow-hidden rounded-lg border border-neutral-200 px-3.5 py-2.5", className)}
      // Hovering or focusing pauses the countdown so the user is never rushed.
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="flex items-center gap-3">
        <span className="flex size-5 items-center justify-center rounded-full bg-brand-soft text-brand-strong" aria-hidden>
          <Check className="size-3" />
        </span>
        <p role="status" className="flex-1 text-sm text-neutral-800">
          {title}: {count} {count === 1 ? "change" : "changes"} made
        </p>
        {showUndo && (
          <Button variant="ghost" size="sm" onClick={onUndo}>
            <Undo2 /> Undo <span className="tabular-nums text-neutral-400">{left}s</span>
          </Button>
        )}
      </div>
      {showUndo && (
        <div
          aria-hidden
          className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-brand-line transition-transform duration-1000 ease-linear"
          style={{ transform: `scaleX(${left / seconds})` }}
        />
      )}
    </div>
  )
}
