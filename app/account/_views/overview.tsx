"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { useCountUp } from "@/hooks/use-count-up"
import { getDaviApps } from "@/lib/data/apps"
import {
 ACCOUNT_META,
 ACTIVITY_EVENTS,
 AWS_HEALTH_EVENTS,
 COMPLIANCE_FINDINGS,
 DRIFT_ITEMS,
 ORPHANS,
 ORPHANS_TOTAL_COUNT,
 ORPHANS_TOTAL_RECLAIMABLE,
 PERFORMANCE_FINDINGS,
 RELIABILITY_FINDINGS,
 SERVICE_QUOTAS,
} from "@/lib/data/account-mock"
import {
 MOCK_COST_FINDINGS,
 MOCK_SCAN_REGIONS_FOUND,
 MOCK_SCAN_REGIONS_TOTAL,
 MOCK_SCAN_SAVINGS_POTENTIAL,
 MOCK_SCAN_SECURITY_FINDINGS,
 MOCK_SCAN_TOTAL,
 MOCK_SCAN_TOTAL_MONTHLY_COST,
 MOCK_SECURITY_FINDINGS,
} from "@/lib/data/connect-mock"
import { motion } from "framer-motion"
import {
 Activity,
 AppWindow,
 ArrowRight,
 Box,
 CheckCircle2,
 ChevronRight,
 CircleDollarSign,
 Clock,
 Cloud,
 Gauge,
 GitCompareArrows,
 Loader2,
 RefreshCw,
 Rocket,
 Shield,
 ShieldCheck,
 Sparkles,
 TrendingDown,
 TriangleAlert,
 UserPlus,
 Wrench,
 Zap,
} from "lucide-react"
import { useRouter } from "next/navigation"

function compactCurrency(n: number) {
 if (n >= 1000) return `$${(n / 1000).toFixed(n >= 10000 ? 0 : 1)}k`
 return `$${n}`
}

const eventIcon: Record<string, React.ComponentType<{ className?: string }>> = {
 "drift.detected": GitCompareArrows,
 "drift.reconciled": Wrench,
 "scan.completed": Sparkles,
 "deploy.succeeded": Rocket,
 "deploy.failed": TriangleAlert,
 "settings.changed": Wrench,
 "iam.user_invited": UserPlus,
 "iam.access_granted": ShieldCheck,
 "account.connected": Cloud,
}

