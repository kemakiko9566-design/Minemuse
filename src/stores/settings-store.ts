'use client'

import { create } from 'zustand'
import { db } from '@/lib/db/schema'
import type { AnalysisTemplateType } from '@/types'

/**
 * MineMuse v2 Settings Store
 * 包含 UI 状态 + 偏好设置 + 数据管理
 */
type Theme = 'light' | 'dark' | 'system'

interface SettingsState {
  // 主题
  theme: Theme
  setTheme: (theme: Theme) => void

  // 默认模板
  defaultTemplate: AnalysisTemplateType
  setDefaultTemplate: (template: AnalysisTemplateType) => void

  // API Key (明文,W2 会改为 Web Crypto 加密)
  visionApiKey: string
  setVisionApiKey: (key: string) => void

  // 数据管理
  exportAll: () => Promise<unknown>
  clearAll: () => Promise<void>
}

const THEME_KEY = 'minemuse-theme'
const DEFAULT_TEMPLATE_KEY = 'minemuse-default-template'
const API_KEY = 'minemuse-vision-api-key'

function loadInitial(): Pick<SettingsState, 'theme' | 'defaultTemplate' | 'visionApiKey'> {
  if (typeof window === 'undefined') {
    return { theme: 'system', defaultTemplate: 'ui_analysis', visionApiKey: '' }
  }
  return {
    theme: (localStorage.getItem(THEME_KEY) as Theme) || 'system',
    defaultTemplate:
      (localStorage.getItem(DEFAULT_TEMPLATE_KEY) as AnalysisTemplateType) || 'ui_analysis',
    visionApiKey: localStorage.getItem(API_KEY) || '',
  }
}

export const useSettingsStore = create<SettingsState>((set) => {
  const initial = loadInitial()
  return {
    ...initial,

    setTheme: (theme) => {
      if (typeof window !== 'undefined') localStorage.setItem(THEME_KEY, theme)
      set({ theme })
    },

    setDefaultTemplate: (template) => {
      if (typeof window !== 'undefined')
        localStorage.setItem(DEFAULT_TEMPLATE_KEY, template)
      set({ defaultTemplate: template })
    },

    setVisionApiKey: (key) => {
      if (typeof window !== 'undefined') localStorage.setItem(API_KEY, key)
      set({ visionApiKey: key })
    },

    exportAll: async () => {
      const [snapshots, analyses, packs, costs] = await Promise.all([
        db.dnaSnapshots.toArray(),
        db.analyses.toArray(),
        db.stylePacks.toArray(),
        db.costs.toArray(),
      ])
      return {
        version: 2,
        exportedAt: Date.now(),
        snapshots,
        analyses,
        packs,
        costs,
      }
    },

    clearAll: async () => {
      await db.transaction(
        'rw',
        [db.dnaSnapshots, db.analyses, db.stylePacks, db.costs],
        async () => {
          await db.dnaSnapshots.clear()
          await db.analyses.clear()
          await db.stylePacks.clear()
          await db.costs.clear()
        }
      )
    },
  }
})
