/**
 * Tool 1: analyze_style
 * 4-Level vision analysis using cloud vision API
 */

import { z } from 'zod'
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { callVisionApi } from '../lib/vision-client.js'

const InputSchema = z.object({
  image: z.string().describe('Image URL or base64-encoded data'),
  depth: z
    .enum(['quick', 'standard', 'deep'])
    .optional()
    .default('standard')
    .describe('Analysis depth: quick (L1+L4), standard (L1-L4), deep (full detail)'),
})

export function registerAnalyzeStyle(server: McpServer, config: any) {
  server.registerTool(
    'analyze_style',
    {
      description:
        'Analyze an image at 4 levels: category, brand style, design elements, and aesthetic DNA vector. Returns structured JSON.',
      inputSchema: {
        image: z.string().describe('Image URL or base64 data'),
        depth: z
          .enum(['quick', 'standard', 'deep'])
          .optional()
          .default('standard')
          .describe('Analysis depth'),
      },
    },
    async (args) => {
      try {
        const result = await callVisionApi({
          apiKey: config.apiKey,
          provider: config.visionProvider,
          model: config.visionModel,
          image: args.image,
          systemPrompt: ANALYZE_SYSTEM_PROMPT,
          userPrompt: `Analyze this image at depth=${args.depth}. Return strict JSON with level1, level2, level3, level4.`,
        })

        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(result, null, 2),
            },
          ],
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

const ANALYZE_SYSTEM_PROMPT = `You are an expert design analyst. Analyze the given image and return strict JSON:

{
  "level1": { "category": "web_page|poster|photography|product|ui_design|illustration|architecture|video_still|unknown", "subCategory": "string", "confidence": 0.0-1.0, "description": "one-line description" },
  "level2": { "brandStyles": [{"name": "apple|linear|raycast|notion|arc|material|brutalism|cyberpunk|swiss|...", "confidence": 0.0-1.0}], "designEra": "string", "influences": ["..."] },
  "level3": { "colors": {"palette": ["#hex"], "scheme": "string", "dominantHues": ["..."] }, "typography": {"primaryFont": "string", "classification": "string", "weights": ["..."]}, "layout": {"type": "string", "grid": "string", "whiteSpace": "string"}, "components": ["..."], "animations": ["..."] },
  "level4": { "minimalism": 0.0, "glassmorphism": 0.0, "darkMode": 0.0, "cinematic": 0.0, "premium": 0.0, "playful": 0.0, "organic": 0.0, "technical": 0.0 }
}

Return ONLY valid JSON. No markdown, no prose.`
