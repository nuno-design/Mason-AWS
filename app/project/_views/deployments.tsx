"use client"

import { Badge } from "@/components/ui/badge"
import { type DemoApp } from "@/lib/data/apps"
import { getDeployments, type Deployment } from "@/lib/data/mock-deployments"
import { statusDotClass, statusLabel } from "@/lib/data/status-tokens"
import { AnimatePresence, motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { useEffect, useMemo, useState } from "react"
import { Boxes, ChevronRight, Clock, GitBranch, List, RefreshCw, Rocket, User, X } from "lucide-react"

function statusConfig(status: string) {
 return { dot: statusDotClass(status), label: statusLabel(status) }
}

const DEFAULT_PANEL_WIDTH = 552
const MIN_PANEL_WIDTH = 360

export function DeploymentsTab({
 app,
 extraDeployments = [],
}: {
 app: DemoApp
 extraDeployments?: Deployment[]
}) {
 const deployments = useMemo(() => [...extraDeployments, ...getDeployments(app)], [app, extraDeployments])
 const [selectedId, setSelectedId] = useState<string | null>(null)
 const selected = deployments.find((d) => d.id === selectedId)
 const selectedConfig = selected ? statusConfig(selected.status) : null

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
 {/* Main column — deployment list */}
 <div className="relative min-w-0 flex-1 overflow-y-auto">
 <motion.div
 className="mx-auto max-w-5xl px-8 pt-10 pb-6"
 initial={{ opacity: 0, y: 8 }}
 animate={{ opacity: 1, y: 0 }}
 transition={{ duration: 0.3, ease: "easeOut" }}
 >
 <div className="flex items-center justify-between">
 <h1 className="text-xl font-normal tracking-tight">Deployments</h1>
 <div className="flex items-center gap-4">
 <span className="text-sm text-muted-foreground">Last synced 2 min ago</span>
 <Button variant="secondary" size="sm">
 <RefreshCw className="size-4" />
 Sync
 </Button>
 </div>
 </div>
 </motion.div>

 <motion.div
 className="mx-auto max-w-5xl px-8 pb-8"
 initial={{ opacity: 0, y: 8 }}
 animate={{ opacity: 1, y: 0 }}
 transition={{ duration: 0.3, ease: "easeOut", delay: 0.1 }}
 >
 <div className="overflow-hidden rounded-lg border border-border bg-card bg-clip-padding shadow-sm">
 <div className="divide-y divide-border">
 {deployments.map((dep) => {
 const config = statusConfig(dep.status)
 const isSelected = selectedId === dep.id

 return (
 <button
 key={dep.id}
 className={`flex w-full cursor-pointer items-center gap-4 p-3.5 text-left transition-colors ${
 isSelected ? "bg-muted" : "hover:bg-muted"
 }`}
 onClick={() => setSelectedId(isSelected ? null : dep.id)}
 >
 <div className="min-w-0 flex-1">
 <div className="flex items-center gap-2">
 <span className="text-sm">{dep.version}</span>
 <code className="font-mono text-xs text-muted-foreground">{dep.commitHash}</code>
 </div>
 <p className="mt-0.5 truncate text-xs text-muted-foreground">{dep.commitMessage}</p>
 </div>
 <div className="flex shrink-0 items-center gap-2">
 <span className="text-sm text-muted-foreground">{dep.startedAt}</span>
 <Badge variant="outline" className="gap-1.5 text-xs">
 <GitBranch className="size-3" />
 {dep.branch}
 </Badge>
 <Badge variant="outline" className="gap-1.5 text-xs">
 <span className={`size-1.5 rounded-full ${config.dot}`} />
 {config.label}
 </Badge>
 </div>
 <ChevronRight className="size-5 shrink-0 text-muted-foreground" />
 </button>
 )
 })}
 </div>
 </div>
 </motion.div>
 </div>

 {/* Right panel — deployment details */}
 <AnimatePresence>
 {selected && selectedConfig && (
 <motion.aside
 key={selected.id}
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
 <Rocket className="size-4 text-primary" />
 </div>
 <div className="min-w-0">
 <div className="flex items-center gap-2">
 <h2 className="truncate text-base">{selected.version}</h2>
 <code className="font-mono text-xs text-muted-foreground">{selected.commitHash}</code>
 </div>
 <div className="flex items-center gap-2 text-sm text-muted-foreground">
 <span className="inline-flex items-center gap-1">
 <span className={`size-1.5 rounded-full ${selectedConfig.dot}`} />
 {selectedConfig.label}
 </span>
 <span className="size-1 rounded-full bg-muted-foreground/40" />
 <span className="inline-flex items-center gap-1">
 <GitBranch className="size-3" />
 {selected.branch}
 </span>
 <span className="size-1 rounded-full bg-muted-foreground/40" />
 <span>{selected.startedAt}</span>
 </div>
 </div>
 </div>
 <Button
 variant="ghost"
 size="icon"
 onClick={() => setSelectedId(null)}
 aria-label="Close panel"
 className="shrink-0 text-muted-foreground"
 >
 <X className="size-5" />
 </Button>
 </div>

 <div className="flex-1 overflow-y-auto px-4 pb-4">
 <p className="text-sm leading-relaxed text-foreground">{selected.commitMessage}</p>

 <div className="mt-5 divide-y divide-border">
 {[
 { icon: Clock, label: "Duration", value: selected.duration },
 { icon: User, label: "Trigger", value: selected.trigger },
 { icon: Boxes, label: "Resources affected", value: String(selected.resourcesAffected) },
 { icon: GitBranch, label: "Branch", value: selected.branch },
 ].map((row) => {
 const Icon = row.icon
 return (
 <div
 key={row.label}
 className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] items-center gap-3 py-2.5 text-sm"
 >
 <p className="flex items-center gap-1.5 text-muted-foreground">
 <Icon className="size-4 shrink-0" />
 {row.label}
 </p>
 <p className="truncate text-right">{row.value}</p>
 </div>
 )
 })}
 </div>

 <div className="mt-5">
 <span className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-muted-foreground">
 <List className="size-3" />
 Changelog
 </span>
 <ul className="mt-2 space-y-1.5">
 {selected.changelog.map((entry, i) => (
 <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
 <span className="mt-1.5 size-1 shrink-0 rounded-full bg-muted-foreground/50" />
 <span>{entry}</span>
 </li>
 ))}
 </ul>
 </div>
 </div>
 </div>
 </motion.aside>
 )}
 </AnimatePresence>
 </div>
 )
}
