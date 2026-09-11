/**
 * DNA → Design Parameters Parametrizer
 * 把 10 维 DNA 评分映射为可执行设计参数
 */

interface DnaProfile {
  minimalism?: number
  glassmorphism?: number
  darkMode?: number
  cinematic?: number
  premium?: number
  playful?: number
  organic?: number
  technical?: number
  appleStyle?: number
  linearStyle?: number
}

interface BriefParams {
  styleKeyword: string
  dnaProfile?: DnaProfile
  projectType: string
  useUserDna: boolean
}

/**
 * DNA → 参数映射规则
 */
const DNA_MAPPING = {
  minimalism: (score: number) => ({
    radius: Math.round(4 + score * 0.16),  // 4-20px
    shadowOpacity: +(0.08 - score * 0.0005).toFixed(3),  // 0.03-0.08
    spacing: score > 70 ? 'expansive' : score > 40 ? 'moderate' : 'compact',
  }),
  glassmorphism: (score: number) => ({
    blur: Math.round(score * 0.3),  // 0-30px
    backgroundOpacity: +(0.7 - score * 0.002).toFixed(2),  // 0.5-0.7
  }),
  darkMode: (score: number) => ({
    background: score > 50 ? '#0F0F1A' : '#FFFFFF',
    text: score > 50 ? '#F0F0F5' : '#1A1A2E',
    cardBackground: score > 50 ? '#1E1E32' : '#FFFFFF',
  }),
  premium: (score: number) => ({
    fontFamily: score > 70 ? 'serif-leaning' : 'sans-serif',
    letterSpacing: score > 70 ? '0.02em' : '0',
  }),
  playful: (score: number) => ({
    animationDuration: Math.round(500 - score * 2),  // 200-500ms
    colorSaturation: score > 60 ? 'high' : 'medium',
  }),
  organic: (score: number) => ({
    borderRadius: Math.round(4 + score * 0.16),
    layoutSymmetry: score > 60 ? 'asymmetric' : 'symmetric',
  }),
  technical: (score: number) => ({
    gridSystem: score > 70 ? '8pt' : '4pt',
    useMonospace: score > 70,
  }),
}

/**
 * 风格预设 (简化版,真实场景应来自 Style Pack 数据库)
 */
const STYLE_PRESETS: Record<string, Partial<DnaProfile>> = {
  apple: { appleStyle: 90, minimalism: 90, premium: 85, darkMode: 15 },
  linear: { linearStyle: 95, darkMode: 80, technical: 85, premium: 80 },
  cyberpunk: { cinematic: 85, darkMode: 90, playful: 40, premium: 30 },
  brutalism: { playful: 50, organic: 0, premium: 30, darkMode: 20 },
  raycast: { technical: 90, darkMode: 70, glassmorphism: 60, premium: 70 },
  notion: { minimalism: 75, organic: 50, playful: 30, premium: 50 },
  arc: { playful: 70, organic: 60, cinematic: 60, premium: 75 },
}

/**
 * 主入口:生成 Design Brief
 */
export function generateBrief(params: BriefParams): string {
  // 1. 合并 keyword 预设 + 用户 DNA
  const preset = lookupPreset(params.styleKeyword)
  const mergedDna = params.useUserDna
    ? { ...preset, ...(params.dnaProfile || {}) }
    : { ...preset }

  // 2. DNA → 参数
  const colorSystem = computeColors(mergedDna)
  const typography = computeTypography(mergedDna)
  const layout = computeLayout(mergedDna)
  const visual = computeVisual(mergedDna)

  // 3. 输出 markdown
  return formatBrief({
    projectName: extractProjectName(params.styleKeyword),
    projectType: params.projectType,
    dna: mergedDna,
    colorSystem,
    typography,
    layout,
    visual,
  })
}

function lookupPreset(keyword: string): DnaProfile {
  const k = keyword.toLowerCase()
  for (const [name, preset] of Object.entries(STYLE_PRESETS)) {
    if (k.includes(name)) return preset
  }
  // 默认:中等强度
  return { minimalism: 60, premium: 60, darkMode: 40 }
}

function extractProjectName(keyword: string): string {
  return keyword
    .replace(/[风风格]+/g, '')
    .trim() || '新设计'
}

