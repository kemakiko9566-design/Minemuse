# MineMuse 产品需求文档 (PRD)

## 1. 产品概述

MineMuse 是一款面向设计师与创意工作者的**个人审美引擎**。它不是 Prompt Generator，而是 Personal Taste Engine。

### 产品定位

> **Give DeepSeek Eyes.**
>
> Upload inspiration. Extract structure. Build your taste.

MineMuse 解决的核心问题是：**AI 很会写代码，但看不懂图片。MineMuse 负责帮 AI 看懂你的视觉世界。**

- **核心问题**：创意工作者有大量灵感素材散落在各处，缺乏统一的审美分析引擎，难以从海量素材中发现自己的审美偏好规律。
- **目标用户**：UI/UX 设计师、视觉设计师、摄影师、创意工作者、AI 创作者
- **产品定位**：Vault First Application —— 类似 Obsidian/Logseq 的本地优先审美知识库

## 2. 核心架构

MineMuse 不是简单的"上传 → 存储 → Prompt"工具链，而是完整的六层引擎架构：

```
Upload
   ↓
Vision Engine        ← 视觉理解层（这是什么？）
   ↓
Analysis Engine      ← 审美分析层（它的风格是什么？）
   ↓
Prompt Engine        ← 提示词引擎（如何描述它？）
   ↓
Taste Engine         ← 偏好建模层（我真正喜欢什么？）
   ↓
Library              ← 灵感库（我的审美资产）
```

### 2.1 页面结构

| 页面 | 路由 | 核心模块 |
|------|------|----------|
| 审美画像首页 | `/dashboard` | 风格DNA雷达图、统计概览、最近活动、标签云 |
| 上传分析页 | `/upload` | 六层引擎完整管线、图片预览、模板选择、分析结果 |
| 灵感库 | `/library` | Pinterest 瀑布流、搜索、筛选、标签过滤、收藏、批量操作 |
| 审美分析页 | `/taste` | 标签统计、颜色分析、风格分布、DNA 演变、热力图 |
| 模型配置 | `/models` | Vision Provider 选择、API Key 管理、Prompt 模板库 |
| 保管库 | `/vault` | Vault 创建/打开/管理、文件浏览器、同步状态 |
| 配置页 | `/settings` | 主题切换、数据管理、分析偏好、关于信息 |

### 2.2 功能模块详情

#### 2.2.1 上传分析 (/upload) — 全管线引擎

上传分析页集成了完整的六层引擎管线，每个步骤都有可视化状态：

**Step 1: Upload — 图片输入**
- 拖拽上传、点击选择文件、粘贴截图（Clipboard API）
- 批量上传支持

**Step 2: Vision Engine — 视觉理解**
- 自动运行 Vision Engine 进行 Level 1-4 分析
- Level 1 **基础识别**：自动识别图片类型（网页/海报/摄影/产品/UI设计稿/插画/建筑/视频截图）
- Level 2 **风格识别**：自动识别设计风格（Apple/Linear/Raycast/Notion/Arc/Material 等）
- Level 3 **设计元素提取**：提取 colors、fonts、layout、components、animations 等结构化元素
- Level 4 **审美特征向量**：生成 minimalism、glassmorphism、darkMode、cinematic 等多维向量

**Step 3: Analysis Engine — 审美分析**
- 选择分析模板决定分析视角：
  - UI Analysis：分析 UI 设计模式、布局、排版、设计系统
  - Photography Analysis：分析摄影构图、光线、色彩、相机参数
  - Poster Analysis：分析海报版式、信息层级、视觉焦点
  - Product Analysis：分析产品设计、材质、制造工艺
  - Image Reverse Prompt：反向生成可用于重建的 prompt
  - Custom Analysis：自定义分析视角

**Step 4: Prompt Engine — 提示词生成**
- 基于 Vision Engine 的分析结果自动生成结构化的 prompt
- 支持多平台风格适配（Midjourney / DALL·E / Stable Diffusion）

**Step 5: 结果展示**
- 统一结构：title、summary、tags、analysis、generatedPrompt、metadata
- 视觉特征面板：颜色色板、字体识别、布局骨架
- 风格向量雷达图

