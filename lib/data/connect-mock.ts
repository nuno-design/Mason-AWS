export type ScanService = {
  id: string
  label: string
  icon: string
  durationMs: number
  finalCount: number
  monthlyCost: number
}

export const MOCK_SCAN_SERVICES: ScanService[] = [
  { id: "vpc", label: "VPC & networking", icon: "Network", durationMs: 1100, finalCount: 165, monthlyCost: 2610 },
  { id: "ec2", label: "EC2 instances", icon: "Server", durationMs: 1300, finalCount: 13, monthlyCost: 2140 },
  { id: "ecs", label: "ECS clusters & services", icon: "Container", durationMs: 900, finalCount: 25, monthlyCost: 4320 },
  { id: "rds", label: "RDS databases", icon: "Database", durationMs: 700, finalCount: 12, monthlyCost: 3470 },
  { id: "s3", label: "S3 buckets", icon: "HardDrive", durationMs: 800, finalCount: 72, monthlyCost: 1160 },
  { id: "iam", label: "IAM roles & policies", icon: "ShieldCheck", durationMs: 1000, finalCount: 311, monthlyCost: 0 },
  { id: "cloudwatch", label: "CloudWatch metrics & logs", icon: "Activity", durationMs: 900, finalCount: 347, monthlyCost: 1810 },
  { id: "lambda", label: "Lambda functions", icon: "Zap", durationMs: 600, finalCount: 83, monthlyCost: 390 },
  { id: "sqs-sns", label: "SQS & SNS", icon: "Inbox", durationMs: 500, finalCount: 34, monthlyCost: 160 },
  { id: "elb", label: "Load balancers", icon: "Globe", durationMs: 600, finalCount: 8, monthlyCost: 500 },
  { id: "other", label: "Other", icon: "Boxes", durationMs: 400, finalCount: 18, monthlyCost: 100 },
]

export const MOCK_SCAN_TOTAL = MOCK_SCAN_SERVICES.reduce(
  (sum, s) => sum + s.finalCount,
  0,
)

export const MOCK_SCAN_TOTAL_MONTHLY_COST = MOCK_SCAN_SERVICES.reduce(
  (sum, s) => sum + s.monthlyCost,
  0,
)

export const MOCK_SCAN_SAVINGS_POTENTIAL = Math.round(
  MOCK_SCAN_TOTAL_MONTHLY_COST * 0.12,
)

export const MOCK_SCAN_SECURITY_FINDINGS = 14

export const MOCK_SCAN_REGIONS_TOTAL = 17
export const MOCK_SCAN_REGIONS_FOUND = 4

export type Finding = {
  id: string
  severity: "high" | "medium" | "low"
  title: string
  detail: string
}

export const MOCK_SECURITY_FINDINGS: Finding[] = [
  { id: "sec-1", severity: "high", title: "12 security groups open to 0.0.0.0/0", detail: "Inbound rules allow public access on ports 22, 3306, and 5432" },
  { id: "sec-2", severity: "high", title: "3 S3 buckets are publicly readable", detail: "Bucket policies grant s3:GetObject to AWS principal *" },
  { id: "sec-3", severity: "medium", title: "8 IAM users without MFA", detail: "Console-enabled users missing virtual or hardware MFA" },
  { id: "sec-4", severity: "medium", title: "5 RDS instances unencrypted at rest", detail: "Storage encryption is disabled — KMS key required for compliance" },
  { id: "sec-5", severity: "low", title: "Root account has active access keys", detail: "AWS recommends never using access keys for the root user" },
]

export type AppServiceBreakdown = {
  label: string
  icon: string
  count: number
  monthlyCost: number
}

export type DiscoveredApp = {
  id: string
  name: string
  description: string
  resourceCount: number
  monthlyCost: number
  services: AppServiceBreakdown[]
}

