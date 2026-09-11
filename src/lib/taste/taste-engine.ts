import type { StyleDNA, TasteProfile } from '@/types/taste'

/**
 * v2 简化的 Taste Engine
 * 不再依赖 VaultAnalysis,接受任何包含 tags + visionResult 的对象
 */

export interface TasteInput {
  tags: string[]
  brandStyles?: Array<{ name: string; confidence: number }>
  colors?: {
    palette?: string[]
    scheme?: string
  }
  components?: string[]
  level4?: Partial<{
    minimalism: number
    glassmorphism: number
    darkMode: number
    cinematic: number
    premium: number
    playful: number
    organic: number
    technical: number
  }>
}

interface TagFrequency {
  tag: string
  count: number
  percentage: number
}

interface BrandFrequency {
  brand: string
  count: number
  percentage: number
}

interface AggregateStats {
  tagFrequencies: TagFrequency[]
  brandFrequencies: BrandFrequency[]
  totalAnalyses: number
}

class TasteEngine {
  calculateTasteProfile(inputs: TasteInput[]): TasteProfile {
    const stats = this.calculateStats(inputs)

    return {
      minimalism: this.calculateDimensionScore(stats, ['minimal', 'clean', 'simple', 'white_space']),
      premium: this.calculateDimensionScore(stats, ['premium', 'luxury', 'high_end', 'refined']),
      glassmorphism: this.calculateDimensionScore(stats, ['glass', 'frosted', 'transparency', 'blur']),
      appleStyle: this.calculateDimensionScore(stats, ['apple', 'san_francisco', 'clean_typography']),
      linearStyle: this.calculateDimensionScore(stats, ['linear', 'gradient', 'modern_saas', 'rounded']),
      darkMode: this.calculateDimensionScore(stats, ['dark', 'dark_mode', 'night', 'low_light']),
      cinematic: this.calculateDimensionScore(stats, ['cinematic', 'film', 'movie', 'wide_aspect']),
      playful: this.calculateDimensionScore(stats, ['playful', 'colorful', 'fun', 'whimsical']),
      organic: this.calculateDimensionScore(stats, ['organic', 'natural', 'curved', 'fluid']),
      technical: this.calculateDimensionScore(stats, ['technical', 'precise', 'grid', 'systematic']),
    }
  }

  calculateStats(inputs: TasteInput[]): AggregateStats {
    const tagMap = new Map<string, number>()
    const brandMap = new Map<string, number>()

    for (const input of inputs) {
      for (const tag of input.tags || []) {
        tagMap.set(tag, (tagMap.get(tag) || 0) + 1)
      }
      for (const brand of input.brandStyles || []) {
        brandMap.set(brand.name, (brandMap.get(brand.name) || 0) + 1)
      }
    }

    const total = inputs.length || 1

    const tagFrequencies: TagFrequency[] = [...tagMap.entries()]
      .map(([tag, count]) => ({
        tag,
        count,
        percentage: Math.round((count / total) * 100),
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 20)

    const brandFrequencies: BrandFrequency[] = [...brandMap.entries()]
      .map(([brand, count]) => ({
        brand,
        count,
        percentage: Math.round((count / total) * 100),
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10)

    return {
      tagFrequencies,
      brandFrequencies,
      totalAnalyses: inputs.length,
    }
  }

  generateDNA(vaultId: string, inputs: TasteInput[]): StyleDNA {
    const tasteProfile = this.calculateTasteProfile(inputs)
    const stats = this.calculateStats(inputs)

    const topBrands = stats.brandFrequencies.map((b) => ({
      name: b.brand,
      count: b.count,
    }))

    const colorPreference: Record<string, number> = {}

    for (const input of inputs) {
      const colors = input.colors?.palette || []
      const scheme = input.colors?.scheme || 'unknown'
      colorPreference[scheme] = (colorPreference[scheme] || 0) + 1
      colorPreference[`color_${colors.length}`] = (colorPreference[`color_${colors.length}`] || 0) + 1
    }

    return {
      id: `${Date.now()}`,
      vaultId,
      generatedAt: Date.now(),
      tasteProfile,
      topBrands,
      colorPreference,
      totalAssets: inputs.length,
      totalAnalyses: inputs.length,
    }
  }

  private calculateDimensionScore(stats: AggregateStats, keywords: string[]): number {
    const relevantTags = stats.tagFrequencies.filter((t) =>
      keywords.some((kw) => t.tag.toLowerCase().includes(kw))
    )

    if (relevantTags.length === 0) return 0

    const maxScore = Math.min(
      relevantTags.reduce((sum, t) => sum + t.percentage, 0),
      100
    )

    return Math.round(maxScore)
  }
}

export const tasteEngine = new TasteEngine()
