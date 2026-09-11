'use client'

import { create } from 'zustand'
import { db } from '@/lib/db/schema'
import { tasteEngine, type TasteInput } from '@/lib/taste/taste-engine'
import type { DnaSnapshot, DnaEvolution, StylePack } from '@/types/dna'
import type { TasteProfile } from '@/types/taste'
import type { StyleDimension } from '@/types'
import { DEFAULT_STYLE_DIMENSIONS } from '@/types'

/**
 * MineMuse v2 DNA Store
 * 合并了原 taste-store + tag-store,统一管理 DNA 状态
 */
interface DnaState {
  currentDna: DnaSnapshot | null
  snapshots: DnaSnapshot[]
  tagStats: Array<{ name: string; count: number }>
  colorStats: Array<{ hex: string; name: string; count: number }>
  styleDistribution: StyleDimension[]
  loading: boolean

  refresh: () => Promise<void>
  recordSnapshot: (triggerAnalysisId?: string, note?: string) => Promise<void>
  getRadarData: () => Array<{ dimension: string; score: number; fullMark: number }>
  getTagCloud: (limit?: number) => Array<{ name: string; count: number }>
  getEvolution: (days?: number) => DnaEvolution
  exportStylePack: (packName: string, author: string) => Promise<StylePack | null>
  importStylePack: (pack: StylePack) => Promise<void>
}

function computeTrends(
  snapshots: DnaSnapshot[]
): Record<keyof TasteProfile, 'up' | 'down' | 'stable'> {
  const result: Record<string, 'up' | 'down' | 'stable'> = {}
  if (snapshots.length < 2) {
    Object.keys(DEFAULT_STYLE_DIMENSIONS.reduce((acc, d) => ({ ...acc, [d.name]: 0 }), {}) as TasteProfile).forEach(
      (k) => (result[k] = 'stable')
    )
    return result as Record<keyof TasteProfile, 'up' | 'down' | 'stable'>
  }

  const latest = snapshots[snapshots.length - 1]
  const previous = snapshots[Math.max(0, snapshots.length - 2)]
  const threshold = 5

  Object.keys(latest.tasteProfile).forEach((dim) => {
    const diff = latest.tasteProfile[dim] - previous.tasteProfile[dim]
    if (diff > threshold) result[dim] = 'up'
    else if (diff < -threshold) result[dim] = 'down'
    else result[dim] = 'stable'
  })
  return result as Record<keyof TasteProfile, 'up' | 'down' | 'stable'>
}

export const useDnaStore = create<DnaState>((set, get) => ({
  currentDna: null,
  snapshots: [],
  tagStats: [],
  colorStats: [],
  styleDistribution: DEFAULT_STYLE_DIMENSIONS.map((d) => ({ ...d, score: 0 })),
  loading: false,

  refresh: async () => {
    set({ loading: true })
    try {
      const [snapshots, analyses] = await Promise.all([
        db.dnaSnapshots.orderBy('generatedAt').toArray(),
        db.analyses.toArray(),
      ])

      const tagCountMap = new Map<string, number>()
      analyses.forEach((a) => {
        a.tags.forEach((t) => {
          tagCountMap.set(t, (tagCountMap.get(t) || 0) + 1)
        })
      })
      const tagStats = [...tagCountMap.entries()]
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count)

      const colorCountMap = new Map<string, number>()
      analyses.forEach((a) => {
        a.metadata.dominantColors.forEach((c) => {
          colorCountMap.set(c, (colorCountMap.get(c) || 0) + 1)
        })
      })
      const colorStats = [...colorCountMap.entries()]
        .map(([hex, count]) => ({ hex, name: hex, count }))
        .sort((a, b) => b.count - a.count)

      const total = analyses.length || 1
      const styleDistribution = DEFAULT_STYLE_DIMENSIONS.map((dim) => {
        const matching = analyses.filter((a) =>
          a.metadata.styleTags.some((st) => st.toLowerCase().includes(dim.name.toLowerCase()))
        )
        return {
          ...dim,
          score: Math.round((matching.length / total) * 100),
        }
      })

      const currentDna = snapshots[snapshots.length - 1] || null

      set({
        snapshots,
        currentDna,
        tagStats,
        colorStats,
        styleDistribution,
        loading: false,
      })
    } catch {
      set({ loading: false })
    }
  },

  recordSnapshot: async (triggerAnalysisId, note) => {
    const analyses = await db.analyses.toArray()
    if (analyses.length === 0) return

    const inputs: TasteInput[] = analyses.map((a) => ({
      tags: a.tags,
      brandStyles: [],
      colors: {
        palette: a.metadata.dominantColors,
        scheme: 'unknown',
      },
      components: a.metadata.styleTags,
    }))

    const dna = tasteEngine.generateDNA('default', inputs)

    const snapshot: DnaSnapshot = {
      id: `snap-${Date.now()}`,
      generatedAt: Date.now(),
      tasteProfile: dna.tasteProfile,
      topBrands: dna.topBrands,
      colorPreference: dna.colorPreference,
      totalAnalyses: analyses.length,
      triggerAnalysisId,
      note,
    }

    await db.dnaSnapshots.add(snapshot)
    await get().refresh()
  },

  getRadarData: () => {
    const { styleDistribution } = get()
    return styleDistribution.map((d) => ({
      dimension: d.label,
      score: d.score,
      fullMark: 100,
    }))
  },

  getTagCloud: (limit = 20) => {
    return get().tagStats.slice(0, limit)
  },

  getEvolution: (days = 90) => {
    const { snapshots } = get()
    const cutoff = Date.now() - days * 24 * 60 * 60 * 1000
    const recent = snapshots.filter((s) => s.generatedAt >= cutoff)

    const trends = computeTrends(recent)

    const keyMoments: DnaEvolution['keyMoments'] = []
    for (let i = 1; i < recent.length; i++) {
      const prev = recent[i - 1]
      const curr = recent[i]
      const diff = Object.keys(curr.tasteProfile).reduce((sum, k) => {
        return sum + Math.abs(curr.tasteProfile[k] - prev.tasteProfile[k])
      }, 0)
      if (diff > 50) {
        keyMoments.push({
          snapshotId: curr.id,
          reason: `DNA 大幅变化 (总变化 ${diff} 分)`,
          timestamp: curr.generatedAt,
        })
      }
    }

    return { snapshots: recent, trends, keyMoments }
  },

  exportStylePack: async (packName, author) => {
    const { currentDna, tagStats, colorStats } = get()
    if (!currentDna) return null

    const pack: StylePack = {
      id: `pack-${Date.now()}`,
      packName,
      version: '2.0.0',
      author,
      description: currentDna.note,
      createdAt: Date.now(),
      tasteProfile: currentDna.tasteProfile,
      colorPalette: colorStats.slice(0, 7).map((c) => c.hex),
      topTags: tagStats.slice(0, 10).map((t) => t.name),
      referenceAssets: [],
    }

    await db.stylePacks.add(pack)
    return pack
  },

  importStylePack: async (pack) => {
    await db.stylePacks.add(pack)
  },
}))
