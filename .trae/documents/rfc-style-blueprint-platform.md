# RFC-001: Style Blueprint Platform

**Status:** Draft
**Author:** Architecture Team
**Date:** 2026-06-12
**Priority:** P0 - Foundation Refactor

---

## Executive Summary

MineMuse currently operates as a Prompt Tool disguised as a taste engine. Its core data model stores human labels (`appleStyle: 95`, `linearStyle: 82`) as first-class citizens, while the actual machine-analyzable features are treated as metadata. This RFC proposes a complete inversion: **Style Blueprint becomes the core asset**, human labels become derived views, Prompt becomes a generated artifact, and Taste Engine learns from feature vectors instead of keyword frequencies.

---

## 1. Current Architecture Problems

### Problem 1: Human Labels as Core Data

**Current `TasteProfile` (src/types/taste.ts):**
```typescript
interface TasteProfile {
  minimalism: number     // human label
  premium: number        // human label
  glassmorphism: number  // human label
  appleStyle: number     // ← BRAND NAME as dimension
  linearStyle: number    // ← BRAND NAME as dimension
  darkMode: number       // human label
  cinematic: number      // human label
  playful: number        // human label
  organic: number        // human label
  technical: number      // human label
}
```

**Impact:** Every brand name added as a dimension requires a schema migration. The engine cannot generalize to unseen styles. If a user's taste is "Apple + Swiss Design", the system cannot discover "Swiss Design" because it was never hardcoded as a dimension.

### Problem 2: Prompt as Primary Output

**Current pipeline:**
```
Image → Analysis Service → Prompt
                              ↓
                           Library (stored as primary artifact)
```

The `Analysis` type (src/types/index.ts:61-72) treats `generatedPrompt` as a required field at the same level as `summary`. The Style Blueprint concept does not exist.

### Problem 3: Tag-Frequency Taste Engine

**Current `taste-engine.ts` (src/lib/taste/taste-engine.ts):**
- `calculateTasteProfile()` → counts keyword matches in tag strings
- `calculateDimensionScore()` → regex matches on `tag.toLowerCase().includes(kw)`
- `generateDNA()` → counts brand frequencies, not feature aggregations

**Impact:** If a user collects 100 Apple-style images, the Taste Engine cannot tell whether the user likes "rounded corners" or "white backgrounds" or "San Francisco typography". It only knows "apple count = 34".

### Problem 4: No Learning Loop

User actions (favorite, delete, export) have zero feedback into the taste model. The Taste Engine only recalculates on asset addition, never on user behavior.

### Problem 5: Flat Vault Structure

Current Vault stores analyses as flat JSON blobs. There is no `blueprints/`, `dna/`, or `feature-vectors/` directory. The entire vault is a raw dump of analysis results rather than a structured knowledge base.

### Problem 6: Vision Level 4 Mixes Machine and Human

**Current `VisionLevel4`:**
```typescript
interface VisionLevel4 {
  minimalism: number   // human-interpretable dimension
  glassmorphism: number // human-interpretable dimension
  // ...
}
```

These are human concepts being extracted directly by the Vision Provider. The correct approach: Vision Provider outputs raw observables (color contrast ratio, whitespace ratio), and a separate Style Mapper translates those into human labels.

---

## 2. New Domain Model

### 2.1 Layer Architecture

```
┌─────────────────────────────────────────────────┐
│                 Human Layer                       │
│  (Derived labels, brand names, natural language)  │
├─────────────────────────────────────────────────┤
│               Style Mapper                        │
│  FeatureVector → HumanLabels                      │
├─────────────────────────────────────────────────┤
│              Machine Layer                         │
│  (FeatureVector: numerical, 0-100, composable)     │
├─────────────────────────────────────────────────┤
│             Feature Extractor                      │
│  RawAnalysis → FeatureVector                       │
├─────────────────────────────────────────────────┤
│              Raw Analysis                          │
│  (Vision Provider output, unprocessed)             │
└─────────────────────────────────────────────────┘
```

