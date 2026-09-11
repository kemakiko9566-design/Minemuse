#!/usr/bin/env node
/**
 * MineMuse MCP Server
 * Personal Aesthetic DNA Engine — 4 tools exposed via Model Context Protocol
 *
 * Usage:
 *   MINEMUSE_API_KEY=xxx node dist/index.js
 *   # or
 *   npm run dev
 */

import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import { registerAnalyzeStyle } from './tools/analyze-style.js'
import { registerExplainAesthetic } from './tools/explain-aesthetic.js'
import { registerGenerateDesignBrief } from './tools/generate-brief.js'
import { registerTrackEvolution } from './tools/track-evolution.js'

// ============================================================
// 配置 (Configuration)
// ============================================================

const config = {
  name: 'minemuse',
  version: '2.0.0',
  // API Key for cloud vision (Gemini / OpenAI / Claude)
  apiKey: process.env.MINEMUSE_API_KEY || '',
  // Cloud vision provider
  visionProvider: (process.env.MINEMUSE_VISION_PROVIDER || 'gemini') as
    | 'gemini'
    | 'openai'
    | 'claude',
  visionModel: process.env.MINEMUSE_VISION_MODEL || 'gemini-2.0-flash',
  // Optional: persistent DNA store (SQLite / web API)
  dnaStoreUrl: process.env.MINEMUSE_DNA_STORE_URL || '',
}

if (!config.apiKey) {
  console.error(
    '[minemuse] WARNING: MINEMUSE_API_KEY not set. Set it to enable cloud vision analysis.'
  )
}

// ============================================================
// MCP Server 初始化
// ============================================================

const server = new McpServer({
  name: config.name,
  version: config.version,
})

// 注册 4 个工具
registerAnalyzeStyle(server, config)
registerExplainAesthetic(server, config)
registerGenerateDesignBrief(server, config)
registerTrackEvolution(server, config)

// ============================================================
// 启动 (Start stdio transport)
// ============================================================

const transport = new StdioServerTransport()
await server.connect(transport)

console.error(`[minemuse] MCP Server ${config.name} v${config.version} started`)
console.error(`[minemuse] Vision provider: ${config.visionProvider}/${config.visionModel}`)
console.error(`[minemuse] Tools: analyze_style, explain_aesthetic, generate_design_brief, track_evolution`)
