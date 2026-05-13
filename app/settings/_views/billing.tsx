"use client"

import { motion } from "framer-motion"
import { CreditCard, Download, FileText, Sparkles } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Field, Section } from "@/components/ui/section"
import { BILLING } from "@/lib/data/user-mock"

import { SettingsPageHeader, SettingsPageShell } from "./_page-header"

export function BillingTab() {
  const seatsPct = Math.round((BILLING.seats.used / BILLING.seats.total) * 100)

  return (
    <SettingsPageShell>
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
      >
        <SettingsPageHeader
          title="Billing"
          description="Plan, payment, and invoices for your Mason workspace"
        />

        <div className="space-y-6">
          <Section
            icon={Sparkles}
            title="Current plan"
            description={`${BILLING.plan} · billed monthly`}
            action={
              <Button variant="secondary" size="sm">
                Change plan
              </Button>
            }
          >
            <Field label="Monthly cost">
              <span className="text-sm tabular-nums">
                ${BILLING.monthlyCost.toLocaleString()}
              </span>
            </Field>
            <Field label="Seats">
              <div className="flex items-center gap-3">
                <span className="text-sm tabular-nums">
                  {BILLING.seats.used} / {BILLING.seats.total}
                </span>
                <div className="h-1.5 w-32 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full bg-primary"
                    style={{ width: `${seatsPct}%` }}
                  />
                </div>
              </div>
            </Field>
            <Field label="Next invoice">
              <span className="text-sm text-muted-foreground">
                {BILLING.nextInvoiceDate}
              </span>
            </Field>
          </Section>

          <Section
            icon={CreditCard}
            title="Payment method"
            description="Card on file for monthly charges"
            action={
              <Button variant="secondary" size="sm">
                Update card
              </Button>
            }
          >
            <Field label="Card">
              <span className="text-sm">
                {BILLING.paymentMethod.brand} ending in {BILLING.paymentMethod.last4}
              </span>
            </Field>
            <Field label="Expires">
              <span className="text-sm text-muted-foreground">
                {BILLING.paymentMethod.expires}
              </span>
            </Field>
          </Section>

          <Section
            icon={FileText}
            title="Invoices"
            description="Download past invoices for your records"
          >
            <div className="-mx-4 -my-4 divide-y divide-separator">
              {BILLING.invoices.map((inv) => (
                <div
                  key={inv.id}
                  className="grid grid-cols-[1fr_auto_120px_auto] items-center gap-4 p-3 text-sm"
                >
                  <span>{inv.periodLabel}</span>
                  <span className="text-sm tabular-nums text-muted-foreground">
                    ${inv.amount.toLocaleString()}
                  </span>
                  <Badge variant="outline" className="justify-self-start gap-1.5 text-xs capitalize">
                    <span
                      className={`size-1.5 rounded-full ${
                        inv.status === "paid"
                          ? "bg-emerald-500"
                          : inv.status === "open"
                            ? "bg-orange-500"
                            : "bg-destructive"
                      }`}
                    />
                    {inv.status}
                  </Badge>
                  <Button variant="secondary" size="xs">
                    <Download className="size-3.5" />
                    PDF
                  </Button>
                </div>
              ))}
            </div>
          </Section>
        </div>
      </motion.div>
    </SettingsPageShell>
  )
}
