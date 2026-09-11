import type { ProviderType } from './vision'
import type { AnalysisTemplateType } from './index'

export interface ProviderSettings {
  type: ProviderType
  label: string
  description: string
  apiKey: string
  modelName: string
  temperature: number
  maxTokens: number
  isActive: boolean
}

export interface TextProviderSettings {
  type: 'deepseek' | 'claude' | 'gpt'
  label: string
  apiKey: string
  modelName: string
  isActive: boolean
}

export interface PromptTemplate {
  id: string
  name: string
  templateType: AnalysisTemplateType
  version: string
  provider: ProviderType
  systemPrompt: string
  outputSchema: Record<string, unknown>
  isBuiltIn: boolean
}
