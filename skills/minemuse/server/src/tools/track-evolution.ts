/**
 * Tool 4: track_evolution
 * DNA snapshots over time + trends + key moments
 */

import { z } from 'zod'
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { computeEvolution } from '../lib/evolution.js'

export function registerTrackEvolution(server: McpServer, _config: any) {
  server.registerTool(
    'track_evolution',
    {
      description:
        'Track user aesthetic DNA over time. Returns current profile, trend direction per dimension, snapshots, and key moments.',
      inputSchema: {
        user_id: z.string().describe('MineMuse user ID or local device ID'),
        time_range: z
          .enum(['7d', '30d', '90d', 'all'])
          .optional()
          .default('90d')
          .describe('Time window'),
        dimensions: z
          .array(z.string())
          .optional()
          .describe('Specific DNA dimensions to track (default: all 10)'),
      },
    },
    async (args) => {
      try {
        // TODO: 在生产环境从 dnaStoreUrl 拉取真实 snapshots
        // 目前返回 mock 数据演示算法
        const evolution = computeEvolution({
          userId: args.user_id,
          timeRange: args.time_range || '90d',
          dimensions: args.dimensions,
        })

        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(evolution, null, 2),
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
