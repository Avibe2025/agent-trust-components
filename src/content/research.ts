import type { ResearchNote } from "@/components/gallery/ComponentPage"

/**
 * Research notes are paraphrased, not quoted. Each pairs one piece of published
 * guidance with the design move the component makes from it.
 */
const PAIR = "https://pair.withgoogle.com/chapter"
const HAX = "https://www.microsoft.com/en-us/haxtoolkit/ai-guidelines/"
const AGENTS = "https://www.anthropic.com/engineering/building-effective-agents"

export const sourceAttributionResearch: ResearchNote[] = [
  {
    source: "Google PAIR, People + AI Guidebook: Explainability + Trust",
    url: `${PAIR}/explainability-trust/`,
    says: "Users need to calibrate trust, not maximize it. Showing which data an output came from helps them judge when to rely on it and when to check.",
    move: "Every statement carries its own marker, and statements without support are marked differently instead of blending in.",
  },
  {
    source: "Microsoft HAX Guidelines (Amershi et al., CHI 2019): G11 Make clear why the system did what it did",
    url: HAX,
    says: "Give users access to an explanation of why the system behaved as it did.",
    move: "The hover and focus card shows the exact passage behind a claim, with the supporting line highlighted.",
  },
  {
    source: "Microsoft HAX Guidelines: G2 Make clear how well the system can do what it can do",
    url: HAX,
    says: "Help users understand how often the system may make mistakes.",
    move: "When nothing backs an answer, the agent says it is general knowledge up front and offers to search the user's own documents.",
  },
  {
    source: "Anthropic, Building effective agents (Dec 2024)",
    url: AGENTS,
    says: "Agents should gain ground truth from their environment at each step, such as tool results, rather than rely on the model alone.",
    move: "Sources are the agent's tool results, so the card shows where each one lives (a document, an email, a record) and when it was written.",
  },
]

export const confirmActionResearch: ResearchNote[] = [
  {
    source: "Microsoft HAX Guidelines: G8 Support efficient dismissal",
    url: HAX,
    says: "Make it easy to dismiss or ignore AI services the user did not want.",
    move: "Nothing changes until the user approves. Cancel and Skip are one click and report that nothing was changed.",
  },
  {
    source: "Microsoft HAX Guidelines: G9 Support efficient correction",
    url: HAX,
    says: "Make it easy to edit, refine or recover when the system is wrong.",
    move: "Edit sits next to Approve, Undo stays available after the change, and a partial failure can be retried item by item.",
  },
  {
    source: "Anthropic, Building effective agents (Dec 2024)",
    url: AGENTS,
    says: "Agents can pause for human feedback at checkpoints. Their autonomy brings higher costs and the risk of compounding errors, so guardrails matter.",
    move: "Two levels: a one-click inline row for low-risk changes, and a full preview with before and after values plus an explicit acknowledgement when other users are affected.",
  },
  {
    source: "Google PAIR, People + AI Guidebook: Feedback + Control",
    url: `${PAIR}/feedback-controls/`,
    says: "Users should keep control over what the system does on their behalf, with clear ways to opt out or reverse.",
    move: "Reversibility is stated before approval in plain words, not discovered after the fact.",
  },
]

export const handoverResearch: ResearchNote[] = [
  {
    source: "Google PAIR, People + AI Guidebook: Errors + Graceful Failure",
    url: `${PAIR}/errors-failing/`,
    says: "When the system cannot help, give users a path forward, including handing control to a person.",
    move: "The agent stops, says why in one sentence, and offers a named team with an expected reply time.",
  },
  {
    source: "Microsoft HAX Guidelines: G10 Scope services when in doubt",
    url: HAX,
    says: "When uncertain about the user's goal, the system should narrow what it does or ask, rather than guess.",
    move: "Low confidence shows the best guess in a dashed box, clearly labelled as unconfirmed, next to the handover.",
  },
  {
    source: "Anthropic, Building effective agents (Dec 2024)",
    url: AGENTS,
    says: "Agents should show their planning steps for transparency and may stop to ask for help when they hit blockers.",
    move: "'What I checked' lists each step and what it found, so the user and the human expert do not repeat the work.",
  },
  {
    source: "Microsoft HAX Guidelines: G1 Make clear what the system can do",
    url: HAX,
    says: "Help users understand what the system is capable of doing.",
    move: "Out-of-scope requests name the boundary (legal advice on the lease) instead of a generic refusal.",
  },
]

export const memoryResearch: ResearchNote[] = [
  {
    source: "OpenAI, Memory and new controls for ChatGPT (Feb 2024)",
    url: "https://openai.com/index/memory-and-new-controls-for-chatgpt/",
    says: "Users can see what ChatGPT remembers, delete single memories, clear all of them, and turn memory off. A notice appears in the chat when memory is updated.",
    move: "The inline 'Saved to memory' notice with View and Undo, and a review screen with per-item delete and a global switch.",
  },
  {
    source: "Anthropic, Claude memory (2025)",
    url: "https://www.anthropic.com/news/memory",
    says: "Claude's memory can be viewed and edited by the user, turned off in settings, and skipped for a conversation with incognito chats.",
    move: "Memories are editable in place, and pausing memory keeps existing items visible while stopping new saves.",
  },
  {
    source: "Microsoft HAX Guidelines: G17 Provide global controls",
    url: HAX,
    says: "Let users globally customise what the system monitors and how it behaves.",
    move: "One switch at the top: Remember new things. Its description changes to say exactly what pausing does.",
  },
  {
    source: "Microsoft HAX Guidelines: G12 Remember recent interactions, G13 Learn from user behavior",
    url: HAX,
    says: "Keep short-term memory so users can refer back to it, and personalise the experience by learning from their actions over time.",
    move: "Each memory shows the conversation and date it came from, so users can judge whether it still holds.",
  },
  {
    source: "Google PAIR, People + AI Guidebook: Feedback + Control",
    url: `${PAIR}/feedback-controls/`,
    says: "Give users ways to correct and remove what the system has learned about them.",
    move: "Delete with an 8 second undo, and 'Forget everything' behind a confirmation that says what stays.",
  },
]
