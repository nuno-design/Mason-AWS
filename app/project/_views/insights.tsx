"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { SegmentedControl } from "@/components/ui/segmented-control"
import { InlineTabs } from "@/components/ui/inline-tabs"
import { type DemoApp } from "@/lib/data/apps"
import { getInsights } from "@/lib/data/mock-insights"
import { motion } from "framer-motion"
import { useMemo, useState } from "react"
import {
 Activity,
 CheckCircle2,
 CircleDollarSign,
 Container,
 Database,
 Gauge,
 GitCompareArrows,
 Globe,
 HardDrive,
 MemoryStick,
 Network,
 RefreshCw,
 Shield,
 Wrench,
 X,
 Zap,
} from "lucide-react"

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
 Activity, Container, Database, Globe, HardDrive, MemoryStick, Network, Shield, Zap,
}

type CategoryFilter = "all" | "security" | "cost" | "reliability" | "performance" | "drift"
type StatusFilter = "all" | "open" | "resolved" | "dismissed"

function categoryIcon(cat: string) {
 switch (cat) {
 case "security": return Shield
 case "cost": return CircleDollarSign
 case "reliability": return Activity
 case "performance": return Gauge
 case "drift": return GitCompareArrows
 default: return Zap
 }
}

function categoryLabel(cat: string) {
 switch (cat) {
 case "security": return "Security"
 case "cost": return "Cost"
 case "reliability": return "Reliability"
 case "performance": return "Performance"
 case "drift": return "Drift"
 default: return cat
 }
}

function severityLabel(sev: string) {
 switch (sev) {
 case "critical": return "Critical"
 case "warning": return "Warning"
 case "optimization": return "Optimization"
 default: return "Info"
 }
}

function severityDotClass(sev: string) {
 switch (sev) {
 case "critical": return "bg-muted-foreground/40"
 case "warning": return "bg-muted-foreground/50"
 case "optimization": return "bg-foreground/50"
 default: return "bg-muted-foreground"
 }
}

export function InsightsTab({ app }: { app: DemoApp }) {
 const insights = useMemo(() => getInsights(app), [app])
 const [activeCategory, setActiveCategory] = useState<CategoryFilter>("all")
 const [activeStatus, setActiveStatus] = useState<StatusFilter>("open")

 const openCount = insights.filter((i) => i.status === "open").length
 const resolvedCount = insights.filter((i) => i.status === "resolved").length

 const filtered = useMemo(() => {
 return insights.filter((i) => {
 if (activeCategory !== "all" && i.category !== activeCategory) return false
 if (activeStatus !== "all" && i.status !== activeStatus) return false
 return true
 })
 }, [insights, activeCategory, activeStatus])

 const categoryCounts = useMemo(() => {
 const counts: Record<string, number> = {}
 for (const i of insights) {
 counts[i.category] = (counts[i.category] ?? 0) + 1
 }
 return counts
 }, [insights])

 return (
 <div className="relative flex-1 overflow-y-auto">
 <motion.div
 className="mx-auto max-w-5xl px-8 pb-8 pt-10"
 initial={{ opacity: 0, y: 8 }}
 animate={{ opacity: 1, y: 0 }}
 transition={{ duration: 0.3, ease: "easeOut" }}
 >
 <div className="flex flex-wrap items-center justify-between gap-3">
 <h1 className="min-w-0 text-xl font-normal tracking-tight">Insights</h1>
 <div className="flex flex-wrap items-center gap-2">
 <span className="text-sm text-muted-foreground">Last synced 2 min ago</span>
 <Button variant="secondary" size="sm">
 <RefreshCw className="size-4" />
 Sync
 </Button>
 <SegmentedControl
 layoutId="insights-status-indicator"
 value={activeStatus}
 onChange={(v) => setActiveStatus(v as StatusFilter)}
 options={[
 { value: "open", label: "Open" },
 { value: "resolved", label: "Resolved" },
 ]}
 />
 </div>
 </div>

 {/* Category filter */}
 <div className="mt-4">
 <InlineTabs
 layoutId="insights-tab-indicator"
 padding="comfortable"
 value={activeCategory}
 onValueChange={(v) => setActiveCategory(v as CategoryFilter)}
 items={(["all", "security", "cost", "reliability", "performance", "drift"] as CategoryFilter[]).map(
 (cat) => ({
 value: cat,
 label: cat === "all" ? "All" : categoryLabel(cat),
 icon: cat === "all" ? Zap : categoryIcon(cat),
 }),
 )}
 />
 </div>

 {/* Insights list */}
 <div className="mt-6 overflow-hidden rounded-lg border border-border bg-card bg-clip-padding shadow-sm">
 <div className="divide-y divide-border">
 {filtered.map((insight, i) => {
 const CatIcon = categoryIcon(insight.category)
 const isResolved = insight.status === "resolved"
 return (
 <motion.div
 key={insight.id}
 className={`flex items-center gap-4 p-3.5 ${isResolved ? "opacity-50" : ""}`}
 initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}
 transition={{ duration: 0.25, ease: "easeOut", delay: i * 0.04 }}
 >
 <div className="min-w-0 flex-1">
 <span className="text-sm">{insight.title}</span>
 <p className="mt-0.5 text-xs text-muted-foreground">{insight.description}</p>
 </div>
 <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">
 <Badge variant="outline" className="gap-1.5 text-xs">
 <CatIcon className="size-3" />
 {categoryLabel(insight.category)}
 </Badge>
 {isResolved ? (
 <Badge variant="outline" className="gap-1.5 text-xs">
 <CheckCircle2 className="size-4 text-foreground" />
 Resolved
 </Badge>
 ) : (
 <Button variant="secondary" size="xs">
 <Wrench className="size-3" />
 {insight.action === "No action needed" ? "Dismiss" : "Fix"}
 </Button>
 )}
 </div>
 </motion.div>
 )
 })}
 {filtered.length === 0 && (
 <div className="flex flex-col items-center justify-center gap-1.5 py-12">
 <CheckCircle2 className="size-8 text-muted-foreground/50" />
 <p className="text-sm text-muted-foreground">No insights match the current filters</p>
 </div>
 )}
 </div>
 </div>
 </motion.div>
 </div>
 )
}
