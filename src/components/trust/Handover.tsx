import * as React from "react"
import { Check, CircleDashed, Clock, Loader2, Minus, Pencil, Send, UserRound } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

export interface Attempt {
  label: string
  detail: string
  outcome: "found" | "partial" | "nothing"
}

export interface HumanContact {
  name: string
  initials: string
  team: string
  role: string
  /** Plain expectation, e.g. "Usually replies within 2 hours". */
  expectedReply: string
}

export type HandoverPhase = "offer" | "waiting" | "joined"

export interface HandoverProps {
  /** low-confidence: the agent has an answer it does not trust. out-of-scope: it should not answer. */
  reason: "low-confidence" | "out-of-scope"
  /** One or two plain sentences, in the agent's voice. */
  message: string
  /** What the agent tried before stopping. */
  attempts: Attempt[]
  /** For low confidence: the tentative answer, clearly labelled. */
  tentativeAnswer?: string
  contact: HumanContact
  /** Prefilled context the user can edit before sending. */
  summary: string
  onSend?: (summary: string) => Promise<void> | void
  onDecline?: () => void
  /** Starting phase, for demos. Remount with a new key to reset. */
  phase?: HandoverPhase
  /** Shown when the human has joined. */
  humanMessage?: string
  className?: string
}

const outcomeMeta = {
  found: { icon: Check, label: "Found" },
  partial: { icon: CircleDashed, label: "Partly answered" },
  nothing: { icon: Minus, label: "Nothing found" },
} as const

/**
 * The agent says plainly that it is unsure or out of scope, shows its work,
 * and hands over to a human with a context summary the user controls.
 */
export function Handover({
  reason,
  message,
  attempts,
  tentativeAnswer,
  contact,
  summary: initialSummary,
  onSend,
  onDecline,
  phase: initialPhase = "offer",
  humanMessage,
  className,
}: HandoverProps) {
  const [phase, setPhase] = React.useState<HandoverPhase>(initialPhase)
  const [summary, setSummary] = React.useState(initialSummary)
  const [editing, setEditing] = React.useState(false)
  const [sending, setSending] = React.useState(false)
  const [declined, setDeclined] = React.useState(false)
  const summaryId = React.useId()
  const textRef = React.useRef<HTMLTextAreaElement>(null)

  React.useEffect(() => {
    if (editing) textRef.current?.focus()
  }, [editing])

  const send = async () => {
    setSending(true)
    await onSend?.(summary)
    setSending(false)
    setEditing(false)
    setPhase("waiting")
  }

  return (
    <div className={cn("space-y-4", className)}>
      <div className="space-y-3 text-[15px] leading-7 text-neutral-800">
        <p>{message}</p>
        {reason === "low-confidence" && tentativeAnswer && (
          <div className="rounded-lg border border-dashed border-neutral-300 px-3.5 py-2.5 text-sm leading-6">
            <p className="mb-0.5 text-xs font-medium text-neutral-500">My best guess, not confirmed</p>
            <p className="text-neutral-700">{tentativeAnswer}</p>
          </div>
        )}
      </div>

      <details className="group rounded-lg border border-neutral-200 text-sm open:pb-1" open={phase === "offer"}>
        <summary className="flex cursor-pointer list-none items-center justify-between rounded-lg px-3.5 py-2.5 text-neutral-700 outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
          <span>What I checked</span>
          <span className="text-xs text-neutral-400 group-open:hidden">{attempts.length} steps</span>
        </summary>
        <ol className="space-y-2 px-3.5 pb-2.5">
          {attempts.map((a, i) => {
            const M = outcomeMeta[a.outcome]
            return (
              <li key={i} className="flex gap-2.5">
                <M.icon className="mt-1 size-3.5 shrink-0 text-neutral-400" aria-label={M.label} />
                <div>
                  <p className="text-neutral-800">{a.label}</p>
                  <p className="text-[13px] leading-5 text-neutral-500">{a.detail}</p>
                </div>
              </li>
            )
          })}
        </ol>
      </details>

      {phase === "offer" && !declined && (
        <section aria-labelledby={summaryId} className="fade-in overflow-hidden rounded-xl border border-neutral-200">
          <header className="flex items-center gap-3 border-b border-neutral-100 px-4 py-3">
            <Avatar initials={contact.initials} />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-neutral-900">Ask {contact.team}</p>
              <p className="text-[13px] text-neutral-500">{contact.expectedReply}</p>
            </div>
          </header>
          <div className="space-y-2 px-4 py-3">
            <div className="flex items-center justify-between">
              <h4 id={summaryId} className="text-xs font-medium text-neutral-500">
                What {contact.name.split(" ")[0]} will see
              </h4>
              {!editing && (
                <Button variant="ghost" size="xs" onClick={() => setEditing(true)}>
                  <Pencil /> Edit
                </Button>
              )}
            </div>
            {editing ? (
              <Textarea
                ref={textRef}
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                aria-labelledby={summaryId}
                className="min-h-28 text-sm leading-6"
              />
            ) : (
              <p className="text-sm leading-6 text-neutral-700">{summary}</p>
            )}
            <p className="text-xs text-neutral-400">
              Only this summary and the documents named in it are shared. Your other conversations are not.
            </p>
          </div>
          <footer className="flex items-center justify-end gap-2 border-t border-neutral-100 bg-neutral-50/60 px-4 py-3">
            <Button variant="ghost" size="sm" onClick={() => { setDeclined(true); onDecline?.() }}>
              Not now
            </Button>
            <Button size="sm" onClick={send} disabled={sending || summary.trim().length === 0}>
              {sending ? <Loader2 className="animate-spin" /> : <Send />} Send to {contact.name}
            </Button>
          </footer>
        </section>
      )}

      {declined && (
        <p role="status" className="fade-in text-sm text-neutral-500">
          Okay. You can ask the {contact.team} from this thread any time.
        </p>
      )}

      {phase === "waiting" && (
        <div role="status" className="fade-in flex items-start gap-3 rounded-lg border border-neutral-200 px-3.5 py-3">
          <Clock className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden />
          <div className="text-sm leading-6">
            <p className="font-medium text-neutral-900">Sent to {contact.team}</p>
            <p className="text-neutral-500">
              {contact.expectedReply}. You will get a notification here and by email. I will stay out of this thread
              until then.
            </p>
          </div>
        </div>
      )}

      {phase === "joined" && (
        <div className="fade-in space-y-3">
          <p className="flex items-center gap-2 text-xs text-neutral-500" role="status">
            <span className="h-px flex-1 bg-neutral-200" />
            {contact.name} from {contact.team} joined. Nook is paused in this thread.
            <span className="h-px flex-1 bg-neutral-200" />
          </p>
          <div className="flex gap-3">
            <Avatar initials={contact.initials} human />
            <div className="space-y-0.5">
              <p className="text-sm">
                <span className="font-medium text-neutral-900">{contact.name}</span>{" "}
                <span className="text-neutral-500">{contact.role}</span>
              </p>
              <p className="text-[15px] leading-7 text-neutral-800">{humanMessage}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function Avatar({ initials, human }: { initials: string; human?: boolean }) {
  return (
    <span
      className={cn(
        "flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-medium",
        human ? "bg-neutral-900 text-white" : "bg-neutral-100 text-neutral-700",
      )}
      aria-hidden
    >
      {initials || <UserRound className="size-4" />}
    </span>
  )
}
