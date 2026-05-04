"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { MobileGate } from "@/components/mobile-gate"
import { SandboxNavbar } from "@/components/sandbox-navbar"
import { AWS_ORG } from "@/lib/data/account-mock"
import { motion } from "framer-motion"
import { Building2, Plus } from "lucide-react"
import { useRouter } from "next/navigation"

export default function OrgPage() {
 const router = useRouter()

 const selectAccount = (alias: string, status: "connected" | "available") => {
 if (status !== "connected") return
 try {
 sessionStorage.setItem("mason_aws_account", alias)
 } catch {}
 router.push("/account")
 }

 return (
 <MobileGate>
 <main className="flex h-svh flex-col overflow-hidden">
 <SandboxNavbar home />
 <div className="flex min-h-0 flex-1">
 <motion.div
 className="mx-auto flex w-full max-w-5xl flex-1 flex-col overflow-y-auto px-8 pb-12 pt-10"
 initial={{ opacity: 0, y: 8 }}
 animate={{ opacity: 1, y: 0 }}
 transition={{ duration: 0.3, ease: "easeOut" }}
 >
 <div className="mb-6 flex items-center justify-between">
 <h1 className="text-xl font-normal tracking-tight">Organization</h1>
 </div>

 <div className="rounded-lg border border-border bg-card bg-clip-padding shadow-sm">
 <div className="flex items-center justify-between gap-4 border-b border-border p-4">
 <div className="flex items-center gap-3">
 <div className="flex size-8 shrink-0 items-center justify-center rounded-md border border-border bg-card bg-clip-padding">
 <Building2 className="size-4 text-primary" />
 </div>
 <div>
 <h2 className="text-sm">AWS Organization</h2>
 <p className="mt-0.5 text-xs text-muted-foreground">
 Management account {AWS_ORG.managementAccountId} · {AWS_ORG.organizationId}
 </p>
 </div>
 </div>
 <Button variant="secondary" size="sm">
 <Plus className="size-4" />
 Link more accounts
 </Button>
 </div>
 <div className="divide-y divide-border">
 {AWS_ORG.accounts.map((acc) => {
 const isConnected = acc.status === "connected"
 return (
 <div
 key={acc.id}
 role={isConnected ? "button" : undefined}
 tabIndex={isConnected ? 0 : undefined}
 onClick={isConnected ? () => selectAccount(acc.alias, acc.status) : undefined}
 onKeyDown={
 isConnected
 ? (e) => {
 if (e.key === "Enter" || e.key === " ") {
 e.preventDefault()
 selectAccount(acc.alias, acc.status)
 }
 }
 : undefined
 }
 className={`grid w-full grid-cols-[1fr_140px_120px_120px] items-center gap-4 p-3 text-left text-sm transition-colors ${
 isConnected ? "cursor-pointer hover:bg-muted" : ""
 }`}
 >
 <div>
 <span>{acc.alias}</span>
 <p className="mt-0.5 text-xs text-muted-foreground">
 {acc.accountId} · {acc.ouPath}
 </p>
 </div>
 <span className="text-right text-xs tabular-nums text-muted-foreground">
 {acc.resources?.toLocaleString() ?? "—"} resources
 </span>
 <span className="text-right text-xs tabular-nums text-muted-foreground">
 {acc.monthlyCost ? `$${acc.monthlyCost.toLocaleString()}/mo` : "—"}
 </span>
 <div className="flex justify-end">
 {isConnected ? (
 <Badge variant="outline" className="gap-1.5 text-xs">
 <span className="size-1.5 rounded-full bg-emerald-500" />
 Connected
 </Badge>
 ) : (
 <Button
 variant="secondary"
 size="sm"
 onClick={(e) => {
 e.stopPropagation()
 router.push("/connect/plan")
 }}
 >
 Connect
 </Button>
 )}
 </div>
 </div>
 )
 })}
 </div>
 {AWS_ORG.scpEnabled && (
 <p className="border-t border-border p-3 text-xs text-muted-foreground">
 Service Control Policies are enforced from the management account — Mason actions respect SCP boundaries.
 </p>
 )}
 </div>
 </motion.div>
 </div>
 </main>
 </MobileGate>
 )
}
