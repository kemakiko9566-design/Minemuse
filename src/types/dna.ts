// MineMuse v2 DNA 类型定义

import type { TasteProfile } from './taste'

/**
 * DNA 单次快照
 * 每次分析完成后,记录一份当前 DNA 状态
 * 用于追踪审美随时间的变化
 */
export interface DnaSnapshot {
  id: string
  generatedAt: number
  tasteProfile: TasteProfile
  topBrands: Array<{ name: string; count: number }>
  colorPreference: Record<string, number>
  totalAnalyses: number
  triggerAnalysisId?: string  // 由哪次分析触发
  note?: string                // 用户可备注
}

/**
 * 导出的 Style Pack
 * 用户可以导出自己的 DNA + 参考图片,分享给他人或备份
 */
export interface StylePack {
  id: string
  packName: string
  version: string
  author: string
  description?: string
  createdAt: number
  tasteProfile: TasteProfile
  colorPalette: string[]
  topTags: string[]
  referenceAssets: string[]  // base64 缩略图或 URL
}

/**
 * DNA 进化追踪
 * 聚合多个 Snapshot,得到趋势数据
 */
export interface DnaEvolution {
  snapshots: DnaSnapshot[]
  trends: Record<keyof TasteProfile, 'up' | 'down' | 'stable'>
  keyMoments: Array<{
    snapshotId: string
    reason: string  // 标志性变化
    timestamp: number
  }>
}
