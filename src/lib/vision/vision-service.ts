import type { ProviderConfig, VisionResult, AnalysisTemplate } from '@/types/vision'
import type { AnalysisTemplateType } from '@/types'
import { providerRegistry } from '@/lib/vision/provider-registry'

class VisionService {
  async analyzeImage(
    file: File,
    templateType: AnalysisTemplateType,
    providerConfig: ProviderConfig
  ): Promise<VisionResult> {
    const provider = providerRegistry.getProvider(providerConfig)
    const template: AnalysisTemplate = {
      type: templateType,
      templateType: templateType,
      systemPrompt: '',
      outputSchema: {},
      provider: providerConfig.type,
    }
    const result = await provider.analyze(file, template)
    return result
  }
}

export const visionService = new VisionService()