// 占位实现 - 完整逻辑在 W2 brief-generator.ts
function computeColors(dna: DnaProfile) {
  const dark = (dna.darkMode ?? 0) > 50
  return {
    primary: dark ? '#F0F0F5' : '#1A1A2E',
    secondary: dark ? '#A0A0B0' : '#5C5C70',
    accent: (dna.appleStyle ?? 0) > 60 ? '#0071E3' :
            (dna.linearStyle ?? 0) > 60 ? '#5E6AD2' :
            (dna.cinematic ?? 0) > 70 ? '#FF006E' : '#5B5BD6',
    background: dark ? '#0F0F1A' : '#FFFFFF',
    text: dark ? '#F0F0F5' : '#1A1A2E',
    muted: dark ? '#6B7280' : '#86868B',
  }
}

function computeTypography(dna: DnaProfile) {
  return {
    heading: (dna.appleStyle ?? 0) > 60 ? 'SF Pro Display' : 'Inter',
    body: (dna.appleStyle ?? 0) > 60 ? 'SF Pro Text' : 'Inter',
    baseSize: 16,
    h1: 56,
    h2: 32,
    h3: 24,
    caption: 14,
  }
}

function computeLayout(dna: DnaProfile) {
  const m = DNA_MAPPING.minimalism(dna.minimalism ?? 50)
  return {
    grid: (dna.technical ?? 0) > 70 ? '12-col, 8pt' : '12-col, 4pt',
    radius: m.radius,
    spacing: m.spacing,
    containerWidth: 1200,
  }
}

function computeVisual(dna: DnaProfile) {
  const m = DNA_MAPPING.minimalism(dna.minimalism ?? 50)
  const g = DNA_MAPPING.glassmorphism(dna.glassmorphism ?? 0)
  return {
    shadow: `0 4px 16px rgba(0,0,0,${m.shadowOpacity})`,
    blur: g.blur,
    animationDuration: DNA_MAPPING.playful(dna.playful ?? 30).animationDuration,
  }
}

function formatBrief(b: any): string {
  return `# 设计 Brief: ${b.projectName}

## 1. 设计目标
基于 ${b.projectType} 项目类型,采用"${b.projectName}" 风格方向。
DNA 评分: 极简 ${b.dna.minimalism ?? '?'}, 暗色 ${b.dna.darkMode ?? '?'}, 高级 ${b.dna.premium ?? '?'}。

## 2. 风格定位
${b.dna.darkMode > 50 ? '暗色为主,适合沉浸式阅读与专注场景。' : '浅色为主,明亮通透,适合产品展示。'}
${b.dna.minimalism > 70 ? '极简克制,大量留白,让产品本身成为主角。' : ''}
${b.dna.premium > 70 ? '高级质感,精挑细选的字体与配色。' : ''}

## 3. 颜色系统
- 主色: ${b.colorSystem.primary}
- 辅色: ${b.colorSystem.secondary}
- 强调色: ${b.colorSystem.accent}
- 背景: ${b.colorSystem.background}
- 文字: ${b.colorSystem.text}
- 弱化文字: ${b.colorSystem.muted}

## 4. 字体系统
- 标题字体: ${b.typography.heading}
- 正文字体: ${b.typography.body}
- 字号: H1 ${b.typography.h1}px / H2 ${b.typography.h2}px / H3 ${b.typography.h3}px / Body ${b.typography.baseSize}px / Caption ${b.typography.caption}px

## 5. 布局参数
- 栅格: ${b.layout.grid}
- 圆角: ${b.layout.radius}px
- 间距: ${b.layout.spacing} (推荐 8/16/24/40/64/96)
- 容器: max-width ${b.layout.containerWidth}px

## 6. 视觉细节
- 阴影: ${b.visual.shadow}
- 模糊: ${b.visual.blur}px (玻璃态效果)
- 动效时长: ${b.visual.animationDuration}ms

## 7. 避坑
- ❌ 不要混用 3 种以上字体
- ❌ 不要把每个角落都填满元素
- ❌ 不要使用刺眼的纯色组合

---
*Generated by MineMuse at ${new Date().toISOString()}*`
}
