export type Plan = {
  id: "startup" | "enterprise"
  name: string
  priceMonthly: number | null
  priceLabel: string
  blurb: string
  features: string[]
  cta: string
  contact?: boolean
}

export const ANNUAL_DISCOUNT = 0.2

export const PLANS: Plan[] = [
  {
    id: "startup",
    name: "Startup",
    priceMonthly: 199,
    priceLabel: "$199",
    blurb: "For teams running production infra on AWS.",
    features: [
      "Unlimited AWS accounts",
      "Unlimited resources tracked",
      "10 team members",
      "Daily scans + drift detection",
      "Priority email support",
    ],
    cta: "Subscribe",
  },
  {
    id: "enterprise",
    name: "Enterprise",
    priceMonthly: null,
    priceLabel: "Custom",
    blurb: "For organizations with security and compliance needs.",
    features: [
      "Everything in Startup",
      "SSO / SAML / SCIM",
      "Audit log + change history",
      "Dedicated support + SLA",
      "Custom data residency",
    ],
    cta: "Talk to team",
    contact: true,
  },
]

export function getPlan(id: string): Plan | undefined {
  return PLANS.find((p) => p.id === id)
}

export function annualMonthlyPrice(monthly: number): number {
  return Math.round(monthly * (1 - ANNUAL_DISCOUNT))
}
