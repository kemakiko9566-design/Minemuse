'use client'

import { useState, useCallback, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Cloud, Cpu, ImageIcon, Loader2, Upload as UploadIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useAnalysisStore } from '@/stores/analysis-store'
import { useSettingsStore } from '@/stores/settings-store'
import { useDnaStore } from '@/stores/dna-store'
import { useCostStore } from '@/stores/cost-store'
import { useTranslation } from '@/lib/i18n'
import { toast } from 'sonner'
import type { AnalysisTemplateType } from '@/types'

type Mode = 'local' | 'cloud'
type AnalyzeState = 'idle' | 'analyzing' | 'done'

const CLOUD_MODELS = [
  { value: 'gemini-2.0-flash', label: 'Gemini 2.0 Flash' },
  { value: 'gpt-4o-mini', label: 'GPT-4o Mini' },
  { value: 'claude-3-haiku', label: 'Claude 3 Haiku' },
]

export default function AnalyzePage() {
  const { t } = useTranslation()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [state, setState] = useState<AnalyzeState>('idle')
  const [mode, setMode] = useState<Mode>('cloud')
  const [model, setModel] = useState('gemini-2.0-flash')
  const [imageData, setImageData] = useState<string>('')
  const [result, setResult] = useState<string>('')
  const { visionApiKey } = useSettingsStore()
  const { setAnalyzing, setError, buildAnalysis } = useAnalysisStore()
  const { recordSnapshot } = useDnaStore()
  const { recordCost, totalCost } = useCostStore()

  const handleFile = useCallback(
    async (file: File) => {
      if (!file.type.startsWith('image/')) {
        toast.error(t('analyze.noFile'))
        return
      }

      // 读取为 base64
      const reader = new FileReader()
      reader.onload = () => {
        setImageData(reader.result as string)
      }
      reader.readAsDataURL(file)

      // 调用分析
      setState('analyzing')
      setAnalyzing(true)
      setError(null)

      try {
        let response: Response

        if (mode === 'local') {
          // Ollama 本地
          const base64 = await fileToBase64(file)
          response = await fetch('http://localhost:11434/api/generate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              model: 'llava',
              prompt: 'Describe this image focusing on visual style, colors, composition, mood, and design elements. Output concise JSON with: tags (5-8 style tags), colors (3-5 dominant hex), analysis (one paragraph).',
              images: [base64],
              stream: false,
            }),
          })
        } else {
          // 云端
          if (!visionApiKey) {
            toast.error(t('analyze.apiKeyRequired'))
            setState('idle')
            setAnalyzing(false)
            return
          }
          const base64 = await fileToBase64(file)
          response = await fetch('/api/vision/cloud', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              imageBase64: base64,
              apiKey: visionApiKey,
              model,
              prompt: 'Analyze this image. Return concise text describing visual style, 3-5 dominant colors (hex), and 5-8 style tags.',
              mimeType: file.type,
            }),
          })
        }

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`)
        }

        const data = await response.json()
        const text = data.analysis || data.response || ''

        if (mode === 'cloud' && data.cost !== undefined) {
          await recordCost(data.cost, data.usage, data.model)
        }

        setResult(text)

        // 构造分析记录并存入 db
        const { tags, colors } = parseLightweightAnalysis(text)
        const analysis = buildAnalysis({
          title: file.name.replace(/\.[^/.]+$/, ''),
          templateType: 'custom_analysis' as AnalysisTemplateType,
          rawAnalysis: text,
          tags,
          dominantColors: colors,
          styleTags: tags,
        })
        const { db } = await import('@/lib/db/schema')
        await db.analyses.add(analysis)

        // 记录 DNA 快照
        await recordSnapshot(analysis.id, file.name)

        setState('done')
        toast.success('Analysis complete')
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Unknown error'
        setError(msg)
        toast.error(msg)
        setState('idle')
      } finally {
        setAnalyzing(false)
      }
    },
    [mode, model, visionApiKey, t, setAnalyzing, setError, buildAnalysis, recordCost, recordSnapshot]
  )

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault()
      const file = e.dataTransfer.files[0]
      if (file) handleFile(file)
    },
    [handleFile]
  )

  const handlePaste = useCallback(
    async (e: React.ClipboardEvent) => {
      const items = e.clipboardData.items
      for (const item of items) {
        if (item.type.startsWith('image/')) {
          const file = item.getAsFile()
          if (file) {
            await handleFile(file)
            return
          }
        }
      }
    },
    [handleFile]
  )

  return (
    <div className="space-y-6" onPaste={handlePaste}>
      <div>
        <h1 className="text-3xl font-bold tracking-tight">{t('analyze.title')}</h1>
      </div>

      {/* 模式切换 */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex rounded-lg border p-0.5">
              <button
                onClick={() => setMode('local')}
                className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                  mode === 'local'
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <Cpu className="h-4 w-4" />
                {t('analyze.localMode')}
              </button>
              <button
                onClick={() => setMode('cloud')}
                className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                  mode === 'cloud'
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <Cloud className="h-4 w-4" />
                {t('analyze.cloudMode')}
              </button>
            </div>
            {mode === 'cloud' && (
              <select
                value={model}
                onChange={(e) => setModel(e.target.value)}
                className="h-9 rounded-md border border-input bg-background px-3 text-sm"
              >
                {CLOUD_MODELS.map((m) => (
                  <option key={m.value} value={m.value}>
                    {m.label}
                  </option>
                ))}
              </select>
            )}
            {totalCost > 0 && (
              <span className="text-xs text-muted-foreground">Total: ${totalCost.toFixed(5)}</span>
            )}
          </div>
        </CardContent>
      </Card>

      {/* 上传区域 */}
      <AnimatePresence mode="wait">
        {state === 'idle' && (
          <motion.div
            key="idle"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            <Card>
              <div
                onClick={() => fileInputRef.current?.click()}
                onDrop={handleDrop}
                onDragOver={(e) => e.preventDefault()}
                className="cursor-pointer p-16 text-center transition-colors hover:bg-muted/30"
              >
                <UploadIcon className="mx-auto h-12 w-12 text-muted-foreground" />
                <p className="mt-4 text-lg font-medium">{t('analyze.dropHere')}</p>
                <p className="mt-1 text-sm text-muted-foreground">{t('analyze.orClick')}</p>
                <p className="mt-2 text-xs text-muted-foreground">{t('analyze.pasteSupport')}</p>
              </div>
            </Card>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) handleFile(file)
              }}
            />
          </motion.div>
        )}

        {state === 'analyzing' && (
          <motion.div
            key="analyzing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center py-20"
          >
            <Loader2 className="h-10 w-10 animate-spin text-primary" />
            <p className="mt-4 font-medium">{t('analyze.analyzing')}</p>
          </motion.div>
        )}

        {state === 'done' && imageData && (
          <motion.div
            key="done"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid gap-6 lg:grid-cols-2"
          >
            <Card>
              <CardContent className="p-4">
                <img
                  src={imageData}
                  alt="Analyzed"
                  className="w-full rounded-lg"
                />
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ImageIcon className="h-4 w-4" />
                  {t('analyze.result')}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="max-h-[500px] overflow-y-auto whitespace-pre-wrap rounded-md bg-muted/30 p-4 text-sm">
                  {result}
                </div>
                <Button
                  variant="outline"
                  className="mt-4 w-full"
                  onClick={() => {
                    setState('idle')
                    setImageData('')
                    setResult('')
                  }}
                >
                  {t('analyze.start')}
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

async function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const result = reader.result as string
      resolve(result.split(',')[1] || result)
    }
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

// 轻量解析:从 LLM 返回中提取 tags 和 colors
function parseLightweightAnalysis(text: string): { tags: string[]; colors: string[] } {
  const tags: string[] = []
  const colors: string[] = []

  // 简单提取 hex 颜色
  const hexMatches = text.match(/#[0-9a-fA-F]{6}/g) || []
  colors.push(...hexMatches.slice(0, 5))

  // 简单提取 tags (从引号或列表中)
  const tagMatches = text.match(/["']([a-zA-Z\-_]+)["']/g) || []
  for (const m of tagMatches.slice(0, 8)) {
    const tag = m.replace(/["']/g, '').toLowerCase()
    if (tag.length > 2 && tag.length < 20) tags.push(tag)
  }

  return { tags, colors }
}
