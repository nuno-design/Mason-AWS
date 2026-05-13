"use client"

import { motion } from "framer-motion"
import { Key, Monitor, Shield } from "lucide-react"
import { useState } from "react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Field, Section } from "@/components/ui/section"
import { SESSIONS, type Session } from "@/lib/data/user-mock"

import { SettingsPageHeader, SettingsPageShell } from "./_page-header"

export function SecurityTab() {
  const [twoFactor, setTwoFactor] = useState(false)
  const [sessions, setSessions] = useState<Session[]>(SESSIONS)

  const revoke = (id: string) =>
    setSessions((prev) => prev.filter((s) => s.id !== id))

  return (
    <SettingsPageShell>
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
      >
        <SettingsPageHeader
          title="Security"
          description="Two-factor auth and active sign-in sessions"
        />

        <div className="space-y-6">
          <Section
            icon={Shield}
            title="Two-factor authentication"
            description="Require a code from an authenticator app at sign-in"
          >
            <Field label="Status">
              <div className="flex items-center gap-3">
                <Switch checked={twoFactor} onCheckedChange={setTwoFactor} />
                <span className="text-sm text-muted-foreground">
                  {twoFactor ? "Enabled" : "Off"}
                </span>
              </div>
            </Field>
            {twoFactor && (
              <Field label="Recovery codes">
                <Button variant="secondary" size="sm">
                  <Key className="size-3.5" />
                  Generate codes
                </Button>
              </Field>
            )}
          </Section>

          <Section
            icon={Monitor}
            title="Active sessions"
            description={`${sessions.length} signed-in device${sessions.length === 1 ? "" : "s"}`}
            action={
              <Button
                variant="secondary"
                size="sm"
                disabled={sessions.length <= 1}
                onClick={() =>
                  setSessions((prev) => prev.filter((s) => s.current))
                }
              >
                Sign out all others
              </Button>
            }
          >
            <div className="-mx-4 -my-4 divide-y divide-separator">
              {sessions.map((s) => (
                <div
                  key={s.id}
                  className="grid grid-cols-[1fr_auto_auto] items-center gap-4 p-3 text-sm"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="truncate">{s.device}</span>
                      {s.current && (
                        <Badge variant="outline" className="text-xs">
                          This device
                        </Badge>
                      )}
                    </div>
                    <p className="mt-0.5 truncate text-xs text-muted-foreground">
                      {s.location}
                    </p>
                  </div>
                  <span className="text-sm text-muted-foreground">
                    {s.lastActive}
                  </span>
                  <Button
                    variant="secondary"
                    size="xs"
                    disabled={s.current}
                    onClick={() => revoke(s.id)}
                  >
                    Revoke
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
