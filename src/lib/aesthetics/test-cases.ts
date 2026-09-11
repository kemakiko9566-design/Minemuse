// 5 个典型的 Vision Result 测试用例
// 覆盖: Apple 极简风、Linear SaaS 风、Cyberpunk 霓虹风、Brutalism 粗野风、Photography 摄影风

import type { VisionResult } from '@/types/vision'

/** Case 1: Apple.com 极简风格 (用户最常见的"我喜欢"类型) */
export const CASE_APPLE: VisionResult = {
  level1: {
    category: 'web_page',
    subCategory: 'landing_page',
    confidence: 0.95,
    description: 'Apple.com iPhone 15 Pro 落地页',
  },
  level2: {
    brandStyles: [
      { name: 'apple', confidence: 0.96 },
      { name: 'minimal', confidence: 0.92 },
    ],
    designEra: '2024',
    influences: ['swiss_design', 'modernist'],
  },
  level3: {
    colors: {
      palette: ['#FFFFFF', '#F5F5F7', '#1D1D1F', '#0071E3', '#86868B'],
      scheme: 'monochromatic_with_accent',
      dominantHues: ['neutral', 'blue'],
    },
    typography: {
      primaryFont: 'San Francisco',
      classification: 'neo_grotesque',
      weights: ['400', '600', '700'],
    },
    layout: {
      type: 'hero_centered',
      grid: 'custom_12',
      whiteSpace: 'expansive',
    },
    components: ['hero_section', 'navigation_bar', 'feature_grid', 'product_showcase'],
    animations: ['parallax_scroll', 'fade_in', 'stagger_reveal'],
  },
  level4: {
    minimalism: 0.95,
    glassmorphism: 0.40,
    darkMode: 0.10,
    cinematic: 0.30,
    premium: 0.93,
    playful: 0.05,
    organic: 0.20,
    technical: 0.75,
    appleStyle: 0.96,
    linearStyle: 0.30,
  },
}

/** Case 2: Linear.app 精致 SaaS 风 */
export const CASE_LINEAR: VisionResult = {
  level1: {
    category: 'web_page',
    subCategory: 'product_page',
    confidence: 0.94,
    description: 'Linear.app 项目管理工具官网',
  },
  level2: {
    brandStyles: [
      { name: 'linear', confidence: 0.95 },
      { name: 'modern_saas', confidence: 0.90 },
    ],
    designEra: '2024',
    influences: ['bauhaus', 'swiss_design'],
  },
  level3: {
    colors: {
      palette: ['#08090A', '#1B1C1F', '#5E6AD2', '#B4BCD0', '#F7F8F8'],
      scheme: 'dark_with_accent',
      dominantHues: ['dark', 'indigo', 'neutral'],
    },
    typography: {
      primaryFont: 'Inter Display',
      classification: 'neo_grotesque',
      weights: ['400', '500', '700'],
    },
    layout: {
      type: 'asymmetric_grid',
      grid: 'custom',
      whiteSpace: 'moderate',
    },
    components: ['navigation', 'feature_cards', 'animated_visuals', 'testimonial'],
    animations: ['smooth_scroll', 'hover_effects', 'gradient_animations'],
  },
  level4: {
    minimalism: 0.65,
    glassmorphism: 0.30,
    darkMode: 0.85,
    cinematic: 0.40,
    premium: 0.85,
    playful: 0.15,
    organic: 0.10,
    technical: 0.90,
    appleStyle: 0.40,
    linearStyle: 0.95,
  },
}

