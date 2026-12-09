import * as React from "react"
import { BookOpen, Clock, FileText, Globe, Mail, ReceiptText, Search } from "lucide-react"
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export type SourceKind = "web" | "document" | "email" | "record"

export interface Source {
  id: string
  title: string
  /** Where it lives: a domain, or a label like "Household documents". */
  domain: string
  kind?: SourceKind
  url?: string
  excerpt: string
  /** Substring of the excerpt that supports the claim. Highlighted in the card. */
  highlight?: string
  /** ISO date the source was written or last updated. */
  date: string
}

export interface Claim {
  text: string
  /** Source ids that back this claim. */
  sources?: string[]
  /** True when the agent could not find support for this claim. */
  unsupported?: boolean
}

export interface SourceAttributionProps {
  claims: Claim[]
  sources: Source[]
  /** Sources older than this many days are labelled as possibly out of date. */
  staleAfterDays?: number
  /** Reference date for staleness. Defaults to today. */
  now?: Date
  /** Offered when the answer has no sources. */
  onSearchSources?: () => void
  className?: string
}

const kindIcon: Record<SourceKind, React.ElementType> = {
  web: Globe,
  document: FileText,
  email: Mail,
  record: ReceiptText,
}

const fmt = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" })

function ageInDays(iso: string, now: Date) {
  return Math.floor((now.getTime() - new Date(iso).getTime()) / 86_400_000)
}

function ageLabel(days: number) {
  if (days < 60) return `${days} days ago`
  const months = Math.round(days / 30)
  if (months < 24) return `${months} months ago`
  return `${Math.floor(days / 365)} years ago`
}

/**
 * An agent answer where every statement shows what backs it.
 * Status is derived from the data: grounded, partly grounded, or general knowledge.
 */
export function SourceAttribution({
  claims,
  sources,
  staleAfterDays = 730,
  now = new Date(),
  onSearchSources,
  className,
}: SourceAttributionProps) {
  const listId = React.useId()
  const [flashId, setFlashId] = React.useState<string | null>(null)

  // Number sources in order of first citation, like a reference list.
  const order = React.useMemo(() => {
    const ids: string[] = []
    claims.forEach((c) => c.sources?.forEach((s) => !ids.includes(s) && ids.push(s)))
    return ids
  }, [claims])
  const byId = React.useMemo(() => new Map(sources.map((s) => [s.id, s])), [sources])
  const cited = order.map((id) => byId.get(id)).filter(Boolean) as Source[]

  const unsupportedCount = claims.filter((c) => c.unsupported).length
  const status: "grounded" | "partial" | "none" =
    cited.length === 0 ? "none" : unsupportedCount > 0 ? "partial" : "grounded"
  const staleIds = new Set(cited.filter((s) => ageInDays(s.date, now) > staleAfterDays).map((s) => s.id))

  const reveal = (id: string) => {
    document.getElementById(`${listId}-${id}`)?.scrollIntoView({ block: "nearest", behavior: "smooth" })
    setFlashId(null)
    requestAnimationFrame(() => setFlashId(id))
  }

  return (
    <div className={cn("space-y-4 text-[15px] leading-7 text-neutral-800", className)}>
      {status === "none" && (
        <div className="flex items-start gap-3 rounded-lg border border-neutral-200 px-3.5 py-3 text-sm leading-6 text-neutral-600">
          <BookOpen className="mt-1 size-4 shrink-0 text-neutral-400" aria-hidden />
          <div className="flex-1">
            <p className="font-medium text-neutral-800">Answered from general knowledge</p>
            <p>No household documents or web pages were used for this answer.</p>
          </div>
          {onSearchSources && (
            <Button variant="outline" size="sm" onClick={onSearchSources}>
              <Search /> Search my documents
            </Button>
          )}
        </div>
      )}

      <p>
        {claims.map((claim, i) => (
          <React.Fragment key={i}>
            {claim.unsupported ? (
              <Tooltip>
                <TooltipTrigger asChild>
                  <span
                    tabIndex={0}
                    className="rounded-sm underline decoration-neutral-300 decoration-dotted decoration-1 underline-offset-[5px] outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
                    aria-describedby={`${listId}-unsupported`}
                  >
                    {claim.text}
                  </span>
                </TooltipTrigger>
                <TooltipContent side="top">No source found for this sentence</TooltipContent>
              </Tooltip>
            ) : (
              claim.text
            )}
            {claim.sources?.map((sid) => {
              const src = byId.get(sid)
              if (!src) return null
              return (
                <CitationMarker
                  key={sid}
                  n={order.indexOf(sid) + 1}
                  source={src}
                  stale={staleIds.has(sid)}
                  now={now}
                  onActivate={() => reveal(sid)}
                />
              )
            })}
            {i < claims.length - 1 ? " " : ""}
          </React.Fragment>
        ))}
      </p>

      {status === "partial" && (
        <p id={`${listId}-unsupported`} className="text-sm text-neutral-500">
          {claims.length - unsupportedCount} of {claims.length} statements are backed by your documents. The
          dotted one is general knowledge, so check it before you rely on it.
        </p>
      )}

      {cited.length > 0 && (
        <section aria-label="Sources" className="border-t border-neutral-100 pt-3">
          <h4 className="mb-1.5 text-xs font-medium text-neutral-500">Sources</h4>
          <ol className="space-y-0.5">
            {cited.map((s, i) => {
              const Icon = kindIcon[s.kind ?? "web"]
              const stale = staleIds.has(s.id)
              return (
                <li
                  key={s.id}
                  id={`${listId}-${s.id}`}
                  className={cn("-mx-2 flex items-center gap-2.5 rounded-md px-2 py-1 text-sm", flashId === s.id && "flash")}
                  onAnimationEnd={() => setFlashId(null)}
                >
                  <span className="w-4 text-right text-xs tabular-nums text-neutral-400">{i + 1}</span>
                  <Icon className="size-3.5 shrink-0 text-neutral-400" aria-hidden />
                  <span className="truncate text-neutral-800">{s.title}</span>
                  <span className="shrink-0 text-neutral-400">{s.domain}</span>
                  {stale && (
                    <span className="ml-auto flex shrink-0 items-center gap-1 text-xs text-neutral-500">
                      <Clock className="size-3" aria-hidden /> {ageLabel(ageInDays(s.date, now))}
                    </span>
                  )}
                </li>
              )
            })}
          </ol>
        </section>
      )}
    </div>
  )
}

