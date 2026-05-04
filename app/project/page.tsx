"use client"

import { SandboxNavbar } from "@/components/sandbox-navbar"
import { SidebarNav, type SidebarNavItem } from "@/components/sidebar-nav"
import { OverviewTab } from "./_views/overview"
import { ResourcesTab } from "./_views/resources"
import { MonitoringTab } from "./_views/monitoring"
import { InsightsTab } from "./_views/insights"
import { DeploymentsTab } from "./_views/deployments"
import { LogsTab } from "./_views/logs"
import { SettingsTab } from "./_views/settings"
import { getAppById } from "@/lib/data/apps"
import type { Deployment } from "@/lib/data/mock-deployments"
import { motion } from "framer-motion"
import {
  BarChart3,
  Boxes,
  FileText,
  LayoutDashboard,
  Lightbulb,
  Rocket,
  Settings,
} from "lucide-react"
import { useRouter, useSearchParams } from "next/navigation"
import { type Resource } from "@/lib/data/apps"
import { MobileGate } from "@/components/mobile-gate"
import React, { Suspense, useEffect, useMemo, useState } from "react"

type TabKey = "overview" | "resources" | "monitoring" | "insights" | "deployments" | "logs" | "settings"

const navItems: SidebarNavItem<TabKey>[] = [
  { key: "overview", label: "Overview", icon: LayoutDashboard },
  { key: "resources", label: "Resources", icon: Boxes },
  { key: "monitoring", label: "Monitoring", icon: BarChart3 },
  { key: "insights", label: "Insights", icon: Lightbulb },
  { key: "deployments", label: "Deployments", icon: Rocket },
  { key: "logs", label: "Logs", icon: FileText },
  { key: "settings", label: "Settings", icon: Settings },
]

function ProjectContent({
  activeTab,
  setActiveTab,
}: {
  activeTab: TabKey
  setActiveTab: (next: TabKey) => void
}) {
  const searchParams = useSearchParams()
  const router = useRouter()
  const appId = searchParams.get("app") ?? "todo"
  const baseApp = getAppById(appId)

  // Resources from deploy flow are picked up only on the initial mount;
  // switching apps via the breadcrumb dropdown should re-derive from the
  // newly selected app's data.
  const appResources = useMemo<Resource[]>(() => {
    if (typeof window !== "undefined") {
      try {
        const stored = sessionStorage.getItem("mason_project_resources")
        if (stored) {
          sessionStorage.removeItem("mason_project_resources")
          return JSON.parse(stored)
        }
      } catch {}
    }
    return baseApp?.resources ?? []
    // baseApp is recomputed when appId changes — that's our trigger.
  }, [baseApp])

  const app = baseApp ? { ...baseApp, resources: appResources } : null
  const [awsAccount, setAwsAccount] = useState<string | undefined>(undefined)
  useEffect(() => {
    try {
      const stored = sessionStorage.getItem("mason_aws_account")
      if (stored === "Davi") {
        sessionStorage.setItem("mason_aws_account", "davi-prod")
        setAwsAccount("davi-prod")
      } else if (stored) {
        setAwsAccount(stored)
      }
    } catch {}
  }, [])
  const [resourceFocus, setResourceFocus] = useState<{ id: string; tab?: string; nonce: number } | null>(null)

  // Staged config edits — lifted out of ResourcesTab so the pending-changes
  // indicator and plan screen are available across every project tab.
  const [stagedChanges, setStagedChanges] = useState<Record<string, Record<string, string | boolean>>>({})
  const [stagedAt, setStagedAt] = useState<Record<string, Record<string, number>>>({})
  const [stagedAdditions, setStagedAdditions] = useState<string[]>([])
  const [reviewOpen, setReviewOpen] = useState(false)
  const [extraDeployments, setExtraDeployments] = useState<Deployment[]>([])

  const appendDeployment = (d: Deployment) => setExtraDeployments((prev) => [d, ...prev])

  const stagedFieldCount = useMemo(
    () =>
      Object.values(stagedChanges).reduce((sum, edits) => sum + Object.keys(edits).length, 0) +
      stagedAdditions.length,
    [stagedChanges, stagedAdditions],
  )

  if (!app) {
    router.replace("/demo")
    return null
  }

  return (
    <MobileGate>
    <main className="flex h-svh flex-col overflow-hidden">
      <div className="flex h-full flex-col">
      <SandboxNavbar
        appName={app.name}
        deployed
        awsAccount={awsAccount}
        pendingChanges={stagedFieldCount}
        onReviewChanges={() => {
          if (activeTab !== "resources") setActiveTab("resources")
          setReviewOpen(true)
        }}
      />
      <div className="flex min-h-0 flex-1">
        <motion.div
          data-slot="dashboard"
          className="flex flex-1"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
        >
          <SidebarNav
            items={navItems}
            activeKey={activeTab}
            onSelect={setActiveTab}
            layoutId="project-sidebar-active-indicator"
          />

          {/* Main content area. App-level remount happens at the
              ProjectContentRouter wrapper; tabs swap freely inside. */}
          <div data-slot="main-content" className="flex min-h-0 min-w-0 flex-1 flex-col">
            {activeTab === "overview" && <OverviewTab app={app} onNavigate={(tab) => setActiveTab(tab as TabKey)} />}
            {activeTab === "monitoring" && (
              <MonitoringTab
                app={app}
                onOpenResource={(id) => {
                  setResourceFocus({ id, tab: "metrics", nonce: Date.now() })
                  setActiveTab("resources")
                }}
              />
            )}
            {activeTab === "insights" && <InsightsTab app={app} />}
            {activeTab === "deployments" && <DeploymentsTab app={app} extraDeployments={extraDeployments} />}
            {activeTab === "logs" && <LogsTab app={app} />}
            {activeTab === "settings" && <SettingsTab app={app} />}
            <ResourcesTab
              app={app}
              appId={appId}
              isActive={activeTab === "resources"}
              focus={resourceFocus}
              onFocusConsumed={() => setResourceFocus(null)}
              stagedChanges={stagedChanges}
              setStagedChanges={setStagedChanges}
              stagedAt={stagedAt}
              setStagedAt={setStagedAt}
              stagedAdditions={stagedAdditions}
              setStagedAdditions={setStagedAdditions}
              reviewOpen={reviewOpen}
              setReviewOpen={setReviewOpen}
              awsAccount={awsAccount}
              onDeploymentApplied={appendDeployment}
            />
          </div>
        </motion.div>
      </div>
      </div>
    </main>
    </MobileGate>
  )
}

function ProjectContentRouter() {
  const searchParams = useSearchParams()
  const appId = searchParams.get("app") ?? "todo"
  // activeTab is owned by the router (above the appId-keyed remount) so it
  // persists when the user switches apps via the breadcrumb dropdown.
  // Everything else (layout pass, selections, animations) resets cleanly
  // because ProjectContent itself is keyed on appId.
  const [activeTab, setActiveTab] = useState<TabKey>("resources")
  return (
    <ProjectContent
      key={appId}
      activeTab={activeTab}
      setActiveTab={setActiveTab}
    />
  )
}

export default function ProjectPage() {
  return (
    <Suspense>
      <ProjectContentRouter />
    </Suspense>
  )
}
