# MineMuse 2.0 重定位方案

> **版本**: v2.0 (重定位)
> **制定日期**: 2026-09-03
> **作者**: WZQ
> **背景**: 经市场调研 (Eagle / Are.na / Pinterest / AI Moodboard 工具) 后重新定义

---

## 1. 为什么重新定义

### 1.1 调研结论

**市场上不缺"素材管理"工具,缺"个人审美引擎"**:

| 工具 | 已做 | 没做 |
|------|------|------|
| Eagle (40 万用户) | ✅ 文件管理、99 格式、AI 分类 | ❌ 风格可控可调、跨平台 |
| Are.na (设计师私藏) | ✅ 高质量策展、慢文化 | ❌ AI 分析、参数化 |
| Pinterest | ✅ 大规模图库 | ❌ 个人 DNA、风格生成 |
| AI Moodboard (MoodyBoards/Fabric) | ✅ AI 生成情绪板 | ❌ 个人偏好、进化追踪 |
| **MineMuse 机会** | | **🌟 全做** |

### 1.2 真实用户需求 (来自 WZQ 本人)

> 我是非美术专业,希望通过借助 AI 工具:
> - 积累自己审美素材库 (可复用)
> - 不断记录我的审美偏好 (科学分析)
> - 便于输出 (我能用它做设计)
> - **高颗粒度,风格可控可调**

### 1.3 旧定位 vs 新定位

| 维度 | 旧定位 (v1) | 新定位 (v2) |
|------|-------------|-------------|
| Slogan | "Give DeepSeek Eyes" | "Train Your Aesthetic DNA" |
| 核心 | 个人审美引擎 (笼统) | 审美训练 + 风格生成器 |
| 形态 | 完整 Web App (7 路由) | Skill + 极简 Web 仪表盘 |
| 用户 | "设计师与创意工作者" | "非美术专业 + 想用 AI 学审美 + 输出" |
| 价值主张 | "AI 帮你看懂图" | "AI 教你审美 + 让你能复用风格" |
| 关键能力 | 4-Level 视觉分析 + DNA | **+ 风格参数化 + AI 解释 + 进化追踪** |

---

## 2. 新产品定义

### 2.1 一句话定义

> **MineMuse 2.0 = 非美术专业用户的「AI 审美教练 + 风格生成器」**
> 它教你"为什么好看",并把你欣赏的风格参数化、可复用、可调。

### 2.2 四大 MVP 能力

```
┌──────────────────────────────────────────────────────────┐
│                                                          │
│  ① 图片分析 + DNA 评分                                    │
│     输入一张图 → 输出 4-Level 分析 + 10 维 DNA 评分         │
│     (复用现有 Vision Engine + Taste Engine)               │
│                                                          │
│  ② AI 解释审美  (🌟 新增)                                 │
│     输入一张图 → 输出"这为什么好看"的中文教学                │
│     解释关键设计元素: 留白/字体/层级/光影/色彩心理            │
│     面向非美术专业,通俗易懂                                │
│                                                          │
│  ③ 风格参数化输出  (🌟 核心新增)                            │
│     输入风格关键词 + 你的 DNA → 输出可执行的设计参数         │
│     主色/辅色/字体/圆角/留白/阴影/动效 + 3 张参考图          │
│     可直接拿去 Figma 实现                                  │
│                                                          │
│  ④ 审美进化追踪  (复用现有算法)                            │
│     自动追踪你 30 天/90 天的审美变化                        │
│     时间线 + 维度趋势图 + 标志性作品                         │
│                                                          │
└──────────────────────────────────────────────────────────┘
```

### 2.3 核心交付物

**A. Claude Skill (核心)** — 寄生 Claude/Cursor 等 AI Agent
- 4 个 skill 工具: `analyze_style` / `explain_aesthetic` / `generate_design_brief` / `track_evolution`
- 安装方式: `claude skill install minemuse`
- 任何对话中可调用,无需离开 Claude

**B. 极简 Web 仪表盘 (辅助)** — 仅 1 个核心页面
- DNA Dashboard: 风格维度雷达图 + 进化曲线 + 沉淀的 Style Packs
- 砍掉 7 个路由 → 1 个路由
- 文件量减少 60%

---

## 3. 代码重构计划 (砍 / 留 / 增)

### 3.1 🗑️ 砍掉的模块 (60% 代码)

