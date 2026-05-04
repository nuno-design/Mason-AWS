"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
 Collapsible,
 CollapsibleContent,
 CollapsibleTrigger,
} from "@/components/ui/collapsible"
import { DRIFT_ITEMS, type DriftItem } from "@/lib/data/account-mock"
import { getDaviApps } from "@/lib/data/apps"
import { FilterCheckRow, FilterGroup, FilterPopover, toggleSet } from "@/components/filter-popover"
import { PageHeader } from "./_page-header"
import { motion } from "framer-motion"
import {
 Check,
 ChevronDown,
 GitCompareArrows,
 Repeat,
 Tag,
 Wrench,
} from "lucide-react"
import { useMemo, useState } from "react"

type DriftType = "config" | "tag" | "replaced"

const driftTypeIcon: Record<DriftItem["driftType"], React.ComponentType<{ className?: string }>> = {
 config: GitCompareArrows,
 tag: Tag,
 replaced: Repeat,
}

export function DriftTab() {
 const apps = getDaviApps()
 const [appSet, setAppSet] = useState<Set<string>>(new Set())
 const [typeSet, setTypeSet] = useState<Set<DriftType>>(new Set())

 const filtered = useMemo(() => {
 return DRIFT_ITEMS.filter((d) => {
 if (appSet.size > 0 && !appSet.has(d.appId)) return false
 if (typeSet.size > 0 && !typeSet.has(d.driftType)) return false
 return true
 })
 }, [appSet, typeSet])

 const groupedByApp = useMemo(() => {
 const map = new Map<string, DriftItem[]>()
 for (const item of filtered) {
 if (!map.has(item.appId)) map.set(item.appId, [])
 map.get(item.appId)!.push(item)
 }
 return Array.from(map.entries())
 }, [filtered])

 const activeCount = appSet.size + typeSet.size

 return (
 <div className="relative flex-1 overflow-y-auto">
 <motion.div
 className="mx-auto max-w-5xl px-8 pb-12 pt-10"
 initial={{ opacity: 0, y: 8 }}
 animate={{ opacity: 1, y: 0 }}
 transition={{ duration: 0.3, ease: "easeOut" }}
 >
 <PageHeader
 title="Drift"
 count={DRIFT_ITEMS.length}
 right={
 <FilterPopover
 activeCount={activeCount}
 onClear={() => {
 setAppSet(new Set())
 setTypeSet(new Set())
 }}
 >
 <FilterGroup label="App">
 {apps.map((a) => (
 <FilterCheckRow
 key={a.id}
 checked={appSet.has(a.id)}
 onChange={(v) => setAppSet(toggleSet(appSet, a.id, v))}
 label={a.name}
 />
 ))}
 </FilterGroup>
 <FilterGroup label="Type">
 {(Object.keys(driftTypeIcon) as DriftType[]).map((t) => {
 const Icon = driftTypeIcon[t]
 return (
 <FilterCheckRow
 key={t}
 checked={typeSet.has(t)}
 onChange={(v) => setTypeSet(toggleSet(typeSet, t, v))}
 leading={<Icon className="size-3.5 text-muted-foreground" />}
 label={<span className="capitalize">{t}</span>}
 />
 )
 })}
 </FilterGroup>
 </FilterPopover>
 }
 />

 {filtered.length === 0 ? (
 <div className="rounded-lg border border-border bg-card bg-clip-padding shadow-sm p-10 text-center text-sm text-muted-foreground">
 No drift matches these filters.
 </div>
 ) : (
 <div className="space-y-6">
 {groupedByApp.map(([appId, items]) => {
 const app = apps.find((a) => a.id === appId)
 if (!app) return null
 return (
 <div key={appId} className="space-y-2">
 <div className="flex items-center gap-2 px-1">
 <span className="text-sm">{app.name}</span>
 <Badge variant="outline" className="text-xs">
 {items.length} drifted
 </Badge>
 </div>
 <div className="divide-y divide-border rounded-lg border border-border bg-card bg-clip-padding shadow-sm">
 {items.map((item) => (
 <DriftRow key={item.id} item={item} />
 ))}
 </div>
 </div>
 )
 })}
 </div>
 )}
 </motion.div>
 </div>
 )
}

function FilterField({ label, children }: { label: string; children: React.ReactNode }) {
 return (
 <div className="flex flex-col gap-1.5">
 <label className="text-[11px] uppercase tracking-wider text-muted-foreground">
 {label}
 </label>
 {children}
 </div>
 )
}

function DriftRow({ item }: { item: DriftItem }) {
 const [open, setOpen] = useState(false)
 const TypeIcon = driftTypeIcon[item.driftType]

 return (
 <Collapsible open={open} onOpenChange={setOpen}>
 <CollapsibleTrigger className="grid w-full grid-cols-[auto_1fr_auto_auto_auto] items-center gap-3 p-3 text-left text-sm transition-colors hover:bg-muted/30">
 <div className="flex size-8 shrink-0 items-center justify-center rounded-md border border-border bg-card bg-clip-padding">
 <TypeIcon className="size-4 text-primary" />
 </div>
 <div className="min-w-0">
 <div className="flex items-center gap-2">
 <span>{item.resourceName}</span>
 <span className="text-sm text-muted-foreground">· {item.resourceType}</span>
 </div>
 <p className="mt-0.5 truncate text-xs text-muted-foreground">{item.summary}</p>
 </div>
 <Badge variant="outline" className="gap-1.5 text-xs capitalize">
 <TypeIcon className="size-3" />
 {item.driftType}
 </Badge>
 <span className="text-sm tabular-nums text-muted-foreground">{item.detectedAt}</span>
 <ChevronDown className={`size-3.5 text-muted-foreground transition-transform ${open ? "" : "-rotate-90"}`} />
 </CollapsibleTrigger>
 <CollapsibleContent>
 <div className="border-t border-border bg-muted/10 p-3">
 <div className="overflow-hidden rounded-lg border border-border shadow-sm font-mono text-xs">
 <div className="flex items-start gap-2 border-l-2 border-red-500/60 bg-red-500/10 p-1.5 text-red-700 dark:text-red-200">
 <span className="select-none text-red-600 dark:text-red-400">−</span>
 <span className="break-all">{item.before}</span>
 </div>
 <div className="flex items-start gap-2 border-l-2 border-emerald-500/60 bg-emerald-500/10 p-1.5 text-emerald-700 dark:text-emerald-200">
 <span className="select-none text-emerald-600 dark:text-emerald-400">+</span>
 <span className="break-all">{item.after}</span>
 </div>
 </div>
 <div className="mt-3 flex items-center gap-2">
 <Button variant="secondary" size="xs">
 <Wrench className="size-3" />
 Reconcile
 </Button>
 <Button variant="secondary" size="xs">
 <Check className="size-4" />
 Accept drift
 </Button>
 </div>
 </div>
 </CollapsibleContent>
 </Collapsible>
 )
}