export const MOCK_DISCOVERED_APPS: DiscoveredApp[] = [
  {
    id: "main-api",
    name: "main-api",
    description: "Customer-facing REST API and worker fleet",
    resourceCount: 259,
    monthlyCost: 5870,
    services: [
      { label: "ECS clusters & services", icon: "Container", count: 9, monthlyCost: 2680 },
      { label: "RDS databases", icon: "Database", count: 5, monthlyCost: 1560 },
      { label: "Load balancers", icon: "Globe", count: 2, monthlyCost: 80 },
      { label: "S3 buckets", icon: "HardDrive", count: 14, monthlyCost: 180 },
      { label: "Lambda functions", icon: "Zap", count: 18, monthlyCost: 90 },
      { label: "SQS & SNS", icon: "Inbox", count: 8, monthlyCost: 40 },
      { label: "CloudWatch metrics & logs", icon: "Activity", count: 95, monthlyCost: 580 },
      { label: "VPC & networking", icon: "Network", count: 41, monthlyCost: 610 },
      { label: "IAM roles & policies", icon: "ShieldCheck", count: 65, monthlyCost: 0 },
      { label: "EC2 instances", icon: "Server", count: 2, monthlyCost: 50 },
    ],
  },
  {
    id: "data-pipeline",
    name: "data-pipeline",
    description: "Event ingestion + nightly batch jobs",
    resourceCount: 198,
    monthlyCost: 4180,
    services: [
      { label: "EC2 instances", icon: "Server", count: 6, monthlyCost: 1800 },
      { label: "ECS clusters & services", icon: "Container", count: 8, monthlyCost: 1000 },
      { label: "S3 buckets", icon: "HardDrive", count: 24, monthlyCost: 640 },
      { label: "Lambda functions", icon: "Zap", count: 31, monthlyCost: 190 },
      { label: "RDS databases", icon: "Database", count: 1, monthlyCost: 250 },
      { label: "SQS & SNS", icon: "Inbox", count: 14, monthlyCost: 80 },
      { label: "CloudWatch metrics & logs", icon: "Activity", count: 58, monthlyCost: 130 },
      { label: "VPC & networking", icon: "Network", count: 18, monthlyCost: 90 },
      { label: "IAM roles & policies", icon: "ShieldCheck", count: 38, monthlyCost: 0 },
    ],
  },
  {
    id: "marketing-site",
    name: "marketing-site",
    description: "Static site + edge CDN",
    resourceCount: 49,
    monthlyCost: 480,
    services: [
      { label: "Load balancers", icon: "Globe", count: 3, monthlyCost: 300 },
      { label: "S3 buckets", icon: "HardDrive", count: 8, monthlyCost: 50 },
      { label: "Lambda functions", icon: "Zap", count: 8, monthlyCost: 40 },
      { label: "CloudWatch metrics & logs", icon: "Activity", count: 14, monthlyCost: 80 },
      { label: "VPC & networking", icon: "Network", count: 4, monthlyCost: 10 },
      { label: "IAM roles & policies", icon: "ShieldCheck", count: 12, monthlyCost: 0 },
    ],
  },
  {
    id: "internal-tools",
    name: "internal-tools",
    description: "Admin dashboards and reporting jobs",
    resourceCount: 124,
    monthlyCost: 1820,
    services: [
      { label: "ECS clusters & services", icon: "Container", count: 8, monthlyCost: 640 },
      { label: "RDS databases", icon: "Database", count: 2, monthlyCost: 420 },
      { label: "CloudWatch metrics & logs", icon: "Activity", count: 38, monthlyCost: 260 },
      { label: "VPC & networking", icon: "Network", count: 18, monthlyCost: 260 },
      { label: "EC2 instances", icon: "Server", count: 1, monthlyCost: 90 },
      { label: "S3 buckets", icon: "HardDrive", count: 8, monthlyCost: 50 },
      { label: "Load balancers", icon: "Globe", count: 1, monthlyCost: 40 },
      { label: "Lambda functions", icon: "Zap", count: 14, monthlyCost: 40 },
      { label: "SQS & SNS", icon: "Inbox", count: 6, monthlyCost: 20 },
      { label: "IAM roles & policies", icon: "ShieldCheck", count: 28, monthlyCost: 0 },
    ],
  },
  {
    id: "shared-infra",
    name: "shared-infra",
    description: "Networking, IAM, and shared databases",
    resourceCount: 458,
    monthlyCost: 4310,
    services: [
      { label: "VPC & networking", icon: "Network", count: 84, monthlyCost: 1640 },
      { label: "RDS databases", icon: "Database", count: 4, monthlyCost: 1240 },
      { label: "CloudWatch metrics & logs", icon: "Activity", count: 142, monthlyCost: 760 },
      { label: "S3 buckets", icon: "HardDrive", count: 18, monthlyCost: 240 },
      { label: "EC2 instances", icon: "Server", count: 4, monthlyCost: 200 },
      { label: "Load balancers", icon: "Globe", count: 2, monthlyCost: 80 },
      { label: "Lambda functions", icon: "Zap", count: 12, monthlyCost: 30 },
      { label: "SQS & SNS", icon: "Inbox", count: 6, monthlyCost: 20 },
      { label: "IAM roles & policies", icon: "ShieldCheck", count: 168, monthlyCost: 0 },
      { label: "Other", icon: "Boxes", count: 18, monthlyCost: 100 },
    ],
  },
]

