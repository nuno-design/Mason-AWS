"use client"

import { DotGridBg } from "@/components/dot-grid-bg"
import { MobileGate } from "@/components/mobile-gate"
import { SandboxNavbar } from "@/components/sandbox-navbar"
import { demoApps } from "@/lib/data/apps"
import { motion } from "framer-motion"
import { Box, ChevronRight, ListChecks, MessagesSquare, Newspaper } from "lucide-react"
import { useRouter } from "next/navigation"
import { useEffect } from "react"

const appIconMap: Record<string, React.ComponentType<{ className?: string }>> = {
 todo: ListChecks,
 blog: Newspaper,
 chat: MessagesSquare,
}

export default function DemoPage() {
 const router = useRouter()

 // Starting a fresh sandbox flow — drop any lingering AWS connection state
 // so the navbar doesn't pretend the user is post-connect.
 useEffect(() => {
 try {
 sessionStorage.removeItem("mason_aws_account")
 } catch {}
 }, [])

 return (
 <MobileGate>
 <main className="relative flex min-h-svh flex-col overflow-hidden">
 <DotGridBg deadZone={{ width: 440, height: 500 }} />
 <SandboxNavbar />
 <div className="relative z-1 flex flex-1 items-center justify-center px-6">
 <motion.div
 className="flex w-full max-w-[512px] flex-col"
 initial={{ opacity: 0, y: 12 }}
 animate={{ opacity: 1, y: 0 }}
 transition={{ duration: 0.35, ease: "easeOut" }}
 >
 <div className="mb-6 text-center">
 <h1 className="text-2xl font-normal tracking-tight">
 Choose a Demo App
 </h1>
 <p className="mt-1 text-sm text-muted-foreground">
 Pick an app to see Mason deploy it end to end
 </p>
 </div>

 <div className="flex flex-col gap-2">
 {demoApps.filter((app) => app.source !== "davi").map((app, i) => {
 const Icon = appIconMap[app.id] ?? Box
 return (
 <motion.button
 key={app.id}
 onClick={() => router.push(`/plan?app=${app.id}`)}
 className="group flex w-full items-center gap-3 rounded-lg border border-border bg-card bg-clip-padding shadow-sm backdrop-blur-md p-4 text-left shadow-sm transition-colors hover:border-muted-foreground/10 hover:bg-muted"
 initial={{ opacity: 0, y: 8 }}
 animate={{ opacity: 1, y: 0 }}
 transition={{
 duration: 0.3,
 ease: "easeOut",
 delay: 0.1 + i * 0.06,
 }}
 >
 <div className="flex size-9 shrink-0 items-center justify-center rounded-md border border-border bg-card bg-clip-padding">
 <Icon className="size-4 text-primary" />
 </div>

 <div className="flex min-w-0 flex-1 flex-col">
 <span className="text-sm">{app.name}</span>
 <span className="text-sm leading-snug text-muted-foreground">
 {app.description}
 </span>
 </div>

 <ChevronRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
 </motion.button>
 )
 })}
 </div>
 </motion.div>
 </div>
 </main>
 </MobileGate>
 )
}
