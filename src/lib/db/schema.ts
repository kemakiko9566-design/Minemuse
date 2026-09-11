import Dexie, { type EntityTable } from 'dexie'
import type { Analysis } from '@/types'
import type { CostRecord } from '@/types/vision'
import type { DnaSnapshot, StylePack } from '@/types/dna'

/**
 * MineMuse v2 简化的本地数据库
 * 3 张核心表:
 * - dnaSnapshots: DNA 历史快照 (用于审美进化追踪)
 * - analyses: 历史分析记录
 * - stylePacks: 导出的 Style Pack
 * - costs: 成本记录
 */
class MineMuseDB extends Dexie {
  dnaSnapshots!: EntityTable<DnaSnapshot, 'id'>
  analyses!: EntityTable<Analysis, 'id'>
  stylePacks!: EntityTable<StylePack, 'id'>
  costs!: EntityTable<CostRecord, 'id'>

  constructor() {
    super('MineMuse')

    this.version(3).stores({
      dnaSnapshots: 'id, generatedAt',
      analyses: 'id, assetId, templateType, createdAt',
      stylePacks: 'id, packName, createdAt',
      costs: '++id, timestamp',
    })
  }
}

export const db = new MineMuseDB()
