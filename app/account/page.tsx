"use client"

import { MobileGate } from "@/components/mobile-gate"
import { SandboxNavbar } from "@/components/sandbox-navbar"
import { SidebarNav, type SidebarNavItem } from "@/components/sidebar-nav"
import { motion } from "framer-motion"
import {
  Activity,
  AppWindow,
  CircleDollarSign,
  GitCompareArrows,
  LayoutDashboard,
  Lightbulb,
  Settings,
} from "lucide-react"
import { Suspense, useEffect, useState } from "react"
import { OverviewTab } from "./_views/overview"
import { AppsTab } from "./_views/apps"
import { DriftTab } from "./_views/drift"
import { CostTab } from "./_views/cost"
import { InsightsTab } from "./_views/insights"
import { ActivityTab } from "./_views/activity"
import { SettingsTab } from "./_views/settings"

type TabKey =
  | "overview"
  | "apps"
  | "drift"
  | "cost"
  | "insights"
  | "activity"
  | "settings"

const tabs: SidebarNavItem<TabKey>[] = [
  { key: "overview", label: "Overview", icon: LayoutDashboard },
  { key: "apps", label: "Apps", icon: AppWindow },
  { key: "drift", label: "Drift", icon: GitCompareArrows },
  { key: "cost", label: "Cost", icon: CircleDollarSign },
  { key: "insights", label: "Insights", icon: Lightbulb },
  { key: "activity", label: "Activity", icon: Activity },
  { key: "settings", label: "Settings", icon: Settings },
]

function AccountContent() {
  const [awsAccount, setAwsAccount] = useState<string | undefined>(undefined)
  const [activeTab, setActiveTab] = useState<TabKey>("overview")

  useEffect(() => {
    try {
      const stored = sessionStorage.getItem("mason_aws_account")
      if (stored === "Davi") {
        sessionStorage.setItem("mason_aws_account", "davi-prod")
        setAwsAccount("davi-prod")
      } else if (stored) {
        setAwsAccount(stored)
      } else {
        setAwsAccount("davi-prod")
      }
    } catch {
      setAwsAccount("davi-prod")
    }
  }, [])

  return (
    <MobileGate>
      <main className="flex h-svh flex-col overflow-hidden">
        <SandboxNavbar awsAccount={awsAccount ?? "davi-prod"} />
        <div className="flex min-h-0 flex-1">
          <motion.div
            data-slot="dashboard"
            className="flex flex-1"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
          >
            <SidebarNav
              items={tabs}
              activeKey={activeTab}
              onSelect={setActiveTab}
              layoutId="account-sidebar-active-indicator"
            />
            <div data-slot="main-content" className="flex min-h-0 min-w-0 flex-1 flex-col">
              {activeTab === "overview" && (
                <OverviewTab onNavigate={(t) => setActiveTab(t as TabKey)} />
              )}
              {activeTab === "apps" && <AppsTab />}
              {activeTab === "drift" && <DriftTab />}
              {activeTab === "cost" && <CostTab />}
              {activeTab === "insights" && <InsightsTab />}
              {activeTab === "activity" && <ActivityTab />}
              {activeTab === "settings" && <SettingsTab />}
            </div>
          </motion.div>
        </div>
      </main>
    </MobileGate>
  )
}

export default function AccountPage() {
  return (
    <Suspense>
      <AccountContent />
    </Suspense>
  )
}
