/**
 * DNA Evolution Tracker
 * 计算 trends + key moments
 */

interface Snapshot {
  id: string
  timestamp: number
  tasteProfile: Record<string, number>
  totalAnalyses: number
}

interface EvolutionParams {
  userId: string
  timeRange: '7d' | '30d' | '90d' | 'all'
  dimensions?: string[]
}

interface EvolutionResult {
  currentProfile: Record<string, number> | null
  trends: Record<string, 'up' | 'down' | 'stable'>
  snapshots: Snapshot[]
  keyMoments: Array<{
    snapshotId: string
    date: string
    reason: string
  }>
  summary: string
}

/**
 * 演示版:返回 mock 进化数据
 * 真实实现需要从 dnaStoreUrl 拉取 snapshots
 */
export function computeEvolution(params: EvolutionParams): EvolutionResult {
  // Mock:模拟 90 天内有 5 个 snapshot
  const now = Date.now()
  const mockSnapshots: Snapshot[] = [
    {
      id: 'snap-001',
      timestamp: now - 80 * 86400000,
      tasteProfile: { minimalism: 60, premium: 70, darkMode: 30, cinematic: 50, glassmorphism: 20 },
      totalAnalyses: 5,
    },
    {
      id: 'snap-002',
      timestamp: now - 60 * 86400000,
      tasteProfile: { minimalism: 65, premium: 75, darkMode: 35, cinematic: 45, glassmorphism: 25 },
      totalAnalyses: 12,
    },
    {
      id: 'snap-003',
      timestamp: now - 40 * 86400000,
      tasteProfile: { minimalism: 72, premium: 80, darkMode: 25, cinematic: 40, glassmorphism: 30 },
      totalAnalyses: 20,
    },
    {
      id: 'snap-004',
      timestamp: now - 20 * 86400000,
      tasteProfile: { minimalism: 78, premium: 85, darkMode: 20, cinematic: 35, glassmorphism: 40 },
      totalAnalyses: 30,
    },
    {
      id: 'snap-005',
      timestamp: now - 5 * 86400000,
      tasteProfile: { minimalism: 85, premium: 88, darkMode: 18, cinematic: 30, glassmorphism: 50 },
      totalAnalyses: 42,
    },
  ]

  const cutoff = computeCutoff(params.timeRange)
  const recent = mockSnapshots.filter((s) => s.timestamp >= cutoff)

  const currentProfile = recent.length > 0
    ? recent[recent.length - 1].tasteProfile
    : null

  // 计算 trends
  const trends: Record<string, 'up' | 'down' | 'stable'> = {}
  if (recent.length >= 2) {
    const latest = recent[recent.length - 1].tasteProfile
    const previous = recent[recent.length - 2].tasteProfile
    Object.keys(latest).forEach((dim) => {
      const diff = latest[dim] - previous[dim]
      if (diff > 5) trends[dim] = 'up'
      else if (diff < -5) trends[dim] = 'down'
      else trends[dim] = 'stable'
    })
  }

  // 检测 key moments
  const keyMoments: EvolutionResult['keyMoments'] = []
  for (let i = 1; i < recent.length; i++) {
    const prev = recent[i - 1].tasteProfile
    const curr = recent[i].tasteProfile
    for (const dim of Object.keys(curr)) {
      const diff = curr[dim] - prev[dim]
      if (Math.abs(diff) > 15) {
        keyMoments.push({
          snapshotId: recent[i].id,
          date: new Date(recent[i].timestamp).toISOString().split('T')[0],
          reason: `${dim} ${diff > 0 ? '↑' : '↓'} ${Math.abs(diff)} 分`,
        })
      }
    }
  }

  // 简单 summary
  const summary = generateSummary(trends)

  return {
    currentProfile,
    trends,
    snapshots: recent,
    keyMoments,
    summary,
  }
}

function computeCutoff(range: string): number {
  const now = Date.now()
  switch (range) {
    case '7d': return now - 7 * 86400000
    case '30d': return now - 30 * 86400000
    case '90d': return now - 90 * 86400000
    case 'all': return 0
    default: return now - 90 * 86400000
  }
}

function generateSummary(trends: Record<string, string>): string {
  const ups: string[] = []
  const downs: string[] = []
  Object.entries(trends).forEach(([dim, dir]) => {
    if (dir === 'up') ups.push(dim)
    else if (dir === 'down') downs.push(dim)
  })

  const parts: string[] = []
  if (ups.length > 0) parts.push(`${ups.join('、')} ↑`)
  if (downs.length > 0) parts.push(`${downs.join('、')} ↓`)
  return parts.length > 0
    ? `近期变化: ${parts.join(', ')}`
    : '近期无明显变化'
}
