export type AnalysisTemplateType =
  | 'ui_analysis'
  | 'photography_analysis'
  | 'image_reverse_prompt'
  | 'product_analysis'
  | 'custom_analysis'

export type TagCategory =
  | 'style'
  | 'color'
  | 'composition'
  | 'technique'
  | 'mood'
  | 'design_system'
  | 'custom'

export interface ColorInfo {
  hex: string
  name: string
  percentage: number
}

export interface CameraSettings {
  aperture?: string
  shutterSpeed?: string
  iso?: number
  focalLength?: string
  lightingType?: string
}

export interface AnalysisMetadata {
  dominantColors: string[]
  styleTags: string[]
  compositionType?: string
  mood_tags?: string[]
  cameraSettings?: CameraSettings
  designPrinciples?: string[]
  visualWeight?: string
  colorPalette?: ColorInfo[]
}

export interface Asset {
  id: string
  title: string
  description?: string
  imageData: string
  thumbnailData: string
  fileName: string
  fileSize: number
  mimeType: string
  width: number
  height: number
  createdAt: number
  updatedAt: number
  isFavorite: boolean
  analysisIds: string[]
  tagIds: string[]
  collectionIds: string[]
}

export interface Analysis {
  id: string
  assetId: string
  templateType: AnalysisTemplateType
  title: string
  summary: string
  tags: string[]
  analysis: string
  generatedPrompt: string
  metadata: AnalysisMetadata
  createdAt: number
}

export interface Tag {
  id: string
  name: string
  slug: string
  category: TagCategory
  count: number
}

export interface Collection {
  id: string
  name: string
  description?: string
  coverImageData?: string
  assetIds: string[]
  createdAt: number
  updatedAt: number
}

export interface StyleDimension {
  name: string
  label: string
  score: number
  description: string
}

export interface StyleVector {
  id: string
  generatedAt: number
  dimensions: StyleDimension[]
  overallProfile: string
}

export interface AnalysisPrompt {
  id: string
  assetId: string
  templateType: AnalysisTemplateType
  originalPrompt: string
  enhancedPrompt: string
  createdAt: number
}

export const TEMPLATE_DEFINITIONS: Record<AnalysisTemplateType, { label: string; description: string }> = {
  ui_analysis: {
    label: 'UI Analysis',
    description: 'Analyze UI design patterns, layout, typography, and design systems',
  },
  photography_analysis: {
    label: 'Photography Analysis',
    description: 'Analyze composition, lighting, color grading, and camera settings',
  },
  image_reverse_prompt: {
    label: 'Image Reverse Prompt',
    description: 'Generate detailed prompts that could recreate this image',
  },
  product_analysis: {
    label: 'Product Analysis',
    description: 'Analyze product design, materials, and manufacturing quality',
  },
  custom_analysis: {
    label: 'Custom Analysis',
    description: 'Free-form analysis with customizable focus areas',
  },
}

export const DEFAULT_STYLE_DIMENSIONS: Array<Omit<StyleDimension, 'score'>> = [
  { name: 'minimalism', label: 'Minimalism', description: 'Clean, minimal design aesthetic' },
  { name: 'glassmorphism', label: 'Glassmorphism', description: 'Glass-like translucency and blur effects' },
  { name: 'appleStyle', label: 'Apple Style', description: 'Apple-inspired design language' },
  { name: 'linearStyle', label: 'Linear Style', description: 'Linear-inspired clean SaaS aesthetic' },
  { name: 'darkMode', label: 'Dark Mode', description: 'Dark color scheme preference' },
  { name: 'cinematic', label: 'Cinematic', description: 'Film-like visual composition' },
  { name: 'filmLook', label: 'Film Look', description: 'Analog film grain and color grading' },
]