### 2.2 Core Asset Hierarchy

```
Style Blueprint ← PRIMARY ASSET
├── FeatureVector (machine layer, storable)
├── HumanLabels (derived from FeatureVector, regenerable)
└── Prompt (generated from Blueprint, regenerable)

Taste DNA ← AGGREGATE ASSET
├── FeatureVector averages across all blueprints
├── Canvas-specific profiles (layout DNA, color DNA)
└── Behavioral adjustments (from user actions)
```

### 2.3 Data Flow

```
Upload Image
     ↓
Vision Provider → Raw Analysis (level1-4)
     ↓
Feature Extractor → FeatureVector (machine-layer)
     ↓
Blueprint Generator → StyleBlueprint (stores to Vault)
     ↓
├── Human Translator → HumanLabels (for UI display)
├── Prompt Generator → Prompt (for export)
└── Taste Engine → Taste DNA update (feature vector aggregation)
```

**Key constraint:** Prompt is always regenerable from Blueprint. Never store prompt as primary. If a Blueprint exists but no prompt has been generated, the prompt button simply generates one on demand.

---

## 3. Feature Vector Design

### 3.1 Schema

```typescript
// src/types/style.ts

export interface FeatureVector {
  layout: LayoutFeatures
  color: ColorFeatures
  typography: TypographyFeatures
  shape: ShapeFeatures
  motion: MotionFeatures
  composition: CompositionFeatures
}

// ALL dimensions: 0-100
// 0 = minimal/absent, 100 = maximal/extreme

export interface LayoutFeatures {
  whitespace: number       // 0=dense, 100=expansive
  density: number          // 0=sparse, 100=dense
  hierarchy: number        // 0=flat, 100=deep
  gridRegularity: number   // 0=freeform, 100=strict grid
  alignment: number        // 0=asymmetric, 100=symmetric
}

export interface ColorFeatures {
  saturation: number       // 0=monochrome, 100=vibrant
  contrast: number         // 0=low contrast, 100=high contrast
  brightness: number       // 0=dark, 100=bright
  temperature: number      // 0=cool, 100=warm
  colorCount: number       // 0=1 color, 100=10+ colors
}

export interface TypographyFeatures {
  scaleSpan: number        // 0=1 size, 100=10+ sizes
  weightVariance: number   // 0=1 weight, 100=5+ weights
  lineHeight: number       // 0=tight, 100=expansive
  letterSpacing: number    // 0=tight, 100=wide
}

export interface ShapeFeatures {
  cornerRadius: number     // 0=square, 100=fully round
  shadowIntensity: number  // 0=flat, 100=deep shadow
  borderVisibility: number // 0=borderless, 100=thick border
  complexity: number       // 0=simple shapes, 100=complex
}

export interface MotionFeatures {
  subtlety: number         // 0=no motion, 100=very subtle
  speed: number            // 0=static, 100=fast
  feedback: number         // 0=none, 100=high feedback
}

export interface CompositionFeatures {
  focus: number            // 0=no focal point, 100=strong single focus
  balance: number          // 0=unbalanced, 100=perfectly balanced
  subjectRatio: number     // 0=subject fills frame, 100=subject is small
}
```

### 3.2 Design Rationale

**Why not brand names?** Brand names are emergent properties of feature vectors, not primitives. "Apple Style" is a cluster in feature space around `{whitespace: 92, saturation: 22, cornerRadius: 74, shadowIntensity: 12}`. The system should learn this clustering, not hardcode it.

**Why 0-100?** Consistent scale across all dimensions enables:
- Direct comparison between different feature types
- Simple aggregation for Taste DNA
- Clear visualization (radar charts become meaningful)
- Euclidean distance calculation for "similarity search"

**Why six canvases?** A UI design's layout features are orthogonal to its color features. Treating them as separate canvases allows the Taste Engine to learn "you prefer high whitespace layout with low saturation colors" independently.

