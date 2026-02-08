# AI Reversi — 戦略ボードゲーム

<div align="center">

**Minimax + Alpha-Beta Pruning搭載のAI対戦リバーシ**

[![TypeScript](https://img.shields.io/badge/TypeScript-5.3-blue?logo=typescript)](https://www.typescriptlang.org/)
[![Next.js](https://img.shields.io/badge/Next.js-14-black?logo=next.js)](https://nextjs.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?logo=tailwindcss)](https://tailwindcss.com/)

</div>

## 概要

Minimax アルゴリズムと Alpha-Beta Pruning を実装したAI対戦リバーシ（オセロ）ゲームです。
3段階の難易度で、初心者から上級者まで楽しめます。

## 主要機能

| 機能 | 詳細 |
|------|------|
| AI対戦 | Minimax + α-β Pruning（最大6手先読み） |
| 3段階難易度 | 初級(Depth 1) / 中級(Depth 4) / 上級(Depth 6) |
| 位置評価 | コーナー制御・動的重み調整・安定石計算 |
| フェーズ適応 | 序盤→機動力重視、中盤→バランス、終盤→枚数重視 |
| アニメーション | 駒配置・反転アニメーション・有効手インジケーター |
| 棋譜記録 | 全手順の記録・表示 |
| 戦績記録 | 勝敗記録のlocalStorage永続化 |
| レスポンシブ | モバイル・タブレット・デスクトップ対応 |

## AI アルゴリズム

### Minimax + Alpha-Beta Pruning

```
minimax(board, depth, α, β, maximizing)
  if depth == 0 or no moves → evaluate(board)
  
  if maximizing:
    for each move:
      score = minimax(child, depth-1, α, β, false)
      α = max(α, score)
      if β ≤ α → break (prune)
    return maxScore
  else:
    for each move:
      score = minimax(child, depth-1, α, β, true)
      β = min(β, score)
      if β ≤ α → break (prune)
    return minScore
```

### 評価関数

1. **位置スコア** — コーナー=120点、辺=20点、X字=-40点
2. **機動力スコア** — 有効手の差（序盤重視）
3. **コーナー制御** — コーナー占有=+25点
4. **安定石** — 反転不能な石の数（終盤重視）
5. **動的重み調整** — コーナー占有時に隣接セルの重みを補正

### フェーズ別戦略

| フェーズ | 石数 | 戦略 |
|---------|------|------|
| 序盤 | < 20 | 位置×3 + 機動力×5 + コーナー×10 |
| 中盤 | 20-50 | 位置×2 + 機動力×3 + コーナー×10 + 安定性×5 |
| 終盤 | > 50 | 枚数×10 + コーナー×10 + 安定性×8 |

## 技術スタック

```
フレームワーク:   Next.js 14 (App Router)
言語:             TypeScript 5.3
スタイリング:     Tailwind CSS 3.4
AI:               Minimax + Alpha-Beta Pruning (純TypeScript)
状態管理:         React useState + useCallback
永続化:           localStorage
デプロイ:         Vercel
```

## プロジェクト構造

```
ai-reversi-game/
├── app/
│   ├── layout.tsx        # ルートレイアウト
│   ├── page.tsx          # メインゲームページ
│   └── globals.css       # アニメーション + グローバルスタイル
├── components/
│   ├── Board.tsx         # 8x8ボード + 駒表示 + 有効手
│   ├── ScorePanel.tsx    # スコア + ターン表示 + 結果
│   ├── GameControls.tsx  # 難易度選択 + リスタート + 戻す
│   └── MoveHistory.tsx   # 棋譜表示
├── lib/
│   ├── game-engine.ts    # ゲームロジック（ルール + 状態管理）
│   └── ai-engine.ts      # AIエンジン（Minimax + 評価関数）
├── package.json
├── tailwind.config.ts    # カスタムアニメーション定義
└── README.md
```

## ローカル開発

```bash
git clone https://github.com/jizhaoganye-dev/ai-reversi-game.git
cd ai-reversi-game
npm install
npm run dev
```

`http://localhost:3000` でプレイ可能です。

## 使用AIツール

- **Cursor** — AIコーディングアシスタント
- **Claude** — アーキテクチャ設計・アルゴリズム実装

## ライセンス

MIT License
