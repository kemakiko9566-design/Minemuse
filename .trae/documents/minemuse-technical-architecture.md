# MineMuse 技术架构文档

## 1. 架构设计

### 1.1 全局架构

```mermaid
flowchart TD
    subgraph "UI Layer (Next.js 15 App Router)"
        A["shadcn/ui Components"]
        B["Framer Motion Animations"]
        C["Recharts Charts"]
        D["Lucide Icons"]
    end
    
    subgraph "State Layer (Zustand)"
        E["UI Store"]
        F["Asset Store"]
        G["Analysis Store"]
        H["Tag Store"]
        I["Taste Store"]
        J["Settings Store"]
        K["Vault Store"]
        L["Vision Store"]
    end
    
    subgraph "Engine Layer"
        M["Vision Engine"]
        N["Analysis Engine"]
        O["Prompt Engine"]
        P["Taste Engine"]
    end
    
    subgraph "Provider Layer"
        Q["VisionProvider Interface"]
        QA["Gemini Provider"]
        QB["GPT-4o Provider"]
        QC["Claude Vision Provider"]
        QD["Qwen-VL Provider"]
    end
    
    subgraph "Vault Layer (File System)"
        R["assets/"]
        S["analyses/"]
        T["prompts/"]
        U["collections/"]
        V["stylepacks/"]
        W["dna/"]
        X["settings/"]
    end
    
    subgraph "Cache Layer (Dexie.js + IndexedDB)"
        Y["Assets Cache"]
        Z["Analyses Cache"]
        AA["Tags Cache"]
        AB["StyleVectors Cache"]
    end
    
    A --> E
    A --> F
    A --> G
    A --> K
    A --> L
    
    E --> M
    F --> M
    G --> N
    G --> O
    I --> P
    
    M --> Q
    Q --> QA
    Q --> QB
    Q --> QC
    Q --> QD
    
    N --> R
    N --> S
    O --> T
    P --> U
    P --> V
    P --> W
    
    R <--> Y
    S <--> Z
    U <--> AA
    W <--> AB
```

### 1.2 六层引擎管线

```mermaid
flowchart LR
    subgraph "Input"
        A["Upload"]
    end
    
    subgraph "Engine Pipeline"
        B["Vision Engine\nLevel 1-4"]
        C["Analysis Engine\nTemplate-based"]
        D["Prompt Engine\nStructured Gen"]
        E["Taste Engine\nPreference Modeling"]
    end
    
    subgraph "Storage"
        F["Muse Vault\nFile System"]
        G["IndexedDB\nCache Layer"]
    end
    
    A --> B
    B --> C
    C --> D
    D --> E
    E --> F
    E --> G
```

## 2. 技术栈

| 层级 | 技术 | 用途 |
|------|------|------|
| 框架 | Next.js 15 (App Router) | 路由、API Routes |
| 语言 | TypeScript 5.x | 类型安全 |
| UI | shadcn/ui + Tailwind CSS | 组件库 |
| 动画 | Framer Motion | 动效 |
| 状态管理 | Zustand | 全局状态 |
| 文件系统 | File System Access API (showDirectoryPicker) | Vault 读写 |
| 缓存 | Dexie.js + IndexedDB | 兼容层 |
| 图表 | Recharts | 数据可视化 |
| 图标 | Lucide React | 图标系统 |
| Vision AI | Gemini 2.5 Flash (V1) | 视觉理解 |
| 加密 | Web Crypto API | API Key 加密存储 |

## 3. 路由定义

| 路由 | 页面 | 布局 | 描述 |
|------|------|------|------|
| `/` | 欢迎页 / Vault 引导 | RootLayout | 首次启动引导 |
| `/dashboard` | DashboardPage | AppLayout | 审美画像首页 |
| `/upload` | UploadPage | AppLayout | 上传分析（六层引擎管线）|
| `/library` | LibraryPage | AppLayout | 灵感库 |
| `/taste` | TastePage | AppLayout | 审美分析页 |
| `/models` | ModelsPage | AppLayout | 模型配置与 Prompt 模板库 |
| `/vault` | VaultPage | AppLayout | 保管库管理 |
| `/settings` | SettingsPage | AppLayout | 配置页 |
| `/api/analyze` | API Route | - | 图片分析 API (Gemini Proxy) |

