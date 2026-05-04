"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { useTheme } from "next-themes"
import {
  ArrowUpRight,
  BookOpen,
  CreditCard,
  Keyboard,
  LifeBuoy,
  LogOut,
  Palette,
  Plug,
  Settings,
  Sparkles,
} from "lucide-react"

import { Avatar, AvatarInitials } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { THEMES } from "@/components/theme-provider"
import { CURRENT_USER, themeLabel } from "@/lib/data/user-mock"
import { usePreferences } from "@/lib/preferences"

export function UserMenu() {
  const router = useRouter()
  const { theme, setTheme } = useTheme()
  const { avatarImage } = usePreferences()
  const [mounted, setMounted] = React.useState(false)
  const [committedTheme, setCommittedTheme] = React.useState<string | undefined>()
  const baselineThemeRef = React.useRef<string | null>(null)
  const committedRef = React.useRef(false)

  React.useEffect(() => {
    setMounted(true)
  }, [])

  // Sync committed theme to live theme whenever no preview is active
  React.useEffect(() => {
    if (mounted && baselineThemeRef.current === null) {
      setCommittedTheme(theme)
    }
  }, [mounted, theme])

  const goSettings = (tab?: string) => {
    if (typeof window !== "undefined") {
      const path = window.location.pathname + window.location.search
      if (!path.startsWith("/settings")) {
        try {
          sessionStorage.setItem("mason_settings_return", path)
        } catch {}
      }
    }
    router.push(tab ? `/settings?tab=${tab}` : "/settings")
  }

  const handleSubOpenChange = (open: boolean) => {
    if (open) {
      baselineThemeRef.current = theme ?? null
      committedRef.current = false
    } else if (!committedRef.current && baselineThemeRef.current) {
      setTheme(baselineThemeRef.current)
    }
  }

  const previewTheme = (name: string) => {
    if (theme !== name) setTheme(name)
  }

  const commitTheme = (name: string) => {
    committedRef.current = true
    baselineThemeRef.current = name
    setCommittedTheme(name)
    setTheme(name)
  }

  const handleRootOpenChange = (open: boolean) => {
    if (!open && !committedRef.current && baselineThemeRef.current) {
      setTheme(baselineThemeRef.current)
    }
    if (!open) {
      baselineThemeRef.current = null
    }
  }

  return (
    <DropdownMenu onOpenChange={handleRootOpenChange}>
      <DropdownMenuTrigger
        aria-label="Open user menu"
        className="rounded-full outline-none ring-offset-background transition-opacity hover:opacity-80 focus-visible:ring-2 focus-visible:ring-ring/50 data-[state=open]:opacity-80"
      >
        <Avatar size="default" image={avatarImage} alt={CURRENT_USER.name}>
          <AvatarInitials name={CURRENT_USER.name} />
        </Avatar>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64">
        <div className="flex items-center gap-2.5 p-1.5">
          <Avatar size="lg">
            <AvatarInitials name={CURRENT_USER.name} />
          </Avatar>
          <div className="min-w-0">
            <p className="truncate text-sm">{CURRENT_USER.name}</p>
            <p className="mt-0.5 truncate text-xs text-muted-foreground">{CURRENT_USER.email}</p>
          </div>
        </div>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => goSettings()}>
          <Settings />
          Settings
          <DropdownMenuShortcut>⌘,</DropdownMenuShortcut>
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => goSettings("billing")}>
          <CreditCard />
          Billing
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => goSettings("integrations")}>
          <Plug />
          Integrations
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuSub onOpenChange={handleSubOpenChange}>
          <DropdownMenuSubTrigger>
            <Palette />
            Theme
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent className="w-44">
            <DropdownMenuRadioGroup
              value={mounted ? committedTheme : undefined}
              onValueChange={commitTheme}
            >
              {THEMES.map((name) => (
                <DropdownMenuRadioItem
                  key={name}
                  value={name}
                  onMouseEnter={() => previewTheme(name)}
                  onFocus={() => previewTheme(name)}
                >
                  {themeLabel(name)}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        <DropdownMenuItem onSelect={() => goSettings("customization")}>
          <Keyboard />
          Keyboard shortcuts
          <DropdownMenuShortcut>?</DropdownMenuShortcut>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => window.open("https://mason.dev", "_blank")}>
          <BookOpen />
          Documentation
          <ArrowUpRight className="ml-auto !size-3.5 text-muted-foreground" />
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => window.open("mailto:support@mason.dev")}>
          <LifeBuoy />
          Contact support
        </DropdownMenuItem>
        <DropdownMenuItem>
          <Sparkles />
          What's new
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => router.push("/")}>
          <LogOut />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
