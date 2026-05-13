"use client"

import { Avatar, AvatarInitials } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Section, Field } from "@/components/ui/section"
import {
 DropdownMenu,
 DropdownMenuContent,
 DropdownMenuLabel,
 DropdownMenuRadioGroup,
 DropdownMenuRadioItem,
 DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { NumberInput } from "@/components/ui/number-input"
import { SegmentedControl } from "@/components/ui/segmented-control"
import { type DemoApp } from "@/lib/data/apps"
import {
 getTeamMembers,
 getProjectId,
 getProjectTags,
 getProjectSource,
 getProjectAccount,
 getProjectBudget,
 type TeamMember,
} from "@/lib/data/mock-settings"
import { ACCOUNT_SETTINGS } from "@/lib/data/account-mock"
import { ROLE_DEFS, type Role } from "@/lib/data/connect-mock"
import { motion } from "framer-motion"
import * as React from "react"
import { useEffect, useMemo, useState } from "react"
import {
 ArrowUpRight,
 Bell,
 ChevronDown,
 CircleDollarSign,
 Cloud,
 GitBranch,
 GitCompareArrows,
 Plus,
 Settings as SettingsIcon,
 Tag,
 Trash2,
 UserPlus,
 Users,
} from "lucide-react"

type Inherit<T extends string> = "inherit" | T

export function SettingsTab({ app }: { app: DemoApp }) {
 const initialTeamMembers = useMemo(() => getTeamMembers(app), [app])
 const source = useMemo(() => getProjectSource(app), [app])
 const account = useMemo(() => getProjectAccount(app), [app])
 const budgetInfo = useMemo(() => getProjectBudget(app), [app])
 const tags = useMemo(() => getProjectTags(app), [app])
 const projectId = getProjectId(app)

 const [teamMembers, setTeamMembers] = useState<TeamMember[]>(initialTeamMembers)
 useEffect(() => setTeamMembers(initialTeamMembers), [initialTeamMembers])
 const ownerCount = teamMembers.filter((m) => m.role === "owner").length
 const setMemberRole = (email: string, role: Role) =>
 setTeamMembers((prev) => prev.map((m) => (m.email === email ? { ...m, role } : m)))

 const [autoDeploy, setAutoDeploy] = useState<typeof source.autoDeploy>(source.autoDeploy)
 const [notifyMode, setNotifyMode] = useState<Inherit<"override">>("inherit")
 const [notifyOn, setNotifyOn] = useState<"all" | "failures" | "off">("failures")
 const [driftReconcile, setDriftReconcile] = useState<Inherit<"off" | "non-prod" | "always">>("inherit")
 const [budget, setBudget] = useState(budgetInfo.limit)

 const usagePct = Math.min(100, Math.round((budgetInfo.spent / Math.max(1, budget)) * 100))

 return (
 <div className="relative flex-1 overflow-y-auto">
 <motion.div
 className="mx-auto max-w-5xl px-8 pb-12 pt-10"
 initial={{ opacity: 0, y: 8 }}
 animate={{ opacity: 1, y: 0 }}
 transition={{ duration: 0.3, ease: "easeOut" }}
 >
 <div className="mb-6">
 <h1 className="text-xl font-normal tracking-tight">Settings</h1>
 <p className="mt-1 text-sm text-muted-foreground">
 Project-scoped configuration. Account-wide policy lives in the workspace settings.
 </p>
 </div>

 <div className="space-y-6">
 {/* Project identity */}
 <Section
 icon={SettingsIcon}
 title="Project"
 description="Identity for this project — locked after provisioning so AWS resources stay in sync"
 >
 <Field label="Name">
 <span className="text-sm">{app.name}</span>
 </Field>
 <Field label="Slug">
 <span className="font-mono text-xs">{app.id}</span>
 </Field>
 <Field label="Project ID">
 <span className="font-mono text-xs text-muted-foreground">{projectId}</span>
 </Field>
 <Field label="Default region">
 <span className="font-mono text-xs">{account.region}</span>
 </Field>
 </Section>

 {/* Tags */}
 <Section
 icon={Tag}
 title="Resource tags"
 description="Applied to every resource Mason provisions for this project"
 >
 <Field label="Tags" stacked>
 <div className="flex flex-wrap items-center gap-1.5">
 {tags.map((t) => (
 <Badge key={t} variant="outline" className="font-mono text-xs">{t}</Badge>
 ))}
 <Button variant="ghost" size="sm">
 <Plus className="size-3.5" />
 Add tag
 </Button>
 </div>
 </Field>
 <p className="text-sm text-muted-foreground">
 Required tags from the account ({ACCOUNT_SETTINGS.policy.requiredTags.join(", ")}) are enforced — Mason fills them automatically.
 </p>
 </Section>

 {/* Source & deploy */}
 <Section
 icon={GitBranch}
 title="Source & deploy"
 description="Repository and how changes ship to this project"
 >
 <Field label="Repository">
 <span className="font-mono text-xs">{source.repo}</span>
 </Field>
 <Field label="Branch">
 <Input defaultValue={source.branch} className="h-7 w-40 font-mono text-xs" />
 </Field>
 <Field label="Auto-deploy">
 <SegmentedControl
 value={autoDeploy}
 onChange={(v) => setAutoDeploy(v as typeof autoDeploy)}
 options={[
 { value: "off", label: "Off" },
 { value: "on-push", label: "On push" },
 { value: "on-tag", label: "On tag" },
 ]}
 />
 </Field>
 <Field label="Build command">
 <Input defaultValue={source.buildCommand} className="h-7 w-64 font-mono text-xs" />
 </Field>
 </Section>

 {/* Team */}
 <Section
 icon={Users}
 title="Team & access"
 description={`${teamMembers.length} ${teamMembers.length === 1 ? "person has" : "people have"} access to this project`}
 action={
 <Button variant="secondary" size="sm">
 <UserPlus className="size-4" />
 Invite
 </Button>
 }
 >
 <div className="-my-3 divide-y divide-separator">
 {teamMembers.map((m) => {
 const roleDef = ROLE_DEFS.find((r) => r.id === m.role)!
 const isLastOwner = m.role === "owner" && ownerCount === 1
 return (
 <div key={m.email} className="grid grid-cols-[auto_1fr_auto_auto] items-center gap-3 py-3 text-sm">
 <Avatar size="lg">
 <AvatarInitials name={m.name} />
 </Avatar>
 <div>
 <span className="text-sm">{m.name}</span>
 <p className="mt-0.5 text-xs text-muted-foreground">{m.email}</p>
 </div>
 <span className="text-sm text-muted-foreground">Active {m.lastActive}</span>
 <DropdownMenu>
 <DropdownMenuTrigger asChild>
 <Button variant="secondary" size="xs">
 {roleDef.label}
 <ChevronDown className="size-3 text-muted-foreground" />
 </Button>
 </DropdownMenuTrigger>
 <DropdownMenuContent align="end" className="w-80">
 <DropdownMenuLabel className="text-xs text-muted-foreground">
 Change role
 </DropdownMenuLabel>
 <DropdownMenuRadioGroup
 value={m.role}
 onValueChange={(v) => {
 if (isLastOwner && v !== "owner") return
 setMemberRole(m.email, v as Role)
 }}
 >
 {ROLE_DEFS.map((r) => {
 const disabled = isLastOwner && r.id !== "owner"
 return (
 <DropdownMenuRadioItem
 key={r.id}
 value={r.id}
 disabled={disabled}
 className="items-start gap-2 py-2 pr-3"
 >
 <div className="flex flex-col gap-0.5">
 <span className="text-sm">{r.label}</span>
 <span className="text-xs text-muted-foreground">{r.summary}</span>
 </div>
 </DropdownMenuRadioItem>
 )
 })}
 </DropdownMenuRadioGroup>
 {isLastOwner && (
 <p className="px-2 pb-2 pt-1 text-xs text-muted-foreground">
 A project must have at least one Owner.
 </p>
 )}
 </DropdownMenuContent>
 </DropdownMenu>
 </div>
 )
 })}
 </div>
 </Section>

 {/* Notifications */}
 <Section
 icon={Bell}
 title="Notifications"
 description="Inherits from the account unless overridden here"
 >
 <Field label="Channel">
 <SegmentedControl
 value={notifyMode}
 onChange={(v) => setNotifyMode(v as typeof notifyMode)}
 options={[
 { value: "inherit", label: "Inherit account" },
 { value: "override", label: "Override" },
 ]}
 />
 </Field>
 {notifyMode === "override" ? (
 <>
 <Field label="Slack channel">
 <Input defaultValue={`#${app.id}-alerts`} className="h-7 w-48 text-sm" />
 </Field>
 <Field label="Email">
 <Input
 type="email"
 inputMode="email"
 placeholder="team@example.com"
 className="h-7 w-64 text-sm"
 />
 </Field>
 </>
 ) : (
 <p className="text-sm text-muted-foreground">
 Routing to {ACCOUNT_SETTINGS.notifications.slackChannel} · {ACCOUNT_SETTINGS.notifications.email}
 </p>
 )}
 <Field label="On deploy">
 <SegmentedControl
 value={notifyOn}
 onChange={(v) => setNotifyOn(v as typeof notifyOn)}
 options={[
 { value: "all", label: "All" },
 { value: "failures", label: "Failures" },
 { value: "off", label: "Off" },
 ]}
 />
 </Field>
 </Section>

 {/* Budget */}
 <Section
 icon={CircleDollarSign}
 title="Budget"
 description={`Allocated from the account budget ($${ACCOUNT_SETTINGS.budgets.monthly.toLocaleString()}/mo)`}
 >
 <Field label="Monthly budget">
 <div className="flex items-center gap-2">
 <span className="text-sm text-muted-foreground">$</span>
 <Input
 type="number"
 value={budget}
 onChange={(e) => setBudget(Number(e.target.value) || 0)}
 className="h-7 w-32 text-sm tabular-nums"
 />
 <span className="text-sm text-muted-foreground">/mo</span>
 </div>
 </Field>
 <Field label="Current usage" stacked>
 <div className="flex items-center gap-3">
 <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
 <div className="h-full bg-primary" style={{ width: `${usagePct}%` }} />
 </div>
 <span className="w-32 text-right text-sm tabular-nums text-muted-foreground">
 ${budgetInfo.spent.toLocaleString()} / ${budget.toLocaleString()}
 </span>
 <span className="w-10 text-right text-sm tabular-nums">{usagePct}%</span>
 </div>
 </Field>
 <Field label="Alert thresholds" stacked>
 <div className="flex flex-wrap gap-1.5">
 {budgetInfo.thresholds.map((t) => (
 <Badge key={t} variant="outline" className="text-xs">
 {Math.round(t * 100)}%
 </Badge>
 ))}
 </div>
 </Field>
 </Section>

 {/* Drift policy override */}
 <Section
 icon={GitCompareArrows}
 title="Drift policy"
 description="Override how drift is handled for this project"
 >
 <Field label="Auto-reconcile">
 <SegmentedControl
 value={driftReconcile}
 onChange={(v) => setDriftReconcile(v as typeof driftReconcile)}
 options={[
 { value: "inherit", label: `Inherit (${ACCOUNT_SETTINGS.drift.autoReconcile})` },
 { value: "off", label: "Off" },
 { value: "non-prod", label: "Non-prod" },
 { value: "always", label: "Always" },
 ]}
 />
 </Field>
 <p className="text-sm text-muted-foreground">
 Detection cadence ({ACCOUNT_SETTINGS.drift.cadence}) and the channels Mason posts to are configured at the account level.
 </p>
 </Section>

 {/* AWS account (read-only pointer) */}
 <Section
 icon={Cloud}
 title="AWS account"
 description="This project deploys into the workspace's connected account"
 action={
 <Button variant="secondary" size="sm">
 Account settings
 <ArrowUpRight className="size-4" />
 </Button>
 }
 >
 <Field label="Account">
 <span className="font-mono text-xs">{account.alias} ({account.accountId})</span>
 </Field>
 <Field label="IAM role">
 <span className="font-mono text-xs">{account.iamRole}</span>
 </Field>
 <Field label="Region">
 <span className="font-mono text-xs">{account.region}</span>
 </Field>
 </Section>

 {/* Danger zone */}
 <Section
 icon={Trash2}
 title="Delete project"
 description="Tear down all resources for this project. The AWS account stays connected."
 action={<Button variant="destructive" size="sm">Delete project</Button>}
 >
 <p className="text-sm text-muted-foreground">
 Mason will plan and apply destroys for every resource owned by this project. This cannot be undone.
 </p>
 </Section>
 </div>
 </motion.div>
 </div>
 )
}

