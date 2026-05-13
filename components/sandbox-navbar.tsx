"use client"

import { Button } from "@/components/ui/button"
import {
 DropdownMenu,
 DropdownMenuContent,
 DropdownMenuItem,
 DropdownMenuSeparator,
 DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Check, ChevronDown, Loader2, Plus, Rocket, SquarePen, X } from "lucide-react"
import { MasonIcon } from "@/components/mason-logo"
import { UserMenu } from "@/components/user-menu"
import { getDaviApps } from "@/lib/data/apps"
import { useRouter } from "next/navigation"

export function SandboxNavbar({
 appName,
 deployed,
 onCancel,
 awsAccount,
 pendingChanges,
 onReviewChanges,
 home,
}: {
 appName?: string
 deployed?: boolean
 onCancel?: () => void
 awsAccount?: string
 pendingChanges?: number
 onReviewChanges?: () => void
 home?: boolean
} = {}) {
 const router = useRouter()

 return (
 <header className="sticky top-0 z-30 h-12 border-b border-separator bg-background px-4">
 <div className="flex h-full items-center justify-between">
 <div className="flex items-center gap-3">
 <button
 type="button"
 onClick={() => router.push("/org")}
 aria-label="Mason organization home"
 className="flex items-center rounded-sm transition-opacity hover:opacity-70 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring/50"
 >
 <MasonIcon className="h-3.5 w-auto text-primary" />
 </button>
 {!home && (!onCancel || awsAccount) && (
 <>
 <span className="ml-1 text-sm text-muted-foreground">/</span>
 {awsAccount ? (
 <SplitBreadcrumb
 label={awsAccount}
 onLabelClick={() => router.push("/account")}
 menuWidth="w-56"
 menu={
 <>
 <DropdownMenuItem className="justify-between">
 {awsAccount}
 <Check className="size-4" />
 </DropdownMenuItem>
 <DropdownMenuSeparator />
 <DropdownMenuItem onSelect={() => router.push("/connect/plan")}>
 <Plus className="size-4" />
 Connect another account
 </DropdownMenuItem>
 </>
 }
 />
 ) : (
 <SplitBreadcrumb
 label="Sandbox"
 onLabelClick={() => router.push("/workspace")}
 menuWidth="w-52"
 menu={
 <>
 <DropdownMenuItem className="justify-between">
 Sandbox
 <Check className="size-4" />
 </DropdownMenuItem>
 <DropdownMenuSeparator />
 <DropdownMenuItem onSelect={() => router.push("/connect/plan")}>
 <Plus className="size-4" />
 Connect my AWS
 </DropdownMenuItem>
 </>
 }
 />
 )}
 {!onCancel && appName && (
 <>
 <span className="text-sm text-muted-foreground">/</span>
 <SplitBreadcrumb
 label={appName}
 onLabelClick={() => router.push(`/project?app=${appName}`)}
 menuWidth={awsAccount ? "w-64" : "w-52"}
 menu={
 awsAccount ? (
 <>
 {getDaviApps().map((app) => (
 <DropdownMenuItem
 key={app.id}
 onSelect={() =>
 router.push(`/project?app=${app.id}`)
 }
 className="justify-between"
 >
 <span className="flex items-center gap-2">
 {app.name}
 {app.isStillMapping && (
 <Loader2 className="size-3 animate-spin text-primary" />
 )}
 </span>
 {app.name === appName && (
 <Check className="size-4" />
 )}
 </DropdownMenuItem>
 ))}
 </>
 ) : (
 <>
 <DropdownMenuItem className="justify-between">
 {appName}
 <Check className="size-4" />
 </DropdownMenuItem>
 <DropdownMenuSeparator />
 <DropdownMenuItem onSelect={() => router.push("/demo")}>
 <Plus className="size-4" />
 New Application
 </DropdownMenuItem>
 </>
 )
 }
 />
 </>
 )}
 </>
 )}
 </div>
 <div className="flex items-center gap-3">
 {onCancel ? (
 <Button
 variant="ghost"
 size="icon-sm"
 onClick={onCancel}
 aria-label="Cancel"
 className="text-muted-foreground"
 >
 <X />
 </Button>
 ) : pendingChanges && pendingChanges > 0 ? (
 <div className="flex items-center gap-3">
 <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
 <SquarePen className="size-3.5 text-muted-foreground" />
 <span>
 <span className="tabular-nums text-foreground">{pendingChanges}</span> modification{pendingChanges === 1 ? "" : "s"}
 </span>
 </span>
 {awsAccount ? (
 <Button variant="default" size="sm" onClick={onReviewChanges}>
 <Rocket className="size-4" />
 Review &amp; deploy
 </Button>
 ) : (
 <Button
 variant="default"
 size="sm"
 onClick={() => router.push("/connect/plan")}
 >
 Connect AWS to deploy
 </Button>
 )}
 </div>
 ) : (
 deployed &&
 !awsAccount && (
 <div className="flex items-center gap-2">
 <span className="text-sm text-foreground">Let Mason handle your infra</span>
 <Button variant="secondary" size="sm">
 Talk to team
 </Button>
 <Button
 variant="default"
 size="sm"
 onClick={() => router.push("/connect/plan")}
 >
 Connect My AWS
 </Button>
 </div>
 )
 )}
 {!onCancel && awsAccount && <UserMenu />}
 </div>
 </div>
 </header>
 )
}

function SplitBreadcrumb({
 label,
 onLabelClick,
 menu,
 menuWidth = "w-52",
}: {
 label: string
 onLabelClick: () => void
 menu: React.ReactNode
 menuWidth?: string
}) {
 return (
 <div className="-mx-1 -my-1 flex items-center text-sm">
 <Button
 variant="ghost"
 size="xs"
 onClick={onLabelClick}
 className="rounded-r-none text-sm"
 >
 {label}
 </Button>
 <DropdownMenu>
 <DropdownMenuTrigger asChild>
 <Button
 variant="ghost"
 size="icon-xs"
 aria-label={`${label} menu`}
 className="rounded-l-none"
 >
 <ChevronDown className="size-4" />
 </Button>
 </DropdownMenuTrigger>
 <DropdownMenuContent align="start" className={menuWidth}>
 {menu}
 </DropdownMenuContent>
 </DropdownMenu>
 </div>
 )
}