interface CitationMarkerProps {
  n: number
  source: Source
  stale: boolean
  now: Date
  onActivate: () => void
}

/** Numbered marker. Opens its card on hover and on keyboard focus; Enter jumps to the list. */
export function CitationMarker({ n, source, stale, now, onActivate }: CitationMarkerProps) {
  const [open, setOpen] = React.useState(false)
  const Icon = kindIcon[source.kind ?? "web"]
  const parts = source.highlight ? source.excerpt.split(source.highlight) : [source.excerpt]

  return (
    <HoverCard open={open} onOpenChange={setOpen} openDelay={120} closeDelay={80}>
      <HoverCardTrigger asChild>
        <button
          type="button"
          onFocus={() => setOpen(true)}
          onBlur={() => setOpen(false)}
          onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
          onClick={onActivate}
          aria-label={`Source ${n}: ${source.title}, ${source.domain}${stale ? ", may be out of date" : ""}`}
          className={cn(
            "relative -top-px mx-0.5 inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-[5px] px-1 align-middle text-[11px] font-medium tabular-nums transition-colors outline-none",
            "bg-neutral-100 text-neutral-600 hover:bg-brand-soft hover:text-brand-strong focus-visible:ring-2 focus-visible:ring-ring",
            open && "bg-brand-soft text-brand-strong",
          )}
        >
          {n}
        </button>
      </HoverCardTrigger>
      <HoverCardContent side="top" align="start" className="w-80 p-0">
        <div className="space-y-2 p-3.5">
          <div className="flex items-center gap-1.5 text-xs text-neutral-500">
            <Icon className="size-3.5" aria-hidden />
            <span>{source.domain}</span>
            <span aria-hidden>·</span>
            <time dateTime={source.date}>{fmt.format(new Date(source.date))}</time>
          </div>
          <p className="text-sm font-medium leading-5 text-neutral-900">{source.title}</p>
          <blockquote className="border-l-2 border-neutral-200 pl-2.5 text-[13px] leading-5 text-neutral-600">
            {parts.length === 2 ? (
              <>
                {parts[0]}
                <mark className="rounded-sm bg-brand-soft px-0.5 text-neutral-900">{source.highlight}</mark>
                {parts[1]}
              </>
            ) : (
              source.excerpt
            )}
          </blockquote>
        </div>
        {stale && (
          <div className="flex items-center gap-1.5 border-t border-neutral-100 px-3.5 py-2 text-xs text-neutral-500">
            <Clock className="size-3" aria-hidden />
            Written {ageLabel(ageInDays(source.date, now))}. This may be out of date.
          </div>
        )}
      </HoverCardContent>
    </HoverCard>
  )
}
