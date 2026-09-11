import type { ProviderConfig, VisionProvider, VisionResult, AnalysisTemplate } from '@/types/vision'

export class GeminiProvider implements VisionProvider {
  private config: ProviderConfig

  constructor(config: ProviderConfig) {
    this.config = config
  }

  async analyze(file: File, template: AnalysisTemplate): Promise<VisionResult> {
    const base64 = await this.fileToBase64(file)

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${this.config.apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: this.buildPrompt(template.templateType) },
                {
                  inlineData: {
                    mimeType: file.type,
                    data: base64,
                  },
                },
              ],
            },
          ],
        }),
      }
    )

    if (!response.ok) {
      throw new Error(`Gemini API error: ${response.statusText}`)
    }

    const data = await response.json()
    return this.parseResponse(data)
  }

  private buildPrompt(template: string): string {
    const basePrompt = 'Analyze this image at four levels and return valid JSON:\n\nLevel 1 - Basic Recognition: Identify the image category (web_page, poster, photography, product, ui_design, illustration, architecture, video_still).\n\nLevel 2 - Style Recognition: Identify brand styles (apple, linear, raycast, notion, arc, material) and design era.\n\nLevel 3 - Design Elements: Extract color palette (hex), typography, layout, components.\n\nLevel 4 - Aesthetic Feature Vector: Score from 0.0 to 1.0: minimalism, glassmorphism, darkMode, cinematic, premium, playful, organic, technical.\n\nReturn ONLY valid JSON with fields: level1, level2, level3, level4.'
    return basePrompt
  }

  private async parseResponse(data: unknown): Promise<VisionResult> {
    const text = (data as any)?.candidates?.[0]?.content?.parts?.[0]?.text || ''

    let parsed: Record<string, unknown> = {}
    try {
      const jsonMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/)
      parsed = JSON.parse(jsonMatch ? jsonMatch[1] : text)
    } catch {
      return this.getDefaultResult()
    }

    const level1 = parsed.level1 as any || {}
    const level2 = parsed.level2 as any || {}
    const level3 = parsed.level3 as any || {}
    const level4 = parsed.level4 as any || {}

    return {
      level1: {
        category: level1.category || 'unknown',
        subCategory: level1.subCategory || '',
        confidence: level1.confidence || 0,
        description: level1.description || '',
      },
      level2: {
        brandStyles: level2.brandStyles || [],
        designEra: level2.designEra,
        influences: level2.influences || [],
      },
      level3: {
        colors: level3.colors || { palette: [], scheme: 'unknown', dominantHues: [] },
        components: level3.components || [],
      },
      level4: {
        minimalism: level4.minimalism || 0,
        glassmorphism: level4.glassmorphism || 0,
        darkMode: level4.darkMode || 0,
        cinematic: level4.cinematic || 0,
        premium: level4.premium || 0,
        playful: level4.playful || 0,
        organic: level4.organic || 0,
        technical: level4.technical || 0,
      },
    }
  }

  private getDefaultResult(): VisionResult {
    return {
      level1: { category: 'unknown', subCategory: '', confidence: 0, description: '' },
      level2: { brandStyles: [], influences: [] },
      level3: { colors: { palette: [], scheme: 'unknown', dominantHues: [] }, components: [] },
      level4: { minimalism: 0, glassmorphism: 0, darkMode: 0, cinematic: 0, premium: 0, playful: 0, organic: 0, technical: 0 },
    }
  }

  private fileToBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => {
        const result = reader.result as string
        resolve(result.split(',')[1])
      }
      reader.onerror = reject
      reader.readAsDataURL(file)
    })
  }
}