#### 2.2.2 Vision Engine — 视觉引擎

Vision Engine 是 MineMuse 的核心智力层，负责将图片转化为结构化审美数据。

**Level 1 — 基础识别**
```json
{
  "category": "ui_design",
  "subCategory": "landing_page",
  "confidence": 0.95,
  "description": "Apple.com landing page with hero section"
}
```
识别类别：web_page、poster、photography、product、ui_design、illustration、architecture、video_still

**Level 2 — 风格识别**
```json
{
  "brandStyles": [
    { "name": "apple", "confidence": 0.92 },
    { "name": "minimal", "confidence": 0.88 }
  ],
  "designEra": "2024-2025",
  "influences": ["swiss_design", "modernist"]
}
```
可识别品牌风格：Apple、Linear、Raycast、Notion、Arc、Material、Brutalism、Swiss、Vaporwave 等

**Level 3 — 设计元素提取**
```json
{
  "colors": {
    "palette": ["#F5F5F7", "#1D1D1F", "#0071E3"],
    "scheme": "monochromatic_with_accent",
    "dominantHues": ["neutral", "blue"]
  },
  "typography": {
    "primaryFont": "San Francisco",
    "classification": "neo_grotesque",
    "weights": ["400", "600", "700"]
  },
  "layout": {
    "type": "hero_centered",
    "grid": "custom",
    "whiteSpace": "expansive"
  },
  "components": ["hero_section", "navigation_bar", "feature_grid"],
  "animations": ["parallax_scroll", "fade_in", "stagger_reveal"]
}
```

**Level 4 — 审美特征向量**
```json
{
  "minimalism": 0.95,
  "glassmorphism": 0.82,
  "darkMode": 0.15,
  "cinematic": 0.30,
  "premium": 0.91,
  "playful": 0.10,
  "organic": 0.25,
  "technical": 0.78
}
```

#### 2.2.3 Vision Provider Layer

Vision Engine 不绑定单一模型，通过 Provider 抽象层支持多种 AI 模型：

```
VisionProvider interface
├── Gemini 2.5 Flash (V1 默认)   ← 便宜、稳定、视觉强
├── GPT-4o
├── Claude Vision
├── Qwen-VL
├── InternVL
└── GLM-4V
```

每个 Provider 实现统一的 analyze 接口：
```typescript
interface VisionProvider {
  analyze(image: File, template: AnalysisTemplate): Promise<AnalysisResult>
}
```

V1 默认集成 Gemini 2.5 Flash，用于网页分析、UI 拆解、摄影分析、海报分析等场景。

#### 2.2.4 Vision Prompt Library

Prompt Library 是 MineMuse 的核心资产库。每个分析模板由 system prompt + output schema 构成：

```
/vision-prompts
├── ui-analysis
├── photography-analysis
├── poster-analysis
├── product-analysis
└── image-to-prompt
```

每个模板结构：
```json
{
  "name": "ui-analysis",
  "version": "1.0.0",
  "provider": "gemini",
  "systemPrompt": "You are a UI design expert...",
  "outputSchema": {
    "type": "object",
    "properties": {}
  }
}
```

用户可以在 `/models` 页面浏览、编辑、新增模板。

#### 2.2.5 Taste Engine — 偏好建模

Taste Engine 是 Vision Engine 的"反向"。Vision Engine 分析单张图片，Taste Engine 分析**用户的全部收藏**。

**统计维度**：
- 最常见风格标签
- 最常见颜色主题
- 最常见品牌风格
- 最常见摄影手法

**输出**：
```json
{
  "tasteProfile": {
    "minimalism": 95,
    "premium": 89,
    "glassmorphism": 76,
    "appleStyle": 88,
    "linearStyle": 82,
    "darkMode": 15,
    "cinematic": 34,
    "playful": 12
  },
  "topBrands": [
    { "name": "apple", "count": 34 },
    { "name": "linear", "count": 27 }
  ],
  "colorPreference": {
    "neutral": 45,
    "blue": 28,
    "warm": 15
  },
  "era": "2024-2025 Modernist"
}
```

