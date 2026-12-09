import * as React from "react"
import { toast } from "sonner"
import { ComponentPage, type StateOption } from "@/components/gallery/ComponentPage"
import { AgentFrame, AgentMessage, AgentText, UserMessage } from "@/components/gallery/AgentFrame"
import { ConfirmAction, type ItemResult } from "@/components/trust"
import { serviceItems, wait } from "@/data/nook"
import { confirmActionResearch } from "@/content/research"

type S = "low" | "high" | "partial"

const states: StateOption<S>[] = [
  { value: "low", label: "Low risk", note: "One private change, approved inline." },
  { value: "high", label: "High risk", note: "Shared changes need explicit acknowledgement." },
  { value: "partial", label: "Partial failure", note: "Two changes saved, one failed." },
]

const allDone = Object.fromEntries(serviceItems.map((i) => [i.id, { status: "done" } as ItemResult]))
const partialResults: Record<string, ItemResult> = {
  service: { status: "done" },
  cleaning: { status: "done" },
  delivery: { status: "failed", reason: "The 17:00 slot was taken while booking. Next free slot: 19:00 to 20:00." },
}

const usage = `import { ConfirmAction } from "@/components/trust"

<ConfirmAction
  title="Book the boiler service"
  risk="high"
  reversibility="undo"
  undoSeconds={10}
  items={[
    {
      id: "service",
      kind: "create",
      title: "Boiler service, Klee Heating",
      detail: "Thu 18 Dec, 09:00 to 11:00",
      sharedWith: ["Alex"],
    },
    {
      id: "cleaning",
      kind: "update",
      title: "Cleaning: bathroom and kitchen",
      changes: [{ field: "When", before: "Thu 18 Dec", after: "Fri 19 Dec" }],
    },
  ]}
  onApprove={async () => api.apply(plan)}   // returns { [itemId]: { status } }
  onRetry={async (id) => api.retry(id)}
  onEdit={() => openPlanEditor()}
  onUndo={() => api.revert(plan)}
/>`

const details = [
  "The scope line counts what will change and who else is affected ('3 changes, 1 shared with Alex') before any button is pressed.",
  "Before and after values use real <del> and <ins> elements, so the diff is announced correctly by screen readers and still reads without color.",
  "High risk is defined by impact on other users, not by the agent's confidence. The approve button stays disabled until the user ticks that they know who will be notified.",
  "The approve label says what will happen ('Make 3 changes'), not 'OK' or 'Confirm'.",
  "After approval, Undo stays for 10 seconds. A thin bar shows the time left, and hovering or focusing the row pauses the countdown so nobody is rushed.",
  "Partial failure reports per item: what was saved, what failed and why, a retry for the failed item, and an option to undo only the changes that went through.",
]

export function ConfirmActionPage() {
  const [state, setState] = React.useState<S>("high")

  const demo = (
    <AgentFrame title="Book the boiler service">
      {state === "low" ? (
        <>
          <UserMessage>Can the groceries come later on Thursday? I will be out until 5.</UserMessage>
          <AgentMessage>
            <AgentText>Sure. The 17:00 slot is free. Only your weekly order changes.</AgentText>
            <ConfirmAction
              key="low"
              title="Delivery moved"
              risk="low"
              reversibility="undo"
              items={[serviceItems[2]]}
              onApprove={async () => {
                await wait(700)
                return { delivery: { status: "done" } }
              }}
              onUndo={() => toast("Delivery moved back to 10:00")}
            />
          </AgentMessage>
        </>
      ) : (
        <>
          <UserMessage>Book the boiler service for next week and move anything that clashes.</UserMessage>
          <AgentMessage>
            <AgentText>
              Klee Heating has Thursday morning free. That clashes with your cleaning slot and the grocery delivery, so
              here is the full plan.
            </AgentText>
            <ConfirmAction
              key={state}
              title="Book the boiler service"
              risk="high"
              reversibility="undo"
              items={serviceItems}
              phase={state === "partial" ? "partial" : "proposed"}
              initialResults={state === "partial" ? partialResults : undefined}
              onApprove={async () => {
                await wait(1100)
                return allDone
              }}
              onRetry={async () => {
                await wait(900)
                return { status: "done" }
              }}
              onEdit={() => toast("Opens the plan for editing", { description: "Change times or remove items before approving." })}
              onUndo={() => toast("All changes reverted")}
            />
          </AgentMessage>
        </>
      )}
    </AgentFrame>
  )

  return (
    <ComponentPage
      name="ConfirmAction"
      purpose="Before the agent changes something, it shows exactly what will change, who it affects, and how to take it back."
      states={states}
      state={state}
      onStateChange={setState}
      demo={demo}
      details={details}
      research={confirmActionResearch}
      usage={usage}
    />
  )
}
