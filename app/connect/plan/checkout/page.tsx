"use client"

import { MobileGate } from "@/components/mobile-gate"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { MasonIcon } from "@/components/mason-logo"
import { annualMonthlyPrice, getPlan } from "@/lib/data/plans"
import { motion } from "framer-motion"
import { ArrowLeft, ChevronDown, Info } from "lucide-react"
import { useRouter, useSearchParams } from "next/navigation"
import { Suspense, useState } from "react"
import { useIsolatedChrome } from "@/lib/use-isolated-chrome"

type PaymentMethod = "card" | "apple-pay" | "alipay" | "wechat"

function CheckoutContent() {
 useIsolatedChrome()
 const router = useRouter()
 const searchParams = useSearchParams()
 const planId = searchParams.get("plan") ?? "startup"
 const billing =
 searchParams.get("billing") === "monthly" ? "monthly" : "annual"
 const plan = getPlan(planId) ?? getPlan("startup")!

 const [processing, setProcessing] = useState(false)
 const [method, setMethod] = useState<PaymentMethod>("card")
 const [email, setEmail] = useState("davi@davi.io")
 const [card, setCard] = useState("6969 6969 6969 6969")
 const [expiry, setExpiry] = useState("69 / 69")
 const [cvc, setCvc] = useState("696")
 const [name, setName] = useState("Yagyansh S. Kumar")
 const [country, setCountry] = useState("Sweden")
 const [state, setState] = useState("Lund University")
 const [zip, setZip] = useState("69696")
 const [saveInfo, setSaveInfo] = useState(false)

 function handlePay(e: React.FormEvent) {
 e.preventDefault()
 if (processing) return
 setProcessing(true)
 setTimeout(() => router.push("/connect"), 1400)
 }

 const monthlyPrice = plan.priceMonthly ?? 0
 const effectiveMonthly =
 billing === "annual" ? annualMonthlyPrice(monthlyPrice) : monthlyPrice
 const subtotal = billing === "annual" ? effectiveMonthly * 12 : monthlyPrice
 const tax = Math.round(subtotal * 0.08)
 const total = subtotal + tax
 const cadenceLabel = billing === "annual" ? "year" : "month"
 const lineItemDescription =
 billing === "annual" ? "Qty 1 · Billed yearly" : "Qty 1 · Billed monthly"

 return (
 <main className="min-h-svh bg-white text-[#30313d]">
 <div className="mx-auto grid max-w-[1100px] grid-cols-1 gap-6 px-6 py-10 lg:grid-cols-2 lg:gap-10 lg:py-14">
 {/* Left: order summary */}
 <div className="flex flex-col gap-7">
 <button
 type="button"
 onClick={() => router.back()}
 className="inline-flex w-fit items-center gap-1.5 text-sm text-[#6d6e78] transition-colors hover:text-[#30313d]"
 >
 <ArrowLeft className="size-4" />
 Mason
 </button>

 <div className="flex flex-col gap-2">
 <div className="text-[15px] text-[#6d6e78]">
 Subscribe to Mason {plan.name} Plan
 </div>
 <div className="flex items-baseline gap-2">
 <span className="text-[40px] leading-none tabular-nums text-[#30313d]">
 US${subtotal.toLocaleString()}.00
 </span>
 <span className="text-sm text-[#6d6e78]">
 per {cadenceLabel}
 </span>
 </div>
 </div>

 <div className="flex items-center gap-3 pt-2">
 <div className="flex size-10 shrink-0 items-center justify-center rounded-md bg-[#1a1f36]">
 <MasonIcon className="h-3.5 w-auto text-white" />
 </div>
 <div className="flex flex-1 flex-col">
 <div className="flex items-baseline justify-between gap-3">
 <span className="text-sm text-[#30313d]">
 Mason {plan.name} Plan
 </span>
 <span className="text-sm tabular-nums">
 US${subtotal.toLocaleString()}.00
 </span>
 </div>
 <div className="text-xs text-[#6d6e78]">
 {lineItemDescription}
 </div>
 {billing === "annual" && (
 <div className="text-xs text-[#6d6e78]">
 US${effectiveMonthly}/mo equivalent
 </div>
 )}
 </div>
 </div>

 <div className="my-1 h-px bg-[#e6e6e6]" />

 <div className="flex flex-col gap-2.5 text-sm">
 <Row
 label="Subtotal"
 value={`US$${subtotal.toLocaleString()}.00`}
 muted
 />
 <Row
 label="Tax"
 labelTrailing={
 <Info className="size-3.5 text-[#a3a8b3]" />
 }
 value={`US$${tax.toLocaleString()}.00`}
 muted
 />
 <div className="my-1 h-px bg-[#e6e6e6]" />
 <Row
 label="Total due today"
 value={`US$${total.toLocaleString()}.00`}
 bold
 />
 </div>
 </div>

 {/* Right: payment card */}
 <div className="lg:pl-6">
 <form
 onSubmit={handlePay}
 className="flex flex-col gap-5 rounded-xl border border-[#e6e6e6] bg-white p-6 shadow-[0_2px_5px_rgba(0,0,0,0.04),0_1px_1px_rgba(0,0,0,0.04)]"
 >
 {/* Pay with Link */}
 <button
 type="button"
 className="flex h-11 w-full items-center justify-center gap-1.5 rounded-md bg-[#00d66f] text-[15px] text-black hover:bg-[#00c163]"
 >
 Pay with{" "}
 <LinkMark />
 </button>

 <div className="flex items-center gap-3">
 <div className="h-px flex-1 bg-[#e6e6e6]" />
 <span className="text-xs text-[#6d6e78]">OR</span>
 <div className="h-px flex-1 bg-[#e6e6e6]" />
 </div>

 <Field label="Email" htmlFor="email">
 <StripeInput
 id="email"
 type="email"
 value={email}
 onChange={(e) => setEmail(e.target.value)}
 required
 />
 </Field>

 <div className="flex flex-col gap-2">
 <div className="text-[13px] text-[#30313d]">
 Payment method
 </div>

 <PaymentMethodRow
 id="card"
 selected={method === "card"}
 onSelect={() => setMethod("card")}
 icon={<CardIcon />}
 label="Card"
 >
 <div className="flex flex-col gap-3 pt-3">
 <div className="text-[13px] text-[#30313d]">
 Card information
 </div>
 <div className="overflow-hidden rounded-md border border-[#e6e6e6] bg-white shadow-[0_1px_1px_rgba(0,0,0,0.03)]">
 <div className="relative">
 <StripeInput
 inputMode="numeric"
 value={card}
 onChange={(e) => setCard(formatCard(e.target.value))}
 required
 bare
 className="pr-32"
 />
 <div className="pointer-events-none absolute inset-y-0 right-3 flex items-center gap-1">
 <VisaLogo />
 <MastercardLogo />
 <AmexLogo />
 <DiscoverLogo />
 </div>
 </div>
 <div className="grid grid-cols-2 border-t border-[#e6e6e6]">
 <StripeInput
 placeholder="MM / YY"
 value={expiry}
 onChange={(e) =>
 setExpiry(formatExpiry(e.target.value))
 }
 required
 bare
 className="border-r border-[#e6e6e6]"
 />
 <div className="relative">
 <StripeInput
 placeholder="CVC"
 inputMode="numeric"
 value={cvc}
 onChange={(e) =>
 setCvc(
 e.target.value.replace(/\D/g, "").slice(0, 4),
 )
 }
 required
 bare
 className="pr-10"
 />
 <CvcHint />
 </div>
 </div>
 </div>

 <Field label="Cardholder name" htmlFor="name">
 <StripeInput
 id="name"
 placeholder="Full name on card"
 value={name}
 onChange={(e) => setName(e.target.value)}
 required
 />
 </Field>

 <Field label="Billing address" htmlFor="country">
 <div className="overflow-hidden rounded-md border border-[#e6e6e6] bg-white shadow-[0_1px_1px_rgba(0,0,0,0.03)]">
 <div className="relative">
 <select
 id="country"
 value={country}
 onChange={(e) => setCountry(e.target.value)}
 className="h-10 w-full appearance-none border-0 bg-white px-3 pr-9 text-[14px] text-[#30313d] outline-none"
 >
 <option>Sweden</option>
 <option>United States</option>
 <option>Canada</option>
 <option>United Kingdom</option>
 <option>Germany</option>
 <option>India</option>
 <option>Australia</option>
 </select>
 <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-[#6d6e78]" />
 </div>
 <div className="grid grid-cols-2 border-t border-[#e6e6e6]">
 <StripeInput
 placeholder="State"
 value={state}
 onChange={(e) => setState(e.target.value)}
 required
 bare
 className="border-r border-[#e6e6e6]"
 />
 <StripeInput
 placeholder="ZIP"
 value={zip}
 onChange={(e) =>
 setZip(e.target.value.replace(/[^0-9A-Za-z\s-]/g, ""))
 }
 required
 bare
 />
 </div>
 </div>
 </Field>
 </div>
 </PaymentMethodRow>

 <PaymentMethodRow
 id="apple-pay"
 selected={method === "apple-pay"}
 onSelect={() => setMethod("apple-pay")}
 icon={
 <span className="flex h-5 w-7 items-center justify-center rounded-[3px] bg-black text-[9px] text-white">
 <AppleMark /> Pay
 </span>
 }
 label="Apple Pay"
 />
 <PaymentMethodRow
 id="alipay"
 selected={method === "alipay"}
 onSelect={() => setMethod("alipay")}
 icon={
 <span className="text-base text-[#1677ff]">
 支
 </span>
 }
 label="Alipay"
 />
 <PaymentMethodRow
 id="wechat"
 selected={method === "wechat"}
 onSelect={() => setMethod("wechat")}
 icon={
 <span className="flex size-5 items-center justify-center rounded-full bg-[#22c55e] text-[10px] text-white">
 💬
 </span>
 }
 label="WeChat Pay"
 />

 <div className="flex items-center justify-between rounded-md border border-[#e6e6e6] bg-white px-3 py-2.5 text-sm shadow-[0_1px_1px_rgba(0,0,0,0.02)]">
 <div className="flex items-center gap-3">
 <span className="text-[#30313d]">More payment methods</span>
 </div>
 <ChevronDown className="size-4 text-[#6d6e78]" />
 </div>
 </div>

 <label className="flex items-start gap-3 rounded-md border border-[#e6e6e6] bg-white p-3 text-sm shadow-[0_1px_1px_rgba(0,0,0,0.02)]">
 <input
 type="checkbox"
 checked={saveInfo}
 onChange={(e) => setSaveInfo(e.target.checked)}
 className="mt-0.5 size-4 cursor-pointer appearance-none rounded border border-[#a3a8b3] bg-white checked:border-[#0570de] checked:bg-[#0570de] checked:bg-[url('data:image/svg+xml;utf8,<svg%20xmlns=%22http://www.w3.org/2000/svg%22%20viewBox=%220%200%2016%2016%22%20fill=%22white%22><path%20d=%22M13.78%204.22a.75.75%200%200%201%200%201.06l-7.5%207.5a.75.75%200%200%201-1.06%200l-3.5-3.5a.75.75%200%201%201%201.06-1.06L5.75%2011.19l6.97-6.97a.75.75%200%200%201%201.06%200Z%22/></svg>')] checked:bg-center checked:bg-no-repeat"
 />
 <div>
 <div className="text-[#30313d]">
 Save my information for faster checkout
 </div>
 <div className="text-xs text-[#6d6e78]">
 Pay securely at Mason and everywhere{" "}
 <span className="underline decoration-dotted underline-offset-2">
 Link
 </span>{" "}
 is accepted.
 </div>
 </div>
 </label>

 <motion.div whileTap={{ scale: 0.99 }}>
 <Button
 type="submit"
 size="lg"
 disabled={processing}
 className="h-11 w-full rounded-md bg-[#5469d4] text-[15px] text-white shadow-[0_1px_1px_rgba(0,0,0,0.06),0_2px_5px_rgba(0,0,0,0.06)] hover:bg-[#4a5cc4]"
 >
 {processing ? (
 <span className="inline-flex items-center gap-2">
 <Spinner /> Processing…
 </span>
 ) : (
 "Subscribe"
 )}
 </Button>
 </motion.div>

 <div className="flex items-center justify-center gap-3 pt-1 text-[12px] text-[#6d6e78]">
 <span className="inline-flex items-center gap-1">
 Powered by{" "}
 <span className="tracking-tight text-[#635bff]">
 stripe
 </span>
 </span>
 <span className="text-[#cfd5dd]">|</span>
 <a className="hover:text-[#30313d]" href="#">
 Legal
 </a>
 <a className="hover:text-[#30313d]" href="#">
 Privacy
 </a>
 </div>
 </form>
 </div>
 </div>
 </main>
 )
}

function PaymentMethodRow({
 id,
 selected,
 onSelect,
 icon,
 label,
 children,
}: {
 id: string
 selected: boolean
 onSelect: () => void
 icon: React.ReactNode
 label: string
 children?: React.ReactNode
}) {
 return (
 <div className="overflow-hidden rounded-md border border-[#e6e6e6] bg-white shadow-[0_1px_1px_rgba(0,0,0,0.02)]">
 <button
 type="button"
 onClick={onSelect}
 className="flex w-full items-center gap-3 px-3 py-2.5 text-left text-sm"
 >
 <span
 className={`flex size-4 shrink-0 items-center justify-center rounded-full border ${
 selected
 ? "border-[#0570de] bg-[#0570de]"
 : "border-[#a3a8b3] bg-white"
 }`}
 >
 {selected && (
 <span className="size-1.5 rounded-full bg-white" />
 )}
 </span>
 <span className="flex size-6 shrink-0 items-center justify-center">
 {icon}
 </span>
 <span className="flex-1 text-[#30313d]">{label}</span>
 </button>
 {selected && children && (
 <div className="border-t border-[#e6e6e6] px-3 pb-3">{children}</div>
 )}
 </div>
 )
}

function Row({
 label,
 labelTrailing,
 value,
 muted,
 bold,
}: {
 label: string
 labelTrailing?: React.ReactNode
 value: string
 muted?: boolean
 bold?: boolean
}) {
 return (
 <div
 className={`flex items-center justify-between ${
 bold
 ? "text-[#30313d]"
 : muted
 ? "text-[#6d6e78]"
 : "text-[#30313d]"
 }`}
 >
 <span className="inline-flex items-center gap-1.5">
 {label}
 {labelTrailing}
 </span>
 <span className="tabular-nums">{value}</span>
 </div>
 )
}

function Field({
 label,
 htmlFor,
 children,
}: {
 label: string
 htmlFor?: string
 children: React.ReactNode
}) {
 return (
 <div className="flex flex-col gap-1.5">
 <Label
 htmlFor={htmlFor}
 className="text-[13px] text-[#30313d]"
 >
 {label}
 </Label>
 {children}
 </div>
 )
}

function StripeInput({
 bare,
 className,
 ...props
}: React.ComponentProps<typeof Input> & { bare?: boolean }) {
 if (bare) {
 return (
 <Input
 {...props}
 className={`h-10 rounded-none border-0 bg-white text-[14px] text-[#30313d] placeholder:text-[#a3a8b3] shadow-none hover:bg-white focus-visible:ring-0 ${
 className ?? ""
 }`}
 />
 )
 }
 return (
 <Input
 {...props}
 className={`h-10 rounded-md border border-[#e6e6e6] bg-white text-[14px] text-[#30313d] placeholder:text-[#a3a8b3] shadow-[0_1px_1px_rgba(0,0,0,0.03)] hover:bg-white focus-visible:border-[#0570de] focus-visible:ring-2 focus-visible:ring-[#0570de]/20 ${
 className ?? ""
 }`}
 />
 )
}

function LinkMark() {
 return (
 <span className="tracking-tight">link</span>
 )
}

function AppleMark() {
 return (
 <svg viewBox="0 0 16 16" className="size-3.5" fill="currentColor">
 <path d="M11.182.008c.012.082.014.165.013.247-.024.797-.297 1.541-.847 2.123-.553.586-1.262.92-2.067.86-.013-.815.305-1.6.85-2.193C9.681.452 10.395.082 11.182.008zM13.7 11.683c-.193.45-.426.876-.7 1.263-.371.527-.674.892-.91 1.094-.366.336-.758.508-1.18.519-.302 0-.665-.085-1.087-.258-.424-.172-.812-.257-1.167-.257-.371 0-.77.085-1.197.257-.428.173-.772.263-1.034.272-.404.017-.806-.16-1.205-.531-.255-.22-.572-.598-.95-1.135-.404-.572-.737-1.235-.998-1.99-.281-.815-.422-1.605-.422-2.371 0-.879.19-1.637.57-2.272a3.34 3.34 0 011.193-1.207 3.21 3.21 0 011.612-.456c.32 0 .742.099 1.265.293.522.195.857.293 1.005.293.111 0 .482-.115 1.114-.345.598-.213 1.103-.302 1.516-.267 1.119.09 1.96.531 2.521 1.327-1.001.606-1.496 1.456-1.486 2.547.009.85.318 1.557.927 2.121.276.262.585.464.927.608-.075.215-.155.421-.243.618z" />
 </svg>
 )
}

function CardIcon() {
 return (
 <svg
 viewBox="0 0 24 24"
 className="size-4 text-[#30313d]"
 fill="none"
 stroke="currentColor"
 strokeWidth="2"
 strokeLinecap="round"
 strokeLinejoin="round"
 >
 <rect x="2" y="6" width="20" height="13" rx="2" />
 <line x1="2" y1="11" x2="22" y2="11" />
 </svg>
 )
}

function CvcHint() {
 return (
 <span className="pointer-events-none absolute inset-y-0 right-2 flex items-center text-[#a3a8b3]">
 <svg viewBox="0 0 28 16" className="h-4 w-7" fill="none">
 <rect
 x="0.5"
 y="0.5"
 width="27"
 height="15"
 rx="2"
 stroke="currentColor"
 />
 <text
 x="14"
 y="11"
 textAnchor="middle"
 fontSize="7"
 fill="currentColor"
 fontFamily="ui-monospace, monospace"
 >
 123
 </text>
 </svg>
 </span>
 )
}

function VisaLogo() {
 return (
 <svg
 viewBox="0 0 32 20"
 className="h-5 w-7"
 role="img"
 aria-label="Visa"
 >
 <rect width="32" height="20" rx="3" fill="#1a1f71" />
 <text
 x="16"
 y="14.5"
 textAnchor="middle"
 fontSize="9"
 fontWeight="900"
 fontStyle="italic"
 fill="#fff"
 fontFamily="-apple-system, BlinkMacSystemFont, 'Inter', sans-serif"
 letterSpacing="-0.4"
 >
 VISA
 </text>
 </svg>
 )
}

function MastercardLogo() {
 return (
 <svg
 viewBox="0 0 32 20"
 className="h-5 w-7"
 role="img"
 aria-label="Mastercard"
 >
 <rect
 width="31"
 height="19"
 x="0.5"
 y="0.5"
 rx="3"
 fill="#fff"
 stroke="#e6e6e6"
 />
 <circle cx="13" cy="10" r="5" fill="#eb001b" />
 <circle cx="19" cy="10" r="5" fill="#f79e1b" />
 <path
 d="M16 6.2a5 5 0 0 1 0 7.6 5 5 0 0 1 0-7.6Z"
 fill="#ff5f00"
 />
 </svg>
 )
}

function AmexLogo() {
 return (
 <svg
 viewBox="0 0 32 20"
 className="h-5 w-7"
 role="img"
 aria-label="American Express"
 >
 <rect width="32" height="20" rx="3" fill="#1f72cf" />
 <text
 x="16"
 y="13.5"
 textAnchor="middle"
 fontSize="6"
 fontWeight="900"
 fill="#fff"
 fontFamily="-apple-system, BlinkMacSystemFont, 'Inter', sans-serif"
 letterSpacing="-0.1"
 >
 AMEX
 </text>
 </svg>
 )
}

function DiscoverLogo() {
 return (
 <svg
 viewBox="0 0 32 20"
 className="h-5 w-7"
 role="img"
 aria-label="Discover"
 >
 <rect
 width="31"
 height="19"
 x="0.5"
 y="0.5"
 rx="3"
 fill="#fff"
 stroke="#e6e6e6"
 />
 <text
 x="3"
 y="13"
 fontSize="5"
 fontWeight="900"
 fill="#1a1f36"
 fontFamily="-apple-system, BlinkMacSystemFont, 'Inter', sans-serif"
 letterSpacing="-0.2"
 >
 DISCOVER
 </text>
 <circle cx="26.5" cy="10" r="3" fill="#ff6000" />
 </svg>
 )
}

function Spinner() {
 return (
 <svg
 className="size-4 animate-spin"
 viewBox="0 0 24 24"
 fill="none"
 stroke="currentColor"
 strokeWidth="2"
 >
 <circle cx="12" cy="12" r="9" opacity="0.25" />
 <path d="M21 12a9 9 0 0 0-9-9" />
 </svg>
 )
}

function formatCard(input: string): string {
 const digits = input.replace(/\D/g, "").slice(0, 16)
 return digits.replace(/(.{4})/g, "$1 ").trim()
}

function formatExpiry(input: string): string {
 const digits = input.replace(/\D/g, "").slice(0, 4)
 if (digits.length <= 2) return digits
 return `${digits.slice(0, 2)} / ${digits.slice(2)}`
}

export default function CheckoutPage() {
 return (
 <MobileGate>
 <Suspense>
 <CheckoutContent />
 </Suspense>
 </MobileGate>
 )
}
