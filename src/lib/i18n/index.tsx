'use client'

import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react'
import { en } from './translations/en-US'
import { zh } from './translations/zh-CN'
import type { TranslationKeys } from './translations/en-US'

export type SupportedLocale = 'zh-CN' | 'en-US'

const STORAGE_KEY = 'minemuse-locale'

const translations: Record<SupportedLocale, TranslationKeys> = {
  'zh-CN': zh,
  'en-US': en,
}

function getInitialLocale(): SupportedLocale {
  if (typeof window === 'undefined') return 'en-US'
  const stored = localStorage.getItem(STORAGE_KEY)
  if (stored === 'zh-CN' || stored === 'en-US') return stored
  const browserLang = navigator.language
  if (browserLang.startsWith('zh')) return 'zh-CN'
  return 'en-US'
}

function interpolate(template: string, vars?: Record<string, string | number>): string {
  if (!vars) return template
  return template.replace(/\{(\w+)\}/g, (_, key) => {
    const val = vars[key]
    return val !== undefined ? String(val) : `{${key}}`
  })
}

interface I18nContextValue {
  locale: SupportedLocale
  setLocale: (locale: SupportedLocale) => void
  t: (path: string, vars?: Record<string, string | number>) => string
}

const I18nContext = createContext<I18nContextValue | null>(null)

function resolveTranslation(locale: SupportedLocale, path: string, vars?: Record<string, string | number>): string {
  const keys = path.split('.')
  let value: unknown = translations[locale]
  for (const key of keys) {
    if (value && typeof value === 'object' && key in value) {
      value = (value as Record<string, unknown>)[key]
    } else {
      return path
    }
  }
  if (typeof value === 'string') {
    return interpolate(value, vars)
  }
  return path
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [mounted, setMounted] = useState(false)
  const [locale, setLocaleState] = useState<SupportedLocale>('en-US')

  useEffect(() => {
    setMounted(true)
    setLocaleState(getInitialLocale())
  }, [])

  const setLocale = useCallback((newLocale: SupportedLocale) => {
    setLocaleState(newLocale)
    localStorage.setItem(STORAGE_KEY, newLocale)
  }, [])

  const t = useCallback(
    (path: string, vars?: Record<string, string | number>): string => {
      return resolveTranslation(locale, path, vars)
    },
    [locale]
  )

  if (!mounted) {
    const defaultT = (path: string, vars?: Record<string, string | number>): string => {
      return resolveTranslation('en-US', path, vars)
    }
    return (
      <I18nContext.Provider value={{ locale: 'en-US', setLocale: () => {}, t: defaultT }}>
        {children}
      </I18nContext.Provider>
    )
  }

  return (
    <I18nContext.Provider value={{ locale, setLocale, t }}>
      {children}
    </I18nContext.Provider>
  )
}

export function useTranslation(): I18nContextValue {
  const ctx = useContext(I18nContext)
  if (!ctx) {
    throw new Error('useTranslation must be used within an I18nProvider')
  }
  return ctx
}