| 模块 | 路径 | 原因 |
|------|------|------|
| Vault 文件系统 | `src/lib/vault/` + `src/features/vault/services/` | Eagle 已做,非差异化 |
| Library 瀑布流 | `src/app/(app)/library/` | Pinterest 已做 |
| Models 页面 | `src/app/(app)/models/` | 改为 Skill 内部配置 |
| Settings 复杂导入导出 | `src/app/(app)/settings/` | 简化为单页 |
| Vault 页面 | `src/app/(app)/vault/` | 不再需要 |
| 部分 UI 组件 | `masonry-grid.tsx` / `asset-card.tsx` 等 | Library 关联 |
| Vault Scanner | `src/features/vault/services/vault-scanner.ts` | 简化为 JSON 文件扫描 |

### 3.2 ✅ 保留的模块 (核心)

| 模块 | 路径 | 作用 |
|------|------|------|
| Vision Engine (Gemini) | `src/lib/vision/providers/gemini-provider.ts` | 4-Level 视觉分析 (核心) |
| Vision Service | `src/lib/vision/vision-service.ts` | 视觉引擎编排 |
| API Route | `src/app/api/vision/cloud/route.ts` | 后端代理 (Skill 端可直接调用) |
| Taste Engine | `src/lib/taste/taste-engine.ts` | DNA 算法 |
| Taste Store | `src/stores/taste-store.ts` | 偏好统计 |
| Cost Store | `src/stores/cost-store.ts` | 成本追踪 |
| Settings (简化) | `src/stores/settings-store.ts` | 主题/语言 |
| Dexie Schema | `src/lib/db/schema.ts` | 减少表为 3 张 |
| i18n | `src/lib/i18n/` | zh-CN / en-US |
| UI 组件库 | `src/components/ui/` + `src/components/shared/` | 基础组件 |
| Charts | `src/components/charts/` | 雷达图/柱状图/折线图 |

### 3.3 🌟 新增的模块 (差异化)

| 模块 | 路径 | 作用 |
|------|------|------|
| **Aesthetic Explainer** | `src/lib/aesthetics/explainer.ts` | "为什么好看" AI 解释生成 |
| **Style Parametrizer** | `src/lib/aesthetics/parametrizer.ts` | DNA → 可执行设计参数 |
| **Design Brief Generator** | `src/lib/aesthetics/brief-generator.ts` | "Apple 风" + DNA → 完整设计 Brief |
| **Evolution Tracker** | `src/lib/aesthetics/evolution.ts` | DNA 时间序列、趋势分析 |
| **Claude Skill** | `skills/minemuse/SKILL.md` + `tools/` | Skill 定义 + 4 个工具 |
| **DNA Dashboard Page** | `src/app/dna/page.tsx` | 唯一主页面 |
| **Style Pack Service** | `src/lib/style-pack/service.ts` | DNA 导出/导入 |
| **Prompt 模板 (新)** | `src/lib/aesthetics/prompts/explain.ts` | 解释美学的 Prompt |
| **Prompt 模板 (新)** | `src/lib/aesthetics/prompts/parametrize.ts` | 参数化的 Prompt |

### 3.4 简化的 Dexie Schema (从 7 张表 → 3 张)

```typescript
// 旧
assets, analyses, tags, collections, styleVectors, prompts, costs
// 新 (只保留核心)
dna_entries    // 单条 DNA 记录
analyses       // 历史分析
style_packs    // 导出的 Style Pack
```

---

## 4. 新版目录结构