### 3.3 Feature Extraction Rules

Each dimension maps to observable properties in the raw image:

| Dimension | Observables | Extraction Heuristic |
|-----------|------------|---------------------|
| whitespace | ratio of empty pixels to content pixels | Edge detection → content density |
| saturation | HSL histogram variance | Average saturation across pixels |
| cornerRadius | ratio of curved edges | Edge sharpness analysis |
| hierarchy | size difference between max/min elements | DOM-like element size distribution (for UI) or saliency map |
| gridRegularity | alignment consistency of elements | Hough transform analysis |

For V1, all dimensions are extracted by the Vision Provider (Gemini) and parsed by the Feature Extractor. Future versions can add local image analysis for higher accuracy.

---

## 4. Style Blueprint Design

### 4.1 Schema

```typescript
// src/types/style.ts (continued)

export interface StyleBlueprint {
  id: string
  version: string                // schema version for migration
  assetId: string                // links to the source asset
  
  // Machine layer (core data)
  featureVector: FeatureVector
  rawAnalysis: RawAnalysisRef    // reference to raw provider output
  
  // Human layer (derived, always regenerable)
  humanLabels: HumanLabel[]
  styleSignature: string         // computed hash of feature vector
  
  // Metadata
  templateType: string
  confidence: number             // 0-100, overall analysis confidence
  createdAt: string              // ISO 8601
  updatedAt: string              // ISO 8601
}

export interface RawAnalysisRef {
  providerType: string
  providerVersion: string
  rawOutputPath: string          // path in vault/raw/
}

export interface HumanLabel {
  name: string                   // "Minimalism"
  score: number                  // 0-100 (derived from feature vector)
  description: string            // "Clean, minimal design aesthetic"
  contributingDimensions: string[] // ["whitespace", "colorCount", "complexity"]
}
```

### 4.2 Blueprint as Primary Asset

```
Storage Priority:
  Blueprint > Raw Analysis > Prompt

Derivation Chain:
  Blueprint ──→ HumanLabels (client-side computation)
  Blueprint ──→ Prompt (on-demand generation)
  Blueprint ──→ Similarity Search (feature vector distance)
```

### 4.3 Blueprint Versioning

Every `version` string allows schema migration:

```typescript
const BLUEPRINT_SCHEMA_VERSION = '1.0.0'
```

When dimensions are added/removed, a migration function maps old feature vectors to new ones. This ensures Vault never becomes unreadable.

---

## 5. Human Layer Design

### 5.1 Label Derivation

Human labels are NEVER stored as core data. They are derived from FeatureVector using a Style Mapper:

```typescript
// src/lib/style/style-mapper.ts

interface StyleMapperRule {
  labelName: string
  conditions: Array<{
    dimension: string       // e.g. "layout.whitespace"
    min: number
    max: number
    weight: number
  }>
  description: string
}

const BUILTIN_MAPPERS: StyleMapperRule[] = [
  {
    labelName: 'Minimalism',
    conditions: [
      { dimension: 'layout.whitespace', min: 70, max: 100, weight: 0.4 },
      { dimension: 'color.saturation', min: 0, max: 30, weight: 0.3 },
      { dimension: 'shape.complexity', min: 0, max: 20, weight: 0.2 },
      { dimension: 'color.colorCount', min: 0, max: 20, weight: 0.1 },
    ],
    description: 'Clean, minimal design with high whitespace and low complexity',
  },
  {
    labelName: 'Glassmorphism',
    conditions: [
      { dimension: 'shape.shadowIntensity', min: 40, max: 80, weight: 0.3 },
      { dimension: 'shape.cornerRadius', min: 50, max: 100, weight: 0.2 },
      { dimension: 'layout.hierarchy', min: 50, max: 100, weight: 0.3 },
    ],
    description: 'Glass-like translucency and layered depth effects',
  },
  // Brand labels are derived from FEATURE CLUSTERS, not hardcoded here
]
```

