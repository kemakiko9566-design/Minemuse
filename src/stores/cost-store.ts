'use client'

import { create } from 'zustand'
import { db } from '@/lib/db/schema'
import type { CostRecord, TokenUsage } from '@/types/vision'

/**
 * 成本追踪 (云端视觉分析)
 */
interface CostState {
  lastCost: number | null
  lastUsage: TokenUsage | null
  totalCost: number
  history: CostRecord[]
  isLoading: boolean

  recordCost: (cost: number, usage: TokenUsage, model: string) => Promise<void>
  loadHistory: () => Promise<void>
  reset: () => void
}

export const useCostStore = create<CostState>((set, get) => ({
  lastCost: null,
  lastUsage: null,
  totalCost: 0,
  history: [],
  isLoading: false,

  recordCost: async (cost, usage, model) => {
    const record: CostRecord = {
      cost,
      usage,
      model,
      mode: 'cloud',
      timestamp: Date.now(),
    }
    await db.costs.add(record as never)
    set({
      lastCost: cost,
      lastUsage: usage,
      totalCost: get().totalCost + cost,
      history: [record, ...get().history],
    })
  },

  loadHistory: async () => {
    set({ isLoading: true })
    try {
      const all = (await db.costs.toArray()) as CostRecord[]
      const total = all.reduce((sum, r) => sum + r.cost, 0)
      set({
        history: all.sort((a, b) => b.timestamp - a.timestamp),
        totalCost: total,
        isLoading: false,
      })
    } catch {
      set({ isLoading: false })
    }
  },

  reset: () =>
    set({
      lastCost: null,
      lastUsage: null,
      totalCost: 0,
      history: [],
    }),
}))
