"use client"

import { Badge } from "@/components/ui/badge"
import { getDaviApps } from "@/lib/data/apps"
import { DRIFT_ITEMS } from "@/lib/data/account-mock"
import { PageHeader } from "./_page-header"
import { motion } from "framer-motion"
import {
 ArrowUpDown,
 ChevronRight,
 GitCompareArrows,
 Loader2,
} from "lucide-react"
import { useRouter } from "next/navigation"
import { useMemo, useState } from "react"

type SortKey = "resources" | "cost"
type SortDir = "asc" | "desc"

const lastDeployByApp: Record<string, string> = {
 "main-api": "48 min ago",
 "data-pipeline": "yesterday",
 "marketing-site": "3 days ago",
 "internal-tools": "5 days ago",
 "shared-infra": "2 weeks ago",
}

export function AppsTab() {
 const router = useRouter()
 const apps = getDaviApps()
 const [sortKey, setSortKey] = useState<SortKey>("resources")
 const [sortDir, setSortDir] = useState<SortDir>("desc")

 const rows = useMemo(() => {
 const augmented = apps.map((a) => ({
 app: a,
 driftCount: DRIFT_ITEMS.filter((d) => d.appId === a.id).length,
 }))
 augmented.sort((x, y) => {
 const dir = sortDir === "asc" ? 1 : -1
 switch (sortKey) {
 case "resources":
 return (x.app.resources.length - y.app.resources.length) * dir
 case "cost":
 return (x.app.monthlyCost - y.app.monthlyCost) * dir
 }
 })
 return augmented
 }, [apps, sortKey, sortDir])

 function toggleSort(key: SortKey) {
 if (sortKey === key) setSortDir(sortDir === "asc" ? "desc" : "asc")
 else {
 setSortKey(key)
 setSortDir("desc")
 }
 }

 return (
 <div className="relative flex-1 overflow-y-auto">
 <motion.div
 className="mx-auto max-w-5xl px-8 pb-12 pt-10"
 initial={{ opacity: 0, y: 8 }}
 animate={{ opacity: 1, y: 0 }}
 transition={{ duration: 0.3, ease: "easeOut" }}
 >
 <PageHeader title="Apps" count={apps.length} />

 <div className="overflow-hidden rounded-lg border border-border bg-card bg-clip-padding shadow-sm">
 <div className="grid grid-cols-[1.4fr_0.7fr_0.7fr_0.7fr_0.5fr_auto] items-center gap-4 border-b border-border p-2.5 text-[11px] uppercase tracking-wider text-muted-foreground">
 <span>App</span>
 <SortHeader label="Resources" sorted={sortKey === "resources"} dir={sortDir} onClick={() => toggleSort("resources")} className="justify-end" />
 <SortHeader label="Monthly cost" sorted={sortKey === "cost"} dir={sortDir} onClick={() => toggleSort("cost")} className="justify-end" />
 <span className="pl-[1.625rem]">Drift</span>
 <span>Last deploy</span>
 <span className="text-right">View</span>
 </div>
 <div className="divide-y divide-border">
 {rows.map((row, i) => {
 return (
 <motion.button
 key={row.app.id}
 onClick={() => router.push(`/project?app=${row.app.id}`)}
 className="group grid w-full grid-cols-[1.4fr_0.7fr_0.7fr_0.7fr_0.5fr_auto] items-center gap-4 p-3 text-left text-sm transition-colors hover:bg-muted/30"
 initial={{ opacity: 0, y: 4 }}
 animate={{ opacity: 1, y: 0 }}
 transition={{ duration: 0.25, ease: "easeOut", delay: i * 0.04 }}
 >
 <div className="min-w-0">
 <div className="flex items-center gap-2">
 <span>{row.app.name}</span>
 {row.app.isStillMapping && (
 <span className="inline-flex items-center gap-1 text-sm text-muted-foreground">
 <Loader2 className="size-3 animate-spin" />
 Mapping
 </span>
 )}
 </div>
 <p className="mt-0.5 truncate text-xs text-muted-foreground">{row.app.description}</p>
 </div>
 <span className="text-right text-sm tabular-nums text-muted-foreground">{row.app.resources.length}</span>
 <span className="text-right text-sm tabular-nums">${row.app.monthlyCost.toLocaleString()}</span>
 <div className="flex pl-4">
 {row.driftCount > 0 ? (
 <Badge variant="outline" className="gap-1.5 text-xs">
 <span className="size-1.5 rounded-full bg-orange-500" />
 {row.driftCount}
 </Badge>
 ) : (
 <span className="text-sm text-muted-foreground">—</span>
 )}
 </div>
 <span className="text-sm text-muted-foreground">{lastDeployByApp[row.app.id] ?? "—"}</span>
 <ChevronRight className="size-5 shrink-0 text-muted-foreground" />
 </motion.button>
 )
 })}
 </div>
 </div>

 </motion.div>
 </div>
 )
}

function SortHeader({
 label,
 sorted,
 dir,
 onClick,
 className,
}: {
 label: string
 sorted: boolean
 dir: SortDir
 onClick: () => void
 className?: string
}) {
 return (
 <button
 type="button"
 onClick={onClick}
 className={`group/sort flex items-center gap-1 text-[11px] uppercase tracking-wider text-muted-foreground transition-colors hover:text-foreground ${className ?? ""}`}
 >
 {label}
 <ArrowUpDown className="size-3 text-muted-foreground transition-colors group-hover/sort:text-foreground" />
 <span className="sr-only">{sorted ? `sorted ${dir}` : "sortable"}</span>
 </button>
 )
}