### 5.2 Brand Detection as Clustering

Brand labels (Apple, Linear, Notion) are NOT mapper rules. They are **clusters in feature vector space** learned from:
1. User-provided tags (user tags an asset "apple")
2. Vision Provider's inferred brand styles (from Level 2)
3. Community-shared Style Blueprints (future)

The brand label is:
```
BRAND = cluster_center in feature vector space
      ≠ hardcoded dimension
```

### 5.3 Human Layer in UI

The UI layer renders:
```typescript
// Derived at render time, never stored as primary data
const humanLabels = styleMapper.toHumanLabels(blueprint.featureVector)
```

---

## 6. Taste Learning Engine

### 6.1 Schema

```typescript
// src/types/taste.ts (REFACTORED)

export interface TasteDNA {
  id: string
  vaultId: string
  version: string
  lastUpdated: string
  
  // Per-canvas profiles (feature vector averages)
  layoutProfile: LayoutFeatures
  colorProfile: ColorFeatures
  typographyProfile: TypographyFeatures
  shapeProfile: ShapeFeatures
  motionProfile: MotionFeatures
  compositionProfile: CompositionFeatures
  
  // Behavioral adjustments (from user actions)
  behavioralDelta: Partial<FeatureVector>
  
  // Aggregate stats
  totalAssets: number
  blueprintedAssets: number
  confidence: number       // how well-defined the taste is (0-100)
}

export interface DNAHistoryEntry {
  timestamp: string
  snapshot: Omit<TasteDNA, 'vaultId' | 'id'>
  changeReason: 'asset_added' | 'asset_removed' | 'favorite' | 'export' | 'correction'
}
```

### 6.2 Taste Computation

```
TasteDNA = Σ(FeatureVector(blueprint)) / n + behavioralDelta
```

- **Base**: Average of all Blueprint feature vectors
- **Delta**: Weighted adjustments from user behavior
- **Confidence**: proportional to `sqrt(n)` where n = number of blueprints

### 6.3 Behavioral Learning

| User Action | Impact | Weight |
|-------------|--------|--------|
| Favorite asset | `+1` on asset's feature vector dimensions | 0.3 |
| Unfavorite asset | `-1` on asset's feature vector dimensions | 0.5 |
| Delete asset | `-1` on asset's feature vector dimensions | 0.2 |
| Export prompt | `+0.5` on asset's feature vector dimensions | 0.1 |
| Edit tags/correction | Manual override on specific dimensions | 1.0 |

### 6.4 Learning Engine Interface

```typescript
// src/lib/taste/learning-engine.ts

class LearningEngine {
  constructor(private vault: VaultService) {}

  async recomputeDNA(): Promise<TasteDNA> {
    const blueprints = await this.vault.getAllBlueprints()
    const favorites = await this.vault.getFavoriteBlueprints()
    const actions = await this.vault.getRecentActions()

    const baseProfile = this.computeBaseProfile(blueprints)
    const behavioralDelta = this.computeBehavioralDelta(favorites, actions)
    
    return this.merge(baseProfile, behavioralDelta)
  }

  async recordAction(action: UserAction): Promise<void> {
    // Store action in vault/actions/{timestamp}.json
    // Triggers async DNA recomputation
  }

  private computeBaseProfile(blueprints: StyleBlueprint[]): FeatureVector {
    if (blueprints.length === 0) return defaultFeatureVector()
    
    const sum = blueprints.reduce((acc, bp) => this.addVectors(acc, bp.featureVector))
    return this.divideVector(sum, blueprints.length)
  }

  private computeBehavioralDelta(
    favorites: StyleBlueprint[],
    actions: UserAction[]
  ): Partial<FeatureVector> {
    // Weighted average of favorite asset vectors minus unfavorited vectors
  }
}
```

