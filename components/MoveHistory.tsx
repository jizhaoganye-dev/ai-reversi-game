'use client'

import { type Player, type Position } from '@/lib/game-engine'

interface MoveHistoryProps {
  history: Array<{ player: Player; position: Position; flipped: Position[] }>
}

function posToNotation(pos: Position): string {
  return `${'ABCDEFGH'[pos.col]}${pos.row + 1}`
}

export default function MoveHistory({ history }: MoveHistoryProps) {
  if (history.length === 0) {
    return (
      <div className="glass-card rounded-2xl p-5">
        <div className="text-xs text-gray-400 mb-2 uppercase tracking-wider">棋譜</div>
        <div className="text-sm text-gray-500 text-center py-4">
          ゲーム開始を待っています...
        </div>
      </div>
    )
  }

  return (
    <div className="glass-card rounded-2xl p-5">
      <div className="text-xs text-gray-400 mb-2 uppercase tracking-wider">
        棋譜 ({history.length}手)
      </div>
      <div className="max-h-48 overflow-y-auto space-y-1 pr-1">
        {history.map((move, i) => (
          <div
            key={i}
            className="flex items-center gap-2 text-xs py-1 px-2 rounded hover:bg-white/5 transition"
          >
            <span className="text-gray-500 w-6 text-right font-mono">{i + 1}.</span>
            <div
              className={`w-3 h-3 rounded-full ${
                move.player === 'black'
                  ? 'bg-gradient-to-br from-gray-600 to-black'
                  : 'bg-gradient-to-br from-white to-gray-300'
              }`}
            />
            <span className="font-mono text-gray-300">{posToNotation(move.position)}</span>
            <span className="text-gray-500">({move.flipped.length}枚返)</span>
          </div>
        ))}
      </div>
    </div>
  )
}
