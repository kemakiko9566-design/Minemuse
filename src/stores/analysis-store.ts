'use client'

import { create } from 'zustand'
import type { Analysis, AnalysisTemplateType } from '@/types'
import { generateId } from '@/lib/utils/id'

/**
 * MineMuse v2 Analysis Store
 * 管理分析状态 + 简化后的本地/云端调用
 */
interface AnalysisState {
  currentAnalysis: Analysis | null
  isAnalyzing: boolean
  error: string | null
  history: Analysis[]

  setAnalyzing: (analyzing: boolean) => void
  setError: (error: string | null) => void
  setCurrent: (analysis: Analysis | null) => void
  addToHistory: (analysis: Analysis) => void
  clearError: () => void
  buildAnalysis: (params: {
    title: string
    templateType: AnalysisTemplateType
    rawAnalysis: string
    tags: string[]
    dominantColors: string[]
    styleTags: string[]
    locale?: string
  }) => Analysis
}

export const useAnalysisStore = create<AnalysisState>((set) => ({
  currentAnalysis: null,
  isAnalyzing: false,
  error: null,
  history: [],

  setAnalyzing: (analyzing) => set({ isAnalyzing: analyzing }),
  setError: (error) => set({ error }),
  setCurrent: (analysis) => set({ currentAnalysis: analysis }),
  addToHistory: (analysis) =>
    set((state) => ({ history: [analysis, ...state.history] })),
  clearError: () => set({ error: null }),

  buildAnalysis: (params) => {
    const analysis: Analysis = {
      id: generateId(),
      assetId: generateId(),
      templateType: params.templateType,
      title: params.title,
      summary: params.rawAnalysis.slice(0, 200),
      tags: params.tags,
      analysis: params.rawAnalysis,
      generatedPrompt: '',
      metadata: {
        dominantColors: params.dominantColors,
        styleTags: params.styleTags,
      },
      createdAt: Date.now(),
    }
    return analysis
  },
}))