### 6.5 What the Engine Does NOT Learn

❌ `appleStyle: 95` — brand names as dimensions
❌ `topBrands: [{name: "apple", count: 34}]` — brand frequencies
❌ Keyword matching on tag strings

✅ `layout.whitespace: 87` — feature dimension averages
✅ `color.saturation: 22` — color tendency
✅ `shape.cornerRadius: 74` — shape preference

---

## 7. Vault Refactor Plan

### 7.1 New Vault Structure

```
📁 MineMuse Vault/
│
├── assets/{category}/{id}.{ext}      ← Original images (unchanged)
│
├── raw/{asset-id}.json               ← Raw provider output (new)
│
├── blueprints/{asset-id}.json        ← Style Blueprint (NEW PRIMARY)
│   └── {asset-id}-history.json       ← Blueprint revision history
│
├── dna/
│   ├── taste-dna.json                ← Current Taste DNA
│   ├── taste-dna-history.json        ← DNA evolution timeline
│   └── behavior-actions.json         ← User behavior log
│
├── prompts/{asset-id}.md             ← Generated prompts (DERIVED)
│
├── collections/{id}.json             ← Collections (unchanged)
│
├── settings/
│   ├── vault-config.json             ← Vault configuration
│   └── providers.json                ← Provider settings
│
└── manifest.json                     ← Vault content index (for fast listing)
```

### 7.2 Migration Path

**Phase 1 — Dual Write (Backward Compatible):**
- New analyses write both StyleBlueprint and the old Analysis format
- Old analyses are readable but not re-generated
- Vault stores blueprints/ in addition to existing analyses/

**Phase 2 — Primary Switch:**
- UI reads from blueprints/ for all new features
- Old analyses still readable from analyses/
- Prompt is generated on-demand from blueprints/

**Phase 3 — Legacy Removal:**
- Old analyses/ directory deprecated
- Background migration of old analyses to blueprints
- Prompt regeneration from blueprints

### 7.3 IndexedDB Role (CACHE ONLY)

```typescript
// Dexie schema becomes a read-through cache:
// Vault FS → IndexedDB Cache → Zustand Store → UI

interface BlueprintCache {
  id: string
  blueprint: StyleBlueprint
  cachedAt: number
}

interface DNAHistoryCache {
  dna: TasteDNA
  cachedAt: number
}
```

**Cache Invalidation Rules:**
- Write operations invalidate related cache entries
- Read operations refresh cache if older than 5 minutes
- Offline mode falls back entirely to cache

---

## 8. Store Refactor Plan

### 8.1 Current Store Inventory

| Store | Current State | Verdict |
|-------|--------------|---------|
| `ui-store` | Theme, sidebar, modal state | ✅ **KEEP** — Pure UI state, no refactor needed |
| `asset-store` | Asset CRUD, selection, filters | 🔄 **MERGE** into vault-store |
| `analysis-store` | Analysis pipeline, results | 🔄 **REPLACE** with blueprint-store |
| `tag-store` | Tag CRUD | ❌ **DELETE** — Tags become derived from blueprints |
| `taste-store` | Stats, DNA, chart data | 🔄 **REPLACE** with taste-store (new schema) |
| `settings-store` | Preferences, import/export | ✅ **KEEP** — Minor adjustments |
| `vault-store` | Vault lifecycle | ✅ **KEEP** — Core, expand blueprint ops |
| `vision-store` | Vision engine state | ✅ **KEEP** — Pipeline state |

### 8.2 Proposed Store Architecture (After Refactor)

| Store | Responsibility |
|-------|---------------|
| `ui-store` | Theme, sidebar, modals (unchanged) |
| `vault-store` | Vault lifecycle + blueprint CRUD + asset management |
| `blueprint-store` | Blueprint pipeline, FeatureVector state, analysis results |
| `taste-store` | Taste DNA, style distribution, chart data (feature-vector-based) |
| `vision-store` | Vision provider state, Level 1-4 progress (unchanged) |
| `settings-store` | Preferences, export/import, provider config (unchanged) |

