'use client'

import { type Position, type CellState, type Player } from '@/lib/game-engine'

interface BoardProps {
  board: CellState[][]
  validMoves: Position[]
  lastMove: Position | null
  flippedCells: Position[]
  currentPlayer: Player
  isAIThinking: boolean
  onCellClick: (row: number, col: number) => void
}

export default function Board({
  board,
  validMoves,
  lastMove,
  flippedCells,
  currentPlayer,
  isAIThinking,
  onCellClick,
}: BoardProps) {
  const isValidMove = (row: number, col: number) =>
    validMoves.some((m) => m.row === row && m.col === col)

  const isLastMove = (row: number, col: number) =>
    lastMove?.row === row && lastMove?.col === col

  const isFlipped = (row: number, col: number) =>
    flippedCells.some((c) => c.row === row && c.col === col)

  return (
    <div className="relative">
      {/* Board frame */}
      <div className="bg-board-border p-3 rounded-2xl shadow-2xl">
        {/* Column labels */}
        <div className="flex mb-1 pl-8">
          {['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'].map((l) => (
            <div key={l} className="flex-1 text-center text-xs text-emerald-300/60 font-mono">
              {l}
            </div>
          ))}
        </div>

        <div className="flex">
          {/* Row labels */}
          <div className="flex flex-col mr-1 justify-around">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
              <div key={n} className="text-xs text-emerald-300/60 font-mono w-6 text-center">
                {n}
              </div>
            ))}
          </div>

          {/* Board grid */}
          <div className="grid grid-cols-8 gap-[2px] bg-board-border">
            {board.map((row, r) =>
              row.map((cell, c) => (
                <button
                  key={`${r}-${c}`}
                  onClick={() => onCellClick(r, c)}
                  disabled={isAIThinking || !isValidMove(r, c)}
                  className={`
                    w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16
                    relative flex items-center justify-center
                    transition-all duration-200
                    ${(r + c) % 2 === 0 ? 'bg-board-dark' : 'bg-board-light'}
                    ${isValidMove(r, c) && !isAIThinking ? 'cursor-pointer hover:brightness-125 valid-move-indicator' : ''}
                    ${isLastMove(r, c) ? 'ring-2 ring-yellow-400/60 ring-inset' : ''}
                  `}
                >
                  {cell && (
                    <div
                      className={`
                        w-[75%] h-[75%] rounded-full
                        transition-all duration-300
                        ${cell === 'black'
                          ? 'bg-gradient-to-br from-gray-700 via-gray-900 to-black shadow-lg shadow-black/50'
                          : 'bg-gradient-to-br from-white via-gray-100 to-gray-300 shadow-lg shadow-white/30'}
                        ${isLastMove(r, c) ? 'piece-place' : ''}
                        ${isFlipped(r, c) ? 'piece-flip' : ''}
                      `}
                    >
                      {/* Piece shine effect */}
                      <div
                        className={`
                          absolute top-[15%] left-[20%] w-[30%] h-[20%] rounded-full
                          ${cell === 'black' ? 'bg-gray-600/30' : 'bg-white/60'}
                        `}
                      />
                    </div>
                  )}
                </button>
              )),
            )}
          </div>
        </div>
      </div>

      {/* AI thinking overlay */}
      {isAIThinking && (
        <div className="absolute inset-0 bg-black/20 rounded-2xl flex items-center justify-center backdrop-blur-[1px]">
          <div className="glass-card px-6 py-3 rounded-full">
            <span className="text-emerald-300 text-sm font-medium">
              AI思考中
              <span className="thinking-dots ml-1">
                <span>.</span><span>.</span><span>.</span>
              </span>
            </span>
          </div>
        </div>
      )}
    </div>
  )
}
