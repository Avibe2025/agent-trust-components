import * as React from "react"
import { Check, Copy } from "lucide-react"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { Button } from "@/components/ui/button"

export interface ResearchNote {
  /** Publisher and title, as cited. */
  source: string
  url: string
  /** What the guidance says, paraphrased. */
  says: string
  /** The design move this component makes from it. */
  move: string
}

export interface StateOption<T extends string> {
  value: T
  label: string
  /** One line on what changes in this state. */
  note: string
}

interface ComponentPageProps<T extends string> {
  name: string
  purpose: string
  states: StateOption<T>[]
  state: T
  onStateChange: (s: T) => void
  demo: React.ReactNode
  details: string[]
  research: ResearchNote[]
  usage: string
}

export function ComponentPage<T extends string>({
  name,
  purpose,
  states,
  state,
  onStateChange,
  demo,
  details,
  research,
  usage,
}: ComponentPageProps<T>) {
  const current = states.find((s) => s.value === state)
  return (
    <article className="mx-auto max-w-[920px] space-y-14 px-6 py-12 sm:px-10">
      <header className="space-y-2">
        <p className="font-mono text-xs text-neutral-400">{`<${name} />`}</p>
        <h1 className="text-3xl font-semibold tracking-tight text-neutral-900">{splitName(name)}</h1>
        <p className="max-w-[60ch] text-base leading-7 text-neutral-500">{purpose}</p>
      </header>

      <section aria-label="Live demo" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <ToggleGroup
            type="single"
            value={state}
            onValueChange={(v) => v && onStateChange(v as T)}
            aria-label="Component state"
            spacing={0}
            className="rounded-lg bg-neutral-100 p-0.5"
          >
            {states.map((s) => (
              <ToggleGroupItem
                key={s.value}
                value={s.value}
                size="sm"
                className="h-7 rounded-md! border-0 px-3 text-[13px] text-neutral-500 data-[state=on]:bg-white data-[state=on]:text-neutral-900 data-[state=on]:shadow-[0_1px_2px_rgba(0,0,0,0.06)]"
              >
                {s.label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
          <p className="text-[13px] text-neutral-500" aria-live="polite">{current?.note}</p>
        </div>
        <div key={state} className="fade-in">{demo}</div>
      </section>

      <section aria-labelledby="details" className="grid gap-10 md:grid-cols-[200px_1fr]">
        <h2 id="details" className="text-sm font-medium text-neutral-900">Interaction details</h2>
        <ul className="space-y-2.5 text-sm leading-6 text-neutral-600">
          {details.map((d) => (
            <li key={d} className="flex gap-3">
              <span className="mt-2.5 size-1 shrink-0 rounded-full bg-neutral-300" aria-hidden />
              {d}
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="research" className="grid gap-10 md:grid-cols-[200px_1fr]">
        <h2 id="research" className="text-sm font-medium text-neutral-900">Research behind it</h2>
        <ol className="space-y-6">
          {research.map((r) => (
            <li key={r.source} className="space-y-1.5">
              <a
                href={r.url}
                target="_blank"
                rel="noreferrer"
                className="rounded-sm text-sm font-medium text-neutral-900 underline decoration-neutral-300 underline-offset-4 outline-none hover:decoration-brand focus-visible:ring-2 focus-visible:ring-ring"
              >
                {r.source}
              </a>
              <p className="text-sm leading-6 text-neutral-600">{r.says}</p>
              <p className="text-sm leading-6 text-neutral-900">
                <span className="text-brand-strong">Design move. </span>
                {r.move}
              </p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="usage" className="grid gap-10 md:grid-cols-[200px_1fr]">
        <h2 id="usage" className="text-sm font-medium text-neutral-900">Usage</h2>
        <CodeBlock code={usage} />
      </section>
    </article>
  )
}

function splitName(n: string) {
  return n.replace(/([a-z])([A-Z])/g, "$1 $2").replace(/^(\w)(.*)$/, (_, a, b) => a + b.toLowerCase())
}

export function CodeBlock({ code }: { code: string }) {
  const [copied, setCopied] = React.useState(false)
  return (
    <div className="relative min-w-0 rounded-xl border border-neutral-200 bg-neutral-50">
      <Button
        variant="ghost"
        size="icon-sm"
        className="absolute top-2 right-2 text-neutral-400"
        aria-label={copied ? "Copied" : "Copy code"}
        onClick={() => {
          navigator.clipboard?.writeText(code)
          setCopied(true)
          setTimeout(() => setCopied(false), 1500)
        }}
      >
        {copied ? <Check /> : <Copy />}
      </Button>
      <pre className="overflow-x-auto p-4 pr-12 font-mono text-[12.5px] leading-6 text-neutral-700">
        <code>{code}</code>
      </pre>
    </div>
  )
}
