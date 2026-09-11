// MineMuse v2 Aesthetics 类型定义
// "为什么好看" 解释器的输入/输出

import type { VisionResult } from './vision'

/**
 * 单个亮点
 * 解释这张图在某个维度上为什么好看
 */
export interface AestheticHighlight {
  category: 'color' | 'typography' | 'layout' | 'motion' | 'concept' | 'contrast' | 'spacing'
  title: string          // "极致留白"
  description: string    // 通俗解释 2-3 句
  designPrinciple: string // 背后原理 1 句
}

/**
 * 完整的"为什么好看"解释
 * 给非美术专业用户看的
 */
export interface AestheticExplanation {
  summary: string                  // 一句话总结 (≤ 25 字)
  highlights: AestheticHighlight[] // 3-5 个亮点
  actionableTips: string[]         // 你可以学到的 3 个技巧
  avoidThese: string[]             // 常见错误 (1-2 条)
}

/**
 * 输入参数
 */
export interface ExplainerInput {
  visionResult: VisionResult       // 4-Level 视觉分析结果
  userLevel?: 'beginner' | 'intermediate'  // 用户水平,默认 beginner
  locale?: 'zh-CN' | 'en-US'       // 语言
}
