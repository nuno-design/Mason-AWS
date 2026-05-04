"use client"

import { type DemoApp } from "@/lib/data/apps"
import { getResourceMetrics, getResourceHealth, type MetricSnapshot } from "@/lib/data/mock-monitoring"
import { statusDotClass, statusLabel } from "@/lib/data/status-tokens"
import { MetricChart, MetricSparkline } from "@/components/metric-chart"
import { AnimatePresence, motion } from "framer-motion"
import { useEffect, useMemo, useState } from "react"
import { Button } from "@/components/ui/button"
import {
 Activity,
 ChevronRight,
 Container,
 Database,
 ExternalLink,
 Globe,
 HardDrive,
 MemoryStick,
 Network,
 RefreshCw,
 Shield,
 X,
 Zap,
} from "lucide-react"

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
 Activity, Container, Database, Globe, HardDrive, MemoryStick, Network, Shield, Zap,
}

/**
 * Pick the single most representative metric per resource type for the
 * dashboard sparkline. Per-resource detail charts live in the side panel.
 */
function pickHeadlineMetric(metrics: MetricSnapshot[] | undefined): MetricSnapshot | null {
 if (!metrics || metrics.length === 0) return null
 const preferred = ["CPU utilization", "Request rate", "Connections", "Active connections"]
 for (const label of preferred) {
 const m = metrics.find((x) => x.label === label)
 if (m) return m
 }
 return metrics[0]
}

const DEFAULT_PANEL_WIDTH = 552
const MIN_PANEL_WIDTH = 360