```
MineMuse/
├── .trae/
│   └── documents/
│       ├── minemuse-prd.md                        # 旧 v1 PRD (保留为历史)
│       ├── minemuse-technical-architecture.md     # 旧架构 (历史)
│       ├── minemuse-handover-document.md          # 旧交接文档
│       └── minemuse-v2-repositioning.md          # ⭐ 本文档
│
├── skills/                                        # ⭐ 新增: Claude Skill 定义
│   └── minemuse/
│       ├── SKILL.md                               # Skill 元信息
│       └── tools/
│           ├── analyze_style.md                   # 工具 1
│           ├── explain_aesthetic.md               # 工具 2
│           ├── generate_design_brief.md           # 工具 3
│           └── track_evolution.md                 # 工具 4
│
├── src/
│   ├── app/
│   │   ├── layout.tsx                             # Root Layout
│   │   ├── page.tsx                               # 重定向到 /dna
│   │   ├── globals.css
│   │   │
│   │   ├── dna/                                   # ⭐ 唯一主页面
│   │   │   └── page.tsx                           # DNA Dashboard
│   │   │
│   │   └── api/
│   │       └── vision/cloud/route.ts              # 保留 (Skill 端调用)
│   │
│   ├── components/
│   │   ├── ui/                                    # 保留 (基础)
│   │   ├── shared/                                # 简化 (去掉 confirm-dialog 等)
│   │   └── charts/                                # 保留 + 新增 evolution-chart
│   │
│   ├── lib/
│   │   ├── aesthetics/                            # ⭐ 新增核心模块
│   │   │   ├── explainer.ts
│   │   │   ├── parametrizer.ts
│   │   │   ├── brief-generator.ts
│   │   │   ├── evolution.ts
│   │   │   └── prompts/
│   │   │       ├── explain.ts
│   │   │       └── parametrize.ts
│   │   ├── style-pack/
│   │   │   └── service.ts                         # ⭐ 新增
│   │   ├── taste/
│   │   │   └── taste-engine.ts                    # 保留
│   │   ├── vision/                                # 简化保留
│   │   │   ├── providers/gemini-provider.ts
│   │   │   ├── vision-service.ts
│   │   │   └── provider-registry.ts
│   │   ├── db/
│   │   │   └── schema.ts                          # 简化为 3 张表
│   │   ├── i18n/                                  # 保留
│   │   └── utils/                                 # 保留
│   │
│   ├── stores/                                    # 简化
│   │   ├── dna-store.ts                           # ⭐ 重命名合并
│   │   ├── analysis-store.ts                      # 保留
│   │   ├── settings-store.ts                      # 简化
│   │   └── cost-store.ts                          # 保留
│   │
│   └── types/
│       ├── dna.ts                                 # ⭐ 新增
│       ├── aesthetics.ts                          # ⭐ 新增
│       └── style-pack.ts                          # ⭐ 新增
│
└── package.json
```

### 4.1 文件量对比

| 版本 | 文件数 | 路由 | 业务页面 |
|------|--------|------|----------|
| v1 (旧) | 90+ | 7 | 7 |
| **v2 (新)** | **~45** | **1 + 1 API** | **1** |
| 减少 | -50% | -86% | -86% |

---

## 5. MVP 实施路线图 (4 周)

### Week 1: 重构 + 核心算法 (砍 60% 代码)

**目标**: 代码瘦身,保留核心引擎,准备新模块

| Day | 任务 | 交付物 |
|-----|------|--------|
| D1 | 删除 Vault/Library/Models/Vault 页面及依赖 | 路由从 7 → 2 |
| D2 | 简化 Dexie Schema (7 表 → 3 表) | 迁移脚本 |
| D3 | 简化 stores (9 → 4) | 清理 dead code |
| D4-D5 | 重命名/合并 vision + taste 目录 | 统一路径 |

**Week 1 验收**: 项目能跑 (`npm run dev`),只剩 `/dna` 一个页面

---

### Week 2: 新增 Aesthetics 模块 (核心算法)

**目标**: 实现 4 个新能力的后端逻辑

| Day | 任务 | 交付物 |
|-----|------|--------|
| D1-D2 | `Aesthetic Explainer` + Prompt 模板 | `lib/aesthetics/explainer.ts` |
| D3-D4 | `Style Parametrizer` (DNA → 设计参数) | `lib/aesthetics/parametrizer.ts` |
| D5 | `Brief Generator` (DNA + 关键词 → 完整 Brief) | `lib/aesthetics/brief-generator.ts` |
| D6-D7 | `Evolution Tracker` (DNA 时间序列) | `lib/aesthetics/evolution.ts` |

**Week 2 验收**: 4 个新函数单元测试通过

---

### Week 3: Claude Skill 打包

**目标**: 把 4 个能力暴露为 Claude Skill

| Day | 任务 | 交付物 |
|-----|------|--------|
| D1 | 写 SKILL.md | `skills/minemuse/SKILL.md` |
| D2-D3 | 写 4 个 tool definitions | `skills/minemuse/tools/*.md` |
| D4 | 写 MCP server (可选) | `skills/minemuse/server.ts` |
| D5-D6 | 本地 Claude 测试 | 能在 Claude 中调用 |
| D7 | 文档 + 发布到 Skill 市场 | README + 截图 |

**Week 3 验收**: Claude 中能调用 4 个工具

---

### Week 4: DNA Dashboard Web 页面

**目标**: 1 个核心可视化页面

| Day | 任务 | 交付物 |
|-----|------|--------|
| D1 | 设计 DNA Dashboard 布局 | Figma 或草图 |
| D2-D3 | 实现 4 个区块: 风格雷达 / 进化曲线 / Style Packs / 上传入口 | `app/dna/page.tsx` |
| D4 | 接通 Aesthetics 模块 | 可点击触发 |
| D5 | 接通 Style Pack 导出/导入 | JSON 下载/上传 |
| D6 | 样式打磨 + 响应式 | 完成 |
| D7 | 部署 (Vercel/Netlify) | 上线 |

