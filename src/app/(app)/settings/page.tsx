'use client'

import Link from 'next/link'
import { useSettingsStore } from '@/stores/settings-store'
import { useTranslation } from '@/lib/i18n'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'

/**
 * MineMuse v2 Settings Page
 * 全局设置 (主题 / API Key / 数据管理)
 */
export default function SettingsPage() {
  const { t } = useTranslation()
  const {
    theme,
    setTheme,
    visionApiKey,
    setVisionApiKey,
    exportAll,
    clearAll,
  } = useSettingsStore()

  const handleExport = async () => {
    const data = await exportAll()
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `minemuse-export-${new Date().toISOString().split('T')[0]}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleClear = async () => {
    if (confirm('确认清空所有数据?此操作不可撤销。')) {
      await clearAll()
      window.location.reload()
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">{t('settings.title')}</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          个性化你的 MineMuse 体验
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>外观</CardTitle>
          <CardDescription>主题模式</CardDescription>
        </CardHeader>
        <CardContent className="flex gap-2">
          {(['light', 'dark', 'system'] as const).map((th) => (
            <Button
              key={th}
              variant={theme === th ? 'default' : 'outline'}
              size="sm"
              onClick={() => setTheme(th)}
            >
              {th}
            </Button>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>云端视觉 API</CardTitle>
          <CardDescription>
            用于云端图片分析。本地存储 (W2 将加密)。
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          <Label htmlFor="api-key">API Key</Label>
          <Input
            id="api-key"
            type="password"
            placeholder="输入你的 Gemini / OpenAI / Claude API Key"
            value={visionApiKey}
            onChange={(e) => setVisionApiKey(e.target.value)}
          />
          <p className="text-xs text-muted-foreground">
            你的 Key 只存储在本地浏览器,不会上传到任何服务器。
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>数据管理</CardTitle>
          <CardDescription>导出 / 清空本地数据</CardDescription>
        </CardHeader>
        <CardContent className="flex gap-2">
          <Button variant="outline" onClick={handleExport}>
            导出全部
          </Button>
          <Button variant="destructive" onClick={handleClear}>
            清空全部
          </Button>
        </CardContent>
      </Card>

      <Separator />

      <div className="text-xs text-muted-foreground">
        <Link href="/dna" className="hover:underline">
          ← 返回 DNA Dashboard
        </Link>
      </div>
    </div>
  )
}
