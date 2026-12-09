import { HashRouter, Route, Routes } from "react-router-dom"
import { Toaster } from "@/components/ui/sonner"
import { TooltipProvider } from "@/components/ui/tooltip"
import { Shell } from "@/components/gallery/Shell"
import { OverviewPage } from "@/pages/OverviewPage"
import { SourceAttributionPage } from "@/pages/SourceAttributionPage"
import { ConfirmActionPage } from "@/pages/ConfirmActionPage"
import { HandoverPage } from "@/pages/HandoverPage"
import { MemoryReviewPage } from "@/pages/MemoryReviewPage"

export default function App() {
  return (
    <TooltipProvider delayDuration={200}>
      <HashRouter>
        <Routes>
          <Route element={<Shell />}>
            <Route index element={<OverviewPage />} />
            <Route path="source-attribution" element={<SourceAttributionPage />} />
            <Route path="confirm-action" element={<ConfirmActionPage />} />
            <Route path="handover" element={<HandoverPage />} />
            <Route path="memory-review" element={<MemoryReviewPage />} />
            <Route path="*" element={<OverviewPage />} />
          </Route>
        </Routes>
      </HashRouter>
      <Toaster position="bottom-right" />
    </TooltipProvider>
  )
}
