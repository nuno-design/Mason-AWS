import { type DemoApp } from "./apps"
import { ACCOUNT_META, ACCOUNT_SETTINGS } from "./account-mock"

export type Environment = {
  name: string
  status: "active" | "inactive"
  region: string
  url: string
}

export type TeamMember = {
  name: string
  email: string
  role: "owner" | "admin" | "developer" | "viewer"
  lastActive: string
}

export type ProjectSetting = {
  label: string
  value: string
}

export type ProjectSource = {
  repo: string
  branch: string
  autoDeploy: "off" | "on-push" | "on-tag"
  buildCommand: string
}

export type ProjectAccount = {
  alias: string
  accountId: string
  region: string
  iamRole: string
}

const DEMO_TEAM: TeamMember[] = [
  { name: "Demo user", email: "demo@mason.dev", role: "owner", lastActive: "Now" },
]

const DAVI_TEAM: TeamMember[] = [
  { name: "Davi Almeida", email: "davi@davi.io", role: "owner", lastActive: "Now" },
  { name: "Priya Reddy", email: "priya.reddy@davi.io", role: "admin", lastActive: "2 hours ago" },
  { name: "Marcus Chen", email: "marcus.chen@davi.io", role: "developer", lastActive: "Yesterday" },
  { name: "Sara Okonkwo", email: "sara.okonkwo@davi.io", role: "developer", lastActive: "3 days ago" },
]

export function getTeamMembers(app: DemoApp): TeamMember[] {
  return app.source === "davi" ? DAVI_TEAM : DEMO_TEAM
}

export function getEnvironments(app: DemoApp): Environment[] {
  if (app.source === "davi") {
    return [
      { name: "Production", status: "active", region: "us-east-1", url: `${app.id}.davi.io` },
      { name: "Staging", status: "inactive", region: "us-east-1", url: `${app.id}-staging.davi.io` },
      { name: "Preview", status: "inactive", region: "us-east-1", url: `${app.id}-preview.davi.io` },
    ]
  }
  return [
    { name: "Production", status: "inactive", region: "us-east-1", url: `${app.id}.mason.dev` },
    { name: "Staging", status: "inactive", region: "us-east-1", url: `${app.id}-staging.mason.dev` },
    { name: "Sandbox", status: "active", region: "us-east-1", url: `${app.id}.sandbox.mason.dev` },
  ]
}

export function getProjectId(app: DemoApp): string {
  return `proj_${app.id}_01JHG2X`
}

export function getProjectTags(app: DemoApp): string[] {
  return ["env=prod", "owner=platform", `app=${app.id}`]
}

export function getProjectSource(app: DemoApp): ProjectSource {
  if (app.source === "davi") {
    return {
      repo: `github.com/bencho/${app.id}`,
      branch: "main",
      autoDeploy: "on-push",
      buildCommand: app.id.includes("data") ? "make build" : "npm run build",
    }
  }
  return {
    repo: `github.com/mason-demo/${app.id}`,
    branch: "main",
    autoDeploy: "off",
    buildCommand: "npm run build",
  }
}

export function getProjectAccount(app: DemoApp): ProjectAccount {
  if (app.source === "davi") {
    return {
      alias: ACCOUNT_META.alias,
      accountId: ACCOUNT_META.accountId,
      region: ACCOUNT_META.region,
      iamRole: "MasonInfraRole",
    }
  }
  return {
    alias: "Mason sandbox",
    accountId: "—",
    region: "us-east-1",
    iamRole: "mason-sandbox-role",
  }
}

export function getProjectBudget(app: DemoApp): { limit: number; spent: number; thresholds: number[] } {
  const perApp = ACCOUNT_SETTINGS.budgets.perApp.find((b) => b.appId === app.id)
  return {
    limit: perApp?.limit ?? Math.max(500, app.monthlyCost * 1.5),
    spent: app.monthlyCost,
    thresholds: ACCOUNT_SETTINGS.budgets.alertThresholds,
  }
}
