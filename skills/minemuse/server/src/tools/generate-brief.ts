/**
 * Tool 3: generate_design_brief
 * DNA + keyword → actionable design parameters
 */

import { z } from 'zod'
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { generateBrief } from '../lib/parametrizer.js'

export function registerGenerateDesignBrief(server: McpServer, _config: any) {
  server.registerTool(
    'generate_design_brief',
    {
      description:
        'Generate a complete, actionable design brief (colors, fonts, spacing, shadows) from a style keyword and/or DNA profile. Output is markdown.',
      inputSchema: {
        style_keyword: z
          .string()
          .describe('Style keyword, e.g. "Apple 风", "Linear SaaS", "极简"'),
        dna_profile: z
          .any()
          .optional()
          .describe('User TasteProfile (10-dim scores 0-100)'),
        project_type: z
          .enum(['landing_page', 'dashboard', 'mobile_app', 'poster', 'photography'])
          .optional()
          .default('landing_page'),
        use_user_dna: z.boolean().optional().default(true),
      },
    },
    async (args) => {
      try {
        const brief = generateBrief({
          styleKeyword: args.style_keyword,
          dnaProfile: args.dna_profile,
          projectType: args.project_type || 'landing_page',
          useUserDna: args.use_user_dna ?? true,
        })

        return {
          content: [{ type: 'text', text: brief }],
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