**Stores removed:**
- `tag-store` — Tags become derived from HumanLabels
- `asset-store` — Merged into vault-store
- `analysis-store` — Replaced by blueprint-store

### 8.3 Store Consolidation Details

**vault-store (expanded):**
```typescript
interface VaultStore {
  // Current
  vaultConfig, isReady, isLoading
  initialize, createVault, openVault, clearVault
  
  // New: Blueprint operations
  blueprints: StyleBlueprint[]
  loadBlueprints: () => Promise<void>
  getBlueprint: (assetId: string) => Promise<StyleBlueprint>
  saveBlueprint: (blueprint: StyleBlueprint) => Promise<void>
  
  // New: Asset operations (from old asset-store)
  assets: VaultAsset[]
  loadAssets: () => Promise<void>
  deleteAssets: (ids: string[]) => Promise<void>
  
  // Current
  saveAsset, saveAnalysisResult, updateDNA
}
```

**blueprint-store (replaces analysis-store):**
```typescript
interface BlueprintStore {
  currentBlueprint: StyleBlueprint | null
  currentRawAnalysis: RawAnalysisRef | null
  isProcessing: boolean
  pipelineStep: 'upload' | 'vision' | 'extraction' | 'blueprint' | 'complete'
  
  processImage: (file: File) => Promise<StyleBlueprint>
  generatePrompt: (blueprint: StyleBlueprint) => Promise<string>
  
  reset: () => void
}
```

**taste-store (refactored):**
```typescript
interface TasteStore {
  tasteDNA: TasteDNA | null
  isLoading: boolean
  
  recomputeDNA: () => Promise<void>
  
  // Computed views (from TasteDNA)
  getRadarData: () => CanvasRadarData[]      // 6 canvases instead of 7+ human labels
  getSimilarBlueprints: (vector: FeatureVector, topN: number) => StyleBlueprint[]
  getStyleDistribution: () => HumanLabel[]
  getDnaHistory: () => DNAHistoryEntry[]
}
```

---

## 9. Migration Strategy

### 9.1 Phased Rollout

```
Week 1-2: Foundation
  ├── Create src/lib/style/ directory
  ├── Implement style-types.ts, feature-extractor.ts
  ├── Implement blueprint-generator.ts
  └── Implement style-mapper.ts

Week 3-4: Vision Pipeline Upgrade
  ├── Upgrade Gemini provider to return raw analysis compatible with Feature Extractor
  ├── Add Feature Extractor as post-processing step
  ├── Add Blueprint Generator as final pipeline step
  └── Dual-write: old Analysis + new Blueprint

Week 5-6: Taste Engine Rewrite
  ├── Implement learning-engine.ts
  ├── Rewrite taste-engine.ts for feature vector aggregation
  ├── Implement behavioral tracking
  └── New TasteDNA schema

Week 7-8: Store Refactor
  ├── Create blueprint-store.ts
  ├── Expand vault-store.ts with blueprint operations
  ├── Deprecate analysis-store.ts
  ├── Remove tag-store.ts, merge into vault-store
  └── Refactor taste-store.ts for new DNA schema

Week 9-10: Vault Migration
  ├── blueprints/ directory in vault
  ├── Manifest-based fast listing
  ├── Background migration of old analyses to blueprints
  └── IndexedDB schema update (cache-only)

Week 11-12: UI Adaptation
  ├── Dashboard reads from TasteDNA (feature vectors)
  ├── Asset detail shows Blueprint instead of Analysis
  ├── Prompt becomes on-demand generated
  └── Behavioral learning indicators
```

### 9.2 Backward Compatibility

**Critical constraint:** Users with existing Vaults must not lose data.

