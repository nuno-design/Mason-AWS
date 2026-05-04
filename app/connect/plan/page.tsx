"use client"

import { DotGridBg } from "@/components/dot-grid-bg"
import { MobileGate } from "@/components/mobile-gate"
import { SandboxNavbar } from "@/components/sandbox-navbar"
import { Button } from "@/components/ui/button"
import { SegmentedControl } from "@/components/ui/segmented-control"
import {
 ANNUAL_DISCOUNT,
 PLANS,
 annualMonthlyPrice,
 type Plan,
} from "@/lib/data/plans"
import { motion } from "framer-motion"
import { ArrowRight, Check } from "lucide-react"
import { useRouter } from "next/navigation"
import { useState } from "react"

type Billing = "monthly" | "annual"

export default function PlanPage() {
 const router = useRouter()
 const [billing, setBilling] = useState<Billing>("annual")

 function handleSelect(plan: Plan) {
 if (plan.contact) {
 router.push("/connect")
 return
 }
 router.push(`/connect/plan/checkout?plan=${plan.id}&billing=${billing}`)
 }

 return (
 <MobileGate>
 <main className="relative flex h-svh flex-col overflow-hidden bg-background">
 <DotGridBg deadZone={{ width: 720, height: 760 }} />
 <SandboxNavbar onCancel={() => router.back()} />

 <div className="relative z-1 flex flex-1 justify-center overflow-y-auto px-6 py-10">
 <motion.div
 className="flex w-full max-w-3xl flex-col gap-8"
 initial={{ opacity: 0, y: 12 }}
 animate={{ opacity: 1, y: 0 }}
 transition={{ duration: 0.35, ease: "easeOut" }}
 >
 <header className="max-w-xl">
 <h1 className="text-2xl font-normal tracking-tight">
 Pick a plan to use Mason on your AWS
 </h1>
 <p className="mt-1 text-sm text-muted-foreground">
 Secure checkout via Stripe, cancel anytime.
 </p>
 </header>

 <div className="flex flex-col gap-4">
 <SegmentedControl
 value={billing}
 onChange={(v) => setBilling(v as Billing)}
 options={[
 { value: "monthly", label: "Monthly" },
 { value: "annual", label: "Annual", suffix: `−${Math.round(ANNUAL_DISCOUNT * 100)}%` },
 ]}
 />

 <section className="grid gap-4 sm:grid-cols-2">
 {PLANS.map((plan) => (
 <PlanCard
 key={plan.id}
 plan={plan}
 billing={billing}
 onSelect={() => handleSelect(plan)}
 />
 ))}
 </section>
 </div>
 </motion.div>
 </div>
 </main>
 </MobileGate>
 )
}

function PlanCard({
 plan,
 billing,
 onSelect,
}: {
 plan: Plan
 billing: Billing
 onSelect: () => void
}) {
 const monthly = plan.priceMonthly
 const displayPrice =
 monthly === null
 ? plan.priceLabel
 : billing === "annual"
 ? `$${annualMonthlyPrice(monthly)}`
 : `$${monthly}`

 return (
 <div className="flex flex-col gap-5 rounded-lg border border-border bg-card bg-clip-padding shadow-sm/60 p-5 shadow-sm">
 <div>
 <div className="text-sm">{plan.name}</div>
 <p className="mt-1 text-sm text-muted-foreground">{plan.blurb}</p>
 </div>

 <div className="flex items-baseline gap-1.5">
 <span className="text-3xl font-normal tracking-tight tabular-nums">
 {displayPrice}
 </span>
 {monthly !== null && (
 <span className="text-sm text-muted-foreground">
 /month{billing === "annual" ? ", billed annually" : ""}
 </span>
 )}
 </div>

 <ul className="flex flex-col gap-2 text-sm">
 {plan.features.map((f) => (
 <li key={f} className="flex items-start gap-2">
 <Check className="mt-0.5 size-4 shrink-0 text-primary" />
 <span>{f}</span>
 </li>
 ))}
 </ul>

 <Button
 variant={plan.id === "startup" ? "default" : "outline"}
 className="mt-auto w-full"
 onClick={onSelect}
 >
 {plan.cta}
 <ArrowRight className="size-4" />
 </Button>
 </div>
 )
}
