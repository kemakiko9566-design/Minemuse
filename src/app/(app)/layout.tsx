'use client'

import { type ReactNode } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Palette, Settings, Upload } from 'lucide-react'
import { I18nProvider, useTranslation } from '@/lib/i18n'
import { ThemeProvider } from '@/lib/theme/theme-provider'
import { cn } from '@/lib/utils/cn'

const navItems = [
  { href: '/dna', icon: Palette, key: 'dna.title' as const },
  { href: '/analyze', icon: Upload, key: 'analyze.title' as const },
  { href: '/settings', icon: Settings, key: 'settings.title' as const },
]

function AppShell(props: { children: ReactNode }) {
  const t = useTranslation().t
  const pathname = usePathname()
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-30 border-b border-border/50 bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/dna" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-sm font-bold text-primary-foreground">
              M
            </div>
            <span className="text-lg font-semibold">{t('common.appName')}</span>
          </Link>
          <nav className="flex items-center gap-1">
            {navItems.map((item) => {
              const active = pathname === item.href
              const Icon = item.icon
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'flex items-center gap-2 rounded-md px-3 py-1.5 text-sm font-medium transition-colors',
                    active
                      ? 'bg-primary/10 text-primary'
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                  )}
                >
                  <Icon className="h-4 w-4" />
                  <span className="hidden sm:inline">{t(item.key)}</span>
                </Link>
              )
            })}
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        {props.children}
      </main>
    </div>
  )
}

export default function AppShellLayout(props: { children: ReactNode }) {
  return (
    <ThemeProvider>
      <I18nProvider>
        <AppShell>{props.children}</AppShell>
      </I18nProvider>
    </ThemeProvider>
  )
}
