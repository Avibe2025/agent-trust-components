# Agent trust components

Four React components for the moments where users decide whether to trust an AI agent: when it answers, when it acts, when it is out of its depth, and when it remembers. Each one turns published guidance from Google PAIR, Microsoft HAX, Anthropic and OpenAI into a working interface.

![SourceAttribution and a Saved to memory notice in a session with Nook, a fictional home admin assistant](docs/images/overview.png)

**Live demo:** https://avibe2025.github.io/agent-trust-components/

## The problem

Users rarely decide to trust an agent all at once. They decide in small moments: is this answer backed by something, what exactly will this action change, what happens when the agent cannot help, and what does it keep about me. Each moment needs an interface that makes the agent's work visible and keeps the user in control.

## The four moments

### 1. When it answers: `SourceAttribution`

Every statement carries its own numbered marker, and the answer says plainly when nothing backs it.

![Source attribution: a grounded answer with three numbered sources](docs/images/source-attribution.png)

- A source card opens on hover and on keyboard focus, with the supporting line highlighted in the excerpt.
- Unsupported sentences get a quiet dotted underline, so they ask for a second look without making the whole answer feel wrong. With no sources at all, the agent says it answered from general knowledge and offers to search the user's own documents.
- Staleness is computed from the source date (older than two years by default), not set by hand.

Grounded in: PAIR Explainability + Trust, HAX G2 and G11, Anthropic's Building effective agents.

### 2. When it acts: `ConfirmAction`

Before the agent changes anything, it shows exactly what will change, who else it affects, and how to take it back.

![Confirm action: three calendar changes, one shared with Alex, with before and after values](docs/images/confirm-action.png)

- A scope line counts the impact before any button is pressed: "3 changes, 1 shared with Alex". Reversibility is stated in plain words up front.
- Two levels of risk: a one-click inline row for small changes, and a full preview with before and after values for larger ones. When another user is affected, Approve stays disabled until the user ticks "I know Alex will be notified about this".
- After approval, Undo stays available for 10 seconds, and the countdown pauses on hover and focus so the user is never rushed. A partial failure can be retried item by item.

Grounded in: HAX G8 and G9, PAIR Feedback + Control, Anthropic's Building effective agents.

### 3. When it is out of its depth: `Handover`

The agent says where its limit is in one sentence, shows what it already checked, and hands over to a human with context the user controls.

![Handover: an out-of-scope legal question passed to the Nook Home team](docs/images/handover.png)

- Out-of-scope requests name the boundary ("a legal question") instead of a generic refusal. Low confidence shows the best guess in a dashed box, labelled as unconfirmed.
- "What I checked" lists each step and what it found, so neither the user nor the human expert repeats the work.
- The summary sent to the human is editable, and the card states what is shared: only this summary and the documents named in it.

Grounded in: PAIR Errors + Graceful Failure, HAX G1 and G10, Anthropic's Building effective agents.

### 4. When it remembers: `MemoryReview` and `MemorySavedNotice`

Users see what the agent remembers, where each memory came from, and can correct, remove or pause it.

![Memory review: memories grouped with their origin, and a Saved to memory notice in the chat](docs/images/memory-review.png)

- A "Saved to memory" notice appears in the chat at the moment of saving, with View and Undo.
- Each memory shows the conversation and date it came from, and can be edited in place. Delete comes with an 8 second undo.
- One switch, "Remember new things", pauses saving while keeping existing memories visible. "Forget everything" sits behind a confirmation that says what stays.

Grounded in: OpenAI memory controls, Anthropic's Claude memory, HAX G12, G13 and G17, PAIR Feedback + Control.

## The demo product

All four components run inside Nook, a fictional home admin assistant helping Sam, who shares a flat in Berlin with Alex, sort out a clicking boiler, so the four read as one product.

## Run locally

```bash
npm install
npm run dev     # http://127.0.0.1:5180
npm run build   # type check and production build
```

Stack: React 19, TypeScript, Vite, Tailwind CSS v4, shadcn/ui (Radix), lucide icons, Geist.

Each component has typed props, keyboard support and visible focus, and a gallery page with a state switcher, interaction details, research notes and a usage snippet.

```
src/
  components/trust/   the four components
  pages/              gallery pages, one per component plus the overview
  data/nook.ts        demo data for Nook
  content/research.ts research notes behind each component
```

## Sources

- Google PAIR, People + AI Guidebook: Explainability + Trust, Feedback + Control, Errors + Graceful Failure. https://pair.withgoogle.com/guidebook/
- Amershi et al., Guidelines for Human-AI Interaction, CHI 2019 (Microsoft HAX). https://www.microsoft.com/en-us/haxtoolkit/ai-guidelines/
- Anthropic, Building effective agents, December 2024. https://www.anthropic.com/engineering/building-effective-agents
- Anthropic, Claude memory, 2025. https://www.anthropic.com/news/memory
- OpenAI, Memory and new controls for ChatGPT, February 2024. https://openai.com/index/memory-and-new-controls-for-chatgpt/

---

Designed and built by [Aviad Cohen](https://aviadcohen.design).

## License

MIT. See [LICENSE](LICENSE).