## 4. 核心数据模型

### 4.1 Vision Engine 模型

```typescript
// ============ Vision Engine Types ============

interface VisionProvider {
  analyze(
    image: File,
    template: AnalysisTemplate
  ): Promise<VisionResult>
}

interface VisionResult {
  level1: VisionLevel1    // 基础识别
  level2: VisionLevel2    // 风格识别
  level3: VisionLevel3    // 元素提取
  level4: VisionLevel4    // 特征向量
}

interface VisionLevel1 {
  category: VisionCategory
  subCategory: string
  confidence: number
  description: string
}

type VisionCategory =
  | 'web_page'
  | 'poster'
  | 'photography'
  | 'product'
  | 'ui_design'
  | 'illustration'
  | 'architecture'
  | 'video_still'
  | 'unknown'

interface VisionLevel2 {
  brandStyles: Array<{
    name: string
    confidence: number
  }>
  designEra?: string
  influences: string[]
}

interface VisionLevel3 {
  colors: {
    palette: string[]
    scheme: string
    dominantHues: string[]
  }
  typography?: {
    primaryFont?: string
    classification?: string
    weights?: string[]
  }
  layout?: {
    type: string
    grid: string
    whiteSpace: string
  }
  components: string[]
  animations?: string[]
}

interface VisionLevel4 {
  minimalism: number
  glassmorphism: number
  darkMode: number
  cinematic: number
  premium: number
  playful: number
  organic: number
  technical: number
  [key: string]: number
}

interface VisionPromptTemplate {
  id: string
  name: string
  version: string
  provider: ProviderType
  systemPrompt: string
  outputSchema: Record<string, unknown>
}

type ProviderType = 'gemini' | 'gpt4o' | 'claude' | 'qwen-vl' | 'custom'

interface ProviderConfig {
  type: ProviderType
  apiKey: string          // 加密存储
  modelName: string
  temperature: number
  maxTokens: number
}
```

### 4.2 Vault 模型

```typescript
// ============ Vault Types ============

interface VaultConfig {
  name: string
  path: string
  createdAt: number
  lastOpenedAt: number
  version: string
  totalAssets: number
  totalAnalyses: number
  totalPrompts: number
  syncProvider?: 'github' | 'synology' | 'onedrive' | 'icloud' | 'none'
}

interface VaultAsset {
  id: string
  fileName: string
  category: VisionCategory
  relativePath: string    // assets/ui/apple-homepage.png
  fileSize: number
  mimeType: string
  width: number
  height: number
  createdAt: number
}

interface VaultAnalysis {
  id: string
  assetId: string
  relativePath: string    // analyses/apple-homepage.json
  templateType: string
  title: string
  summary: string
  visionResult: VisionResult
  analysis: string
  generatedPrompt: string
  tags: string[]
  createdAt: number
}

interface VaultCollection {
  id: string
  name: string
  description?: string
  relativePath: string
  assetIds: string[]
  createdAt: number
  updatedAt: number
}

interface StylePack {
  id: string
  packName: string
  version: string
  author: string
  description?: string
  createdAt: number
  tasteProfile: TasteProfile
  colorPalette: string[]
  topTags: string[]
  referenceAssets: string[]
}

interface TasteProfile {
  minimalism: number
  premium: number
  glassmorphism: number
  appleStyle: number
  linearStyle: number
  darkMode: number
  cinematic: number
  playful: number
  organic: number
  technical: number
  [key: string]: number
}

interface StyleDNA {
  id: string
  vaultId: string
  generatedAt: number
  tasteProfile: TasteProfile
  topBrands: Array<{ name: string; count: number }>
  colorPreference: Record<string, number>
  totalAssets: number
  totalAnalyses: number
}

interface DNAHistoryEntry {
  timestamp: number
  tasteProfile: TasteProfile
  totalAssets: number
}
```