**Week 4 验收**: Web 可访问,可走完"上传 → 分析 → 解释 → 参数化 → 导出"完整链路

---

## 6. 关键模块设计

### 6.1 Aesthetic Explainer (新增)

**输入**: 一张图 + Vision 4-Level 分析结果

**输出**: 通俗易懂的中文解释

```typescript
// 伪代码
interface AestheticExplanation {
  summary: string              // 一句话总结
  highlights: Array<{          // 3-5 个亮点
    category: 'color' | 'typography' | 'layout' | 'motion' | 'concept'
    title: string               // "极致留白"
    description: string         // 通俗解释
    designPrinciple: string     // 背后原理
  }>
  actionableTips: string[]     // 你可以学到的 3 个技巧
}

// Prompt 模板
const EXPLAIN_PROMPT = `
你是一位耐心的设计老师,向一位非美术专业的学生解释"为什么这张图好看"。
基于以下 4-Level 分析数据,用通俗易懂的中文回答。

分析数据: {vision_result}

请输出 JSON:
{
  "summary": "一句话总结(20 字内)",
  "highlights": [
    {
      "category": "color/typography/layout/motion/concept",
      "title": "亮点名称",
      "description": "为什么这个点让设计更好(2-3 句话)",
      "designPrinciple": "背后的设计原理(1 句话)"
    }
  ],
  "actionableTips": ["你下次可以这样做的 3 个建议"]
}
`
```

### 6.2 Style Parametrizer (核心新增)

**输入**: DNA Profile (10 维评分) + 风格关键词 (可选)

**输出**: 可执行的设计参数

```typescript
interface DesignParameters {
  // 颜色系统
  colors: {
    primary: string              // #1D1D1F
    secondary: string
    accent: string               // #0071E3
    background: string
    text: string
    palette: string[]            // 5-7 个色
  }
  // 字体
  typography: {
    heading: string              // "SF Pro Display"
    body: string
    mono: string
    weightScale: number[]        // [400, 600, 700]
    baseSize: number             // 16
  }
  // 布局
  layout: {
    radius: number               // 12
    spacing: { xs, sm, md, lg, xl }
    containerWidth: number       // 1200
    gridColumns: number          // 12
  }
  // 视觉
  visual: {
    shadow: string               // "0 4px 16px rgba(0,0,0,0.08)"
    blur: number                 // 0 (or 20 for glass)
    animation: 'subtle' | 'dynamic' | 'none'
  }
  // 参考图
  references: Array<{
    url: string
    whyMatch: string             // 为什么这张图匹配你的 DNA
  }>
}
```

**算法核心**:
```typescript
// DNA 维度 → 参数映射规则
const DNA_TO_PARAMS = {
  minimalism: {                    // 0-100
    radius: (score) => 4 + score * 0.16,  // 4-20
    shadowOpacity: (score) => 0.08 - score * 0.0005,  // 0.08-0.03
    spacing: (score) => 'expansive'
  },
  glassmorphism: {
    blur: (score) => score * 0.3,  // 0-30
    opacity: (score) => 0.7 - score * 0.002  // 0.7-0.5
  },
  darkMode: {
    background: (score) => score > 50 ? '#0F0F1A' : '#FFFFFF',
    text: (score) => score > 50 ? '#F0F0F5' : '#1A1A2E'
  },
  // ...
}
```

### 6.3 Brief Generator

**输入**: 风格关键词 (如 "Apple 风") + 用户 DNA + 项目类型 (UI/海报/摄影)

**输出**: Markdown 格式完整设计 Brief

```markdown
# 设计 Brief: Apple 风格落地页

## 一、设计目标
为 [项目名] 创建一个 [类型] 设计...

## 二、风格定位
基于你的 DNA (Minimalism 85, Apple Style 92, ...),
推荐采用 **"极简高端 + 玻璃质感"** 风格方向。

## 三、具体参数

### 颜色
- 主色: #1D1D1F (深空灰)
- 辅色: #0071E3 (Apple Blue)
- 背景: #FFFFFF / #F5F5F7

### 字体
- 标题: SF Pro Display Bold (Fallback: Inter)
- 正文: SF Pro Text Regular (Fallback: Inter)
- 字号: H1 56px / H2 32px / Body 16px

[... 完整参数]

## 四、布局原则
- 8pt 网格,栅格化布局
- 大量留白,Section 间距 80-120px
- 圆角统一 12px

## 五、参考图
[3 张匹配的 Style Pack 链接]

## 六、避坑提示
- 不要使用超过 3 种字体
- 避免渐变色滥用
- 阴影保持克制
```

