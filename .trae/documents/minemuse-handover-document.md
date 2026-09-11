# MineMuse 项目梳理交接文档

> **版本**: v1.0.0
> **交接日期**: 2026-09-03
> **项目类型**: 个人审美引擎 (Personal Taste Engine)
> **Slogan**: *Give DeepSeek Eyes. Upload inspiration. Extract structure. Build your taste.*

***

## 目录

1. [项目概述](#1-项目概述)
2. [技术栈](#2-技术栈)
3. [目录结构](#3-目录结构)
4. [核心架构与数据流](#4-核心架构与数据流)
5. [已完成模块详情](#5-已完成模块详情)
6. [部分实现模块](#6-部分实现模块)
7. [未完成 / 待开发模块](#7-未完成--待开发模块)
8. [路由与页面](#8-路由与页面)
9. [数据模型 (TypeScript Types)](#9-数据模型-typescript-types)
10. [Zustand Store 状态管理](#10-zustand-store-状态管理)
11. [关键 API](#11-关键-api)
12. [本地运行说明](#12-本地运行说明)
13. [已知问题与限制](#13-已知问题与限制)
14. [下一步开发建议 (按优先级)](#14-下一步开发建议-按优先级)
15. [交接清单](#15-交接清单)
16. [关键文件索引](#16-关键文件索引)

***

## 1. 项目概述

**MineMuse** 是一款面向设计师与创意工作者的**个人审美引擎**。核心价值主张是:

> AI 很会写代码,但看不懂图片。MineMuse 负责帮 AI 看懂你的视觉世界。

### 1.1 产品定位

- **Vault First Application** —— 类似 Obsidian/Logseq 的本地优先审美知识库

- **File First / Local First / Portable First** —— 所有资产以真实文件存储在本地文件夹

- **Personal Taste Engine** —— 区别于通用 Prompt Generator,聚焦用户个人审美建模

### 1.2 核心架构:六层引擎管线

```
Upload (用户上传)
   ↓
Vision Engine        ← 视觉理解层(这是什么?)
   ↓
Analysis Engine      ← 审美分析层(它的风格是什么?)
   ↓
Prompt Engine        ← 提示词引擎(如何描述它?)
   ↓
Taste Engine         ← 偏好建模层(我真正喜欢什么?)
   ↓
Library              ← 灵感库(我的审美资产)
```

### 1.3 当前完成度

| 维度                    | 完成度    | 说明                                                       |
| --------------------- | ------ | -------------------------------------------------------- |
| 项目骨架                  | ✅ 100% | Next.js 15 + TypeScript + Tailwind 完整搭建                  |
| 路由与页面                 | ✅ 100% | 7 个主路由 + 1 个 API 路由全部就位                                  |
| UI 组件库                | ✅ 90%  | shadcn/ui + Framer Motion + Recharts                     |
| 视觉理解 (Vision)         | ⚠️ 50% | Gemini Provider 已实现, GPT/Claude/Qwen 未实现;采用 **后端代理** 简化版 |
| 分析引擎 (Analysis)       | ⚠️ 60% | 已通过 `analyzeWithMode` 实现云端调用,Prompt 模板硬编码                |
| Prompt Engine         | ❌ 30%  | 仅占位,实际未生成结构化 Prompt                                      |
| 品味引擎 (Taste)          | ⚠️ 50% | `taste-engine.ts` 已实现基础算法,但未与 UI / DNA 历史完整联通            |
| Vault 文件系统            | ⚠️ 60% | `vault-service.ts` 核心 API 已实现, **但未与上传流程集成**             |
| 状态管理 (Zustand)        | ✅ 90%  | 9 个 store 全部就位                                           |
| 缓存层 (Dexie/IndexedDB) | ✅ 100% | 6 张表 + Cost 追踪表已实现                                       |
| 国际化 (i18n)            | ✅ 100% | zh-CN / en-US 完整翻译                                       |
| API Key 加密            | ❌ 0%   | 仅 localStorage 明文存储,**未实现 Web Crypto 加密**                |

***

## 2. 技术栈

| 层级    | 技术                       | 版本      | 用途                        |
| ----- | ------------------------ | ------- | ------------------------- |
| 框架    | Next.js                  | 15.5.19 | App Router 路由、API Routes  |
| 语言    | TypeScript               | 6.0.3   | 类型安全                      |
| UI 库  | shadcn/ui + Tailwind CSS | 3.4.17  | 组件库与样式系统                  |
| 动画    | Framer Motion            | 12.40   | 动效                        |
| 状态管理  | Zustand                  | 5.0.14  | 全局状态 (9 个 store)          |
| 文件系统  | File System Access API   | 浏览器原生   | Vault 目录读写                |
| 缓存    | Dexie.js + IndexedDB     | 4.4.3   | 本地数据库                     |
| 图表    | Recharts                 | 3.8.1   | 数据可视化 (雷达/柱状/饼图)          |
| 图标    | Lucide React             | 1.17.0  | 图标系统                      |
| 视觉 AI | Gemini / GPT-4o / Claude | 多模型     | 通过 `/api/vision/cloud` 代理 |
| 拖拽    | @hello-pangea/dnd        | 18.0.1  | 预留 (未使用)                  |
| Toast | sonner                   | 2.0.7   | 通知                        |
| 主题    | next-themes              | 0.4.6   | 浅色/深色/系统                  |

### 2.1 关键依赖说明

- **dexie**: 用于浏览器端本地数据库,缓存资产、分析、标签、收藏、风格向量、Prompt、Cost 记录

- **zustand**: 轻量级状态管理,9 个独立 store

- **next-themes**: 主题切换 (light / dark / system)

- **sonner**: 通知提示(目前未在页面中使用)

***

## 3. 目录结构

```
MineMuse/
├── .trae/
│   └── documents/                          # 项目文档
│       ├── minemuse-prd.md                 # 产品需求文档
│       ├── minemuse-technical-architecture.md  # 技术架构文档
│       └── rfc-style-blueprint-platform.md # 平台规范 (RFC 风格)
│
├── src/
│   ├── app/                                # Next.js App Router
│   │   ├── layout.tsx                      # Root Layout (含 ThemeProvider)
│   │   ├── page.tsx                        # 根路由 → redirect('/dashboard')
│   │   ├── globals.css                     # CSS 变量 (light/dark)
│   │   │
│   │   ├── (app)/                          # 路由组 (共享布局)
│   │   │   ├── layout.tsx                  # AppLayout (Sidebar + Main)
│   │   │   ├── dashboard/page.tsx          # 审美画像首页
│   │   │   ├── upload/page.tsx             # 上传分析 (六层引擎管线)
│   │   │   ├── library/page.tsx            # 灵感库
│   │   │   ├── taste/page.tsx              # 审美分析
│   │   │   ├── models/page.tsx             # 模型配置
│   │   │   ├── vault/page.tsx              # 保管库管理
│   │   │   └── settings/page.tsx           # 配置页
│   │   │
│   │   └── api/
│   │       └── vision/cloud/route.ts       # 云端视觉分析 API (Gemini/GPT/Claude 代理)
│   │
│   ├── components/
│   │   ├── ui/                             # shadcn/ui 基础组件
│   │   │   ├── badge.tsx
│   │   │   ├── button.tsx
│   │   │   ├── card.tsx
│   │   │   ├── input.tsx
│   │   │   ├── label.tsx
│   │   │   ├── scroll-area.tsx
│   │   │   └── separator.tsx
│   │   ├── shared/                         # 共享业务组件
│   │   │   ├── app-sidebar.tsx             # 主侧边栏 (导航)
│   │   │   ├── confirm-dialog.tsx          # 确认弹窗
│   │   │   ├── empty-state.tsx             # 空状态
│   │   │   ├── loading-spinner.tsx         # 加载中
│   │   │   └── theme-toggle.tsx            # 主题切换
│   │   └── charts/                         # 图表组件
│   │       ├── bar-chart.tsx
│   │       ├── pie-chart.tsx
│   │       └── radar-chart.tsx
│   │
│   ├── features/                           # 业务功能模块
│   │   ├── library/
│   │   │   └── components/
│   │   │       ├── asset-card.tsx
│   │   │       ├── asset-detail-modal.tsx
│   │   │       ├── library-toolbar.tsx
│   │   │       └── masonry-grid.tsx
│   │   ├── taste/
│   │   │   └── components/
│   │   │       ├── color-grid.tsx
│   │   │       ├── style-distribution.tsx
│   │   │       ├── style-heatmap.tsx
│   │   │       ├── style-radar.tsx
│   │   │       └── tag-chart.tsx
│   │   ├── upload/
│   │   │   └── components/
│   │   │       ├── analysis-result.tsx
│   │   │       ├── image-preview.tsx
│   │   │       ├── template-selector.tsx
│   │   │       └── upload-zone.tsx
│   │   ├── vault/
│   │   │   ├── components/
│   │   │   │   └── vault-setup.tsx
│   │   │   └── services/
│   │   │       ├── vault-scanner.ts        # ⚠️ 简化版
│   │   │       └── vault-service.ts        # ✅ 核心实现
│   │   └── vision/
│   │       ├── services/
│   │       │   ├── provider-registry.ts    # ⚠️ 占位
│   │       │   └── vision-service.ts       # ✅ 编排
│   │       └── ...
│   │
│   ├── lib/                                # 库与工具
│   │   ├── db/
│   │   │   └── schema.ts                   # ✅ Dexie 数据库 Schema (6+1 张表)
│   │   ├── i18n/
│   │   │   ├── index.tsx                   # ✅ 国际化 Context
│   │   │   └── translations/
│   │   │       ├── en-US.ts
│   │   │       └── zh-CN.ts
│   │   ├── services/
│   │   │   └── analysis-service.ts         # 分析服务 (调用 visionService)
│   │   ├── taste/
│   │   │   └── taste-engine.ts             # ✅ 偏好建模算法
│   │   ├── utils/
│   │   │   ├── cn.ts                       # className 合并
│   │   │   ├── id.ts                       # ID 生成
│   │   │   └── image.ts                    # 图片处理工具
│   │   ├── vault/
│   │   │   ├── vault-scanner.ts            # 扫描 Vault
│   │   │   ├── vault-service.ts            # ⚠️ 简化版 (与 features 中重复)
│   │   │   └── ...
│   │   ├── vision/
│   │   │   ├── prompts/                    # 视觉分析 Prompt 模板
│   │   │   │   ├── photography-analysis.ts
│   │   │   │   ├── poster-analysis.ts
│   │   │   │   └── ui-analysis.ts
│   │   │   ├── providers/
│   │   │   │   └── gemini-provider.ts      # ✅ Gemini Provider 实现
│   │   │   ├── provider-registry.ts        # Provider 注册
│   │   │   └── vision-service.ts           # 视觉引擎服务
│   │   └── ...
│   │
│   ├── stores/                             # Zustand 状态管理
│   │   ├── analysis-store.ts               # 分析状态
│   │   ├── asset-store.ts                  # 资产 CRUD + 筛选
│   │   ├── cost-store.ts                   # 成本追踪 (云端分析)
│   │   ├── settings-store.ts               # 设置 (默认模板、导入导出)
│   │   ├── tag-store.ts                    # 标签
│   │   ├── taste-store.ts                  # 偏好统计
│   │   ├── ui-store.ts                     # UI 状态
│   │   ├── vault-store.ts                  # Vault 管理
│   │   ├── vision-mode-service.ts          # ⚠️ 误放 stores/ 目录的 service
│   │   └── vision-store.ts                 # 视觉引擎状态
│   │
│   └── types/                              # TypeScript 类型定义
│       ├── file-system-access.d.ts         # File System Access API 类型
│       ├── global.d.ts
│       ├── index.ts                        # 统一导出 (Asset/Analysis/Tag...)
│       ├── models.ts                       # 模型配置类型
│       ├── taste.ts                        # Taste Engine 类型
│       ├── vault.ts                        # Vault 类型
│       └── vision.ts                       # Vision Engine 类型
│
├── package.json
├── tsconfig.json
├── tailwind.config.ts
├── postcss.config.js
├── next.config.ts                          # 极简,无特殊配置
└── next-env.d.ts
```

### 3.1 目录约定

- **`app/`**: Next.js 路由,**仅放 page.tsx / layout.tsx / route.ts**

- **`features/`**: 业务功能模块,每个模块下有 `components/` / `services/` / `hooks/`

- **`components/`**: 通用 UI 组件 (ui/ 为 shadcn 基础, shared/ 为业务共享, charts/ 为图表)

- **`lib/`**: 工具与服务 (与 features 中的 services 存在轻微重复,见 §13 已知问题)

- **`stores/`**: Zustand 状态 (注意: `vision-mode-service.ts` 误放此处)

- **`types/`**: TypeScript 类型定义,**按 domain 拆分**

***

## 4. 核心架构与数据流

### 4.1 当前实现的数据流 (简化版)

```
┌─────────────────────────────────────────────────────┐
│  用户在 /upload 上传图片                              │
└──────────────────┬──────────────────────────────────┘
                   ↓
         ┌──────────────────┐
         │ UploadZone       │ 拖拽 / 点击 / 粘贴
         └────┬─────────────┘
              ↓
         ┌──────────────────┐
         │ addAsset()       │ ← useAssetStore (写入 Dexie)
         │  - base64 存 db   │
         │  - 文件名/尺寸   │
         └────┬─────────────┘
              ↓
         ┌──────────────────┐
         │ TemplateSelector │ 选择分析模板 (5 种)
         └────┬─────────────┘
              ↓
   ┌──────────┴──────────┐
   ↓                     ↓
[Local 模式]         [Cloud 模式]
Ollama llava         /api/vision/cloud
localhost:11434      (Gemini/GPT/Claude)
   ↓                     ↓
   └──────────┬──────────┘
              ↓
         ┌──────────────────┐
         │ AnalysisResult   │ 显示文本分析
         │ recordCost()     │ (云端模式记录成本)
         └──────────────────┘
              ↓
         (❌ 未保存到 Vault)
         (❌ 未触发 DNA 更新)
```

### 4.2 关键设计决策

1. **存储分离**: 原图 base64 存 Dexie / IndexedDB;Vault 是独立文件系统(未联通)
2. **后端代理**: 视觉 AI 通过 `/api/vision/cloud` 路由代理,**API Key 由前端传入,后端不持久化**
3. **成本追踪**: 每次云端分析自动写入 `costs` 表
4. **i18n**: Context 实现,语言切换无刷新
5. **主题**: next-themes,支持 system 自动跟随

***

## 5. 已完成模块详情

### 5.1 ✅ 路由与布局 (100%)

| 文件                                      | 功能                                           |
| --------------------------------------- | -------------------------------------------- |
| `src/app/layout.tsx`                    | Root Layout,挂载 ThemeProvider + i18n Provider |
| `src/app/(app)/layout.tsx`              | App Layout,固定侧边栏 + 滚动主区                      |
| `src/components/shared/app-sidebar.tsx` | 7 项主导航,Lucide 图标,激活态高亮                       |
| `src/app/page.tsx`                      | 根路由 redirect 到 `/dashboard`                  |

### 5.2 ✅ Dexie 数据库 Schema (100%)

`src/lib/db/schema.ts` 定义 7 张表:

| 表名             | 主键     | 索引                                                                                     | 用途            |
| -------------- | ------ | -------------------------------------------------------------------------------------- | ------------- |
| `assets`       | `id`   | title, fileName, mimeType, createdAt, updatedAt, isFavorite, \*tagIds, \*collectionIds | 资产 (含 base64) |
| `analyses`     | `id`   | assetId, templateType, createdAt                                                       | 分析结果          |
| `tags`         | `id`   | name, slug, category, count                                                            | 标签            |
| `collections`  | `id`   | name, createdAt, updatedAt                                                             | 收藏夹           |
| `styleVectors` | `id`   | generatedAt                                                                            | 风格向量          |
| `prompts`      | `id`   | assetId, templateType, createdAt                                                       | 生成的 Prompt    |
| `costs`        | `++id` | timestamp                                                                              | 成本记录 (v2 新增)  |

### 5.3 ✅ Zustand Stores (90%)

| Store          | 文件                  | 状态          | 核心方法                                                             |
| -------------- | ------------------- | ----------- | ---------------------------------------------------------------- |
| UI Store       | `ui-store.ts`       | 主题、侧边栏      | toggleSidebar / setTheme                                         |
| Asset Store    | `asset-store.ts`    | 资产列表、筛选、选择  | fetchAssets / addAsset / deleteAssets / toggleFavorite / 7 个筛选器  |
| Analysis Store | `analysis-store.ts` | 当前分析、历史     | analyzeImage / saveAnalysis / getAnalysesForAsset                |
| Tag Store      | `tag-store.ts`      | 标签统计        | fetchTags / incrementCount                                       |
| Taste Store    | `taste-store.ts`    | 偏好统计        | refreshStats / getRadarData / getTagCloud / calculateStyleVector |
| Settings Store | `settings-store.ts` | 默认模板、导入导出   | setDefaultTemplate / exportAllData / importData / clearAllData   |
| Vault Store    | `vault-store.ts`    | Vault 配置、状态 | initialize / createVault / openVault / saveAsset / updateDNA     |
| Vision Store   | `vision-store.ts`   | 视觉引擎状态      | analyzeImage / analyzeWithProvider / reset                       |
| Cost Store     | `cost-store.ts`     | 成本追踪        | recordCost / loadCostHistory / reset                             |

### 5.4 ✅ Vision Engine - Gemini Provider (100%)

`src/lib/vision/providers/gemini-provider.ts`:

- 调用 `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent`

- 4-Level 分析 (基础识别 / 风格识别 / 元素提取 / 特征向量)

- JSON 解析容错(支持 markdown code block)

- 默认值兜底

### 5.5 ✅ 视觉分析 API Route (100%)

`src/app/api/vision/cloud/route.ts`:

- 支持 Gemini (1.5/2.0 Flash)、GPT-4o/Mini、Claude 3 (Haiku/Sonnet)

- 内置价格表 (PRICES),自动计算成本

- 返回 `{ analysis, usage: {inputTokens, outputTokens}, cost, model }`

### 5.6 ✅ Vision Mode Service (简化版,100%)

`src/stores/vision-mode-service.ts`:

- `analyzeWithMode({ imageBase64, mode, apiKey, model, prompt, mimeType })`

- mode === 'local' → Ollama (llava) at `http://localhost:11434`

- mode === 'cloud' → Next.js API Route

### 5.7 ✅ Taste Engine 算法 (100%)

`src/lib/taste/taste-engine.ts`:

- `calculateTasteProfile()`: 10 维审美评分 (minimalism / premium / glassmorphism / appleStyle / linearStyle / darkMode / cinematic / playful / organic / technical)

- 基于 tag 关键词匹配计算分数

- `generateDNA()`: 输出完整 StyleDNA,含 topBrands 与 colorPreference

- `calculateStats()`: 标签 & 品牌频率统计

### 5.8 ✅ UI 页面 (100%)

| 页面           | 功能                                           | 状态            |
| ------------ | -------------------------------------------- | ------------- |
| `/dashboard` | 4 个统计卡片 + DNA 雷达图 + 最近活动 + 标签云               | ✅ 完整          |
| `/upload`    | 拖拽上传 + 模板选择 + 模式切换 + 成本展示                    | ✅ 完整          |
| `/library`   | 瀑布流 + 工具栏 (搜索/筛选/排序) + 详情弹窗                  | ✅ 完整          |
| `/taste`     | 5 个图表 (Tag/Color/Radar/Distribution/Heatmap) | ✅ 完整          |
| `/models`    | Vision/Text Provider 配置 + Prompt 模板 (占位)     | ⚠️ UI 完整,未持久化 |
| `/vault`     | Vault 概览 + 关闭按钮 + 创建引导                       | ⚠️ 部分         |
| `/settings`  | 主题/语言/默认模板/导入导出/关于                           | ✅ 完整          |

### 5.9 ✅ 国际化 (100%)

- `src/lib/i18n/index.tsx`: Context Provider + `useTranslation()` Hook

- `translations/zh-CN.ts` / `en-US.ts`: 全量翻译

- 支持 `nav.*`、`common.*`、`dashboard.*`、`upload.*`、`library.*`、`taste.*`、`models.*`、`vault.*`、`settings.*` 命名空间

### 5.10 ✅ Vault Service 核心 (100%,但未联通)

`src/features/vault/services/vault-service.ts`:

- 单例模式 (`getInstance()`)

- `createVault()`: 弹出 showDirectoryPicker,创建 6 大子目录结构 (`assets/{ui,photo,...}` / `analyses` / `prompts` / `collections` / `stylepacks` / `dna` / `settings`)

- `openVault()`: 读取 `vault-config.json`

- `saveAsset()` / `saveAnalysis()` / `savePrompt()` / `updateDNA()`: 单文件写入

**问题**: 服务已写好,但**没有任何 page 调用它**(除了 `/vault` 页的创建按钮)。

***

## 6. 部分实现模块

### 6.1 ⚠️ Vision Engine (50%)

- ✅ Gemini Provider 完整实现

- ❌ GPT-4o / Claude / Qwen-VL Provider 未实现

- ⚠️ Provider Registry 仅有 Gemini 一项

- ✅ Vision Service 编排层实现

### 6.2 ⚠️ Analysis Engine (60%)

- ✅ 5 种模板定义 (UI/Photography/ReversePrompt/Product/Custom)

- ⚠️ Prompt 内容硬编码于 `vision-mode-service.ts` 的 inline prompt

- ❌ 未使用 `src/lib/vision/prompts/` 下的专业模板

- ❌ 输出 Schema 未强制校验

### 6.3 ⚠️ Taste Engine UI 联通 (50%)

- ✅ 算法完整 (`taste-engine.ts`)

- ⚠️ `taste-store.ts` 中 `calculateStyleVector()` 等方法未调用 taste-engine,逻辑分离

- ❌ DNA 历史追踪 UI 未实现

- ❌ DNA 未与 Vault 同步

### 6.4 ⚠️ Vault 引导 (40%)

- ✅ `vault-setup.tsx` 组件存在

- ✅ `/vault` 页面支持初始化

- ❌ 首次启动未拦截,直接进 dashboard

- ❌ Vault 未与上传流程联动 (上传的图片**不写入 Vault**)

### 6.5 ⚠️ Models 页面 (30%)

- ✅ UI 完整 (Provider 选择 / API Key 输入 / Temperature)

- ❌ 状态仅 useState,**未持久化** (刷新即丢)

- ❌ Prompt 模板库为占位

- ❌ Text Provider 配置未使用

***

## 7. 未完成 / 待开发模块

### 7.1 ❌ Prompt Engine

- **缺失**: 未生成结构化 Prompt (Midjourney/DALL-E/SD 格式)

- **位置**: 应在 `src/lib/prompts/` 或 `src/features/prompt/`

- **依赖**: 需要 Vision Engine 结果 + 模板选择

### 7.2 ❌ Style Pack 生态

- **缺失**:

  - Style Pack 数据模型已定义 (`types/taste.ts`),**无 Service**

  - 导入/导出 UI 未实现

  - 公开市场/分享机制未设计

- **建议位置**: `src/lib/style-pack/` + `src/features/style-pack/`

### 7.3 ❌ Style DNA 历史

- **缺失**:

  - 算法可计算 DNA,但**未触发自动更新**

  - 上传分析后未调用 `vaultService.updateDNA()`

  - DNA 时间线图表未在 dashboard/taste 展示

- **数据模型**: `DNAHistoryEntry` 已定义

### 7.4 ❌ Vault 浏览器

- **缺失**:

  - `vault-scanner.ts` 简化版未提供 `scanVault()` / `listAssets()` 等方法

  - UI 仅有概览卡片,无文件树浏览器

  - 同步状态指引未实现

### 7.5 ❌ API Key 加密

- **缺失**:

  - 当前仅 localStorage 明文存储

  - PRD 要求使用 **Web Crypto API** 加密

  - `src/lib/utils/crypto.ts` 未创建

- **风险**: API Key 泄露

### 7.6 ❌ 错误处理与降级

- **现状**: 多处 `catch { /* swallowed */ }`

- **缺失**:

  - 全局错误边界

  - API 失败重试机制

  - 离线检测

  - 用户友好的错误提示

### 7.7 ❌ 单元测试

- **现状**: 无任何测试文件

- **建议**: Vitest + Testing Library

### 7.8 ❌ 移动端深度适配

- **现状**: Sidebar 仅在 `lg+` 显示,移动端无导航

- **缺失**: 汉堡菜单、移动端瀑布流单列优化

### 7.9 ❌ Webhook / 同步方案

- **缺失**:

  - GitHub 同步指引

  - 自动备份

  - 冲突解决

***

## 8. 路由与页面

| 路由                  | 页面     | 状态 | 主要交互                                         |
| ------------------- | ------ | -- | -------------------------------------------- |
| `/`                 | 根重定向   | ✅  | redirect → `/dashboard`                      |
| `/dashboard`        | 审美画像   | ✅  | 统计 / DNA 雷达 / 标签云 / 最近活动                     |
| `/upload`           | 上传分析   | ✅  | 拖拽 / 模板 / 本地/云端切换 / 成本展示                     |
| `/library`          | 灵感库    | ✅  | 瀑布流 / 搜索 / 筛选 / 选择模式 / 详情弹窗                  |
| `/taste`            | 审美分析   | ✅  | 5 个图表 (Tag/Color/Radar/Distribution/Heatmap) |
| `/models`           | 模型配置   | ⚠️ | UI 完整,未持久化                                   |
| `/vault`            | 保管库    | ⚠️ | 创建/打开/概览,无浏览器                                |
| `/settings`         | 设置     | ✅  | 主题/语言/导入导出/关于                                |
| `/api/vision/cloud` | 视觉 API | ✅  | POST: 多模型代理                                  |

### 8.1 关键页面代码位置

- **Dashboard**: `src/app/(app)/dashboard/page.tsx` (300 行)

- **Upload**: `src/app/(app)/upload/page.tsx` (430 行) - 状态机: idle → preview → selecting\_template → analyzing → result

- **Library**: `src/app/(app)/library/page.tsx` (157 行)

- **Taste**: `src/app/(app)/taste/page.tsx` (91 行) - 5 个图表组件拼装

- **Settings**: `src/app/(app)/settings/page.tsx` (287 行)

***

## 9. 数据模型 (TypeScript Types)

### 9.1 核心实体

```typescript
// Asset (IndexedDB 存储)
interface Asset {
  id: string
  title: string
  description?: string
  imageData: string              // base64 原图
  thumbnailData: string          // base64 缩略图 (与原图相同,待优化)
  fileName: string
  fileSize: number
  mimeType: string
  width: number
  height: number
  createdAt: number
  updatedAt: number
  isFavorite: boolean
  analysisIds: string[]
  tagIds: string[]
  collectionIds: string[]
}

// Analysis
interface Analysis {
  id: string
  assetId: string
  templateType: AnalysisTemplateType
  title: string
  summary: string
  tags: string[]
  analysis: string               // 文本分析结果
  generatedPrompt: string        // 生成的 Prompt (暂未实现)
  metadata: AnalysisMetadata     // 颜色/标签/构图等结构化数据
  createdAt: number
}

// Vision Result (4-Level)
interface VisionResult {
  level1: VisionLevel1  // 基础识别: category, subCategory, confidence, description
  level2: VisionLevel2  // 风格识别: brandStyles[], designEra, influences
  level3: VisionLevel3  // 元素提取: colors, typography, layout, components, animations
  level4: VisionLevel4  // 特征向量: 8+ 维评分 (0.0-1.0)
}

// Style DNA
interface StyleDNA {
  id: string
  vaultId: string
  generatedAt: number
  tasteProfile: TasteProfile     // 10 维评分
  topBrands: Array<{ name: string; count: number }>
  colorPreference: Record<string, number>
  totalAssets: number
  totalAnalyses: number
}

// Vault Config
interface VaultConfig {
  version: number
  name: string
  createdAt: number
  updatedAt: number
  categories: string[]           // 默认 6 类: ui/photo/poster/product/illustration/architecture
  assetCount: number
  analysisCount: number
}
```

### 9.2 枚举与常量

```typescript
type AnalysisTemplateType =
  | 'ui_analysis'
  | 'photography_analysis'
  | 'image_reverse_prompt'
  | 'product_analysis'
  | 'custom_analysis'

type VisionCategory =
  | 'web_page' | 'poster' | 'photography' | 'product'
  | 'ui_design' | 'illustration' | 'architecture' | 'video_still' | 'unknown'

type ProviderType = 'gemini' | 'gpt4o' | 'claude' | 'qwen-vl' | 'custom'

type VisionMode = 'local' | 'cloud'
```

***

## 10. Zustand Store 状态管理

### 10.1 Store 关系图

```
                   ┌──────────────┐
                   │ UI Store     │ 主题/侧边栏
                   └──────────────┘
                          ↓
                   ┌──────────────┐
                   │ Settings     │ 默认模板
                   │  Store       │
                   └──────┬───────┘
                          ↓
   ┌──────────┬───────────┼───────────┬──────────┐
   ↓          ↓           ↓           ↓          ↓
┌──────┐  ┌────────┐  ┌────────┐  ┌────────┐  ┌────────┐
│Asset │  │Analysis│  │  Tag   │  │ Taste  │  │ Vault  │
│Store │←→│ Store  │←→│ Store  │←→│ Store  │←→│ Store  │
└──────┘  └────────┘  └────────┘  └────────┘  └────────┘
   ↓                                            ↓
   └─────────────────→ Vision ←────────────────┘
                     Store
                        ↓
                  ┌──────────┐
                  │  Cost    │
                  │  Store   │
                  └──────────┘
```

### 10.2 持久化策略

| Store                         | 持久化方式                                               |
| ----------------------------- | --------------------------------------------------- |
| UI Store                      | localStorage (next-themes)                          |
| Settings Store                | localStorage `minemuse-default-template`            |
| Vault Store                   | localStorage `minemuse-vault-path` (仅路径名,**非真正句柄**) |
| Asset/Analysis/Tag/Taste/Cost | IndexedDB (Dexie)                                   |

⚠️ **重要**: Vault 的 FileSystemDirectoryHandle **无法序列化**,刷新后必须重新授权。这是浏览器 API 限制。

***

## 11. 关键 API

### 11.1 云端视觉分析 API

**端点**: `POST /api/vision/cloud`

**请求**:

```typescript
{
  imageBase64: string          // 不含 data: 前缀的纯 base64
  prompt?: string              // 自定义 prompt (可选)
  apiKey: string               // 必需
  model?: string               // 默认 'gemini-2.0-flash'
  mimeType?: string            // 默认 'image/jpeg'
}
```

**响应**:

```typescript
{
  analysis: string             // 模型返回的文本
  usage: {
    inputTokens: number
    outputTokens: number
  }
  cost: number                 // 自动计算 (USD)
  model: string
}
```

**支持模型**:

- Gemini 1.5 Flash / 2.0 Flash

- GPT-4o / GPT-4o Mini

- Claude 3 Haiku / Claude 3 Sonnet

**价格表** (USD per 1M tokens):

| Model            | Input | Output |
| ---------------- | ----- | ------ |
| gemini-1.5-flash | 0.075 | 0.30   |
| gemini-2.0-flash | 0.10  | 0.40   |
| gpt-4o-mini      | 0.15  | 0.60   |
| gpt-4o           | 2.50  | 10.00  |
| claude-3-haiku   | 0.25  | 1.25   |
| claude-3-sonnet  | 3.00  | 15.00  |

### 11.2 本地视觉分析 (Ollama)

**端点**: `POST http://localhost:11434/api/generate`

调用 `llava` 模型,**无成本**。需用户本地运行 `ollama serve` 并 `ollama pull llava`。

***

## 12. 本地运行说明

### 12.1 环境要求

- Node.js ≥ 18.18

- pnpm / npm / yarn (项目未指定,推荐 pnpm)

- 浏览器:Chrome 86+ / Edge 86+ (File System Access API 要求)

- (可选) Ollama + llava 模型

### 12.2 安装与启动

```bash
# 1. 安装依赖
npm install

# 2. 启动开发服务器
npm run dev
# → 默认 http://localhost:3000

# 3. 生产构建
npm run build
npm run start

# 4. Lint
npm run lint
```

### 12.3 关键环境说明

- **无 .env 文件**: API Key 由用户在 UI 输入

- **无后端数据库**: 完全前端项目 (Next.js 仅作 API 代理)

- **HTTPS**: 本地 http 即可,但生产环境需 HTTPS (File System Access API 要求)

### 12.4 浏览器兼容性警告

- ⚠️ **Safari / Firefox 不支持** `showDirectoryPicker` → Vault 功能不可用

- ⚠️ **移动端浏览器** 部分支持,但 UX 体验差

***

## 13. 已知问题与限制

### 13.1 架构问题

1. **`vision-mode-service.ts`** **误放** **`stores/`** **目录**

   - 它是一个纯 service 函数,不是 Zustand store

   - 位置: `src/stores/vision-mode-service.ts`

   - 建议移至 `src/lib/services/` 或 `src/features/vision/services/`

2. **`lib/vault/`** **与** **`features/vault/services/`** **重复**

   - 存在两套 `vault-service.ts` / `vault-scanner.ts`

   - 实际运行的是 `features/vault/services/` 版本

   - 建议统一

3. **Provider Registry 未真正实现多 Provider**

   - `lib/vision/provider-registry.ts` 仅注册 Gemini

   - GPT/Claude Provider 文件未创建

### 13.2 功能缺陷

1. **Vault 未联通上传流程**

   - 用户上传图片 → 仅写入 Dexie,**不写入 Vault 文件**

   - 刷新页面后,IndexedDB 数据还在,但 Vault 不会同步

2. **API Key 明文存储**

   - localStorage 直接保存,**无加密**

   - 任何同源脚本可读取

3. **Vision Engine 简化实现**

   - 实际跑的是 `/api/vision/cloud` (云端),不是 PRD 描述的 Gemini Provider

   - 本地模式 (Ollama) 仅在用户配置时可用

4. **错误处理粗糙**

   - 多处 `catch {}` 静默吞错

   - 无全局错误提示

5. **Taste Engine 未自动触发**

   - DNA 计算算法已写好,但**没有 hook 点**

   - 上传分析完成后,未自动更新 DNA

6. **Prompt Engine 缺失**

   - Analysis 中 `generatedPrompt` 字段存在但**始终为空**

   - 未生成可用于 Midjourney/DALL-E 的结构化 Prompt

### 13.3 性能问题

1. **图片存 base64 在 IndexedDB**

   - 100 张图可能占用数十 MB

   - 检索时全量加载

   - 建议: Vault 存原图,Dexie 仅存缩略图

2. **每次 fetchAssets 重新查询**

   - 无虚拟列表,资产多时卡顿

   - 建议: react-virtuoso / @tanstack/react-virtual

### 13.4 文档缺失

- `README.md` (项目根)

- API Key 加密实现文档

- Provider 接入指南

***

## 14. 下一步开发建议 (按优先级)

### P0 (必须)

1. **打通上传 → Vault 链路** (核心价值主张)

   - 上传成功后,自动写入 Vault `assets/{category}/`

   - 分析结果写入 `analyses/{id}.json`

   - 触发 DNA 更新
2. **API Key 加密** (安全基础)

   - 实现 `src/lib/utils/crypto.ts`,使用 Web Crypto API

   - 替换所有 localStorage 中的明文
3. **错误处理统一化**

   - 全局 `ErrorBoundary`

   - Sonner 提示

   - 上传失败 / API 失败用户友好提示

### P1 (重要)

1. **Prompt Engine 实现**

   - 基于 Vision Result + Template 生成结构化 Prompt

   - 支持 Midjourney / DALL-E / SD 三种格式
2. **Taste Engine 联通**

   - 上传分析后自动调用 `tasteEngine.generateDNA()`

   - 在 Dashboard 展示 DNA 时间线
3. **Vault 浏览器**

   - 文件树组件

   - 资产预览/重命名/删除
4. **Vision Engine 多 Provider**

   - 实现 GPT-4o / Claude Provider

   - 在 Models 页面真正可选

### P2 (体验)

1. **首次启动拦截** → 引导创建 Vault
2. **Style Pack 导入导出 UI**
3. **移动端深度适配** (汉堡菜单、单列瀑布流)
4. **单元测试** (Vitest)
5. **性能优化** (虚拟列表、缩略图懒加载)

### P3 (生态)

1. **公开 Style Pack 市场**
2. **GitHub 同步集成**
3. **协作 / 分享功能**

***

## 15. 交接清单

### 15.1 已交付资产

- [x] 完整可运行 Next.js 15 项目 (15+ 页面, 90+ 源文件)

- [x] PRD 文档 (`minemuse-prd.md`)

- [x] 技术架构文档 (`minemuse-technical-architecture.md`)

- [x] 数据库 Schema (Dexie 6+1 表)

- [x] 9 个 Zustand Stores

- [x] 1 个 API Route (云端视觉)

- [x] 中英文 i18n

- [x] Gemini Provider 完整实现

- [x] Taste Engine 算法

- [x] Vault Service 核心 (File System Access API)

### 15.2 需要确认的开放问题

- [ ] **架构选择**: 是否继续"Vault + IndexedDB 双写"模式,还是只保留其一?

- [ ] **AI 模型默认**: 是否切换回 Gemini 2.5 Flash 为 V1 默认?

- [ ] **本地优先 vs 云端优先**: 当前 `/upload` 强制走 API Route,本地 Ollama 需用户配置

- [ ] **Style DNA 更新频率**: 每次分析 vs 批量异步?

- [ ] **API Key 加密密钥**: 用户密码派生 vs 设备指纹?

### 15.3 环境 / 密钥

- 项目无 `.env`,所有密钥由用户在 UI 输入

- 推荐云端模型 API Key 来源:

  - Gemini: <https://aistudio.google.com/apikey>

  - OpenAI: <https://platform.openai.com/api-keys>

  - Anthropic: <https://console.anthropic.com/>

### 15.4 推荐工具链

- **包管理**: pnpm (项目未锁定,推荐)

- **代码格式化**: Prettier (未配置,建议添加)

- **Git Hooks**: husky + lint-staged (未配置)

- **测试**: Vitest + Testing Library (未配置)

***

## 16. 关键文件索引

### 16.1 必读文件 (接手者第一周)

| 优先级 | 文件                                                   | 行数  | 作用         |
| --- | ---------------------------------------------------- | --- | ---------- |
| 🔴  | `.trae/documents/minemuse-prd.md`                    | 608 | 产品需求       |
| 🔴  | `.trae/documents/minemuse-technical-architecture.md` | 920 | 技术架构       |
| 🔴  | `src/app/(app)/upload/page.tsx`                      | 430 | 上传核心流程     |
| 🔴  | `src/lib/vision/providers/gemini-provider.ts`        | 114 | 视觉引擎入口     |
| 🔴  | `src/lib/db/schema.ts`                               | 44  | 数据 Schema  |
| 🔴  | `src/stores/asset-store.ts`                          | 182 | 资产 CRUD 模板 |
| 🟡  | `src/lib/taste/taste-engine.ts`                      | 127 | DNA 算法     |
| 🟡  | `src/features/vault/services/vault-service.ts`       | 213 | Vault 核心   |
| 🟡  | `src/app/api/vision/cloud/route.ts`                  | 138 | API 代理     |
| 🟡  | `src/lib/i18n/index.tsx`                             | -   | i18n 实现    |
| 🟢  | `src/types/index.ts`                                 | 147 | 类型定义入口     |
| 🟢  | `tailwind.config.ts`                                 | -   | 主题色/暗色变量   |

### 16.2 文件统计

- **页面文件**: 9 (7 页面 + 1 根 + 1 API)

- **组件文件**: \~25 (ui 7 + shared 5 + charts 3 + features 10)

- **Store 文件**: 9

- **服务文件**: \~8 (vision/vault/taste)

- **类型文件**: 7

- **总代码行数**: 约 5000+ 行

### 16.3 颜色系统 (Tailwind)

```javascript
// tailwind.config.ts 关键变量
primary: '#5B5BD6'           // 紫蓝
accent: '#FF6B6B'             // 珊瑚
// 暗色模式
primary: '#7C7CFF'
accent: '#FF8A8A'
```

***

## 附录 A: 快速命令速查

```bash
# 开发
npm run dev

# 构建
npm run build

# 启动生产
npm run start

# Lint
npm run lint

# 本地视觉模型 (Ollama)
ollama serve
ollama pull llava
```

## 附录 B: 调试技巧

1. **查看 IndexedDB 数据**: Chrome DevTools → Application → IndexedDB → MineMuse
2. **查看 localStorage**: Application → Local Storage
3. **清空所有数据**: Settings 页面 → "Clear All Data" 按钮
4. **测试 Vault**: 需要 HTTPS 或 localhost,使用 Chrome/Edge

## 附录 C: 联系方式

- 项目所有者:WZQ

- 项目路径: `d:\SynologyDrive\SynologyDrive\wzq\Project\MineMuse`

- 工作区根目录: `c:\Users\13896\.trae\work\6a995bef46828464939be76f` (临时文件)

- 文档目录: `d:\SynologyDrive\SynologyDrive\wzq\Project\MineMuse\.trae\documents\`

***

**文档结束**

> 本文档基于代码库扫描自动生成,建议在重大架构变更时同步更新。
> 最后更新: 2026-09-03

