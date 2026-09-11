# MineMuse Skill for Claude

> Personal Aesthetic DNA Engine — 让 Claude 帮你"看懂设计"+"学会审美"+"复用风格"

MineMuse 是一个 **Claude Skill** + **MCP Server**,把图片分析、个人审美 DNA 建模、风格参数化打包成 4 个工具。任何 Claude 对话都可以调用。

## 4 个工具

| 工具 | 作用 | 输入 | 输出 |
|------|------|------|------|
| **analyze_style** | 4-Level 视觉分析 | 图片 | 结构化 JSON (level1-4) |
| **explain_aesthetic** | "为什么好看" 中文教学 | analyze_style 输出 | 高亮 + tips + avoid |
| **generate_design_brief** | DNA → 可执行设计参数 | 关键词 + DNA | Markdown Brief |
| **track_evolution** | 审美进化追踪 | 用户 ID | 当前 DNA + 趋势 + 关键节点 |

## 三种使用方式

### 方式 1: 直接在 Claude 中使用 (无需安装)

Claude 现在直接支持视觉,把图片发给 Claude,然后问:

```
请用 MineMuse 分析这张图,告诉我它为什么好看。
```

Claude 会自动调用工具(无需 MCP 服务器)。

### 方式 2: 本地 MCP 服务器 (高级)

适合需要持久化 DNA 数据的场景。

```bash
# 1. 进入 server 目录
cd skills/minemuse/server

# 2. 安装依赖
npm install

# 3. 设置 API Key
export MINEMUSE_API_KEY=AIzaSy...  # Gemini Key
# 可选: 切换 provider
# export MINEMUSE_VISION_PROVIDER=openai
# export MINEMUSE_VISION_MODEL=gpt-4o
# export MINEMUSE_API_KEY=sk-...

# 4. 构建并运行
npm run build
npm start
```

配置 Claude Desktop MCP:

```json
// ~/Library/Application Support/Claude/claude_desktop_config.json
{
  "mcpServers": {
    "minemuse": {
      "command": "node",
      "args": ["/path/to/MineMuse/skills/minemuse/server/dist/index.js"],
      "env": {
        "MINEMUSE_API_KEY": "AIzaSy..."
      }
    }
  }
}
```

重启 Claude Desktop 即可。

### 方式 3: MineMuse Web App (推荐)

访问 [minemuse.app](https://minemuse.app) (部署后) ,所有 DNA 数据自动持久化。Web 端分析的结果会通过 API 与 Claude Skill 共享。

## 文件结构

```
skills/minemuse/
├── SKILL.md                       # Claude 加载的入口 (YAML frontmatter)
├── README.md                      # 本文档
├── tools/                         # 4 个工具的详细规范
│   ├── analyze_style.md
│   ├── explain_aesthetic.md
│   ├── generate_design_brief.md
│   └── track_evolution.md
├── prompts/                       # (预留) Prompt 模板
├── examples/
│   └── prompts.md                 # 可直接复制使用的对话模板
└── server/                        # MCP Server (TypeScript)
    ├── package.json
    ├── tsconfig.json
    └── src/
        ├── index.ts               # 入口
        ├── tools/
        │   ├── analyze-style.ts
        │   ├── explain-aesthetic.ts
        │   ├── generate-brief.ts
        │   └── track-evolution.ts
        └── lib/
            ├── vision-client.ts   # 视觉 API 抽象 (Gemini/OpenAI/Claude)
            ├── parametrizer.ts    # DNA → 设计参数
            └── evolution.ts       # 进化追踪算法
```

## 开发路线

| 阶段 | 状态 | 内容 |
|------|------|------|
| W3 | ✅ | Skill 骨架 (本文档) |
| W3.1 | ⏳ | 真实 API 集成 (目前 vision-client 是 stub) |
| W3.2 | ⏳ | 持久化 DNA store (SQLite) |
| W3.3 | ⏳ | 发布到 Claude Skill 市场 |

## 调试

```bash
# 查看 MCP Server 输出
node dist/index.js
# 应该看到:
# [minemuse] MCP Server minemuse v2.0.0 started
# [minemuse] Vision provider: gemini/gemini-2.0-flash
# [minemuse] Tools: analyze_style, explain_aesthetic, generate_design_brief, track_evolution

# 测试单个工具
echo '{"jsonrpc":"2.0","id":1,"method":"tools/list"}' | node dist/index.js
```

## 许可

MIT