Taste Engine 在用户分析 10+ 张图片后就能形成有意义的审美画像。分析越多，画像越精准。

#### 2.2.6 灵感库 (/library)

- 瀑布流布局，Pinterest 风格自适应列数
- 搜索：按标题、描述、标签、风格特征搜索
- 筛选：按分析模板类型、颜色、风格维度、日期范围筛选
- 标签过滤：点击标签快速过滤相关素材
- 收藏与批量操作

#### 2.2.7 审美画像 (/dashboard)

- **风格DNA雷达图**：基于 Taste Engine 的 8 维度评分
- **统计概览**：总资产数、分析次数、标签数、收藏数、风格发现数
- **风格演变**：Taste Engine 随时间的变化轨迹
- **最近活动**：最近上传和最近分析的混合列表
- **标签云**：高频标签可交互展示

#### 2.2.8 审美分析 (/taste)

- **标签排行榜**：最常见标签柱状图
- **颜色分析**：所有素材的色板聚合
- **DNA 演变**：审美偏好的时间线变化
- **风格分布**：设计风格和摄影风格的环形图
- **关联热力图**：标签与风格维度的矩阵

#### 2.2.9 模型配置 (/models)

**Vision Provider 配置**
- Provider 选择器（Gemini / GPT-4o / Claude / Qwen-VL）
- API Key 管理（加密存储）
- 模型参数调整（temperature、max_tokens）

**Text Provider 配置**
- Provider 选择器（DeepSeek / Claude / GPT）
- API Key 管理

**Prompt 模板库**
- 浏览所有 Vision Prompt 模板
- 编辑 system prompt
- 预览 output schema
- 新增自定义模板

#### 2.2.10 保管库 (/vault)

**Vault 管理**
- 首次启动：引导创建或打开 Vault
- 「欢迎使用 MineMuse，请选择你的 Muse Vault」
- 选项：创建新的 Vault / 打开已有 Vault

**Vault 文件浏览器**
- 浏览 Vault 目录结构
- 查看 assets、analyses、prompts、collections
- 文件操作（复制、移动、删除）

**同步状态**
- 显示 Vault 路径
- 显示文件数量和占用空间
- GitHub 同步指引

#### 2.2.11 配置 (/settings)

- 主题切换：浅色/深色/系统
- 分析偏好：默认分析模板、语言偏好
- Style Pack：导入/导出审美风格包
- 数据管理：导出完整 Vault、导入 Vault、清空数据
- 关于信息：版本号、技术栈、开源协议

## 3. Vault 设计

MineMuse 采用 **Vault First** 架构：所有审美资产以真实文件形式存储在本地文件夹中，IndexedDB 仅作为兼容层/缓存。

### 3.1 核心原则

```
File First
Local First
Portable First
```

### 3.2 Vault 目录结构

```
📁 MineMuse Vault/
│
├── assets/                    ← 原图文件
│   ├── ui/                    ← 按类型分类目录
│   │   ├── apple-homepage.png
│   │   └── linear-dashboard.jpg
│   ├── photo/
│   ├── poster/
│   ├── product/
│   ├── illustration/
│   └── architecture/
│
├── analyses/                  ← AI 分析结果 (JSON)
│   ├── apple-homepage.json
│   └── linear-dashboard.json
│
├── prompts/                   ← 生成的 Prompt (MD)
│   ├── apple-ui-prompt.md
│   └── linear-analysis.md
│
├── collections/               ← 收藏夹 (JSON)
│   ├── learning-product.json
│   └── design-inspiration.json
│
├── stylepacks/                ← 导入/导出的风格包
│   ├── linear-style-pack.json
│   ├── apple-motion-pack.json
│   └── imported-packs/
│
├── dna/                       ← 审美 DNA (最关键)
│   ├── style-dna.json
│   └── style-dna-history.json
│
├── settings/                  ← 配置
│   ├── vault-config.json
│   └── providers.json
│
└── README.md                  ← Vault 自述文件
```

### 3.3 Vault 操作