Strategy:
1. **Schema versioning** on every Blueprint file (`version: "1.0.0"`)
2. **Forward migration script**: `analyses/` → `blueprints/` via Feature Extractor
3. **Dual-read**: UI reads from blueprints/ first, falls back to analyses/
4. **No destructive operations**: Old analyses/ files are not deleted during migration

### 9.3 Feature Flags

```typescript
const FEATURE_FLAGS = {
  useBlueprintAsPrimary: false,    // Toggle after Phase 2
  enableFeatureExtractor: false,   // Toggle after Phase 1
  enableLearningEngine: false,     // Toggle after Week 5
  enableVaultBlueprintDir: false,  // Toggle when vault supports blueprints/
}
```

---

## 10. Risks

### Risk 1: Feature Vector Accuracy

**Problem:** Gemini may not reliably extract precise numerical feature vectors (e.g., `whitespace: 87` ± 10).

**Mitigation:**
- V1 uses Gemini's LLM reasoning capability (it's surprisingly good at this)
- V2 adds local image analysis (Canvas API) for objective measurements:
  - Edge detection → whitespace
  - HSL histogram → saturation, brightness
  - Edge curvature → corner radius
- V3 adds ensemble: average of LLM + local analysis

### Risk 2: Migration Complexity

**Problem:** Users with 100+ existing analyses need smooth migration.

**Mitigation:**
- Dual-write for 4 weeks before switching primary
- Migration runs in background (Web Worker)
- Progress indicator in Vault page

### Risk 3: Learning Engine Overcorrection

**Problem:** A single "unfavorite" action might overcorrect the user's entire DNA.

**Mitigation:**
- Behavioral delta is capped at ±10% per dimension
- DNA confidence score weights influence of actions
- User can reset behavioral corrections

### Risk 4: Prompt Quality Regression

**Problem:** Generated prompts from Blueprint may be worse than hand-crafted prompts.

**Mitigation:**
- Prompt Generator uses the same LLM that created the original prompt
- Blueprint → Prompt generation includes raw analysis context
- User can manually edit generated prompts (stored as overrides in vault/)

---

## 11. Development Roadmap

### Phase 0: Design Complete (This RFC)
- Style Blueprint schema finalized
- Feature Vector dimensions finalized
- Vault file structure finalized
- Store architecture approved

### Phase 1: Core Engine (Weeks 1-4)
```
src/lib/style/
├── feature-extractor.ts    ← RawAnalysis → FeatureVector
├── blueprint-generator.ts  ← FeatureVector → StyleBlueprint
├── style-mapper.ts         ← FeatureVector → HumanLabels
├── style-schema.ts         ← Type definitions
└── style-vector.ts         ← Vector math utilities

src/lib/taste/
└── learning-engine.ts      ← User behavior → DNA update
```

### Phase 2: Pipeline Integration (Weeks 5-8)
```
Vision Pipeline:
  Provider → RawAnalysis → FeatureExtractor → BlueprintGenerator
              ↓                              ↓
          raw/{id}.json               blueprints/{id}.json

Taste Pipeline:
  Blueprint → TasteEngine → TasteDNA → UI Charts
  UserAction → LearningEngine → behavioralDelta
```

### Phase 3: Vault & Store (Weeks 9-10)
```
Store Changes:
  - Create vault-store (expanded)
  - Create blueprint-store
  - Deprecate analysis-store, asset-store, tag-store

Vault Migration:
  - background migration script
  - manifest-based indexing
  - dual-read fallback
```

### Phase 4: UI Polish (Weeks 11-12)
```
UI Changes:
  - Blueprint-first asset detail page
  - Feature vector radar (6 canvases)
  - On-demand prompt generation
  - Behavioral learning indicators
  - DNA evolution timeline
```

---

## Appendix A: File Changes Summary

### New Files (17)

