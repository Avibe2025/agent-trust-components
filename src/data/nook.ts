/**
 * Demo data for "Nook", a fictional home-admin assistant for a shared household.
 * Sam and Alex share a flat in Berlin. Nook can read their household documents,
 * manage the shared calendar and remember preferences.
 */
import type { Source, Claim } from "@/components/trust/SourceAttribution"
import type { ActionItem } from "@/components/trust/ConfirmAction"
import type { Attempt } from "@/components/trust/Handover"
import type { Memory } from "@/components/trust/MemoryReview"

export const product = {
  name: "Nook",
  tagline: "Home admin assistant",
  user: { name: "Sam", initials: "S" },
  partner: "Alex",
}

export const boilerSources: Source[] = [
  {
    id: "manual",
    title: "HeatLine 24 user manual, section 6: Noises",
    domain: "Household documents",
    kind: "document",
    excerpt:
      "A short clicking sound when the burner starts is normal and comes from the ignition. If clicking continues without the burner lighting, switch the appliance off and contact a qualified technician.",
    highlight: "A short clicking sound when the burner starts is normal",
    date: "2025-11-20",
  },
  {
    id: "invoice",
    title: "Boiler service invoice, Klee Heating",
    domain: "Household documents",
    kind: "record",
    excerpt:
      "Annual service completed. Burner cleaned, ignition electrode replaced, flue gas check passed. Next service recommended within 12 months.",
    highlight: "Next service recommended within 12 months",
    date: "2025-03-14",
  },
  {
    id: "building",
    title: "Building notice: heating checks",
    domain: "Email from building management",
    kind: "email",
    excerpt:
      "Tenants are asked to book the yearly boiler check before the end of the heating season and to share the report with the building office.",
    highlight: "book the yearly boiler check before the end of the heating season",
    date: "2026-09-30",
  },
]

export const boilerClaims: Claim[] = [
  {
    text: "A short click when the burner starts is normal, it comes from the ignition.",
    sources: ["manual"],
  },
  {
    text: "If it keeps clicking and the heating does not come on, switch it off and call a technician.",
    sources: ["manual"],
  },
  {
    text: "Your last service was on 14 March 2025, so the next one is due by March 2026, which means it is overdue now.",
    sources: ["invoice"],
  },
  {
    text: "Your building asks tenants to book the yearly check and share the report with the building office.",
    sources: ["building"],
  },
]

/** Same answer, but one claim has no backing source. */
export const boilerClaimsPartial: Claim[] = [
  boilerClaims[0],
  boilerClaims[2],
  {
    text: "Clicking that gets louder over a few weeks often points to a worn ignition electrode.",
    unsupported: true,
  },
]

export const generalKnowledgeClaims: Claim[] = [
  {
    text: "Many gas boilers make a short click when they ignite, which is usually normal.",
  },
  {
    text: "Most manufacturers recommend a service once a year.",
  },
  {
    text: "I could not find your boiler manual or service records, so this is general guidance, not specific to your boiler.",
  },
]

export const serviceItems: ActionItem[] = [
  {
    id: "service",
    kind: "create",
    title: "Boiler service, Klee Heating",
    detail: "Thu 18 Dec, 09:00 to 11:00",
    changes: [
      { field: "Calendar", after: "Home (shared)" },
      { field: "Reminder", after: "Day before, 18:00" },
    ],
    sharedWith: ["Alex"],
  },
  {
    id: "cleaning",
    kind: "update",
    title: "Cleaning: bathroom and kitchen",
    detail: "Your slot in the cleaning rota",
    changes: [{ field: "When", before: "Thu 18 Dec, 09:00", after: "Fri 19 Dec, 09:00" }],
  },
  {
    id: "delivery",
    kind: "update",
    title: "Grocery delivery window",
    detail: "Weekly order",
    changes: [{ field: "When", before: "Thu 18 Dec, 10:00 to 11:00", after: "Thu 18 Dec, 17:00 to 18:00" }],
  },
]

export const leaseAttempts: Attempt[] = [
  {
    label: "Read your lease",
    detail: "Section 7, Maintenance: names heating but does not say who pays for yearly service.",
    outcome: "partial",
  },
  {
    label: "Searched emails from the landlord",
    detail: "No message about boiler costs in the last two years.",
    outcome: "nothing",
  },
  {
    label: "Checked the building notice",
    detail: "Asks tenants to book the check. Does not mention cost.",
    outcome: "partial",
  },
]

export const leaseSummary =
  "Sam is asking whether the landlord or the tenants pay for the yearly boiler service. Lease section 7 mentions heating maintenance but no cost split. The building notice asks tenants to book the check. A service is booked for Thu 18 Dec with Klee Heating. Sam would like to know what to tell the landlord."

export const homeTeam = {
  name: "Dana",
  initials: "D",
  team: "Nook Home team",
  role: "Tenancy specialist",
  expectedReply: "Usually replies within 2 hours, Mon to Fri, 09:00 to 18:00",
}

export const memories: Memory[] = [
  {
    id: "m1",
    group: "preferences",
    text: "Prefers appointments in the morning, before 11:00.",
    source: { conversation: "Booking the window cleaner", date: "2026-10-02" },
  },
  {
    id: "m2",
    group: "preferences",
    text: "Wants a reminder the evening before any visit to the flat.",
    source: { conversation: "Chimney sweep visit", date: "2026-09-11" },
  },
  {
    id: "m3",
    group: "about",
    text: "Shares the flat and the Home calendar with Alex.",
    source: { conversation: "Setting up Nook", date: "2026-06-20" },
  },
  {
    id: "m4",
    group: "about",
    text: "Boiler is a HeatLine 24, serviced yearly by Klee Heating.",
    source: { conversation: "Boiler clicking noise", date: "2026-12-08" },
  },
  {
    id: "m5",
    group: "about",
    text: "Works from home on Thursdays.",
    source: { conversation: "Planning the cleaning rota", date: "2026-07-14" },
  },
  {
    id: "m6",
    group: "tasks",
    text: "Send the boiler service report to the building office after 18 Dec.",
    source: { conversation: "Boiler clicking noise", date: "2026-12-08" },
  },
  {
    id: "m7",
    group: "tasks",
    text: "Find a place for the bikes before the courtyard works start in February.",
    source: { conversation: "Monthly home check-in", date: "2026-11-03" },
  },
]

/** Same answer, but the building notice Nook found is an old one. */
export const boilerSourcesStale: Source[] = boilerSources.map((s) =>
  s.id === "building"
    ? {
        ...s,
        title: "Building notice: heating checks",
        excerpt:
          "Tenants are asked to book the yearly boiler check with the building's contracted firm and to share the report with the caretaker.",
        highlight: "book the yearly boiler check with the building's contracted firm",
        date: "2021-10-04",
      }
    : s,
)

export const boilerClaimsStale: Claim[] = [
  boilerClaims[2],
  {
    text: "Your building asks tenants to use its contracted heating firm for the yearly check.",
    sources: ["building"],
  },
]

/** Fixed date so the demo reads the same on any day. */
export const DEMO_NOW = new Date("2026-12-08T10:00:00")

/** Simulated network delay for demo actions. */
export const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))
