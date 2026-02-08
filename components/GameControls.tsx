'use client'

import { type Difficulty } from '@/lib/game-engine'

interface GameControlsProps {
  difficulty: Difficulty
  onDifficultyChange: (d: Difficulty) => void
  onRestart: () => void
  onUndo: () => void
  canUndo: boolean
  isAIThinking: boolean
}

const DIFFICULTIES: { value: Difficulty; label: string; desc: string; color: string }[] = [
  { value: 'easy', label: '初級', desc: 'Depth 1', color: 'text-green-400 border-green-400/30 bg-green-400/10' },
  { value: 'medium', label: '中級', desc: 'Depth 4', color: 'text-yellow-400 border-yellow-400/30 bg-yellow-400/10' },
  { value: 'hard', label: '上級', desc: 'Depth 6', color: 'text-red-400 border-red-400/30 bg-red-400/10' },
]

export default function GameControls({
  difficulty,
  onDifficultyChange,
  onRestart,
  onUndo,
  canUndo,
  isAIThinking,
}: GameControlsProps) {
  return (
    <div className="glass-card rounded-2xl p-5 space-y-4">
      {/* Difficulty selector */}
      <div>
        <div className="text-xs text-gray-400 mb-2 uppercase tracking-wider">難易度</div>
        <div className="grid grid-cols-3 gap-2">
          {DIFFICULTIES.map((d) => (
            <button
              key={d.value}
              onClick={() => onDifficultyChange(d.value)}
              disabled={isAIThinking}
              className={`
                py-2 px-3 rounded-lg text-center border transition-all duration-200
                ${difficulty === d.value
                  ? d.color + ' font-semibold'
                  : 'border-gray-600/30 text-gray-500 hover:text-gray-300 hover:border-gray-500/50'}
                disabled:opacity-50
              `}
            >
              <div className="text-sm">{d.label}</div>
              <div className="text-[10px] opacity-60">{d.desc}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Action buttons */}
      <div className="flex gap-2">
        <button
          onClick={onRestart}
          disabled={isAIThinking}
          className="flex-1 py-2.5 px-4 bg-emerald-600/80 hover:bg-emerald-600 text-white rounded-lg text-sm font-medium transition-all disabled:opacity-50"
        >
          新しいゲーム
        </button>
        <button
          onClick={onUndo}
          disabled={!canUndo || isAIThinking}
          className="py-2.5 px-4 bg-gray-600/50 hover:bg-gray-600/80 text-gray-300 rounded-lg text-sm transition-all disabled:opacity-30"
        >
          ↩ 戻す
        </button>
      </div>

      {/* Algorithm info */}
      <div className="border-t border-gray-700/50 pt-3">
        <div className="text-xs text-gray-500 space-y-1">
          <div className="flex justify-between">
            <span>アルゴリズム</span>
            <span className="text-gray-400">Minimax + α-β Pruning</span>
          </div>
          <div className="flex justify-between">
            <span>探索深度</span>
            <span className="text-gray-400">
              {difficulty === 'easy' ? '1' : difficulty === 'medium' ? '4' : '6'} 手先読み
            </span>
          </div>
          <div className="flex justify-between">
            <span>評価関数</span>
            <span className="text-gray-400">
              {difficulty === 'hard' ? '位置+機動力+安定性' : '位置+機動力'}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
