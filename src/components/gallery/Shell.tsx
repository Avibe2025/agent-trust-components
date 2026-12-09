import { NavLink, Outlet, useLocation } from "react-router-dom"
import { useEffect } from "react"
import { cn } from "@/lib/utils"

const nav = [
  { to: "/", label: "Overview", end: true },
  { to: "/source-attribution", label: "Source attribution" },
  { to: "/confirm-action", label: "Confirm action" },
  { to: "/handover", label: "Handover" },
  { to: "/memory-review", label: "Memory review" },
]

export function Shell() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])

  return (
    <div className="min-h-svh bg-white text-neutral-900 md:grid md:grid-cols-[232px_1fr]">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-white focus:px-3 focus:py-2 focus:text-sm focus:ring-2 focus:ring-ring"
      >
        Skip to content
      </a>
      <aside className="border-b border-neutral-100 md:sticky md:top-0 md:h-svh md:border-r md:border-b-0">
        <div className="flex items-center gap-2 px-5 pt-6 pb-4 md:pb-8">
          <span className="size-2 rounded-full bg-brand" aria-hidden />
          <span className="text-sm font-medium">Agent trust components</span>
        </div>
        <nav aria-label="Components" className="flex gap-1 overflow-x-auto px-3 pb-3 md:flex-col md:gap-0.5 md:pb-0">
          {nav.map((n, i) => (
            <div key={n.to} className="contents">
              {i === 1 && <p className="hidden px-2.5 pt-5 pb-1.5 text-xs text-neutral-400 md:block">Components</p>}
              <NavLink
                to={n.to}
                end={n.end}
                className={({ isActive }) =>
                  cn(
                    "shrink-0 rounded-md px-2.5 py-1.5 text-sm outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring",
                    isActive ? "bg-neutral-100 font-medium text-neutral-900" : "text-neutral-500 hover:text-neutral-900",
                  )
                }
              >
                {n.label}
              </NavLink>
            </div>
          ))}
        </nav>
        <p className="hidden px-5 pt-10 text-xs leading-5 text-neutral-400 md:block">
          React, TypeScript, Tailwind, shadcn/ui.
        </p>
      </aside>
      <main id="main" className="min-w-0">
        <Outlet />
      </main>
    </div>
  )
}
