import * as React from "react"
import { Brain, Check, MessageSquare, Pause, Pencil, Trash2, Undo2, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Input } from "@/components/ui/input"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { cn } from "@/lib/utils"

export type MemoryGroup = "preferences" | "about" | "tasks"

export interface Memory {
  id: string
  group: MemoryGroup
  text: string
  /** Where the agent learned it. */
  source: { conversation: string; date: string }
}

export interface MemoryReviewProps {
  defaultMemories: Memory[]
  defaultPaused?: boolean
  agentName?: string
  onChange?: (memories: Memory[]) => void
  onPausedChange?: (paused: boolean) => void
  onOpenConversation?: (conversation: string) => void
  /** Memory id to draw attention to, e.g. after "View" in the chat notice. */
  focusId?: string
  className?: string
}

const groupCopy: Record<MemoryGroup, { title: string; hint: string }> = {
  preferences: { title: "Preferences", hint: "How you like things done" },
  about: { title: "About you and your home", hint: "Facts that help with future requests" },
  tasks: { title: "Ongoing tasks", hint: "Things it will follow up on" },
}

const fmt = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short" })

/**
 * Everything the agent remembers, grouped, each with its origin.
 * Edit in place, delete with undo, pause memory, or forget everything.
 */
export function MemoryReview({
  defaultMemories,
  defaultPaused = false,
  agentName = "Nook",
  onChange,
  onPausedChange,
  onOpenConversation,
  focusId,
  className,
}: MemoryReviewProps) {
  const [items, setItems] = React.useState(defaultMemories)
  const [paused, setPaused] = React.useState(defaultPaused)
  const [removed, setRemoved] = React.useState<{ memory: Memory; index: number } | null>(null)
  const [editingId, setEditingId] = React.useState<string | null>(null)
  const [cleared, setCleared] = React.useState<Memory[] | null>(null)
  const pauseId = React.useId()

  const update = (next: Memory[]) => {
    setItems(next)
    onChange?.(next)
  }

  const remove = (id: string) => {
    const index = items.findIndex((m) => m.id === id)
    setRemoved({ memory: items[index], index })
    update(items.filter((m) => m.id !== id))
  }

  const restore = () => {
    if (!removed) return
    const next = [...items]
    next.splice(removed.index, 0, removed.memory)
    update(next)
    setRemoved(null)
  }

  const forgetAll = () => {
    setCleared(items)
    setRemoved(null)
    update([])
  }

  const togglePaused = (v: boolean) => {
    setPaused(v)
    onPausedChange?.(v)
  }

  // Hide the single-item undo after a while so it does not linger.
  React.useEffect(() => {
    if (!removed) return
    const t = setTimeout(() => setRemoved(null), 8000)
    return () => clearTimeout(t)
  }, [removed])

  const groups = (Object.keys(groupCopy) as MemoryGroup[]).map((g) => ({
    key: g,
    items: items.filter((m) => m.group === g),
  }))

  return (
    <div className={cn("space-y-6", className)}>
      <header className="space-y-1">
        <h2 className="text-lg font-semibold tracking-tight text-neutral-900">Memory</h2>
        <p className="text-sm leading-6 text-neutral-500">
          {agentName} uses these to tailor answers. They come from your conversations. You can change or remove any
          of them.
        </p>
      </header>

      <div className="flex items-start justify-between gap-6 rounded-xl border border-neutral-200 px-4 py-3.5">
        <div className="space-y-0.5">
          <label htmlFor={pauseId} className="text-sm font-medium text-neutral-900">
            Remember new things
          </label>
          <p className="text-[13px] leading-5 text-neutral-500">
            {paused
              ? `Paused. ${agentName} still uses what is below, but will not save anything new.`
              : `${agentName} saves useful details and tells you each time in the chat.`}
          </p>
        </div>
        <Switch id={pauseId} checked={!paused} onCheckedChange={(v) => togglePaused(!v)} className="mt-0.5 data-checked:bg-brand data-[state=checked]:bg-brand" />
      </div>

      <div aria-live="polite" className="min-h-0">
        {removed && (
          <div className="fade-in flex items-center justify-between rounded-lg bg-neutral-900 px-3.5 py-2 text-sm text-white">
            <span>Removed from memory</span>
            <Button variant="ghost" size="sm" onClick={restore} className="text-white hover:bg-white/10 hover:text-white">
              <Undo2 /> Undo
            </Button>
          </div>
        )}
        {cleared && items.length === 0 && (
          <div className="fade-in flex items-center justify-between rounded-lg bg-neutral-900 px-3.5 py-2 text-sm text-white">
            <span>Forgot {cleared.length} memories</span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => { update(cleared); setCleared(null) }}
              className="text-white hover:bg-white/10 hover:text-white"
            >
              <Undo2 /> Undo
            </Button>
          </div>
        )}
      </div>

      {items.length === 0 ? (
        <EmptyMemory agentName={agentName} paused={paused} />
      ) : (
        groups.map(
          (g) =>
            g.items.length > 0 && (
              <section key={g.key} aria-labelledby={`grp-${g.key}`} className="space-y-1">
                <div className="flex items-baseline justify-between">
                  <h3 id={`grp-${g.key}`} className="text-sm font-medium text-neutral-900">
                    {groupCopy[g.key].title}
                  </h3>
                  <span className="text-xs text-neutral-400">{groupCopy[g.key].hint}</span>
                </div>
                <ul className="divide-y divide-neutral-100">
                  {g.items.map((m) => (
                    <MemoryRow
                      key={m.id}
                      memory={m}
                      highlight={m.id === focusId}
                      editing={editingId === m.id}
                      onEdit={() => setEditingId(m.id)}
                      onCancelEdit={() => setEditingId(null)}
                      onSave={(text) => {
                        update(items.map((x) => (x.id === m.id ? { ...x, text } : x)))
                        setEditingId(null)
                      }}
                      onDelete={() => remove(m.id)}
                      onOpenConversation={onOpenConversation}
                    />
                  ))}
                </ul>
              </section>
            ),
        )
      )}

      {items.length > 0 && (
        <div className="flex items-center justify-between border-t border-neutral-100 pt-4">
          <p className="text-[13px] text-neutral-500">{items.length} memories</p>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="ghost" size="sm" className="text-red-600 hover:bg-red-50 hover:text-red-700">
                <Trash2 /> Forget everything
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Forget all {items.length} memories?</AlertDialogTitle>
                <AlertDialogDescription>
                  {agentName} will stop using your preferences, home details and ongoing tasks. Your conversations and
                  documents stay. You can undo this right after, until you leave this page.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Keep memories</AlertDialogCancel>
                <AlertDialogAction onClick={forgetAll} className="bg-red-600 text-white hover:bg-red-700">
                  Forget everything
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      )}
    </div>
  )
}

