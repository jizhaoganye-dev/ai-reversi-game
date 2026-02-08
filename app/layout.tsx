import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'AI Reversi — 戦略ボードゲーム',
  description: 'Minimax + Alpha-Beta Pruning搭載のAI対戦リバーシ。3段階の難易度で挑戦。',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja">
      <body className="text-white antialiased">{children}</body>
    </html>
  )
}
