/**
 * Aesthetic Explainer v2 原型
 *
 * 输入: Vision Engine 的 4-Level 分析结果
 * 输出: 通俗易懂的中文教学 (3-5 个亮点 + 3 个可操作建议)
 *
 * 核心思路:
 * 1. 不直接复述 Level 1-4 的数据,而是"翻译"成普通人能懂的解释
 * 2. 从 DNA 向量 (Level 4) 推断主要风格特征
 * 3. 用 system prompt 让 LLM 担任"设计老师"角色
 * 4. 用 JSON schema 强制输出结构化结果
 */

import type {
  AestheticExplanation,
  AestheticHighlight,
  ExplainerInput,
} from '@/types/aesthetics'
import type { VisionResult, VisionLevel4 } from '@/types/vision'
import {
  EXPLAIN_AESTHETIC_SYSTEM_PROMPT,
  EXPLAIN_AESTHETIC_USER_PROMPT,
} from './prompts/explain'

/**
 * 主入口:把 Vision Result 转换为 AestheticExplanation
 *
 * @param input 包含 visionResult + userLevel + locale
 * @param callLLM 实际的 LLM 调用函数 (便于测试和切换 provider)
 */
export async function explainAesthetic(
  input: ExplainerInput,
  callLLM: (systemPrompt: string, userPrompt: string) => Promise<string>
): Promise<AestheticExplanation> {
  const { visionResult, userLevel = 'beginner', locale = 'zh-CN' } = input

  // 1. 构造 LLM 输入
  const visionJson = JSON.stringify(visionResult, null, 2)
  const systemPrompt = EXPLAIN_AESTHETIC_SYSTEM_PROMPT
  const userPrompt = EXPLAIN_AESTHETIC_USER_PROMPT(visionJson, userLevel)

  // 2. 调用 LLM
  const rawResponse = await callLLM(systemPrompt, userPrompt)

  // 3. 解析 JSON,容错处理
  const explanation = parseExplanationResponse(rawResponse, locale)

  return explanation
}

/**
 * 解析 LLM 响应为结构化 Explanation
 * 容错: 提取 markdown code block,处理空值
 */
function parseExplanationResponse(
  raw: string,
  locale: 'zh-CN' | 'en-US'
): AestheticExplanation {
  // 尝试提取 markdown code block
  let jsonStr = raw.trim()
  const codeBlockMatch = jsonStr.match(/```(?:json)?\s*([\s\S]*?)```/)
  if (codeBlockMatch) {
    jsonStr = codeBlockMatch[1].trim()
  }

  let parsed: Partial<AestheticExplanation> = {}
  try {
    parsed = JSON.parse(jsonStr)
  } catch {
    // JSON 解析失败,返回降级结果
    return fallbackExplanation(raw, locale)
  }

  // 校验 + 补全
  const explanation: AestheticExplanation = {
    summary: parsed.summary || defaultSummary(locale),
    highlights: validateHighlights(parsed.highlights || []),
    actionableTips: Array.isArray(parsed.actionableTips)
      ? parsed.actionableTips.filter((t) => typeof t === 'string' && t.length > 0)
      : defaultTips(locale),
    avoidThese: Array.isArray(parsed.avoidThese)
      ? parsed.avoidThese.filter((t) => typeof t === 'string' && t.length > 0)
      : defaultAvoid(locale),
  }

  // 至少要有 3 个亮点
  if (explanation.highlights.length < 3) {
    explanation.highlights = [
      ...explanation.highlights,
      ...defaultHighlights(locale),
    ].slice(0, 5)
  }

  return explanation
}

function validateHighlights(items: unknown[]): AestheticHighlight[] {
  const validCategories = new Set([
    'color', 'typography', 'layout', 'motion', 'concept', 'contrast', 'spacing',
  ])

  return items
    .filter((item): item is Record<string, unknown> => typeof item === 'object' && item !== null)
    .map((item) => ({
      category: validCategories.has(item.category as string)
        ? (item.category as AestheticHighlight['category'])
        : 'concept',
      title: String(item.title || '设计亮点'),
      description: String(item.description || ''),
      designPrinciple: String(item.designPrinciple || ''),
    }))
    .filter((h) => h.title && h.description)
}

function fallbackExplanation(raw: string, locale: 'zh-CN' | 'en-US'): AestheticExplanation {
  return {
    summary: raw.slice(0, 25) || defaultSummary(locale),
    highlights: defaultHighlights(locale),
    actionableTips: defaultTips(locale),
    avoidThese: defaultAvoid(locale),
  }
}