interface MemoryRowProps {
  memory: Memory
  highlight?: boolean
  editing: boolean
  onEdit: () => void
  onCancelEdit: () => void
  onSave: (text: string) => void
  onDelete: () => void
  onOpenConversation?: (c: string) => void
}

function MemoryRow({ memory, highlight, editing, onEdit, onCancelEdit, onSave, onDelete, onOpenConversation }: MemoryRowProps) {
  const [draft, setDraft] = React.useState(memory.text)
  const inputRef = React.useRef<HTMLInputElement>(null)

  React.useEffect(() => {
    if (editing) {
      setDraft(memory.text)
      inputRef.current?.focus()
      inputRef.current?.select()
    }
  }, [editing, memory.text])

  return (
    <li className={cn("group -mx-2 rounded-md px-2 py-2.5", highlight && "flash")}>
      {editing ? (
        <form
          className="flex items-center gap-2"
          onSubmit={(e) => {
            e.preventDefault()
            if (draft.trim()) onSave(draft.trim())
          }}
        >
          <Input
            ref={inputRef}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => e.key === "Escape" && onCancelEdit()}
            aria-label="Edit memory"
            className="h-8 text-sm"
          />
          <Button type="submit" size="icon-sm" aria-label="Save">
            <Check />
          </Button>
          <Button type="button" variant="ghost" size="icon-sm" aria-label="Cancel" onClick={onCancelEdit}>
            <X />
          </Button>
        </form>
      ) : (
        <div className="flex items-start gap-3">
          <div className="min-w-0 flex-1 space-y-0.5">
            <p className="text-sm leading-6 text-neutral-800">{memory.text}</p>
            <button
              type="button"
              onClick={() => onOpenConversation?.(memory.source.conversation)}
              className="flex items-center gap-1.5 rounded-sm text-xs text-neutral-400 outline-none hover:text-neutral-600 focus-visible:ring-2 focus-visible:ring-ring"
            >
              <MessageSquare className="size-3" aria-hidden />
              From "{memory.source.conversation}", {fmt.format(new Date(memory.source.date))}
            </button>
          </div>
          {/* Actions stay visible on focus so keyboard users can reach them. */}
          <div className="flex shrink-0 items-center gap-0.5 opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
            <Button variant="ghost" size="icon-sm" aria-label={`Edit: ${memory.text}`} onClick={onEdit}>
              <Pencil />
            </Button>
            <Button variant="ghost" size="icon-sm" aria-label={`Delete: ${memory.text}`} onClick={onDelete}>
              <Trash2 />
            </Button>
          </div>
        </div>
      )}
    </li>
  )
}

function EmptyMemory({ agentName, paused }: { agentName: string; paused: boolean }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-neutral-200 px-6 py-10 text-center">
      {paused ? <Pause className="size-5 text-neutral-300" aria-hidden /> : <Brain className="size-5 text-neutral-300" aria-hidden />}
      <p className="text-sm font-medium text-neutral-800">Nothing remembered yet</p>
      <p className="max-w-sm text-[13px] leading-5 text-neutral-500">
        {paused
          ? `Memory is paused, so ${agentName} will not save anything. Turn it on above when you want it to.`
          : `When you mention a preference or a detail about your home, ${agentName} can save it and will tell you in the chat when it does.`}
      </p>
    </div>
  )
}

export interface MemorySavedNoticeProps {
  text: string
  agentName?: string
  onView?: () => void
  onUndo?: () => void
  className?: string
}

/** Inline notice in the chat when the agent saves something. Quiet, with View and Undo. */
export function MemorySavedNotice({ text, agentName = "Nook", onView, onUndo, className }: MemorySavedNoticeProps) {
  const [undone, setUndone] = React.useState(false)
  return (
    <div role="status" className={cn("fade-in flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-neutral-500", className)}>
      <Brain className="size-3.5 text-brand" aria-hidden />
      {undone ? (
        <span>Not saved. {agentName} will not remember this.</span>
      ) : (
        <>
          <span>
            Saved to memory: <span className="text-neutral-700">{text}</span>
          </span>
          <span className="flex items-center gap-1">
            {onView && (
              <Button variant="link" size="xs" className="h-auto px-1 text-brand-strong" onClick={onView}>
                View
              </Button>
            )}
            {onUndo && (
              <Button
                variant="link"
                size="xs"
                className="h-auto px-1 text-neutral-500"
                onClick={() => {
                  setUndone(true)
                  onUndo()
                }}
              >
                Undo
              </Button>
            )}
          </span>
        </>
      )}
    </div>
  )
}

