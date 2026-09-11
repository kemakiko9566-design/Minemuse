import type { ProviderType, ProviderConfig, VisionProvider } from '@/types/vision'
import { GeminiProvider } from '@/lib/vision/providers/gemini-provider'

type ProviderConstructor = new (config: ProviderConfig) => VisionProvider

class ProviderRegistry {
  private registry = new Map<ProviderType, ProviderConstructor>()

  register(type: ProviderType, providerClass: ProviderConstructor): void {
    this.registry.set(type, providerClass)
  }

  getProvider(config: ProviderConfig): VisionProvider {
    const ProviderClass = this.registry.get(config.type)
    if (!ProviderClass) {
      throw new Error(`No provider registered for type: ${config.type}`)
    }
    return new ProviderClass(config)
  }

  hasProvider(type: ProviderType): boolean {
    return this.registry.has(type)
  }

  getRegisteredTypes(): ProviderType[] {
    return Array.from(this.registry.keys())
  }
}

export const providerRegistry = new ProviderRegistry()

providerRegistry.register('gemini', GeminiProvider)