**创建 Vault**
```javascript
const vaultHandle = await window.showDirectoryPicker()
// 创建目录结构
// 写入 README.md
// 初始化 settings/vault-config.json
```

**保存资产到 Vault**
```javascript
// 1. 原图保存到 assets/{category}/
// 2. 分析结果保存到 analyses/{asset-id}.json
// 3. 生成的 prompt 保存到 prompts/{asset-id}.md
// 4. 更新 dna/style-dna.json
```

**打开已有 Vault**
```javascript
const vaultHandle = await window.showDirectoryPicker()
// 读取 vault-config.json 验证 Vault 完整性
// 扫描目录结构
// 回填 IndexedDB 缓存
```

### 3.4 同步方案

Vault 本质是标准文件夹，天然支持所有同步方案：

```bash
# GitHub
cd MineMuse\ Vault
git init
git remote add origin <repo-url>
git add .
git commit -m "init vault"
git push

# 或直接用 Synology Drive / OneDrive / iCloud
# 直接将 Vault 放在同步目录即可
```

同步内容：prompts、analyses、style packs、DNA
不同步内容：缓存、临时文件、模型配置中的 API Key

## 4. Style Pack 生态

### 4.1 导出 Style Pack

用户的审美 DNA 可以打包导出：

```json
{
  "packName": "WZQ Style Pack",
  "version": "1.0.0",
  "author": "WZQ",
  "createdAt": "2025-01-15",
  "tasteProfile": {
    "minimalism": 95,
    "premium": 89,
    "glassmorphism": 76,
    "appleStyle": 88
  },
  "colorPalette": ["#F5F5F7", "#1D1D1F", "#0071E3"],
  "topTags": ["minimal", "apple", "glass", "clean"],
  "referenceAssets": ["assets/ui/apple-homepage.png"]
}
```

### 4.2 导入 Style Pack

```json
{
  "packName": "Linear Style Pack",
  "tasteProfile": {
    "minimalism": 92,
    "linearStyle": 95
  }
}
```

导入后：
- Taste Engine 添加参考维度
- DNA 发生变化
- 可以对比不同 style pack 的审美差异

### 4.3 发布与分享

Style Pack 可上传到：
- GitHub/Gist
- 网盘
- 社区市场（未来）

## 5. 信息架构 (Information Architecture)

```
MineMuse
│
├── Dashboard (审美画像)
│   ├── StyleDNA 雷达图 (8维)
│   ├── 统计概览 (4卡片)
│   ├── 风格演变趋势
│   ├── 最近活动
│   └── 标签云
│
├── Upload (六层引擎管线)
│   ├── Step 1: Upload Zone
│   ├── Step 2: Vision Engine 可视化
│   │   ├── Level 1: 基础识别结果
│   │   ├── Level 2: 风格识别结果
│   │   ├── Level 3: 元素提取结果
│   │   └── Level 4: 特征向量雷达图
│   ├── Step 3: 模板选择器
│   ├── Step 4: Analysis Engine 结果
│   └── Step 5: Prompt Engine 输出
│
├── Library (灵感库)
│   ├── 搜索与筛选栏
│   ├── 批量操作栏
│   ├── 瀑布流网格
│   │   └── 资产卡片 (缩略图 + 风格标签 + 风格雷达微缩)
│   └── 资产详情弹窗
│       ├── 大图 + Vision Engine 完整分析
│       ├── 分析结果
│       ├── 标签管理
│       └── Vault 文件信息
│
├── Taste (审美分析)
│   ├── 标签排行榜 (柱状图)
│   ├── 颜色聚合 (色块网格)
│   ├── DNA 演变 (时间线)
│   ├── 风格分布 (环形图)
│   └── 关联热力图 (标签 x 风格)
│
├── Models (模型配置)
│   ├── Vision Provider 设置
│   ├── Text Provider 设置
│   └── Prompt 模板库
│       ├── 模板列表
│       └── 模板编辑器
│
├── Vault (保管库)
│   ├── Vault 状态概览
│   ├── 文件浏览器
│   └── 同步指引
│
└── Settings (配置)
    ├── 主题切换
    ├── Style Pack 管理
    ├── 数据导入导出
    ├── 分析偏好
    └── 关于信息
```

