'use client'

/**
 * MineMuse v2 Theme Provider
 * 轻量级主题管理,替代 next-themes (React 19 / Next.js 15 兼容)
 * - 监听 settings-store.theme 变化
 * - 自动处理 system 模式 (matchMedia)
 * - 在客户端 mount 前通过 inline script 提前应用避免闪烁
 */

import { useEffect } from 'react'
import { useSettingsStore } from '@/stores/settings-store'

const STORAGE_KEY = 'minemuse-theme'

/**
 * 读取当前应使用的实际主题 (light / dark)
 * 处理 'system' 情况
 */
function resolveTheme(theme: string): 'light' | 'dark' {
  if (theme === 'system') {
    if (typeof window === 'undefined') return 'light'
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  }
  return theme as 'light' | 'dark'
}

/**
 * 应用主题到 <html> 元素
 */
function applyTheme(theme: string) {
  if (typeof document === 'undefined') return
  const resolved = resolveTheme(theme)
  const root = document.documentElement
  root.classList.remove('light', 'dark')
  root.classList.add(resolved)
}

/**
 * 注入到 <head> 的早期脚本,避免主题闪烁
 * 必须同步执行,不能 defer/async
 */
export const themeInitScript = `
(function() {
  try {
    var stored = localStorage.getItem('${STORAGE_KEY}') || 'system';
    var resolved = stored;
    if (stored === 'system') {
      resolved = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    document.documentElement.classList.add(resolved);
  } catch (e) {}
})();
`

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const theme = useSettingsStore((s) => s.theme)

  // 应用主题 + 监听 system 变化
  useEffect(() => {
    applyTheme(theme)
    if (theme !== 'system') return
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const handler = () => applyTheme('system')
    mq.addEventListener('change', handler)
    return () => mq.removeEventListener('change', handler)
  }, [theme])

  return <>{children}</>
}
