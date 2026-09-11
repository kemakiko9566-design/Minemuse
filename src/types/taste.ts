export interface TasteProfile {
  minimalism: number
  premium: number
  glassmorphism: number
  appleStyle: number
  linearStyle: number
  darkMode: number
  cinematic: number
  playful: number
  organic: number
  technical: number
  [key: string]: number
}

export interface StyleDNA {
  id: string
  vaultId: string
  generatedAt: number
  tasteProfile: TasteProfile
  topBrands: Array<{ name: string; count: number }>
  colorPreference: Record<string, number>
  totalAssets: number
  totalAnalyses: number
}

export interface DNAHistoryEntry {
  timestamp: number
  tasteProfile: TasteProfile
  totalAssets: number
}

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
  referenceAssets: string[]
}