### 6.4 Evolution Tracker

**算法**:
- 每次分析后,记录 DNA Snapshot
- 每周聚合一次
- 计算维度趋势 (上升/下降/平稳)
- 识别"标志性作品" (DNA 变化最大时的分析)

**UI**:
- 30 天/90 天切换
- 10 条折线 (10 个维度)
- 高亮关键节点 (新风格首次出现)

---

## 7. Claude Skill 设计

### 7.1 SKILL.md 结构

```markdown
# MineMuse - 个人审美 DNA 引擎

## 描述
教非美术专业用户的"AI 审美教练"。4 个工具:
1. analyze_style - 分析图片风格
2. explain_aesthetic - 解释"为什么好看"
3. generate_design_brief - 基于 DNA 生成可执行设计参数
4. track_evolution - 追踪审美变化

## 何时使用
- 用户发送图片请求分析
- 用户问"如何做 X 风格设计"
- 用户想了解自己审美偏好

## 工具列表
[详见 tools/*.md]
```

### 7.2 工具示例: explain_aesthetic

```yaml
name: explain_aesthetic
description: |
  解释一张图"为什么好看"。输出通俗易懂的中文教学,
  面向非美术专业用户。会给出 3-5 个亮点 + 3 个可学习技巧。
parameters:
  image_path: string
  user_level: "beginner" | "intermediate"
returns: |
  {
    summary: "...",
    highlights: [...],
    actionable_tips: [...]
  }
example: |
  User: "为什么 apple.com 好看?"
  → Claude 调用 explain_aesthetic(image)
  → 返回: "极致留白 / 系统化字体 / 视觉层级 / 微妙动效"
```

---

## 8. 4 周后交付的 MVP

### 8.1 用户使用路径 (Skill 端)

```
用户: "我看到一张 Dribbble 设计,想学这个风格"
   ↓
Claude 调用 explain_aesthetic(image) → 通俗解释
   ↓
用户: "我想做类似风格的设计"
   ↓
Claude 调用 generate_design_brief("类似风格", use_my_dna=true)
   → 返回完整设计 Brief
   ↓
用户把 Brief 拿去 Figma 实现
```

### 8.2 用户使用路径 (Web 端)

```
访问 minemuse.com/dna
   ↓
看到 DNA Dashboard (10 维雷达 + 进化曲线)
   ↓
上传新图片 → 自动分析 + 加入 DNA
   ↓
"我想做 X 风格设计" → 输出参数
   ↓
导出 Style Pack → JSON 文件,分享/备份
```

---

## 9. 成功指标 (3 个月内)

| 指标 | 目标 |
|------|------|
| Skill 安装量 | 100+ |
| Web 月活 | 50+ |
| Style Pack 导出数 | 30+ |
| 用户复访率 (周回访) | 40%+ |
| 每次分析成本 | < $0.05 |

---

## 10. 不做的事 (重要!)

为了保持聚焦,以下**明确不做**:

- ❌ 文件管理 (Eagle 已做)
- ❌ 瀑布流浏览 (Pinterest 已做)
- ❌ 浏览器扩展 (红海)
- ❌ 复杂 Vault / 同步方案
- ❌ 多 Provider 配置 UI (Skill 端配置)
- ❌ Style Pack 公开市场 (V3 再考虑)
- ❌ 移动端深度适配 (V3 再考虑)
- ❌ 团队协作 (V3 再考虑)

---

## 11. 风险与缓解

| 风险 | 缓解 |
|------|------|
| Solo 开发精力有限 | 砍 60% 代码,聚焦 4 个能力 |
| AI API 成本 | 本地优先 (Ollama),云端按需 |
| Claude Skill 平台依赖 | 同步开发 MCP server 作为备选 |
| DNA 算法准确性 | 持续迭代,加用户反馈机制 |
| 用户教育成本 | 写好 README + 录 3 个 demo 视频 |

---

## 12. 下一步立即可做

如果你同意这个方向,接下来我可以帮你:

1. **立即**: 删除 v1 的冗余文件 (Vault/Library/Models),瘦身代码
2. **本周内**: 实现 Aesthetic Explainer 第一版
3. **2 周内**: 跑通 Skill 化,自己用 Claude 试 3-5 个 case
4. **4 周后**: 上线 Skill + Web MVP

---

**文档结束**

> 本文档代表 MineMuse v2.0 的产品方向决策。
> 旧版文档 (v1) 保留为历史档案,不再迭代。
> 后续如需调整,直接编辑本文件。