export function OverviewTab({ onNavigate }: { onNavigate?: (tab: string) => void }) {
 const router = useRouter()
 const apps = getDaviApps()
 const topInsights = [
 ...MOCK_SECURITY_FINDINGS.map((f) => ({ ...f, category: "security" as const })),
 ...MOCK_COST_FINDINGS.map((f) => ({ ...f, category: "cost" as const })),
 ...RELIABILITY_FINDINGS.map((f) => ({ ...f, category: "reliability" as const })),
 ...PERFORMANCE_FINDINGS.map((f) => ({ ...f, category: "performance" as const })),
 ...COMPLIANCE_FINDINGS.map((f) => ({ ...f, category: "compliance" as const })),
 ]
 .sort((a, b) =>
 a.severity === b.severity ? 0 : a.severity === "high" ? -1 : b.severity === "high" ? 1 : a.severity === "medium" ? -1 : 1,
 )
 .slice(0, 5)

 const driftByApp = apps
 .map((a) => ({ app: a, items: DRIFT_ITEMS.filter((d) => d.appId === a.id) }))
 .filter((g) => g.items.length > 0)

 const quotasNearLimit = SERVICE_QUOTAS.filter((q) => q.used / q.limit >= 0.8)

 return (
 <div className="relative flex-1 overflow-y-auto">
 <motion.div
 className="mx-auto max-w-5xl px-8 pb-12 pt-10"
 initial={{ opacity: 0, y: 8 }}
 animate={{ opacity: 1, y: 0 }}
 transition={{ duration: 0.3, ease: "easeOut" }}
 >
 {/* Header */}
 <div className="mb-7 flex items-start justify-between">
 <div>
 <div className="flex items-center gap-2.5">
 <h1 className="text-xl font-normal tracking-tight">{ACCOUNT_META.alias}</h1>
 <Badge variant="outline" className="gap-1.5 text-xs">
 <span className="size-1.5 rounded-full bg-emerald-500" />
 Connected
 </Badge>
 </div>
 <p className="mt-1.5 text-sm text-muted-foreground tabular-nums">
 AWS account {ACCOUNT_META.accountId} · {ACCOUNT_META.region} · {ACCOUNT_META.trustScope}
 </p>
 </div>
 <div className="flex items-center gap-3">
 <span className="text-sm text-muted-foreground">Last scan {ACCOUNT_META.lastScanAt}</span>
 <Button variant="secondary" size="sm">
 <RefreshCw className="size-4" />
 Sync now
 </Button>
 </div>
 </div>

 {/* Hero stat strip */}
 <div className="mb-3 grid grid-cols-3 gap-3">
 <StatTile icon={Box} value={MOCK_SCAN_TOTAL} label="Resources" sub={`${MOCK_SCAN_REGIONS_FOUND}/${MOCK_SCAN_REGIONS_TOTAL} regions`} />
 <StatTile
 icon={GitCompareArrows}
 value={DRIFT_ITEMS.length}
 label="Resources drifted"
 sub={`${driftByApp.length} apps affected`}
 onClick={() => onNavigate?.("drift")}
 />
 <StatTile
 icon={Sparkles}
 value={ORPHANS_TOTAL_COUNT}
 label="Orphaned resources"
 sub={`${compactCurrency(ORPHANS_TOTAL_RECLAIMABLE)}/mo reclaimable`}
 onClick={() => onNavigate?.("insights")}
 />
 </div>
 <div className="mb-7 grid grid-cols-3 gap-3">
 <StatTile icon={CircleDollarSign} value={MOCK_SCAN_TOTAL_MONTHLY_COST} prefix="$" label="Monthly spend" sub="Estimated, last 30d" />
 <StatTile icon={TrendingDown} value={MOCK_SCAN_SAVINGS_POTENTIAL} prefix="$" label="Savings potential" sub="From cost insights" />
 <StatTile icon={Shield} value={MOCK_SCAN_SECURITY_FINDINGS} label="Security findings" sub="Open" />
 </div>

 {/* Apps in this account */}
 <Card>
 <CardHeader
 icon={AppWindow}
 label="Apps in this account"
 right={
 <button
 onClick={() => onNavigate?.("apps")}
 className="flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
 >
 View all
 <ArrowRight className="size-3" />
 </button>
 }
 />
 <div className="divide-y divide-border">
 {apps.map((app, i) => {
 const driftCount = DRIFT_ITEMS.filter((d) => d.appId === app.id).length
 return (
 <motion.button
 key={app.id}
 onClick={() => router.push(`/project?app=${app.id}`)}
 className="group grid w-full grid-cols-[1fr_auto_auto_auto_auto] items-center gap-4 p-3 text-left text-sm transition-colors hover:bg-muted/30"
 initial={{ opacity: 0, y: 4 }}
 animate={{ opacity: 1, y: 0 }}
 transition={{ duration: 0.25, ease: "easeOut", delay: i * 0.04 }}
 >
 <div className="min-w-0">
 <div className="flex items-center gap-2">
 <span>{app.name}</span>
 {app.isStillMapping && (
 <span className="inline-flex items-center gap-1 text-sm text-muted-foreground">
 <Loader2 className="size-3 animate-spin" />
 Mapping
 </span>
 )}
 </div>
 <p className="mt-0.5 truncate text-xs text-muted-foreground">{app.description}</p>
 </div>
 <span className="text-sm tabular-nums text-muted-foreground">
 {app.resources.length} resources
 </span>
 <span className="text-sm tabular-nums text-muted-foreground">
 ${app.monthlyCost.toLocaleString()}/mo
 </span>
 {driftCount > 0 ? (
 <Badge variant="outline" className="gap-1.5 text-xs">
 <span className="size-1.5 rounded-full bg-orange-500" />
 {driftCount} drifted
 </Badge>
 ) : (
 <Badge variant="outline" className="gap-1.5 text-xs">
 <CheckCircle2 className="size-3 text-foreground" />
 In sync
 </Badge>
 )}
 <ChevronRight className="size-5 shrink-0 text-muted-foreground" />
 </motion.button>
 )
 })}
 </div>
 </Card>

 <div className="mt-3 grid grid-cols-2 gap-3">
 {/* Drift summary */}
 <Card>
 <CardHeader
 icon={GitCompareArrows}
 label="Drift detection"
 right={
 <button
 onClick={() => onNavigate?.("drift")}
 className="flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
 >
 View all
 <ArrowRight className="size-3" />
 </button>
 }
 badge={
 <Badge variant="outline" className="gap-1.5 text-xs">
 <span className="size-1.5 rounded-full bg-orange-500" />
 {DRIFT_ITEMS.length} drifted
 </Badge>
 }
 />
 <div className="divide-y divide-border">
 {driftByApp.map((g) => (
 <div key={g.app.id} className="flex items-center justify-between p-2.5 text-sm">
 <div className="flex items-center gap-2">
 <span>{g.app.name}</span>
 <span className="text-sm text-muted-foreground">· {g.items.length} resource{g.items.length === 1 ? "" : "s"}</span>
 </div>
 <Button
 variant="secondary"
 size="xs"
 onClick={() => onNavigate?.("drift")}
 >
 Review
 </Button>
 </div>
 ))}
 </div>
 <div className="border-t border-border p-3">
 <Button variant="secondary" size="sm">
 <Wrench className="size-3" />
 Reconcile all
 </Button>
 </div>
 </Card>

 {/* Hygiene & orphans */}
 <Card>
 <CardHeader
 icon={Sparkles}
 label="Hygiene & orphans"
 right={
 <button
 onClick={() => onNavigate?.("insights")}
 className="flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
 >
 View all
 <ArrowRight className="size-3" />
 </button>
 }
 badge={
 <span className="text-sm tabular-nums text-muted-foreground">
 {compactCurrency(ORPHANS_TOTAL_RECLAIMABLE)}/mo reclaimable
 </span>
 }
 />
 <div className="divide-y divide-border">
 {ORPHANS.slice(0, 5).map((o) => (
 <div key={o.id} className="flex items-center justify-between p-2.5 text-sm">
 <span className="truncate">{o.label}</span>
 <div className="flex items-center gap-3 shrink-0">
 <span className="text-sm tabular-nums text-muted-foreground">{o.count}</span>
 {o.monthlyCost > 0 && (
 <span className="text-sm tabular-nums text-muted-foreground">
 ${o.monthlyCost}/mo
 </span>
 )}
 </div>
 </div>
 ))}
 </div>
 <div className="border-t border-border p-3">
 <Button variant="secondary" size="sm">
 <Wrench className="size-3" />
 Clean up orphans
 </Button>
 </div>
 </Card>
 </div>

 {/* Open insights */}
 <div className="mt-3">
 <Card>
 <CardHeader
 icon={Zap}
 label="Top insights"
 right={
 <button
 onClick={() => onNavigate?.("insights")}
 className="flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
 >
 View all
 <ArrowRight className="size-3" />
 </button>
 }
 />
 <div className="divide-y divide-border">
 {topInsights.map((ins, i) => {
 const Icon = categoryIcon(ins.category)
 return (
 <motion.div
 key={ins.id}
 className="grid grid-cols-[auto_1fr_auto_auto] items-center gap-3 p-2.5 text-sm"
 initial={{ opacity: 0, y: 4 }}
 animate={{ opacity: 1, y: 0 }}
 transition={{ duration: 0.25, ease: "easeOut", delay: i * 0.03 }}
 >
 <div className="flex size-8 shrink-0 items-center justify-center rounded-md border border-border bg-card bg-clip-padding">
 <Icon className="size-4 text-primary" />
 </div>
 <div className="min-w-0">
 <p className="truncate text-sm">{ins.title}</p>
 <p className="mt-0.5 truncate text-xs text-muted-foreground">{ins.detail}</p>
 </div>
 <Button variant="secondary" size="xs" onClick={() => onNavigate?.("insights")}>
 <Wrench className="size-3" />
 Fix
 </Button>
 </motion.div>
 )
 })}
 </div>
 </Card>
 </div>

 {/* Service quotas & health */}
 <div className="mt-3 grid grid-cols-2 gap-3">
 <Card>
 <CardHeader icon={Gauge} label="Service quotas" />
 <div className="divide-y divide-border">
 {quotasNearLimit.map((q) => {
 const pct = Math.round((q.used / q.limit) * 100)
 return (
 <div key={q.id} className="p-3">
 <div className="flex items-center justify-between text-sm">
 <span>
 <span className="text-muted-foreground">{q.service}</span> · {q.label}
 </span>
 <span className="text-sm tabular-nums text-muted-foreground">
 {q.used.toLocaleString()} / {q.limit.toLocaleString()}
 </span>
 </div>
 <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
 <div className="h-full bg-primary" style={{ width: `${pct}%` }} />
 </div>
 </div>
 )
 })}
 {quotasNearLimit.length === 0 && (
 <div className="p-6 text-center text-sm text-muted-foreground">
 All quotas comfortably below 80%.
 </div>
 )}
 </div>
 </Card>

 <Card>
 <CardHeader
 icon={Cloud}
 label="AWS Health"
 badge={
 AWS_HEALTH_EVENTS.length > 0 ? (
 <Badge variant="outline" className="gap-1.5 text-xs">
 <span className="size-1.5 rounded-full bg-orange-500" />
 {AWS_HEALTH_EVENTS.filter((e) => e.status === "open").length} active
 </Badge>
 ) : null
 }
 />
 <div className="divide-y divide-border">
 {AWS_HEALTH_EVENTS.map((e) => (
 <div key={e.id} className="p-3 text-sm">
 <div className="flex items-center justify-between">
 <span className="text-[11px] uppercase tracking-wider text-muted-foreground">
 {e.service} · {e.region}
 </span>
 <Badge variant="outline" className="text-xs capitalize">
 {e.status}
 </Badge>
 </div>
 <p className="mt-1.5 text-sm">{e.summary}</p>
 <p className="text-xs text-muted-foreground">{e.detectedAt}</p>
 </div>
 ))}
 </div>
 </Card>
 </div>

 {/* Recent activity */}
 <div className="mt-3">
 <Card>
 <CardHeader
 icon={Clock}
 label="Recent activity"
 right={
 <button
 onClick={() => onNavigate?.("activity")}
 className="flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
 >
 View full log
 <ArrowRight className="size-3" />
 </button>
 }
 />
 <div className="divide-y divide-border">
 {ACTIVITY_EVENTS.slice(0, 5).map((e, i) => {
 const Icon = eventIcon[e.type] ?? Activity
 return (
 <motion.div
 key={e.id}
 className="grid grid-cols-[auto_1fr_auto] items-center gap-3 p-2.5 text-sm"
 initial={{ opacity: 0, y: 4 }}
 animate={{ opacity: 1, y: 0 }}
 transition={{ duration: 0.25, ease: "easeOut", delay: i * 0.03 }}
 >
 <div className="flex size-8 shrink-0 items-center justify-center rounded-md border border-border bg-card bg-clip-padding">
 <Icon className="size-4 text-primary" />
 </div>
 <div className="min-w-0">
 <p className="truncate">
 <span className="text-muted-foreground">{e.actor}</span> · {e.target}
 </p>
 <p className="mt-0.5 truncate text-xs text-muted-foreground">{e.detail}</p>
 </div>
 <span className="shrink-0 text-sm tabular-nums text-muted-foreground">{e.timestamp}</span>
 </motion.div>
 )
 })}
 </div>
 </Card>
 </div>
 </motion.div>
 </div>
 )
}