### 4.3 分析模板模型

```typescript
// ============ Template Types ============

type AnalysisTemplateType =
  | 'ui_analysis'
  | 'photography_analysis'
  | 'poster_analysis'
  | 'product_analysis'
  | 'image_reverse_prompt'
  | 'custom_analysis'

interface AnalysisTemplate {
  type: AnalysisTemplateType
  label: string
  description: string
  icon: string
  systemPrompt: string
  outputSchema: Record<string, unknown>
  provider: ProviderType
}

const TEMPLATE_DEFINITIONS: Record<AnalysisTemplateType, {
  label: string
  description: string
  systemPrompt: string
}> = {
  ui_analysis: {
    label: 'UI Analysis',
    description: 'Analyze UI design patterns, layout, typography, and design systems',
    systemPrompt: 'You are a world-class UI/UX design critic...',
  },
  photography_analysis: {
    label: 'Photography Analysis',
    description: 'Analyze composition, lighting, color grading, and camera settings',
    systemPrompt: 'You are a professional photography critic...',
  },
  poster_analysis: {
    label: 'Poster Analysis',
    description: 'Analyze poster layout, typography hierarchy, and visual impact',
    systemPrompt: 'You are a graphic design expert specializing in poster design...',
  },
  product_analysis: {
    label: 'Product Analysis',
    description: 'Analyze product design, materials, and manufacturing quality',
    systemPrompt: 'You are a product design engineer...',
  },
  image_reverse_prompt: {
    label: 'Image Reverse Prompt',
    description: 'Generate detailed prompts that could recreate this image',
    systemPrompt: 'You are a prompt engineering expert...',
  },
  custom_analysis: {
    label: 'Custom Analysis',
    description: 'Free-form analysis with customizable focus areas',
    systemPrompt: 'You are a design analysis assistant...',
  },
}
```

## 5. Vault File System 实现

### 5.1 核心服务

