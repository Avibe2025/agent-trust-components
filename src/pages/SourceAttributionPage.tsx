import * as React from "react"
import { toast } from "sonner"
import { ComponentPage, type StateOption } from "@/components/gallery/ComponentPage"
import { AgentFrame, AgentMessage, UserMessage } from "@/components/gallery/AgentFrame"
import { SourceAttribution } from "@/components/trust"
import {
  DEMO_NOW,
  boilerClaims,
  boilerClaimsPartial,
  boilerClaimsStale,
  boilerSources,
  boilerSourcesStale,
  generalKnowledgeClaims,
} from "@/data/nook"
import { sourceAttributionResearch } from "@/content/research"

type S = "grounded" | "partial" | "none" | "stale"

const states: StateOption<S>[] = [
  { value: "grounded", label: "Grounded", note: "Every statement has a source." },
  { value: "partial", label: "Partly grounded", note: "One statement has no source and is marked." },
  { value: "none", label: "No sources", note: "The agent says it is using general knowledge." },
  { value: "stale", label: "Stale source", note: "A source is old enough to be out of date." },
]

const usage = `import { SourceAttribution } from "@/components/trust"

<SourceAttribution
  sources={[
    {
      id: "manual",
      title: "HeatLine 24 user manual, section 6",
      domain: "Household documents",
      kind: "document",
      excerpt: "A short clicking sound when the burner starts is normal...",
      highlight: "A short clicking sound when the burner starts is normal",
      date: "2025-11-20",
    },
  ]}
  claims={[
    { text: "A short click on ignition is normal.", sources: ["manual"] },
    { text: "A worn electrode can cause louder clicks.", unsupported: true },
  ]}
  staleAfterDays={730}
  onSearchSources={() => searchDocuments()}
/>`

const details = [
  "Markers are numbered by first appearance, so the list under the answer reads like a reference list.",
  "The source card opens on hover after 120 ms and on keyboard focus. Escape closes it. Enter or click jumps to the source in the list and briefly tints it.",
  "Each marker has a full aria-label (number, title, where it lives, and whether it may be out of date), so screen reader users get the card's key facts without opening it.",
  "Unsupported sentences get a dotted underline in light grey and a tooltip. Deliberately quiet: it asks for a second look without making the whole answer feel wrong.",
  "Staleness is computed from the source date, not set by hand. The threshold is a prop because a two year old manual is fine and a two year old building notice may not be.",
  "Status is derived from the data (grounded, partly grounded, general knowledge), so the UI cannot claim more support than the answer has.",
]

export function SourceAttributionPage() {
  const [state, setState] = React.useState<S>("grounded")
  const question =
    state === "stale"
      ? "Who should do the yearly boiler check?"
      : "The boiler keeps clicking. Is that normal, and when was it last serviced?"

  const demo = (
    <AgentFrame>
      <UserMessage>{question}</UserMessage>
      <AgentMessage>
        {state === "grounded" && <SourceAttribution claims={boilerClaims} sources={boilerSources} now={DEMO_NOW} />}
        {state === "partial" && <SourceAttribution claims={boilerClaimsPartial} sources={boilerSources} now={DEMO_NOW} />}
        {state === "none" && (
          <SourceAttribution
            claims={generalKnowledgeClaims}
            sources={[]}
            now={DEMO_NOW}
            onSearchSources={() => toast("Searching household documents", { description: "In the product this re-runs the answer with document search on." })}
          />
        )}
        {state === "stale" && <SourceAttribution claims={boilerClaimsStale} sources={boilerSourcesStale} now={DEMO_NOW} />}
      </AgentMessage>
    </AgentFrame>
  )

  return (
    <ComponentPage
      name="SourceAttribution"
      purpose="Shows what backs each statement in an agent answer, and says so plainly when nothing does."
      states={states}
      state={state}
      onStateChange={setState}
      demo={demo}
      details={details}
      research={sourceAttributionResearch}
      usage={usage}
    />
  )
}
