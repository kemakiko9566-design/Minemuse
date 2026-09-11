'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts'
import { Camera, Sparkles, TrendingUp, Palette as PaletteIcon, Tag, Save, Download } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useDnaStore } from '@/stores/dna-store'
import { useTranslation } from '@/lib/i18n'
import { useSettingsStore } from '@/stores/settings-store'
import { toast } from 'sonner'

export default function DnaPage() {
  const { t } = useTranslation()
  const {
    currentDna,
    snapshots,
    tagStats,
    colorStats,
    styleDistribution,
    loading,
    refresh,
    recordSnapshot,
    getRadarData,
    getEvolution,
    exportStylePack,
  } = useDnaStore()
  const { theme, setTheme, visionApiKey, setVisionApiKey, exportAll, clearAll } =
    useSettingsStore()
  const { locale, setLocale } = useTranslation()
  const [pathname, setPathname] = useState('')
  const [evolutionDays, setEvolutionDays] = useState(30)

  useEffect(() => {
    setPathname(window.location.pathname)
    refresh()
  }, [refresh])

  const radarData = getRadarData()
  const evolution = getEvolution(evolutionDays)

  const handleSnapshot = async () => {
    try {
      await recordSnapshot()
      toast.success(t('dna.snapshotNow') + ' ✓')
    } catch {
      toast.error(t('common.error'))
    }
  }

  const handleExportPack = async () => {
    const pack = await exportStylePack('My Style Pack', 'WZQ')
    if (pack) {
      const blob = new Blob([JSON.stringify(pack, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${pack.packName.replace(/\s+/g, '-')}-${Date.now()}.json`
      a.click()
      URL.revokeObjectURL(url)
      toast.success(t('dna.exported'))
    }
  }

  const handleExportAll = async () => {
    const data = await exportAll()
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `minemuse-export-${Date.now()}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleClearAll = async () => {
    if (confirm('Clear all data? This cannot be undone.')) {
      await clearAll()
      await refresh()
    }
  }

  // 进化曲线数据
  const evolutionChartData = evolution.snapshots.map((s) => ({
    time: new Date(s.generatedAt).toLocaleDateString(),
    minimalism: s.tasteProfile.minimalism,
    premium: s.tasteProfile.premium,
    glassmorphism: s.tasteProfile.glassmorphism,
    darkMode: s.tasteProfile.darkMode,
    cinematic: s.tasteProfile.cinematic,
  }))

  const totalAnalyses = currentDna?.totalAnalyses || 0
  const topBrand = currentDna?.topBrands[0]?.name || t('common.noData')

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{t('dna.title')}</h1>
          <p className="mt-1 text-muted-foreground">{t('dna.subtitle')}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={handleSnapshot}>
            <Camera className="mr-2 h-4 w-4" />
            {t('dna.snapshotNow')}
          </Button>
          <Button onClick={handleExportPack} disabled={!currentDna}>
            <Download className="mr-2 h-4 w-4" />
            {t('dna.exportPack')}
          </Button>
        </div>
      </div>

      {/* Top stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>{t('dna.totalAnalyses')}</CardDescription>
            <CardTitle className="text-3xl">{totalAnalyses}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>{t('dna.topBrand')}</CardDescription>
            <CardTitle className="text-3xl capitalize">{topBrand}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>{t('dna.snapshot')}</CardDescription>
            <CardTitle className="text-3xl">{snapshots.length}</CardTitle>
          </CardHeader>
        </Card>
      </div>

      {/* Radar + Distribution */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-4 w-4" />
              {t('dna.radarTitle')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {radarData.length > 0 && radarData.some((d) => d.score > 0) ? (
              <ResponsiveContainer width="100%" height={320}>
                <RadarChart data={radarData}>
                  <PolarGrid stroke="hsl(var(--border))" />
                  <PolarAngleAxis dataKey="dimension" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
                  <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} />
                  <Radar
                    name="DNA"
                    dataKey="score"
                    stroke="hsl(var(--primary))"
                    fill="hsl(var(--primary))"
                    fillOpacity={0.3}
                  />
                </RadarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-[320px] items-center justify-center text-sm text-muted-foreground">
                {t('dna.noData')}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              {t('dna.distributionTitle')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {styleDistribution.length > 0 ? (
              <div className="space-y-2">
                {styleDistribution.map((dim) => (
                  <div key={dim.name} className="space-y-1">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium">{dim.label}</span>
                      <span className="text-muted-foreground">{dim.score}</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-muted">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${dim.score}%` }}
                        transition={{ duration: 0.6, ease: 'easeOut' }}
                        className="h-full bg-primary"
                      />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex h-[320px] items-center justify-center text-sm text-muted-foreground">
                {t('dna.noData')}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Evolution */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <div>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              {t('dna.evolutionTitle', { days: evolutionDays })}
            </CardTitle>
          </div>
          <div className="flex gap-1">
            {[7, 30, 90].map((d) => (
              <Button
                key={d}
                size="sm"
                variant={evolutionDays === d ? 'default' : 'outline'}
                onClick={() => setEvolutionDays(d)}
              >
                {d}d
              </Button>
            ))}
          </div>
        </CardHeader>
        <CardContent>
          {evolutionChartData.length >= 2 ? (
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={evolutionChartData}>
                <CartesianGrid stroke="hsl(var(--border))" strokeDasharray="3 3" />
                <XAxis dataKey="time" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--popover))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '0.5rem',
                  }}
                />
                <Line type="monotone" dataKey="minimalism" stroke="#5B5BD6" strokeWidth={2} dot={{ r: 3 }} />
                <Line type="monotone" dataKey="premium" stroke="#FF6B6B" strokeWidth={2} dot={{ r: 3 }} />
                <Line type="monotone" dataKey="glassmorphism" stroke="#10b981" strokeWidth={2} dot={{ r: 3 }} />
                <Line type="monotone" dataKey="cinematic" stroke="#f59e0b" strokeWidth={2} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex h-[280px] items-center justify-center text-sm text-muted-foreground">
              {t('dna.noEvolution')}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Tags + Colors */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Tag className="h-4 w-4" />
              {t('dna.tagsTitle')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {tagStats.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {tagStats.slice(0, 30).map((tag) => (
                  <Badge key={tag.name} variant="secondary">
                    {tag.name} <span className="ml-1 text-muted-foreground">{tag.count}</span>
                  </Badge>
                ))}
              </div>
            ) : (
              <div className="flex h-32 items-center justify-center text-sm text-muted-foreground">
                {t('dna.noData')}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PaletteIcon className="h-4 w-4" />
              {t('dna.colorsTitle')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {colorStats.length > 0 ? (
              <div className="grid grid-cols-5 gap-2 sm:grid-cols-7">
                {colorStats.slice(0, 14).map((c) => (
                  <div
                    key={c.hex}
                    className="group relative"
                    title={`${c.hex} (${c.count})`}
                  >
                    <div
                      className="aspect-square rounded-lg border border-border shadow-sm transition-transform group-hover:scale-110"
                      style={{ backgroundColor: c.hex }}
                    />
                    <div className="mt-1 text-center text-[10px] text-muted-foreground">{c.count}</div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex h-32 items-center justify-center text-sm text-muted-foreground">
                {t('dna.noData')}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Settings (inline) */}
      <Card>
        <CardHeader>
          <CardTitle>{t('settings.title')}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <p className="mb-2 text-sm font-medium">{t('settings.language')}</p>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant={locale === 'zh-CN' ? 'default' : 'outline'}
                onClick={() => setLocale('zh-CN')}
              >
                {t('settings.chinese')}
              </Button>
              <Button
                size="sm"
                variant={locale === 'en-US' ? 'default' : 'outline'}
                onClick={() => setLocale('en-US')}
              >
                {t('settings.english')}
              </Button>
            </div>
          </div>

          <div>
            <p className="mb-2 text-sm font-medium">{t('common.theme')}</p>
            <div className="flex gap-2">
              {(['light', 'dark', 'system'] as const).map((th) => (
                <Button
                  key={th}
                  size="sm"
                  variant={theme === th ? 'default' : 'outline'}
                  onClick={() => setTheme(th)}
                >
                  {th}
                </Button>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-2 text-sm font-medium">{t('settings.apiKey')}</p>
            <p className="mb-2 text-xs text-muted-foreground">{t('settings.apiKeyDesc')}</p>
            <input
              type="password"
              value={visionApiKey}
              onChange={(e) => setVisionApiKey(e.target.value)}
              placeholder={t('analyze.apiKeyPlaceholder')}
              className="h-9 w-full max-w-md rounded-md border border-input bg-background px-3 text-sm shadow-sm"
            />
          </div>

          <div className="flex flex-wrap gap-2 border-t pt-4">
            <Button size="sm" variant="outline" onClick={handleExportAll}>
              <Save className="mr-2 h-4 w-4" />
              {t('settings.export')}
            </Button>
            <Button size="sm" variant="destructive" onClick={handleClearAll}>
              {t('settings.clear')}
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="text-center text-xs text-muted-foreground">
        {pathname}
      </div>
    </div>
  )
}
