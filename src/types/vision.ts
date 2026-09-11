export interface VisionProvider {
  analyze(image: File, template: AnalysisTemplate): Promise<VisionResult>
}

export interface VisionResult {
  level1: VisionLevel1
  level2: VisionLevel2
  level3: VisionLevel3
  level4: VisionLevel4
}

export interface VisionLevel1 {
  category: VisionCategory
  subCategory: string
  confidence: number
  description: string
}

export type VisionCategory = 'web_page' | 'poster' | 'photography' | 'product' | 'ui_design' | 'illustration' | 'architecture' | 'video_still' | 'unknown'

export interface VisionLevel2 {
  brandStyles: Array<{ name: string; confidence: number }>
  designEra?: string
  influences: string[]
}

export interface VisionLevel3 {
  colors: { palette: string[]; scheme: string; dominantHues: string[] }
  typography?: { primaryFont?: string; classification?: string; weights?: string[] }
  layout?: { type: string; grid: string; whiteSpace: string }
  components: string[]
  animations?: string[]
}

export interface VisionLevel4 {
  minimalism: number
  glassmorphism: number
  darkMode: number
  cinematic: number
  premium: number
  playful: number
  organic: number
  technical: number
  [key: string]: number
}

export type ProviderType = 'gemini' | 'gpt4o' | 'claude' | 'qwen-vl' | 'custom'

export interface ProviderConfig {
  type: ProviderType
  apiKey: string
  modelName: string
  temperature: number
  maxTokens: number
}

export interface VisionPromptTemplate {
  id: string
  name: string
  version: string
  provider: ProviderType
  systemPrompt: string
  outputSchema: Record<string, unknown>
}

export interface AnalysisTemplate {
  type: string
  templateType: string
  systemPrompt: string
  outputSchema: Record<string, unknown>
  provider: ProviderType
}

// -- Cloud API types --

export type VisionMode = 'local' | 'cloud'

export interface TokenUsage {
  inputTokens: number
  outputTokens: number
}

export interface CloudAnalysisResult {
  analysis: string
  usage: TokenUsage
  cost: number
  model: string
}

export interface CostRecord {
  id?: number
  cost: number
  usage: TokenUsage
  model: string
  mode: VisionMode
  timestamp: number
}
