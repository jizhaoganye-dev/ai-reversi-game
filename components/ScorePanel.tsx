'use client'

import { type Player } from '@/lib/game-engine'

interface ScorePanelProps {
  scores: { black: number; white: number }
  currentPlayer: Player
  isGameOver: boolean
  winner: Player | 'draw' | null
  moveCount: number
}

export default function ScorePanel({
  scores,
  currentPlayer,
  isGameOver,
  winner,
  moveCount,
}: ScorePanelProps) {
  return (
    <div className="glass-card rounded-2xl p-5 space-y-4">
      {/* Score display */}
      <div className="flex items-center justify-between gap-4">
        {/* Black */}
        <div
          className={`flex-1 text-center p-3 rounded-xl transition-all duration-300 ${
            !isGameOver && currentPlayer === 'black'
              ? 'bg-gray-800 ring-2 ring-emerald-400/50 shadow-lg shadow-emerald-400/20'
              : 'bg-gray-800/50'
          }`}
        >
          <div className="flex items-center justify-center gap-2 mb-1">
            <div className="w-5 h-5 rounded-full bg-gradient-to-br from-gray-600 to-black shadow-md" />
            <span className="text-sm text-gray-300">あなた</span>
          </div>
          <div className="text-3xl font-bold tabular-nums">{scores.black}</div>
        </div>

        {/* VS */}
        <div className="text-gray-500 text-sm font-bold">VS</div>

        {/* White (AI) */}
        <div
          className={`flex-1 text-center p-3 rounded-xl transition-all duration-300 ${
            !isGameOver && currentPlayer === 'white'
              ? 'bg-gray-800 ring-2 ring-blue-400/50 shadow-lg shadow-blue-400/20'
              : 'bg-gray-800/50'
          }`}
        >
          <div className="flex items-center justify-center gap-2 mb-1">
            <div className="w-5 h-5 rounded-full bg-gradient-to-br from-white to-gray-300 shadow-md" />
            <span className="text-sm text-gray-300">AI</span>
          </div>
          <div className="text-3xl font-bold tabular-nums">{scores.white}</div>
        </div>
      </div>

      {/* Progress bar */}
      <div className="h-2 bg-gray-700 rounded-full overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-gray-400 to-emerald-400 transition-all duration-500"
          style={{
            width: `${scores.black + scores.white > 0 ? (scores.black / (scores.black + scores.white)) * 100 : 50}%`,
          }}
        />
      </div>

      {/* Status */}
      <div className="text-center">
        {isGameOver ? (
          <div className="animate-slide-up">
            <div className="text-lg font-bold mb-1">
              {winner === 'black' && '🎉 あなたの勝利！'}
              {winner === 'white' && '🤖 AIの勝利'}
              {winner === 'draw' && '🤝 引き分け'}
            </div>
            <div className="text-xs text-gray-400">
              {scores.black} - {scores.white} ({moveCount}手)
            </div>
          </div>
        ) : (
          <div className="text-sm text-gray-400">
            {currentPlayer === 'black' ? (
              <span>あなたのターン <span className="text-emerald-400">(黒)</span></span>
            ) : (
              <span>AIのターン <span className="text-blue-400">(白)</span></span>
            )}
            <span className="ml-2 text-xs">— {moveCount}手目</span>
          </div>
        )}
      </div>
    </div>
  )
}
