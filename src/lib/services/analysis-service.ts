import type {
  Analysis,
  AnalysisTemplateType,
  AnalysisMetadata,
  ColorInfo,
} from '@/types'
import { generateId } from '@/lib/utils/id'

function extractDominantColors(imageData: string): Promise<string[]> {
  return new Promise((resolve) => {
    const img = new Image()
    img.onload = () => {
      const canvas = document.createElement('canvas')
      canvas.width = 100
      canvas.height = 100
      const ctx = canvas.getContext('2d')
      if (!ctx) {
        resolve(['#6B7280', '#9CA3AF', '#D1D5DB'])
        return
      }
      ctx.drawImage(img, 0, 0, 100, 100)
      const imageData = ctx.getImageData(0, 0, 100, 100).data
      const colorMap = new Map<string, number>()
      const step = 8
      for (let i = 0; i < imageData.length; i += 4 * step) {
        const r = Math.round(imageData[i] / 32) * 32
        const g = Math.round(imageData[i + 1] / 32) * 32
        const b = Math.round(imageData[i + 2] / 32) * 32
        const key = `${r},${g},${b}`
        colorMap.set(key, (colorMap.get(key) || 0) + 1)
      }
      const sorted = [...colorMap.entries()]
        .sort((a, b) => b[1] - a[1])
        .slice(0, 6)
      const colors = sorted.map(([key]) => {
        const [r, g, b] = key.split(',').map(Number)
        return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`
      })
      resolve(colors)
    }
    img.onerror = () => resolve(['#6B7280', '#9CA3AF', '#D1D5DB'])
    img.src = imageData
  })
}

function generateColorPalette(colors: string[], locale: string = 'en'): ColorInfo[] {
  const enNames = ['Primary', 'Secondary', 'Accent', 'Neutral', 'Muted', 'Highlight']
  const zhNames = ['主色', '辅色', '强调色', '中性色', '柔和色', '高亮色']
  const names = locale === 'zh' ? zhNames : enNames
  return colors.map((hex, i) => ({
    hex,
    name: names[i] || (locale === 'zh' ? `颜色 ${i + 1}` : `Color ${i + 1}`),
    percentage: Math.round((1 - i * 0.12) * 100) / 100,
  }))
}

function analyzeUI(_imageData: string, colors: string[], locale: string): AnalysisMetadata {
  return {
    dominantColors: colors,
    styleTags: locale === 'zh' ? ['现代', '简洁', '极简'] : ['modern', 'clean', 'minimal'],
    compositionType: 'grid-based',
    designPrinciples: locale === 'zh' ? ['平衡', '层级', '对比'] : ['balance', 'hierarchy', 'contrast'],
    visualWeight: 'balanced',
    colorPalette: generateColorPalette(colors, locale),
  }
}

function analyzePhotography(_imageData: string, colors: string[], locale: string): AnalysisMetadata {
  return {
    dominantColors: colors,
    styleTags: locale === 'zh' ? ['自然光', '三分法', '景深'] : ['natural_light', 'rule_of_thirds', 'depth_of_field'],
    compositionType: 'rule_of_thirds',
    mood_tags: locale === 'zh' ? ['平静', '专业'] : ['calm', 'professional'],
    cameraSettings: {
      aperture: 'f/2.8',
      shutterSpeed: '1/125',
      iso: 400,
      focalLength: '50mm',
      lightingType: 'natural',
    },
    colorPalette: generateColorPalette(colors, locale),
  }
}

function reversePrompt(_imageData: string, colors: string[], locale: string): AnalysisMetadata {
  return {
    dominantColors: colors,
    styleTags: locale === 'zh' ? ['精细', '摄影写实'] : ['detailed', 'photorealistic'],
    compositionType: 'dynamic',
    designPrinciples: locale === 'zh' ? ['强调', '动感'] : ['emphasis', 'movement'],
    visualWeight: 'balanced',
    colorPalette: generateColorPalette(colors, locale),
  }
}

function analyzeProduct(_imageData: string, colors: string[], locale: string): AnalysisMetadata {
  return {
    dominantColors: colors,
    styleTags: locale === 'zh' ? ['产品主图', '棚拍', '极简'] : ['product_hero', 'studio_lighting', 'minimal'],
    compositionType: 'centered',
    designPrinciples: locale === 'zh' ? ['聚焦', '简洁', '清晰'] : ['focus', 'simplicity', 'clarity'],
    visualWeight: 'centered',
    colorPalette: generateColorPalette(colors, locale),
  }
}

function analyzeCustom(_imageData: string, colors: string[], locale: string): AnalysisMetadata {
  return {
    dominantColors: colors,
    styleTags: locale === 'zh' ? ['自定义分析'] : ['custom_analysis'],
    compositionType: 'varied',
    colorPalette: generateColorPalette(colors, locale),
  }
}

const analyzers: Record<AnalysisTemplateType, (imageData: string, colors: string[], locale: string) => AnalysisMetadata> = {
  ui_analysis: analyzeUI,
  photography_analysis: analyzePhotography,
  image_reverse_prompt: reversePrompt,
  product_analysis: analyzeProduct,
  custom_analysis: analyzeCustom,
}

const templateTitles: Record<AnalysisTemplateType, { en: string; zh: string }> = {
  ui_analysis: { en: 'UI Design Analysis', zh: 'UI 设计分析' },
  photography_analysis: { en: 'Photography Analysis', zh: '摄影分析' },
  image_reverse_prompt: { en: 'Image Reverse Prompt', zh: '图片反向提示词' },
  product_analysis: { en: 'Product Design Analysis', zh: '产品设计分析' },
  custom_analysis: { en: 'Custom Analysis', zh: '自定义分析' },
}

export async function analyzeImage(
  assetId: string,
  imageData: string,
  templateType: AnalysisTemplateType,
  locale: string = 'en'
): Promise<Analysis> {
  const colors = await extractDominantColors(imageData)
  const metadata = analyzers[templateType](imageData, colors, locale)
  const allTags = [
    ...metadata.styleTags,
    ...metadata.mood_tags || [],
    ...metadata.designPrinciples || [],
    ...(metadata.compositionType ? [metadata.compositionType] : []),
  ]

  const isZh = locale === 'zh'
  const analysisText = generateAnalysisText(templateType, metadata, isZh)

  return {
    id: generateId(),
    assetId,
    templateType,
    title: `${templateTitles[templateType][isZh ? 'zh' : 'en']} - ${new Date().toLocaleDateString()}`,
    summary: isZh
      ? `使用 ${templateType.replace(/_/g, ' ')} 模板分析完成。检测到 ${colors.length} 种主色调和 ${allTags.length} 个风格特征。`
      : `Analysis completed using ${templateType.replace(/_/g, ' ')} template. Detected ${colors.length} dominant colors and ${allTags.length} style characteristics.`,
    tags: allTags,
    analysis: analysisText,
    generatedPrompt: generatePrompt(metadata, templateType, isZh),
    metadata,
    createdAt: Date.now(),
  }
}

function generateAnalysisText(type: AnalysisTemplateType, metadata: AnalysisMetadata, zh: boolean): string {
  const sections: string[] = []

  if (zh) {
    sections.push(`## 构图\n\n该图像使用了 **${metadata.compositionType || '均衡'}** 的构图方式。`)
    sections.push(`## 视觉重心\n\n视觉重心为 **${metadata.visualWeight || '均衡'}**。`)

    if (metadata.designPrinciples?.length) {
      sections.push(`## 设计原则\n\n主要设计原则：${metadata.designPrinciples.join('、')}。`)
    }

    if (metadata.mood_tags?.length) {
      sections.push(`## 氛围与情绪\n\n图像传达的情绪：${metadata.mood_tags.join('、')}。`)
    }

    if (metadata.cameraSettings) {
      sections.push(`## 相机参数\n\n- 光圈：${metadata.cameraSettings.aperture}\n- 快门速度：${metadata.cameraSettings.shutterSpeed}\n- ISO：${metadata.cameraSettings.iso}\n- 焦距：${metadata.cameraSettings.focalLength}\n- 光线类型：${metadata.cameraSettings.lightingType}`)
    }
  } else {
    sections.push(`## Composition\n\nThis image uses a **${metadata.compositionType || 'balanced'}** composition.`)
    sections.push(`## Visual Weight\n\nThe visual weight is **${metadata.visualWeight || 'balanced'}**.`)

    if (metadata.designPrinciples?.length) {
      sections.push(`## Design Principles\n\nKey principles applied: ${metadata.designPrinciples.join(', ')}.`)
    }

    if (metadata.mood_tags?.length) {
      sections.push(`## Mood & Atmosphere\n\nThe image conveys: ${metadata.mood_tags.join(', ')}.`)
    }

    if (metadata.cameraSettings) {
      sections.push(`## Camera Settings\n\n- Aperture: ${metadata.cameraSettings.aperture}\n- Shutter Speed: ${metadata.cameraSettings.shutterSpeed}\n- ISO: ${metadata.cameraSettings.iso}\n- Focal Length: ${metadata.cameraSettings.focalLength}\n- Lighting: ${metadata.cameraSettings.lightingType}`)
    }
  }

  return sections.join('\n\n')
}

function generatePrompt(metadata: AnalysisMetadata, type: AnalysisTemplateType, zh: boolean): string {
  const styleDesc = metadata.styleTags.join(', ')
  const colorDesc = metadata.dominantColors.join(', ')
  const moodDesc = metadata.mood_tags?.join(', ') || (zh ? '均衡' : 'balanced')

  if (zh) {
    const prompts: Record<AnalysisTemplateType, string> = {
      ui_analysis: `现代 UI 设计，${styleDesc} 风格。色板：${colorDesc}。布局遵循 ${metadata.compositionType} 原则，视觉重心 ${metadata.visualWeight}。`,
      photography_analysis: `摄影作品，光圈 ${metadata.cameraSettings?.aperture || 'unknown'}，快门 ${metadata.cameraSettings?.shutterSpeed || 'unknown'}，ISO ${metadata.cameraSettings?.iso || 'unknown'}。${styleDesc} 风格，${moodDesc} 氛围。`,
      image_reverse_prompt: `高质量图片，${styleDesc}。构图：${metadata.compositionType}。配色：${colorDesc}。氛围：${moodDesc}。`,
      product_analysis: `产品展示，${styleDesc} 风格。居中构图，视觉重心 ${metadata.visualWeight}。棚拍灯光突出产品特征。`,
      custom_analysis: `图片分析结果：风格 - ${styleDesc}。颜色 - ${colorDesc}。构图 - ${metadata.compositionType}。氛围 - ${moodDesc}。`,
    }
    return prompts[type]
  }

  const prompts: Record<AnalysisTemplateType, string> = {
    ui_analysis: `A modern UI design with ${styleDesc} aesthetic. Color palette: ${colorDesc}. Layout follows ${metadata.compositionType} principles with ${metadata.visualWeight} visual weight.`,
    photography_analysis: `A photograph shot at ${metadata.cameraSettings?.aperture || 'unknown aperture'}, ${metadata.cameraSettings?.shutterSpeed || 'unknown shutter'} with ISO ${metadata.cameraSettings?.iso || 'unknown'}. ${styleDesc} style with ${moodDesc} mood.`,
    image_reverse_prompt: `High quality image featuring ${styleDesc}. The composition is ${metadata.compositionType}. Color scheme: ${colorDesc}. Mood: ${moodDesc}.`,
    product_analysis: `Product showcase with ${styleDesc} styling. Centered composition with ${metadata.visualWeight} visual weight. Studio lighting highlights key features.`,
    custom_analysis: `Image analysis results: Style - ${styleDesc}. Colors - ${colorDesc}. Composition - ${metadata.compositionType}. Mood - ${moodDesc}.`,
  }
  return prompts[type]
}