```typescript
// vault-service.ts
class VaultService {
  private vaultHandle: FileSystemDirectoryHandle | null = null
  private vaultConfig: VaultConfig | null = null

  // 创建新 Vault
  async createVault(): Promise<VaultConfig> {
    this.vaultHandle = await window.showDirectoryPicker({
      mode: 'readwrite',
      startIn: 'documents',
    })
    
    // 创建目录结构
    await this.ensureDirectory('assets/ui')
    await this.ensureDirectory('assets/photo')
    await this.ensureDirectory('assets/poster')
    await this.ensureDirectory('assets/product')
    await this.ensureDirectory('assets/illustration')
    await this.ensureDirectory('assets/architecture')
    await this.ensureDirectory('analyses')
    await this.ensureDirectory('prompts')
    await this.ensureDirectory('collections')
    await this.ensureDirectory('stylepacks')
    await this.ensureDirectory('dna')
    await this.ensureDirectory('settings')
    
    // 写入配置
    const config: VaultConfig = {
      name: 'MineMuse Vault',
      path: this.vaultHandle.name,
      createdAt: Date.now(),
      lastOpenedAt: Date.now(),
      version: '1.0.0',
      totalAssets: 0,
      totalAnalyses: 0,
      totalPrompts: 0,
    }
    await this.writeJSON('settings/vault-config.json', config)
    await this.writeFile('README.md', generateReadme(config))
    
    this.vaultConfig = config
    return config
  }

  // 打开已有 Vault
  async openVault(): Promise<VaultConfig | null> {
    this.vaultHandle = await window.showDirectoryPicker({
      mode: 'readwrite',
      startIn: 'documents',
    })
    
    // 验证 Vault 完整性
    const config = await this.readJSON<VaultConfig>('settings/vault-config.json')
    if (!config) return null
    
    this.vaultConfig = {
      ...config,
      lastOpenedAt: Date.now(),
    }
    await this.writeJSON('settings/vault-config.json', this.vaultConfig)
    return this.vaultConfig
  }

  // 保存资产
  async saveAsset(
    file: File,
    category: VisionCategory,
    assetId: string
  ): Promise<string> {
    const ext = file.name.split('.').pop()
    const fileName = `${assetId}.${ext}`
    const relativePath = `assets/${category}/${fileName}`
    await this.writeFile(relativePath, file)
    return relativePath
  }

  // 保存分析结果
  async saveAnalysis(
    assetId: string,
    analysis: VaultAnalysis
  ): Promise<string> {
    const relativePath = `analyses/${assetId}.json`
    await this.writeJSON(relativePath, analysis)
    return relativePath
  }

  // 更新 Style DNA
  async updateDNA(dna: StyleDNA): Promise<void> {
    await this.writeJSON('dna/style-dna.json', dna)
    
    // 追加历史
    const history = await this.readJSON<DNAHistoryEntry[]>('dna/style-dna-history.json') || []
    history.push({
      timestamp: Date.now(),
      tasteProfile: dna.tasteProfile,
      totalAssets: dna.totalAssets,
    })
    await this.writeJSON('dna/style-dna-history.json', history)
  }

  // 文件操作辅助方法
  private async ensureDirectory(path: string): Promise<void> {
    const parts = path.split('/')
    let current = this.vaultHandle!
    for (const part of parts) {
      current = await current.getDirectoryHandle(part, { create: true })
    }
  }

  private async writeFile(path: string, data: Blob | string): Promise<void> {
    const parts = path.split('/')
    const fileName = parts.pop()!
    let current = this.vaultHandle!
    for (const part of parts) {
      current = await current.getDirectoryHandle(part, { create: true })
    }
    const fileHandle = await current.getFileWriter(fileName)
    const writer = await fileHandle.createWritable()
    await writer.write(data)
    await writer.close()
  }

  private async readJSON<T>(path: string): Promise<T | null> {
    try {
      const parts = path.split('/')
      const fileName = parts.pop()!
      let current = this.vaultHandle!
      for (const part of parts) {
        current = await current.getDirectoryHandle(part)
      }
      const fileHandle = await current.getFileHandle(fileName)
      const file = await fileHandle.getFile()
      const text = await file.text()
      return JSON.parse(text) as T
    } catch {
      return null
    }
  }

  private async writeJSON(path: string, data: unknown): Promise<void> {
    await this.writeFile(path, JSON.stringify(data, null, 2))
  }
}

export const vaultService = new VaultService()
```

### 5.2 IndexedDB 缓存层

IndexedDB 作为 Vault 的只读缓存，用于快速搜索和离线访问：

```
assets_cache ← 从 assets/ 扫描生成
analyses_cache ← 从 analyses/ 扫描生成
```

缓存策略：
- 打开 Vault 时回填缓存
- 分析完成时同步写入 Vault + 缓存
- 搜索优先使用缓存
- 文件优先从 Vault 读取

## 6. Zustand Store 设计

### 6.1 Store 架构总览

```typescript
// 新增 Store

// 7. Vault Store - Vault 管理
interface VaultStore {
  vaultConfig: VaultConfig | null
  isReady: boolean
  
  initialize: () => Promise<void>        // 检测/创建/打开 Vault
  createVault: () => Promise<void>
  openVault: () => Promise<void>
  closeVault: () => Promise<void>
  
  saveAsset: (file: File, category: VisionCategory) => Promise<string>
  saveAnalysisResult: (analysis: VaultAnalysis) => Promise<void>
  updateDNA: (dna: StyleDNA) => Promise<void>
  
  // 缓存
  scanAndCache: () => Promise<void>
  clearCache: () => Promise<void>
}

// 8. Vision Store - 视觉引擎状态
interface VisionStore {
  currentResult: VisionResult | null
  isAnalyzing: boolean
  isLevel1Done: boolean
  isLevel2Done: boolean
  isLevel3Done: boolean
  isLevel4Done: boolean
  
  analyzeImage: (file: File) => Promise<VisionResult>
  analyzeWithProvider: (file: File, provider: ProviderType) => Promise<VisionResult>
  reset: () => void
}
```

### 6.2 更新后的 Store 间通信