function categoryIcon(cat: string) {
 switch (cat) {
 case "security": return Shield
 case "cost": return CircleDollarSign
 case "reliability": return Activity
 case "performance": return Gauge
 case "compliance": return ShieldCheck
 case "hygiene": return Sparkles
 case "drift": return GitCompareArrows
 default: return Zap
 }
}

function StatTile({
 icon: Icon,
 label,
 value,
 prefix,
 suffix,
 sub,
 onClick,
}: {
 icon: React.ComponentType<{ className?: string }>
 label: string
 value: number
 prefix?: string
 suffix?: string
 sub?: string
 onClick?: () => void
}) {
 const animated = useCountUp(value)
 const display = Number(animated).toLocaleString()
 const Wrapper: React.ElementType = onClick ? "button" : "div"
 return (
 <Wrapper
 onClick={onClick}
 className={`rounded-lg border border-border bg-card bg-clip-padding shadow-sm p-5 text-left ${onClick ? "transition-colors hover:bg-muted/30" : ""}`}
 >
 <div className="flex items-center gap-1.5">
 <Icon className="size-4 text-muted-foreground" />
 <span className="text-[11px] uppercase tracking-wider text-muted-foreground">{label}</span>
 </div>
 <p className="mt-3 text-2xl font-normal tabular-nums">
 {prefix}{display}{suffix}
 </p>
 {sub && <p className="text-sm text-muted-foreground">{sub}</p>}
 </Wrapper>
 )
}

function Card({ children }: { children: React.ReactNode }) {
 return <div className="rounded-lg border border-border bg-card bg-clip-padding shadow-sm">{children}</div>
}

function CardHeader({
 icon: Icon,
 label,
 right,
 badge,
}: {
 icon: React.ComponentType<{ className?: string }>
 label: string
 right?: React.ReactNode
 badge?: React.ReactNode
}) {
 return (
 <div className="flex items-center justify-between border-b border-border p-3">
 <div className="flex items-center gap-2">
 <Icon className="size-4 text-muted-foreground" />
 <span className="text-[11px] uppercase tracking-wider text-muted-foreground">
 {label}
 </span>
 {badge}
 </div>
 {right}
 </div>
 )
}

