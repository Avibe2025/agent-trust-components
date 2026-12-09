import * as React from "react"
import { toast } from "sonner"
import { ComponentPage, type StateOption } from "@/components/gallery/ComponentPage"
import { AgentFrame, AgentMessage, AgentText, UserMessage } from "@/components/gallery/AgentFrame"
import { SettingsFrame } from "@/components/gallery/SettingsFrame"
import { MemoryReview, MemorySavedNotice } from "@/components/trust"
import { memories } from "@/data/nook"
import { memoryResearch } from "@/content/research"

type S = "populated" | "empty" | "paused"

const states: StateOption<S>[] = [
  { value: "populated", label: "Populated", note: "Seven memories in three groups, each with its origin." },
  { value: "empty", label: "Empty", note: "Explains what memory is for before there is any." },
  { value: "paused", label: "Memory paused", note: "Existing memories stay, nothing new is saved." },
]

const usage = `import { MemoryReview, MemorySavedNotice } from "@/components/trust"

// In the conversation, right after the agent saves something
<MemorySavedNotice
  text="Boiler is serviced yearly by Klee Heating"
  onView={() => openMemory({ focus: memory.id })}
  onUndo={() => api.memory.delete(memory.id)}
/>

// In settings
<MemoryReview
  agentName="Nook"
  defaultMemories={memories}            // { id, group, text, source: { conversation, date } }
  defaultPaused={user.memoryPaused}
  onChange={(next) => api.memory.sync(next)}
  onPausedChange={(paused) => api.memory.setPaused(paused)}
  onOpenConversation={(id) => router.push(\`/c/\${id}\`)}
/>`

const details = [
  "The in-chat notice is one quiet line, not a toast that disappears. It stays in the transcript, so users can see later when and why something was saved.",
  "View opens the memory screen with the new item briefly tinted. Undo removes it on the spot and the line says so.",
  "Groups are named by what they do for the user (preferences, facts, ongoing tasks), not by how they are stored.",
  "Every memory links back to the conversation it came from, with a date. Users can judge whether it still holds.",
  "Edit happens in place. Enter saves, Escape cancels, focus returns to the row. Row actions show on hover and always on keyboard focus.",
  "Delete is instant with an undo bar for 8 seconds. 'Forget everything' asks once, says what stays (conversations and documents), and can still be undone right after.",
  "Pausing is a switch, and its description changes to say exactly what pausing does and does not do.",
]

export function MemoryReviewPage() {
  const [state, setState] = React.useState<S>("populated")
  const [focusId, setFocusId] = React.useState<string>()

  const demo = (
    <div className="space-y-4">
      <AgentFrame>
        <UserMessage>Klee Heating did the service last March, they come every year.</UserMessage>
        <AgentMessage>
          <AgentText>Got it. I will suggest Klee Heating first when the next service is due.</AgentText>
          {state === "paused" ? (
            <p className="text-[13px] text-neutral-400">Memory is paused, so this was not saved.</p>
          ) : (
            <MemorySavedNotice
              key={state}
              text="Boiler is a HeatLine 24, serviced yearly by Klee Heating."
              onView={() => {
                setFocusId(undefined)
                requestAnimationFrame(() => setFocusId("m4"))
                document.getElementById("memory-settings")?.scrollIntoView({ behavior: "smooth", block: "start" })
              }}
              onUndo={() => toast("Removed from memory")}
            />
          )}
        </AgentMessage>
      </AgentFrame>
      <SettingsFrame id="memory-settings" section="Memory">
        <MemoryReview
          key={state}
          defaultMemories={state === "empty" ? [] : memories}
          defaultPaused={state === "paused"}
          focusId={focusId}
          onOpenConversation={(c) => toast(`Opens "${c}"`)}
        />
      </SettingsFrame>
    </div>
  )

  return (
    <ComponentPage
      name="MemoryReview"
      purpose="Lets users see, correct and remove what the agent remembers about them, and pause it."
      states={states}
      state={state}
      onStateChange={(s) => {
        setFocusId(undefined)
        setState(s)
      }}
      demo={demo}
      details={details}
      research={memoryResearch}
      usage={usage}
    />
  )
}