```
Vault Store ─────► Asset Store ─────► Analysis Store
     │                    │                    │
     │                    ▼                    ▼
     │              Tag Store ─────► Taste Store
     │                    │
     ▼                    ▼
Vision Store ─────► Settings Store
     │                    │
     ▼                    ▼
   Provider           Vision Store
   Config              (results)
```

## 7. Gemini Provider 实现 (V1)

### 7.1 核心集成

```typescript
// src/lib/vision/providers/gemini-provider.ts

class GeminiProvider implements VisionProvider {
  private apiKey: string
  private modelName = 'gemini-2.5-flash'

  constructor(apiKey: string) {
    this.apiKey = apiKey
  }

  async analyze(
    image: File,
    template: AnalysisTemplate
  ): Promise<VisionResult> {
    const base64Image = await fileToBase64(image)
    
    const prompt = this.buildPrompt(template)
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${this.modelName}:generateContent?key=${this.apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{
            parts: [
              { text: prompt },
              { inlineData: { mimeType: image.type, data: base64Image.split(',')[1] } }
            ]
          }],
          generationConfig: {
            temperature: 0.2,
            maxOutputTokens: 4096,
          }
        })
      }
    )

    const data = await response.json()
    const text = data.candidates[0].content.parts[0].text
    
    return this.parseResponse(text)
  }

  private buildPrompt(template: AnalysisTemplate): string {
    return `
${template.systemPrompt}

Analyze this image at four levels and return JSON:

Level 1 - Basic Recognition:
Identify the image category (web_page, poster, photography, product, ui_design, illustration, architecture, video_still).

Level 2 - Style Recognition:
Identify brand styles, design era, and influences (apple, linear, raycast, notion, arc, material, brutalism, swiss).

Level 3 - Design Elements:
Extract colors (hex palette), typography, layout type, components, animations.

Level 4 - Aesthetic Feature Vector:
Score these dimensions 0.0-1.0: minimalism, glassmorphism, darkMode, cinematic, premium, playful, organic, technical.

Return ONLY valid JSON in this exact structure:
{
  "level1": { "category": "...", "subCategory": "...", "confidence": 0.0, "description": "..." },
  "level2": { "brandStyles": [{ "name": "...", "confidence": 0.0 }], "designEra": "...", "influences": [] },
  "level3": { "colors": { "palette": [], "scheme": "...", "dominantHues": [] }, "components": [] },
  "level4": { "minimalism": 0.0, "glassmorphism": 0.0, "darkMode": 0.0, "cinematic": 0.0, "premium": 0.0, "playful": 0.0, "organic": 0.0, "technical": 0.0 }
}
`
  }

  private parseResponse(text: string): VisionResult {
    // 从 Gemini 响应中提取 JSON
    const jsonMatch = text.match(/\{[\s\S]*\}/)
    if (!jsonMatch) throw new Error('Failed to parse Gemini response')
    return JSON.parse(jsonMatch[0])
  }
}
```

### 7.2 Provider 注册表

```typescript
// src/lib/vision/provider-registry.ts

const providerRegistry = new Map<ProviderType, new (config: ProviderConfig) => VisionProvider>()

providerRegistry.set('gemini', GeminiProvider)
providerRegistry.set('gpt4o', GPT4oProvider)     // 未来
providerRegistry.set('claude', ClaudeProvider)    // 未来
providerRegistry.set('qwen-vl', QwenVLProvider)   // 未来

export function getVisionProvider(config: ProviderConfig): VisionProvider {
  const ProviderClass = providerRegistry.get(config.type)
  if (!ProviderClass) throw new Error(`Unknown provider: ${config.type}`)
  return new ProviderClass(config)
}
```

## 8. 目录结构