function defaultSummary(locale: 'zh-CN' | 'en-US'): string {
  return locale === 'zh-CN' ? '整体协调,细节讲究。' : 'Harmonious overall, refined details.'
}

function defaultHighlights(locale: 'zh-CN' | 'en-US'): AestheticHighlight[] {
  if (locale === 'zh-CN') {
    return [
      {
        category: 'layout',
        title: '布局清晰',
        description: '元素位置有逻辑,主次分明,看着不累。',
        designPrinciple: '好的布局像一本目录,你想找什么一眼能看到。',
      },
      {
        category: 'color',
        title: '色彩克制',
        description: '整张图颜色不多,主色突出,没有"花里胡哨"。',
        designPrinciple: '设计中的颜色就像调味料,多了就盖过食材本身的味道。',
      },
      {
        category: 'spacing',
        title: '呼吸感',
        description: '元素之间留有空间,不会挤在一起。',
        designPrinciple: '留白是给眼睛"喘气"的时间,让重点更突出。',
      },
    ]
  }
  return [
    {
      category: 'layout',
      title: 'Clear Layout',
      description: 'Elements are placed logically, with clear hierarchy.',
      designPrinciple: 'Good layout is like a well-organized table of contents.',
    },
    {
      category: 'color',
      title: 'Restrained Colors',
      description: 'Few colors, the main color stands out, nothing flashy.',
      designPrinciple: 'Like seasoning — too much overwhelms the main flavor.',
    },
    {
      category: 'spacing',
      title: 'Breathing Room',
      description: 'Generous spacing between elements.',
      designPrinciple: 'White space gives the eyes a rest, making focus clearer.',
    },
  ]
}

function defaultTips(locale: 'zh-CN' | 'en-US'): string[] {
  return locale === 'zh-CN'
    ? [
        '先确定一个主色,其他颜色都围绕它',
        '留白不是浪费,是给内容"舞台"',
        '字体不要超过 2 种,大小层级要清晰',
      ]
    : [
        'Pick one main color, everything else supports it',
        'White space is not waste — it gives content a stage',
        'Use max 2 fonts, with clear size hierarchy',
      ]
}

function defaultAvoid(locale: 'zh-CN' | 'en-US'): string[] {
  return locale === 'zh-CN'
    ? ['不要同时用太多颜色和字体', '不要把每个角落都塞满元素']
    : ['Avoid using too many colors and fonts at once', 'Avoid filling every corner with elements']
}

/**
 * 辅助函数: 从 DNA 推断主要风格特征
 * 用于 fallback 或提示工程
 */
export function inferPrimaryStyles(level4: VisionLevel4): string[] {
  const styles: string[] = []
  if (level4.minimalism > 0.7) styles.push('极简主义')
  if (level4.glassmorphism > 0.6) styles.push('玻璃质感')
  if (level4.darkMode > 0.6) styles.push('暗色模式')
  if (level4.cinematic > 0.6) styles.push('电影感')
  if (level4.premium > 0.7) styles.push('高端质感')
  if (level4.playful > 0.6) styles.push('活泼')
  if (level4.organic > 0.6) styles.push('自然有机')
  if (level4.technical > 0.6) styles.push('技术精密')
  if (level4.appleStyle > 0.6) styles.push('Apple 风格')
  if (level4.linearStyle > 0.6) styles.push('Linear 风格')
  return styles
}

/**
 * 辅助函数: 从 Vision Result 提取最显著的亮点类别
 * 用于决定哪些维度优先解释
 */
export function prioritizeHighlightCategories(vision: VisionResult): AestheticHighlight['category'][] {
  const { level3, level4 } = vision
  const priority: Array<{ cat: AestheticHighlight['category']; weight: number }> = [
    { cat: 'color', weight: level3.colors.palette.length > 0 ? 3 : 0 },
    { cat: 'typography', weight: level3.typography ? 2 : 0 },
    { cat: 'layout', weight: level3.layout ? 2 : 0 },
    { cat: 'spacing', weight: level4.minimalism > 0.6 ? 2 : 0 },
    { cat: 'motion', weight: level3.animations && level3.animations.length > 0 ? 2 : 0 },
    { cat: 'concept', weight: 1 }, // 永远保留
  ]
  return priority
    .filter((p) => p.weight > 0)
    .sort((a, b) => b.weight - a.weight)
    .map((p) => p.cat)
}