export function MonitoringTab({
 app,
 onOpenResource,
}: {
 app: DemoApp
 onOpenResource?: (resourceId: string) => void
}) {
 const resourceMetrics = useMemo(() => getResourceMetrics(app), [app])
 const resourceHealth = useMemo(() => getResourceHealth(app), [app])

 const monitorableResources = useMemo(
 () => app.resources.filter((r) => !!resourceMetrics[r.id]),
 [app.resources, resourceMetrics],
 )

 const [selectedId, setSelectedId] = useState<string | null>(null)
 const selectedResource = monitorableResources.find((r) => r.id === selectedId)
 const selectedHealth = resourceHealth.find((h) => h.resourceId === selectedId)
 const selectedMetrics = selectedId ? resourceMetrics[selectedId] : null
 const SelectedIcon = selectedResource ? iconMap[selectedResource.icon] ?? Database : null

 const [panelWidth, setPanelWidth] = useState(DEFAULT_PANEL_WIDTH)
 const [isResizing, setIsResizing] = useState(false)

 useEffect(() => {
 if (!isResizing) return
 function handleMouseMove(event: MouseEvent) {
 const maxWidth = Math.floor(window.innerWidth * 0.6)
 const nextWidth = window.innerWidth - event.clientX
 setPanelWidth(Math.min(Math.max(nextWidth, MIN_PANEL_WIDTH), maxWidth))
 }
 function handleMouseUp() { setIsResizing(false) }
 document.body.style.cursor = "col-resize"
 document.body.style.userSelect = "none"
 window.addEventListener("mousemove", handleMouseMove)
 window.addEventListener("mouseup", handleMouseUp)
 return () => {
 document.body.style.cursor = ""
 document.body.style.userSelect = ""
 window.removeEventListener("mousemove", handleMouseMove)
 window.removeEventListener("mouseup", handleMouseUp)
 }
 }, [isResizing])

 return (
 <div className="flex min-h-0 flex-1 overflow-hidden">
 {/* Main column — index table */}
 <div className="relative min-w-0 flex-1 overflow-y-auto">
 <motion.div
 className="mx-auto max-w-5xl px-8 pb-8 pt-10"
 initial={{ opacity: 0, y: 8 }}
 animate={{ opacity: 1, y: 0 }}
 transition={{ duration: 0.3, ease: "easeOut" }}
 >
 <div className="mb-6 flex items-center justify-between">
 <h1 className="text-xl font-normal tracking-tight">Monitoring</h1>
 <div className="flex items-center gap-3">
 <span className="text-sm text-muted-foreground">Last synced 2 min ago</span>
 <Button variant="secondary" size="sm">
 <RefreshCw className="size-4" />
 Sync
 </Button>
 </div>
 </div>

 <div className="overflow-hidden rounded-lg border border-border bg-card bg-clip-padding shadow-sm">
 <div className="grid grid-cols-[1.4fr_0.7fr_1.6fr_0.8fr_auto] items-center gap-4 border-b border-border p-2.5 text-[11px] uppercase tracking-wider text-muted-foreground">
 <span>Resource</span>
 <span>Status</span>
 <span>Headline metric</span>
 <span className="text-right">Uptime</span>
 <span className="w-4" />
 </div>

 {monitorableResources.length === 0 && (
 <div className="flex flex-col items-center gap-1.5 p-12">
 <Activity className="size-5 text-muted-foreground" strokeWidth={1.5} />
 <p className="text-sm text-muted-foreground">No monitorable resources</p>
 <p className="text-center text-sm text-muted-foreground/70">
 This app doesn&apos;t have any resources that expose metrics yet.
 </p>
 </div>
 )}

 {monitorableResources.map((r, i) => {
 const Icon = iconMap[r.icon] ?? Database
 const health = resourceHealth.find((h) => h.resourceId === r.id)
 const metric = pickHeadlineMetric(resourceMetrics[r.id])
 const isSelected = selectedId === r.id
 return (
 <motion.button
 key={r.id}
 type="button"
 onClick={() => setSelectedId(isSelected ? null : r.id)}
 className={`grid w-full grid-cols-[1.4fr_0.7fr_1.6fr_0.8fr_auto] cursor-pointer items-center gap-4 border-b border-border p-3 text-left transition-colors last:border-b-0 ${
 isSelected ? "bg-muted" : "hover:bg-muted"
 }`}
 initial={{ opacity: 0, y: 4 }}
 animate={{ opacity: 1, y: 0 }}
 transition={{ duration: 0.2, ease: "easeOut", delay: Math.min(i * 0.015, 0.25) }}
 >
 <div className="flex min-w-0 items-center gap-2.5">
 <div className="flex size-8 shrink-0 items-center justify-center rounded-md border border-border bg-card bg-clip-padding">
 <Icon className="size-4 text-primary" />
 </div>
 <div className="min-w-0">
 <p className="truncate text-sm">{r.name}</p>
 <p className="mt-0.5 truncate text-xs text-muted-foreground">{r.type}</p>
 </div>
 </div>
 <div className="flex items-center gap-1.5">
 <span className={`size-2 rounded-full ${statusDotClass(health?.status ?? "healthy")}`} />
 <span className="text-sm">{statusLabel(health?.status ?? "healthy")}</span>
 </div>
 <div className="grid grid-cols-[1fr_96px] items-center gap-3">
 {metric ? (
 <>
 <div className="flex min-w-0 flex-col">
 <span className="truncate text-[11px] uppercase tracking-wider text-muted-foreground">
 {metric.label}
 </span>
 <span className="text-sm tabular-nums">
 {metric.current}
 {metric.unit && <span className="text-muted-foreground"> {metric.unit}</span>}
 </span>
 </div>
 <MetricSparkline metric={metric} seedKey={r.id} />
 </>
 ) : (
 <>
 <span className="text-sm text-muted-foreground">—</span>
 <span />
 </>
 )}
 </div>
 <span className="text-right text-sm tabular-nums text-muted-foreground">
 {health?.uptime ?? "—"}
 </span>
 <ChevronRight className="size-4 text-muted-foreground" />
 </motion.button>
 )
 })}
 </div>
 </motion.div>
 </div>

 {/* Right panel — detail charts for the selected resource */}
 <AnimatePresence>
 {selectedResource && SelectedIcon && (
 <motion.aside
 key={selectedResource.id}
 initial={{ width: 0, opacity: 0 }}
 animate={{ width: panelWidth, opacity: 1 }}
 exit={{ width: 0, opacity: 0 }}
 transition={{ duration: 0.2, ease: [0.25, 0.1, 0.25, 1] }}
 className="sticky top-0 h-full shrink-0 overflow-hidden border-l border-border bg-background"
 >
 <button
 aria-label="Resize panel"
 onMouseDown={(event) => {
 event.preventDefault()
 setIsResizing(true)
 }}
 className="group absolute -left-1 top-0 z-10 h-full w-2 cursor-col-resize"
 >
 <span
 className={`absolute left-1/2 top-0 h-full w-px -translate-x-1/2 transition-colors ${
 isResizing ? "bg-foreground/50" : "bg-transparent group-hover:bg-foreground/30"
 }`}
 />
 </button>
 <div className="flex h-full flex-col" style={{ width: panelWidth }}>
 <div className="flex items-center justify-between gap-3 px-4 pb-3 pt-4">
 <div className="flex min-w-0 items-center gap-2.5">
 <div className="flex size-8 shrink-0 items-center justify-center rounded-md border border-border bg-card bg-clip-padding">
 <SelectedIcon className="size-4 text-primary" />
 </div>
 <div className="min-w-0">
 <h2 className="truncate text-base">{selectedResource.name}</h2>
 <div className="flex items-center gap-2 text-sm text-muted-foreground">
 <span className="truncate">{selectedResource.type}</span>
 <span className="size-1 rounded-full bg-muted-foreground/40" />
 <span className="inline-flex items-center gap-1">
 <span className={`size-1.5 rounded-full ${statusDotClass(selectedHealth?.status ?? "healthy")}`} />
 {statusLabel(selectedHealth?.status ?? "healthy")}
 </span>
 {selectedHealth && (
 <>
 <span className="size-1 rounded-full bg-muted-foreground/40" />
 <span className="tabular-nums">{selectedHealth.uptime}</span>
 </>
 )}
 </div>
 </div>
 </div>
 <div className="flex shrink-0 items-center gap-1">
 {onOpenResource && (
 <Button
 variant="ghost"
 size="icon-sm"
 onClick={() => onOpenResource(selectedResource.id)}
 aria-label="Open on canvas"
 title="Open on canvas"
 className="text-muted-foreground"
 >
 <ExternalLink />
 </Button>
 )}
 <Button
 variant="ghost"
 size="icon"
 onClick={() => setSelectedId(null)}
 aria-label="Close panel"
 className="text-muted-foreground"
 >
 <X className="size-5" />
 </Button>
 </div>
 </div>
 <div className="flex-1 overflow-y-auto px-4 pb-4">
 <div className="flex flex-col gap-2.5 pt-1">
 {selectedMetrics?.map((m, i) => (
 <MetricChart key={m.label} metric={m} index={i} seedKey={selectedResource.id} />
 ))}
 </div>
 </div>
 </div>
 </motion.aside>
 )}
 </AnimatePresence>
 </div>
 )
}
