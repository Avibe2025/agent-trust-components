import * as React from "react"
import { ComponentPage, type StateOption } from "@/components/gallery/ComponentPage"
import { AgentFrame, AgentMessage, UserMessage } from "@/components/gallery/AgentFrame"
import { Handover, type Attempt } from "@/components/trust"
import { homeTeam, leaseAttempts, leaseSummary, wait } from "@/data/nook"
import { handoverResearch } from "@/content/research"

type S = "low" | "scope" | "waiting" | "joined"

const states: StateOption<S>[] = [
  { value: "low", label: "Low confidence", note: "A best guess, labelled, plus a way to ask an expert." },
  { value: "scope", label: "Out of scope", note: "The agent names the boundary and stops." },
  { value: "waiting", label: "Handed over", note: "Sent, with a plain expectation for the reply." },
  { value: "joined", label: "Human joined", note: "The agent steps back in this thread." },
]

const heatingContact = { ...homeTeam, name: "Jonas", initials: "J", role: "Heating specialist" }

const rattleAttempts: Attempt[] = [
  { label: "Read the HeatLine 24 manual", detail: "Covers clicking on ignition. Nothing about rattling when the heating is off.", outcome: "partial" },
  { label: "Checked your service invoice", detail: "Last service in March 2025 found no faults with the pump.", outcome: "partial" },
  { label: "Searched your past conversations", detail: "No earlier reports of this sound.", outcome: "nothing" },
]

const rattleSummary =
  "Sam hears a rattle from the boiler cupboard when the heating is off, mostly at night. Boiler: HeatLine 24, last serviced 14 March 2025 by Klee Heating, no pump faults found. The manual does not mention this sound. Sam would like to know if it is safe to keep using the heating until the service on 18 Dec."

const usage = `import { Handover } from "@/components/trust"

<Handover
  reason="out-of-scope"
  message="I can't tell you who has to pay under your lease. That is legal advice."
  attempts={[
    { label: "Read your lease", detail: "Section 7 names heating, no cost split.", outcome: "partial" },
    { label: "Searched landlord emails", detail: "Nothing about boiler costs.", outcome: "nothing" },
  ]}
  contact={{
    name: "Dana",
    initials: "D",
    team: "Nook Home team",
    role: "Tenancy specialist",
    expectedReply: "Usually replies within 2 hours, Mon to Fri",
  }}
  summary={prefilledSummary}       // user can edit before sending
  onSend={(summary) => api.handover(threadId, summary)}
/>`

const details = [
  "The first sentence says what the agent cannot do and why, in plain words. No apology loop and no generic 'I'm just an AI'.",
  "Confidence is shown in words and layout (a dashed box labelled 'My best guess, not confirmed'), not as a percentage users cannot act on.",
  "'What I checked' is a native disclosure element: open while the user decides, collapsed after handover. Each step shows its outcome, so the expert starts where the agent stopped.",
  "The summary is prefilled and shown in full before sending. Edit turns it into a text field and moves focus into it. A line states exactly what is shared and what is not.",
  "After sending, the reply expectation is concrete (hours and days), and the agent says it will stay out of the thread so the user does not get two voices.",
  "When the human joins, a divider marks the change of speaker and the human's avatar is visually distinct from the agent's.",
]

export function HandoverPage() {
  const [state, setState] = React.useState<S>("scope")
  const low = state === "low"

  const demo = (
    <AgentFrame title={low ? "Rattling at night" : "Who pays for the service"}>
      <UserMessage>
        {low
          ? "There's a rattle from the boiler cupboard at night when the heating is off. What is it?"
          : "The technician says the landlord should pay. Can you tell the landlord they have to cover it under our lease?"}
      </UserMessage>
      <AgentMessage>
        <Handover
          key={state}
          reason={low ? "low-confidence" : "out-of-scope"}
          message={
            low
              ? "I'm not sure what this is. Your manual and service records do not cover a rattle when the heating is off, and I would rather not guess about a gas appliance."
              : "I can't tell you who has to pay under your lease. That is a legal question, and a wrong answer could cost you in a dispute. The Home team has tenancy specialists who can."
          }
          tentativeAnswer={low ? "It could be the pump running on or air in the pipes. Bleeding the radiators sometimes helps, but please check with a specialist first." : undefined}
          attempts={low ? rattleAttempts : leaseAttempts}
          contact={low ? heatingContact : homeTeam}
          summary={low ? rattleSummary : leaseSummary}
          onSend={() => wait(900)}
          phase={state === "waiting" ? "waiting" : state === "joined" ? "joined" : "offer"}
          humanMessage="Hi Sam, thanks for the summary, that saves us both time. I am reading section 7 of your lease and the building's house rules now. I will draft a short note you can send to your landlord and post it here by 16:00."
        />
      </AgentMessage>
    </AgentFrame>
  )

  return (
    <ComponentPage
      name="Handover"
      purpose="When the agent is unsure or out of its depth, it says so, shows what it tried, and passes the user to a human with context they control."
      states={states}
      state={state}
      onStateChange={setState}
      demo={demo}
      details={details}
      research={handoverResearch}
      usage={usage}
    />
  )
}
