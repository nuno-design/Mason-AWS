"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { FilterCheckRow, FilterGroup, FilterPopover, toggleSet } from "@/components/filter-popover"
import { Input } from "@/components/ui/input"
import { type DemoApp } from "@/lib/data/apps"
import { getLogEntries, type LogLevel } from "@/lib/data/mock-logs"
import { useExtraLogs } from "@/lib/data/extra-activity"
import { motion } from "framer-motion"
import { RefreshCw, Search, Terminal } from "lucide-react"
import { useMemo, useState } from "react"

function levelBadgeClass(level: LogLevel) {
 switch (level) {
 case "error":
 return "text-muted-foreground border-muted-foreground/30"
 case "warn":
 return "text-muted-foreground border-muted-foreground/30"
 case "debug":
 return "text-muted-foreground border-border"
 default:
 return "text-foreground border-border"
 }
}

export function LogsTab({ app }: { app: DemoApp }) {
 const baseLogs = useMemo(() => getLogEntries(app), [app])
 const extras = useExtraLogs(app.id)
 const logEntries = useMemo(() => [...extras, ...baseLogs], [extras, baseLogs])
 const sources = useMemo(() => Array.from(new Set(logEntries.map((l) => l.source))), [logEntries])
 const [sourceSet, setSourceSet] = useState<Set<string>>(new Set())
 const [levelSet, setLevelSet] = useState<Set<LogLevel>>(new Set())
 const [search, setSearch] = useState("")

 const filtered = useMemo(() => {
 return logEntries.filter((entry) => {
 if (sourceSet.size > 0 && !sourceSet.has(entry.source)) return false
 if (levelSet.size > 0 && !levelSet.has(entry.level)) return false
 if (search && !entry.message.toLowerCase().includes(search.toLowerCase())) return false
 return true
 })
 }, [sourceSet, levelSet, search, logEntries])

 const activeCount = sourceSet.size + levelSet.size

 return (
 <div className="relative flex-1 overflow-y-auto">
 {/* Header */}
 <motion.div
 className="mx-auto max-w-5xl px-8 pt-10 pb-4"
 initial={{ opacity: 0, y: 8 }}
 animate={{ opacity: 1, y: 0 }}
 transition={{ duration: 0.3, ease: "easeOut" }}
 >
 <div className="flex items-center justify-between">
 <h1 className="text-xl font-normal tracking-tight">Logs</h1>
 <div className="flex items-center gap-2">
 <span className="text-sm text-muted-foreground">Last synced 2 min ago</span>
 <Button variant="secondary" size="sm">
 <RefreshCw className="size-4" />
 Sync
 </Button>
 <FilterPopover
 activeCount={activeCount}
 onClear={() => {
 setSourceSet(new Set())
 setLevelSet(new Set())
 }}
 >
 <FilterGroup label="Source">
 {sources.map((s) => (
 <FilterCheckRow
 key={s}
 checked={sourceSet.has(s)}
 onChange={(v) => setSourceSet(toggleSet(sourceSet, s, v))}
 label={s}
 />
 ))}
 </FilterGroup>
 <FilterGroup label="Level">
 {(["info", "warn", "error", "debug"] as LogLevel[]).map((l) => (
 <FilterCheckRow
 key={l}
 checked={levelSet.has(l)}
 onChange={(v) => setLevelSet(toggleSet(levelSet, l, v))}
 label={l}
 />
 ))}
 </FilterGroup>
 </FilterPopover>
 </div>
 </div>

 {/* Search */}
 <div className="mt-6 flex items-center gap-2">
 <div className="relative w-64">
 <Search className="absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
 <Input
 placeholder="Search logs..."
 value={search}
 onChange={(e) => setSearch(e.target.value)}
 className="w-full pl-8"
 />
 </div>
 </div>
 </motion.div>

 {/* Log entries */}
 <motion.div
 className="mx-auto max-w-5xl px-8 pb-8"
 initial={{ opacity: 0, y: 8 }}
 animate={{ opacity: 1, y: 0 }}
 transition={{ duration: 0.3, ease: "easeOut", delay: 0.1 }}
 >
 <div className="rounded-lg border border-border bg-card bg-clip-padding shadow-sm">
 <div className="font-mono text-xs">
 {filtered.map((entry, i) => (
 <motion.div key={entry.id} className="flex items-baseline gap-3 p-2 hover:bg-muted"
 initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}
 transition={{ duration: 0.25, ease: "easeOut", delay: i * 0.03 }}
 >
 <span className="shrink-0 text-muted-foreground tabular-nums">{entry.timestamp}</span>
 <Badge variant="outline" className={`shrink-0 font-mono text-xs p-0.5 ${levelBadgeClass(entry.level)}`}>
 {entry.level.padEnd(5)}
 </Badge>
 <span className="w-32 shrink-0 truncate text-muted-foreground">{entry.source}</span>
 <span className="text-foreground">{entry.message}</span>
 </motion.div>
 ))}
 </div>
 {filtered.length === 0 && (
 <div className="flex flex-col items-center justify-center gap-1.5 py-16 font-sans">
 <Terminal className="size-8 text-muted-foreground/50" />
 <p className="text-sm text-muted-foreground">No log entries match</p>
 <p className="text-xs text-muted-foreground/70">Try adjusting your filters or search query.</p>
 </div>
 )}
 </div>
 </motion.div>
 </div>
 )
}
