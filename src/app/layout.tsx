import type { Metadata, Viewport } from 'next'
import './globals.css'
import { themeInitScript } from '@/lib/theme/theme-provider'

export const metadata: Metadata = {
  title: 'MineMuse - 你的私人审美教练',
  description: 'AI 教你审美,让你能复用风格的个人 AI 引擎',
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#0a0a0a' },
  ],
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <head>
        {/* 主题初始化脚本 - 必须在所有内容之前同步执行,避免闪烁 */}
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-screen bg-background font-sans antialiased">
        {children}
      </body>
    </html>
  )
}