export const MOCK_COST_FINDINGS: Finding[] = [
  { id: "cost-1", severity: "high", title: "3 idle EC2 instances ($420/mo)", detail: "Avg CPU < 2% over the last 30 days — candidates for stop or rightsize" },
  { id: "cost-2", severity: "high", title: "8 unattached EBS volumes ($210/mo)", detail: "Volumes have not been attached to any instance for 30+ days" },
  { id: "cost-3", severity: "medium", title: "RDS instances oversized ($640/mo)", detail: "2 databases at < 15% CPU and < 30% memory utilization" },
  { id: "cost-4", severity: "medium", title: "S3 buckets without lifecycle rules ($310/mo)", detail: "Old objects in 9 buckets could move to Glacier tiering" },
  { id: "cost-5", severity: "low", title: "Fargate Savings Plan coverage at 38%", detail: "Switch stable ECS workloads to Compute Savings Plans" },
]

export type Role = "owner" | "admin" | "developer" | "viewer"

export type RoleDef = {
  id: Role
  label: string
  summary: string
}

export const ROLE_DEFS: RoleDef[] = [
  { id: "owner", label: "Owner", summary: "Full control, including billing and disconnecting the account" },
  { id: "admin", label: "Admin", summary: "Manage members, settings, and policies; deploy to any environment" },
  { id: "developer", label: "Developer", summary: "Deploy to non-prod, view all resources, request prod deploys" },
  { id: "viewer", label: "Viewer", summary: "Read-only access to dashboards, resources, and activity" },
]

export type Capability =
  | "view_resources"
  | "deploy_nonprod"
  | "deploy_prod"
  | "edit_settings"
  | "manage_members"
  | "manage_billing"

export const CAPABILITIES: { id: Capability; label: string }[] = [
  { id: "view_resources", label: "View resources & costs" },
  { id: "deploy_nonprod", label: "Deploy to non-prod" },
  { id: "deploy_prod", label: "Deploy to prod" },
  { id: "edit_settings", label: "Change account settings" },
  { id: "manage_members", label: "Invite & manage members" },
  { id: "manage_billing", label: "Billing & disconnect" },
]

export const ROLE_CAPABILITIES: Record<Role, Capability[]> = {
  owner: ["view_resources", "deploy_nonprod", "deploy_prod", "edit_settings", "manage_members", "manage_billing"],
  admin: ["view_resources", "deploy_nonprod", "deploy_prod", "edit_settings", "manage_members"],
  developer: ["view_resources", "deploy_nonprod"],
  viewer: ["view_resources"],
}

export type IamUser = {
  id: string
  name: string
  username: string
  lastActive: string
  email: string
  role: Role
}

export const MOCK_IAM_USERS: IamUser[] = [
  {
    id: "u1",
    name: "Priya Reddy",
    username: "priya.r",
    lastActive: "2 hours ago",
    email: "priya.reddy@example.com",
    role: "owner",
  },
  {
    id: "u2",
    name: "Marcus Chen",
    username: "mchen",
    lastActive: "yesterday",
    email: "marcus.chen@example.com",
    role: "admin",
  },
  {
    id: "u3",
    name: "Sara Okonkwo",
    username: "sara.o",
    lastActive: "3 days ago",
    email: "sara.okonkwo@example.com",
    role: "developer",
  },
  {
    id: "u4",
    name: "Diego Alvarez",
    username: "diego.a",
    lastActive: "last week",
    email: "diego.alvarez@example.com",
    role: "developer",
  },
  {
    id: "u5",
    name: "Hannah Müller",
    username: "hmuller",
    lastActive: "2 weeks ago",
    email: "hannah.muller@example.com",
    role: "viewer",
  },
]

export const MOCK_MASON_AWS_ACCOUNT = "123456789012"

export function makeExternalId(workspace = "acme", random = "k7p2x4q9") {
  return `mason-${workspace}-${random}`
}