| File | Purpose |
|------|---------|
| `src/types/style.ts` | FeatureVector, StyleBlueprint, HumanLabel types |
| `src/lib/style/feature-extractor.ts` | RawAnalysis → FeatureVector |
| `src/lib/style/blueprint-generator.ts` | FeatureVector → StyleBlueprint |
| `src/lib/style/style-mapper.ts` | FeatureVector → HumanLabels |
| `src/lib/style/style-vector.ts` | Vector math (add, subtract, distance) |
| `src/lib/style/style-schema.ts` | Schema versioning + migration |
| `src/lib/style/style-taxonomy.ts` | Label definitions with contributing dimensions |
| `src/lib/style/style-scorer.ts` | Confidence calculation |
| `src/lib/taste/learning-engine.ts` | Behavioral learning |
| `src/stores/blueprint-store.ts` | Blueprint pipeline state |
| `src/features/blueprint/components/blueprint-view.tsx` | Blueprint visualization |
| `src/features/blueprint/components/feature-vector-radar.tsx` | 6-canvas radar |
| `src/features/blueprint/components/prompt-generator.tsx` | On-demand prompt generation |
| `src/lib/vault/vault-manifest.ts` | Vault content indexing |
| `src/lib/vault/vault-migration.ts` | Legacy analysis → blueprint migration |
| `src/lib/vault/vault-action-log.ts` | User behavior logging |
| `.trae/documents/rfc-style-blueprint-platform.md` | This document |

### Modified Files (12)

| File | Change |
|------|--------|
| `src/types/index.ts` | Remove `StyleDimension`, `StyleVector`, `DEFAULT_STYLE_DIMENSIONS` |
| `src/types/taste.ts` | Rewrite: TasteDNA replaces TasteProfile, remove brand-based fields |
| `src/types/vision.ts` | Add `RawAnalysis` type, deprecate `VisionLevel4` human labels |
| `src/types/vault.ts` | Update VaultConfig for blueprints/ dna/ directories |
| `src/lib/taste/taste-engine.ts` | Rewrite for feature vector aggregation |
| `src/lib/vision/vision-service.ts` | Add FeatureExtractor step |
| `src/lib/vision/providers/gemini-provider.ts` | Update prompt for raw feature extraction |
| `src/stores/vault-store.ts` | Expand with blueprint operations |
| `src/stores/analysis-store.ts` | Deprecate → redirect to blueprint-store |
| `src/stores/taste-store.ts` | Refactor for TasteDNA schema |
| `src/stores/asset-store.ts` | Deprecate → merge into vault-store |
| `src/stores/tag-store.ts` | Deprecate → remove |

### Deleted Files (3)

| File | Reason |
|------|--------|
| `src/stores/analysis-store.ts` | Replaced by blueprint-store |
| `src/stores/asset-store.ts` | Merge into vault-store |
| `src/stores/tag-store.ts` | Tags derived from blueprints |

---

## Appendix B: Dashboard Refactor Proposal

### Option A: Keep Dashboard (Current)

**Pros:**
- Users with existing data see immediate value
- No homepage redesign cost
- Familiar navigation

**Cons:**
- Dashboard empty on first launch (cold start problem)
- Users must "find" the upload button
- Contradicts core action of MineMuse

### Option B: Upload-First Homepage (Recommended)

**Pros:**
- First-time users immediately understand the product
- Zero cold-start friction
- Aligns with "GitHub-style" action-first design
- After first analysis, subtle nudge to "View Your Taste"

**Cons:**
- Returning users with data need one extra click to see dashboard
- Requires navigation redesign

### Recommendation: Option B+

**Implementation:**
- Homepage is upload page (with a "splash mode" for first-time users)
- After first analysis, dashboard becomes accessible via sidebar
- Dashboard has a "Welcome back, here's what's new" variant
- Users with 5+ assets see dashboard as a tab, not a separate page

---

*This RFC represents the minimum viable refactor to transform MineMuse from a Prompt Tool into a Style Blueprint Platform. All new code should follow the proposed schema. Legacy code should be migrated incrementally per the phased plan.*