```
src/
├── app/
│   ├── layout.tsx                        # RootLayout + ThemeProvider
│   ├── globals.css                       # CSS 变量 (light/dark)
│   ├── page.tsx                          # 根路由 → Vault 引导 / Dashboard
│   └── (app)/
│       ├── layout.tsx                    # AppLayout (Sidebar + Main)
│       ├── dashboard/page.tsx            # 审美画像首页
│       ├── upload/page.tsx               # 上传分析（六层引擎管线）
│       ├── library/page.tsx              # 灵感库
│       ├── taste/page.tsx                # 审美分析
│       ├── models/page.tsx               # 模型配置 + Prompt 模板库
│       ├── vault/page.tsx                # 保管库管理
│       └── settings/page.tsx             # 配置页
│
├── features/
│   ├── upload/                           # 上传 + 引擎管线
│   │   ├── components/
│   │   │   ├── upload-zone.tsx
│   │   │   ├── image-preview.tsx
│   │   │   ├── template-selector.tsx
│   │   │   ├── analysis-result.tsx
│   │   │   ├── engine-pipeline.tsx       # 六层引擎可视化管线
│   │   │   ├── vision-level-card.tsx     # Vision Engine 各层级展示
│   │   │   └── feature-vector-radar.tsx  # Level 4 特征向量雷达图
│   │   └── hooks/
│   │       └── use-upload.ts
│   │
│   ├── vision/                           # Vision Engine 核心
│   │   ├── providers/
│   │   │   ├── gemini-provider.ts
│   │   │   ├── gpt4o-provider.ts         # 接口预留
│   │   │   ├── claude-provider.ts        # 接口预留
│   │   │   └── qwen-vl-provider.ts       # 接口预留
│   │   ├── services/
│   │   │   ├── vision-service.ts         # Vision Engine 编排
│   │   │   └── provider-registry.ts
│   │   ├── prompts/                      # Vision Prompt 模板
│   │   │   ├── ui-analysis.ts
│   │   │   ├── photography-analysis.ts
│   │   │   ├── poster-analysis.ts
│   │   │   ├── product-analysis.ts
│   │   │   └── image-to-prompt.ts
│   │   └── types.ts
│   │
│   ├── vault/                            # Vault 文件系统
│   │   ├── services/
│   │   │   ├── vault-service.ts          # 核心 Vault 操作
│   │   │   ├── vault-scanner.ts          # 扫描 Vault 回填缓存
│   │   │   └── style-pack-service.ts     # Style Pack 导入/导出
│   │   ├── components/
│   │   │   ├── vault-setup.tsx           # Vault 创建/打开引导
│   │   │   ├── vault-browser.tsx         # 文件浏览器
│   │   │   └── sync-status.tsx           # 同步状态
│   │   └── hooks/
│   │       └── use-vault.ts
│   │
│   ├── library/
│   │   ├── components/
│   │   │   ├── masonry-grid.tsx
│   │   │   ├── asset-card.tsx
│   │   │   ├── library-toolbar.tsx
│   │   │   └── asset-detail-modal.tsx
│   │   └── hooks/
│   │       └── use-library.ts
│   │
│   ├── prompt/
│   │   ├── components/
│   │   │   ├── prompt-display.tsx
│   │   │   └── prompt-editor.tsx         # Prompt 模板编辑器
│   │   └── services/
│   │       └── prompt-service.ts
│   │
│   ├── taste/
│   │   ├── components/
│   │   │   ├── tag-chart.tsx
│   │   │   ├── color-grid.tsx
│   │   │   ├── style-radar.tsx
│   │   │   ├── style-distribution.tsx
│   │   │   ├── style-heatmap.tsx
│   │   │   └── dna-timeline.tsx          # DNA 演变趋势
│   │   ├── services/
│   │   │   └── taste-engine-service.ts    # 偏好建模计算
│   │   └── hooks/
│   │       └── use-taste-stats.ts
│   │
│   └── models/                           # 模型配置
│       ├── components/
│       │   ├── provider-selector.tsx
│       │   ├── api-key-input.tsx
│       │   ├── template-list.tsx
│       │   └── template-editor.tsx
│       └── hooks/
│           └── use-models.ts
│
├── components/
│   ├── ui/                               # shadcn/ui (button, card, input, etc.)
│   ├── shared/
│   │   ├── app-sidebar.tsx
│   │   ├── empty-state.tsx
│   │   ├── loading-spinner.tsx
│   │   ├── confirm-dialog.tsx
│   │   └── theme-toggle.tsx
│   └── charts/
│       ├── radar-chart.tsx
│       ├── bar-chart.tsx
│       ├── pie-chart.tsx
│       └── timeline-chart.tsx            # DNA 演变时间线
│
├── lib/
│   ├── vision/
│   │   ├── providers/                    # Vision Provider 实现
│   │   ├── prompts/                      # Prompt 模板
│   │   ├── vision-service.ts             # 编排服务
│   │   └── provider-registry.ts
│   ├── vault/
│   │   ├── vault-service.ts
│   │   ├── vault-scanner.ts
│   │   └── style-pack-service.ts
│   ├── taste/
│   │   └── taste-engine.ts
│   ├── db/
│   │   └── schema.ts                     # Dexie 缓存表
│   ├── utils/
│   │   ├── cn.ts
│   │   ├── image.ts
│   │   ├── id.ts
│   │   └── crypto.ts                     # API Key 加密
│   └── services/
│       ├── analysis-service.ts
│       └── export-service.ts
│
├── types/
│   ├── index.ts                          # 统一类型导出
│   ├── vision.ts                         # Vision Engine 类型
│   ├── vault.ts                          # Vault 类型
│   ├── taste.ts                          # Taste Engine 类型
│   └── models.ts                         # 模型配置类型
│
├── stores/
│   ├── ui-store.ts
│   ├── asset-store.ts
│   ├── analysis-store.ts
│   ├── tag-store.ts
│   ├── taste-store.ts
│   ├── settings-store.ts
│   ├── vault-store.ts                    # 新增
│   └── vision-store.ts                   # 新增
│
└── hooks/
    ├── use-dexie.ts
    ├── use-theme.ts
    └── use-media-query.ts
```