/** Case 3: Cyberpunk 霓虹风 (与极简相反,色彩冲击) */
export const CASE_CYBERPUNK: VisionResult = {
  level1: {
    category: 'poster',
    subCategory: 'movie_poster',
    confidence: 0.92,
    description: '赛博朋克 2077 风格海报',
  },
  level2: {
    brandStyles: [
      { name: 'cyberpunk', confidence: 0.93 },
      { name: 'neon_noir', confidence: 0.88 },
    ],
    designEra: '2023',
    influences: ['synthwave', 'bladerunner'],
  },
  level3: {
    colors: {
      palette: ['#0A0220', '#FF006E', '#00F5FF', '#FFBE0B', '#3A0CA3'],
      scheme: 'neon_contrast',
      dominantHues: ['magenta', 'cyan', 'yellow'],
    },
    typography: {
      primaryFont: 'Rajdhani',
      classification: 'futuristic',
      weights: ['500', '700', '900'],
    },
    layout: {
      type: 'layered_composition',
      grid: 'experimental',
      whiteSpace: 'minimal',
    },
    components: ['gradient_overlay', 'neon_glow_text', 'character_silhouette'],
    animations: ['glitch_effects', 'scan_lines', 'flicker'],
  },
  level4: {
    minimalism: 0.10,
    glassmorphism: 0.20,
    darkMode: 0.90,
    cinematic: 0.85,
    premium: 0.40,
    playful: 0.30,
    organic: 0.10,
    technical: 0.55,
    appleStyle: 0.05,
    linearStyle: 0.20,
  },
}

/** Case 4: Brutalism 粗野风 (反主流) */
export const CASE_BRUTALISM: VisionResult = {
  level1: {
    category: 'web_page',
    subCategory: 'portfolio',
    confidence: 0.88,
    description: '独立设计师作品集网站',
  },
  level2: {
    brandStyles: [
      { name: 'brutalism', confidence: 0.90 },
      { name: 'anti_design', confidence: 0.75 },
    ],
    designEra: '2023',
    influences: ['punk', 'neo_expressionism'],
  },
  level3: {
    colors: {
      palette: ['#FFFFFF', '#000000', '#FF0000', '#FFFF00'],
      scheme: 'high_contrast',
      dominantHues: ['black', 'white', 'red'],
    },
    typography: {
      primaryFont: 'Helvetica Bold',
      classification: 'grotesque',
      weights: ['700', '900'],
    },
    layout: {
      type: 'broken_grid',
      grid: 'none',
      whiteSpace: 'asymmetric',
    },
    components: ['raw_text', 'overlapping_blocks', 'system_fonts'],
    animations: ['hard_cuts', 'no_transitions'],
  },
  level4: {
    minimalism: 0.30,
    glassmorphism: 0.0,
    darkMode: 0.20,
    cinematic: 0.10,
    premium: 0.30,
    playful: 0.50,
    organic: 0.0,
    technical: 0.20,
    appleStyle: 0.0,
    linearStyle: 0.0,
  },
}

/** Case 5: Photography 摄影风 (与 UI 不同维度) */
export const CASE_PHOTOGRAPHY: VisionResult = {
  level1: {
    category: 'photography',
    subCategory: 'portrait',
    confidence: 0.96,
    description: '电影感人像摄影,自然光',
  },
  level2: {
    brandStyles: [
      { name: 'cinematic', confidence: 0.90 },
      { name: 'editorial', confidence: 0.78 },
    ],
    designEra: '2024',
    influences: ['kodak_portra', 'cinestill'],
  },
  level3: {
    colors: {
      palette: ['#2A1810', '#D4A574', '#F5E6D3', '#8B4513', '#FFE4B5'],
      scheme: 'warm_analog',
      dominantHues: ['brown', 'cream', 'amber'],
    },
    typography: {
      primaryFont: 'N/A',
      classification: 'N/A',
      weights: [],
    },
    layout: {
      type: 'centered_portrait',
      grid: 'rule_of_thirds',
      whiteSpace: 'expansive',
    },
    components: ['subject_focus', 'bokeh_background', 'natural_light'],
  },
  level4: {
    minimalism: 0.60,
    glassmorphism: 0.0,
    darkMode: 0.20,
    cinematic: 0.92,
    premium: 0.80,
    playful: 0.10,
    organic: 0.75,
    technical: 0.40,
    appleStyle: 0.30,
    linearStyle: 0.0,
  },
}

export const TEST_CASES = [
  { name: 'Apple 极简风', data: CASE_APPLE },
  { name: 'Linear SaaS 风', data: CASE_LINEAR },
  { name: 'Cyberpunk 霓虹风', data: CASE_CYBERPUNK },
  { name: 'Brutalism 粗野风', data: CASE_BRUTALISM },
  { name: 'Photography 摄影风', data: CASE_PHOTOGRAPHY },
] as const
