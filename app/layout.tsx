import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: '台灣電商選品分析工具',
  description: '象限報告產生器 — 幫助廣告操盤手快速產出選品分析報告',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-Hant" className="h-full">
      <body className="min-h-full flex flex-col bg-gray-50">{children}</body>
    </html>
  )
}