## 9. 数据持久化策略

| 数据 | 主存储 | 缓存 | 原因 |
|------|--------|------|------|
| 原图 | Vault assets/ | base64 (IndexedDB) | 文件太大，不适合纯数据库 |
| 分析结果 (JSON) | Vault analyses/ | JSON (IndexedDB) | 快速搜索 |
| 生成的 Prompt | Vault prompts/ | 无 | 纯文本，直接读文件 |
| 收藏夹 | Vault collections/ | JSON (IndexedDB) | 快速筛选 |
| Style Pack | Vault stylepacks/ | 无 | 按需导入/导出 |
| Style DNA | Vault dna/ | StyleVector (IndexedDB) | Dashboard 快速展示 |
| API Key | Web Crypto API | localStorage | 加密存储 |

## 10. 开发路线图

| 阶段 | 模块 | 预计文件数 | 核心交付物 |
|------|------|-----------|-----------|
| Phase 1: 项目重构 | 目录结构调整、类型系统 | 10+ | 新目录结构、完整类型定义 |
| Phase 2: Vault 系统 | vault 服务、文件系统 | 8+ | createVault/openVault、目录结构创建、文件读写 |
| Phase 3: Vision Engine | vision providers | 12+ | Gemini Provider、Vision 编排、Prompt 模板 |
| Phase 4: 引擎管线 | upload + vision + analysis | 10+ | 六层引擎管线 UI、可视化 |
| Phase 5: Taste Engine | 偏好建模 | 8+ | taste-engine、DNA 计算、Style Pack |
| Phase 6: Models 页面 | 模型配置 | 6+ | Provider 选择、API Key 管理、模板编辑器 |
| Phase 7: Vault 页面 | 保管库管理 | 4+ | 文件浏览器、同步状态 |
| Phase 8: 现有页面升级 | dashboard/library/taste/settings | 10+ | Vault 集成、Style Pack 管理 |
| Phase 9: 安全与加密 | API Key 加密、Vault 校验 | 4+ | Web Crypto、完整性校验 |
| Phase 10: 测试与完善 | 全站 | 5+ | 错误处理、边界情况、性能 |

总计预计约 **100+ 个文件**，推荐按上述 Phase 顺序分模块开发。
