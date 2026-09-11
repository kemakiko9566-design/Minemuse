/**
 * Tool 2: explain_aesthetic
 * "Why does this look good?" in plain Chinese
 */

import { z } from 'zod'
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { callVisionApi } from '../lib/vision-client.js'

export function registerExplainAesthetic(server: McpServer, config: any) {
  server.registerTool(
    'explain_aesthetic',
    {
      description:
        'Explain in plain language (Chinese or English) why an image looks good. Targets non-designers. Takes vision analysis output and returns structured highlights + actionable tips.',
      inputSchema: {
        vision_result: z
          .any()
          .describe('Output from analyze_style (the level1-4 data)'),
        user_level: z
          .enum(['beginner', 'intermediate'])
          .optional()
          .default('beginner')
          .describe('Audience level'),
        locale: z
          .enum(['zh-CN', 'en-US'])
          .optional()
          .default('zh-CN')
          .describe('Output language'),
      },
    },
    async (args) => {
      try {
        const systemPrompt = EXPLAIN_SYSTEM_PROMPT
        const userPrompt = `请基于以下视觉分析结果,向${
          args.user_level === 'beginner' ? '一个完全不懂设计的初学者' : '一个有一些设计基础的爱好者'
        }解释"这张图为什么好看"。

视觉分析数据 (4-Level):
${JSON.stringify(args.vision_result, null, 2)}

请按 system prompt 中的 JSON 格式输出。`

        const result = await callVisionApi({
          apiKey: config.apiKey,
          provider: config.visionProvider,
          model: config.visionModel,
          systemPrompt,
          userPrompt,
          jsonMode: true,
        })

        return {
          content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
        }
      } catch (err) {
        return {
          isError: true,
          content: [
            {
              type: 'text',
              text: `Error: ${err instanceof Error ? err.message : 'Unknown error'}`,
            },
          ],
        }
      }
    }
  )
}

const EXPLAIN_SYSTEM_PROMPT = `你是一位耐心的设计老师,专门向非美术专业的学生解释"为什么这张图好看"。

输出格式 (严格 JSON,不要任何其他文字):
{
  "summary": "一句话总结 (≤25 字)",
  "highlights": [
    {
      "category": "color | typography | layout | motion | concept | contrast | spacing",
      "title": "亮点名称 (4-6 字,生动)",
      "description": "为什么这个点让设计更好 (2-3 句通俗解释)",
      "designPrinciple": "背后的设计原理 (1 句,可类比生活)"
    }
  ],
  "actionableTips": [
    "下次你可以这样做: 具体可执行的建议 1",
    "下次你可以这样做: 具体可执行的建议 2",
    "下次你可以这样做: 具体可执行的建议 3"
  ],
  "avoidThese": [
    "常见错误 1",
    "常见错误 2"
  ]
}

要求:
- highlights 3-5 个,按重要性排序
- 通俗: 用"留白"代替"Negative Space",用"呼吸感"代替"Rhythm"
- 不用专业术语,或用完立即解释
- summary 像一句设计广告语,生动有记忆点`
