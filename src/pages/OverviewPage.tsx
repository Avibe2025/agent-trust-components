import * as React from "react"
import { Link } from "react-router-dom"
import { ArrowRight, X } from "lucide-react"
import { toast } from "sonner"
import { AgentFrame, AgentMessage, AgentText, UserMessage } from "@/components/gallery/AgentFrame"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { ConfirmAction, Handover, MemoryReview, MemorySavedNotice, SourceAttribution } from "@/components/trust"
import {
  DEMO_NOW,
  boilerClaims,
  boilerSources,
  homeTeam,
  leaseAttempts,
  leaseSummary,
  memories,
  serviceItems,
  wait,
} from "@/data/nook"

const moments = [
  { to: "/source-attribution", name: "SourceAttribution", line: "Shows what backs each statement." },
  { to: "/confirm-action", name: "ConfirmAction", line: "Previews a change before it happens." },
  { to: "/handover", name: "Handover", line: "Says when it is unsure and brings in a human." },
  { to: "/memory-review", name: "MemoryReview", line: "Lets users see and edit what it remembers." },
]

const nextLabel = [
  "",
  "Sam asks Nook to book the service",
  "Sam asks about the lease",
  "Sam opens memory",
]

export function OverviewPage() {
  const [step, setStep] = React.useState(1)
  const [labels, setLabels] = React.useState(true)
  const [memoryOpen, setMemoryOpen] = React.useState(false)
  const [focusId, setFocusId] = React.useState<string>()
  const endRef = React.useRef<HTMLDivElement>(null)

  const openMemory = (id?: string) => {
    setMemoryOpen(true)
    setFocusId(undefined)
    if (id) requestAnimationFrame(() => setFocusId(id))
  }

  const advance = () => {
    if (step === 3) {
      openMemory("m4")
      return
    }
    setStep((s) => s + 1)
    requestAnimationFrame(() => endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" }))
  }

  const panel = memoryOpen ? (
    <aside aria-label="Memory" className="fade-in hidden w-[380px] shrink-0 border-l border-neutral-100 px-5 py-6 lg:block">
      <div className="mb-2 flex justify-end">
        <Button variant="ghost" size="icon-sm" aria-label="Close memory" onClick={() => setMemoryOpen(false)}>
          <X />
        </Button>
      </div>
      <Label show={labels}>MemoryReview</Label>
      <MemoryReview defaultMemories={memories} focusId={focusId} onOpenConversation={(c) => toast(`Opens "${c}"`)} />
    </aside>
  ) : null

  return (
    <div className="mx-auto max-w-[1180px] space-y-12 px-6 py-12 sm:px-10">
      <header className="max-w-[720px] space-y-4">
        <h1 className="text-3xl font-semibold tracking-tight text-neutral-900">Agent trust components</h1>
        <p className="text-base leading-7 text-neutral-500">
          Four React components for the moments where users decide whether to trust an agent: when it answers, when
          it acts, when it is out of its depth, and when it remembers. Each one is built from published guidance by
          Google PAIR, Microsoft HAX, Anthropic and OpenAI, and has its own page with states, research notes and API.
        </p>
        <p className="text-base leading-7 text-neutral-500">
          Below, all four in one session with <span className="text-neutral-800">Nook</span>, a fictional home admin
          assistant. Sam shares a flat in Berlin with Alex, and the boiler has started clicking.
        </p>
      </header>

      <ul className="grid gap-px overflow-hidden rounded-xl border border-neutral-200 bg-neutral-200 sm:grid-cols-2 lg:grid-cols-4">
        {moments.map((m) => (
          <li key={m.to} className="bg-white">
            <Link
              to={m.to}
              className="group flex h-full flex-col gap-1 p-4 outline-none hover:bg-neutral-50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
            >
              <span className="flex items-center justify-between font-mono text-[13px] text-neutral-900">
                {m.name}
                <ArrowRight className="size-3.5 text-neutral-300 transition-colors group-hover:text-brand" aria-hidden />
              </span>
              <span className="text-[13px] leading-5 text-neutral-500">{m.line}</span>
            </Link>
          </li>
        ))}
      </ul>

      <section aria-label="Scripted session" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-sm font-medium text-neutral-900">One session, four moments</h2>
          <div className="flex items-center gap-5">
            <label className="flex items-center gap-2 text-[13px] text-neutral-500">
              <Switch checked={labels} onCheckedChange={setLabels} className="data-checked:bg-brand data-[state=checked]:bg-brand" />
              Component names
            </label>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setStep(1)
                setMemoryOpen(false)
              }}
            >
              Restart
            </Button>
          </div>
        </div>

        <AgentFrame panel={panel} onOpenMemory={() => openMemory()}>
          <UserMessage>The boiler keeps clicking. Is that normal, and when was it last serviced?</UserMessage>
          <AgentMessage>
            <Label show={labels}>SourceAttribution</Label>
            <SourceAttribution claims={boilerClaims} sources={boilerSources} now={DEMO_NOW} />
            <Label show={labels}>MemorySavedNotice</Label>
            <MemorySavedNotice
              text="Boiler is a HeatLine 24, serviced yearly by Klee Heating."
              onView={() => openMemory("m4")}
              onUndo={() => toast("Removed from memory")}
            />
          </AgentMessage>

          {step >= 2 && (
            <div className="rise-in space-y-7">
              <UserMessage>Book the service for next week and move anything that clashes.</UserMessage>
              <AgentMessage>
                <AgentText>
                  Klee Heating has Thursday morning free. It clashes with your cleaning slot and the grocery delivery,
                  so here is the full plan.
                </AgentText>
                <Label show={labels}>ConfirmAction</Label>
                <ConfirmAction
                  key={`confirm-${step >= 2}`}
                  title="Book the boiler service"
                  risk="high"
                  reversibility="undo"
                  items={serviceItems}
                  onApprove={async () => {
                    await wait(1100)
                    return Object.fromEntries(serviceItems.map((i) => [i.id, { status: "done" as const }]))
                  }}
                  onEdit={() => toast("Opens the plan for editing")}
                  onUndo={() => toast("All changes reverted")}
                />
              </AgentMessage>
            </div>
          )}

          {step >= 3 && (
            <div className="rise-in space-y-7">
              <UserMessage>
                The technician says the landlord should pay. Can you tell the landlord they have to cover it under our
                lease?
              </UserMessage>
              <AgentMessage>
                <Label show={labels}>Handover</Label>
                <Handover
                  reason="out-of-scope"
                  message="I can't tell you who has to pay under your lease. That is a legal question, and a wrong answer could cost you in a dispute. The Home team has tenancy specialists who can."
                  attempts={leaseAttempts}
                  contact={homeTeam}
                  summary={leaseSummary}
                  onSend={() => wait(900)}
                />
              </AgentMessage>
            </div>
          )}

          <div ref={endRef} className="flex items-center justify-center pt-2">
            {step <= 3 && !(step === 3 && memoryOpen) && (
              <Button variant="outline" size="sm" onClick={advance}>
                Next: {nextLabel[step]} <ArrowRight />
              </Button>
            )}
          </div>
        </AgentFrame>
        <p className="text-[13px] text-neutral-400 lg:hidden">The memory panel opens beside the chat on wider screens.</p>
      </section>
    </div>
  )
}

function Label({ show, children }: { show: boolean; children: React.ReactNode }) {
  if (!show) return null
  return (
    <p aria-hidden className="fade-in font-mono text-[11px] text-brand-strong">
      {`<${children} />`}
    </p>
  )
}