## 6. 核心流程 (User Flow)

### 6.1 首次启动流程

```mermaid
flowchart TD
    A["打开 MineMuse"] --> B{"检测到已有 Vault?"}
    B -->|"否"| C["显示欢迎页面"]
    C --> D["Give DeepSeek Eyes\nUpload inspiration. Extract structure. Build your taste."]
    D --> E{"选择操作"}
    E -->|"创建新 Vault"| F["showDirectoryPicker"]
    F --> G["创建 Vault 目录结构"]
    G --> H["初始化 settings/vault-config.json"]
    H --> I["进入 Dashboard"]
    E -->|"打开已有 Vault"| J["showDirectoryPicker"]
    J --> K["验证 Vault 完整性"]
    K --> L["回填 IndexedDB 缓存"]
    L --> I
    B -->|"是"| I
```

### 6.2 六层引擎分析流程

```mermaid
flowchart TD
    A["上传图片"] --> B["Vision Engine Level 1"]
    B --> C["基础识别: 这是什么类型的图片?"]
    C --> D["Vision Engine Level 2"]
    D --> E["风格识别: 这是什么设计风格?"]
    E --> F["Vision Engine Level 3"]
    F --> G["元素提取: 颜色/字体/布局/组件?"]
    G --> H["Vision Engine Level 4"]
    H --> I["特征向量: 8维审美评分"]
    I --> J["用户选择分析模板"]
    J --> K["Analysis Engine\n(基于模板 + Vision 结果)"]
    K --> L["Prompt Engine\n(生成结构化 prompt)"]
    L --> M{"保存到 Vault?"}
    M -->|"是"| N["保存 assets/{category}"]
    N --> O["保存 analyses/{id}.json"]
    O --> P["保存 prompts/{id}.md"]
    P --> Q["更新 dna/style-dna.json"]
    Q --> R["回填 IndexedDB 缓存"]
    R --> S["完成"]
    M -->|"否"| T["重新选择模板"]
    T --> K
```

### 6.3 Taste Engine 数据流

```mermaid
flowchart TD
    A["所有分析结果"] --> B["Taste Engine"]
    B --> C["聚合标签频率统计"]
    B --> D["聚合颜色分布统计"]
    B --> E["聚合品牌/风格统计"]
    B --> F["聚合风格向量"]
    
    C --> G["标签排行榜"]
    D --> H["颜色偏好"]
    E --> I["品牌风格倾向"]
    F --> J["Taste Profile (DNA)"]
    
    J --> K["dna/style-dna.json"]
    K --> L["Dashboard 展示"]
    K --> M["Style Pack 导出"]
    K --> N["DNA 演变追踪"]
```

## 7. UI 设计

### 7.1 设计风格
- **整体调性**：Minimal + Premium + Professional Creative Tool
- **参考品牌**：Apple (简洁)、Linear (精致动效)、Raycast (开发者工具美学)、Arc Browser (创意排版)
- **设计关键词**：大量留白、圆角统一(r=12px基础)、高质量动效、微玻璃态
- **首页 Slogan**：**Give DeepSeek Eyes. Upload inspiration. Extract structure. Build your taste.**

### 7.2 色彩系统
- **浅色模式**：
  - 背景: `#FFFFFF` / `#F9F9FB`
  - 卡片: `#FFFFFF`
  - 主色: `#5B5BD6` (紫蓝)
  - 强调色: `#FF6B6B` (珊瑚)
  - 文字: `#1A1A2E` / `#6B7280`
- **深色模式**：
  - 背景: `#0F0F1A` / `#1A1A2E`
  - 卡片: `#1E1E32`
  - 主色: `#7C7CFF`
  - 强调色: `#FF8A8A`
  - 文字: `#F0F0F5` / `#9CA3AF`

### 7.3 响应式设计
- **Desktop-first**: 以 1440px 为设计基准
- **Tablet**: 768px-1024px 适配，瀑布流转 2 列
- **Mobile**: <768px，导航收起到汉堡菜单，瀑布流转 1 列
