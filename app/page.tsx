'use client'

import { useState, useCallback, useEffect, useRef } from 'react'
import {
  type GameState,
  type Difficulty,
  createInitialGameState,
  applyMove,
  getValidMoves,
} from '@/lib/game-engine'
import { getAIMove } from '@/lib/ai-engine'
import Board from '@/components/Board'
import ScorePanel from '@/components/ScorePanel'
import GameControls from '@/components/GameControls'
import MoveHistory from '@/components/MoveHistory'

export default function Home() {
  const [gameState, setGameState] = useState<GameState>(createInitialGameState)
  const [difficulty, setDifficulty] = useState<Difficulty>('medium')
  const [isAIThinking, setIsAIThinking] = useState(false)
  const [stateHistory, setStateHistory] = useState<GameState[]>([])
  const [stats, setStats] = useState({ wins: 0, losses: 0, draws: 0 })
  const aiTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  // Load stats from localStorage
  useEffect(() => {
    if (typeof window === 'undefined') return
    try {
      const saved = localStorage.getItem('reversi_stats')
      if (saved) setStats(JSON.parse(saved))
    } catch { /* ignore */ }
  }, [])

  // Save stats
  const saveStats = useCallback((newStats: typeof stats) => {
    setStats(newStats)
    if (typeof window !== 'undefined') {
      localStorage.setItem('reversi_stats', JSON.stringify(newStats))
    }
  }, [])

  // AI move handler
  const doAIMove = useCallback(
    (state: GameState) => {
      if (state.isGameOver || state.currentPlayer !== 'white') return

      setIsAIThinking(true)

      // Simulate thinking delay for UX
      const delay = difficulty === 'easy' ? 500 : difficulty === 'medium' ? 800 : 1200

      aiTimeoutRef.current = setTimeout(() => {
        const move = getAIMove(state.board, 'white', difficulty)
        if (move) {
          const newState = applyMove(state, move.row, move.col)
          setGameState(newState)
          setStateHistory((prev) => [...prev, state])

          // Check if game ended
          if (newState.isGameOver) {
            const ns = { ...stats }
            if (newState.winner === 'black') ns.wins++
            else if (newState.winner === 'white') ns.losses++
            else ns.draws++
            saveStats(ns)
          }

          // If it's still AI's turn (player was skipped), continue
          if (!newState.isGameOver && newState.currentPlayer === 'white') {
            setTimeout(() => doAIMove(newState), 300)
          } else {
            setIsAIThinking(false)
          }
        } else {
          setIsAIThinking(false)
        }
      }, delay)
    },
    [difficulty, stats, saveStats],
  )

  // Trigger AI move when it's AI's turn
  useEffect(() => {
    if (gameState.currentPlayer === 'white' && !gameState.isGameOver && !isAIThinking) {
      doAIMove(gameState)
    }
  }, [gameState.currentPlayer, gameState.isGameOver]) // eslint-disable-line react-hooks/exhaustive-deps

  // Player move handler
  const handleCellClick = useCallback(
    (row: number, col: number) => {
      if (isAIThinking || gameState.currentPlayer !== 'black' || gameState.isGameOver) return

      const isValid = gameState.validMoves.some((m) => m.row === row && m.col === col)
      if (!isValid) return

      setStateHistory((prev) => [...prev, gameState])
      const newState = applyMove(gameState, row, col)
      setGameState(newState)

      // Check if game ended on player's move
      if (newState.isGameOver) {
        const ns = { ...stats }
        if (newState.winner === 'black') ns.wins++
        else if (newState.winner === 'white') ns.losses++
        else ns.draws++
        saveStats(ns)
      }
    },
    [gameState, isAIThinking, stats, saveStats],
  )

  // Restart game
  const handleRestart = useCallback(() => {
    if (aiTimeoutRef.current) clearTimeout(aiTimeoutRef.current)
    setIsAIThinking(false)
    setGameState(createInitialGameState())
    setStateHistory([])
  }, [])

  // Change difficulty (restarts game)
  const handleDifficultyChange = useCallback(
    (d: Difficulty) => {
      setDifficulty(d)
      if (aiTimeoutRef.current) clearTimeout(aiTimeoutRef.current)
      setIsAIThinking(false)
      setGameState(createInitialGameState())
      setStateHistory([])
    },
    [],
  )

  // Undo (undo both player's and AI's move)
  const handleUndo = useCallback(() => {
    if (stateHistory.length < 2) return
    if (aiTimeoutRef.current) clearTimeout(aiTimeoutRef.current)
    setIsAIThinking(false)
    // Go back 2 states (player move + AI move)
    const prevState = stateHistory[stateHistory.length - 2]
    setGameState(prevState)
    setStateHistory((prev) => prev.slice(0, -2))
  }, [stateHistory])

  return (
    <main className="min-h-screen py-6 px-4">
      {/* Header */}
      <div className="max-w-5xl mx-auto mb-6">
        <div className="text-center">
          <h1 className="text-3xl sm:text-4xl font-bold bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">
            AI Reversi
          </h1>
          <p className="text-gray-400 text-sm mt-1">
            Minimax + Alpha-Beta Pruning — 戦略ボードゲーム
          </p>
        </div>
      </div>

      {/* Main content */}
      <div className="max-w-5xl mx-auto flex flex-col lg:flex-row gap-6 items-start justify-center">
        {/* Left panel */}
        <div className="w-full lg:w-auto flex flex-col gap-4 order-2 lg:order-1">
          <ScorePanel
            scores={gameState.scores}
            currentPlayer={gameState.currentPlayer}
            isGameOver={gameState.isGameOver}
            winner={gameState.winner}
            moveCount={gameState.moveHistory.length}
          />
          <GameControls
            difficulty={difficulty}
            onDifficultyChange={handleDifficultyChange}
            onRestart={handleRestart}
            onUndo={handleUndo}
            canUndo={stateHistory.length >= 2 && !gameState.isGameOver}
            isAIThinking={isAIThinking}
          />

          {/* Stats */}
          <div className="glass-card rounded-2xl p-5">
            <div className="text-xs text-gray-400 mb-2 uppercase tracking-wider">戦績</div>
            <div className="grid grid-cols-3 gap-3 text-center">
              <div>
                <div className="text-xl font-bold text-emerald-400">{stats.wins}</div>
                <div className="text-[10px] text-gray-500">勝ち</div>
              </div>
              <div>
                <div className="text-xl font-bold text-gray-400">{stats.draws}</div>
                <div className="text-[10px] text-gray-500">引分</div>
              </div>
              <div>
                <div className="text-xl font-bold text-red-400">{stats.losses}</div>
                <div className="text-[10px] text-gray-500">負け</div>
              </div>
            </div>
          </div>
        </div>

        {/* Board (center) */}
        <div className="order-1 lg:order-2">
          <Board
            board={gameState.board}
            validMoves={gameState.validMoves}
            lastMove={gameState.lastMove}
            flippedCells={gameState.flippedCells}
            currentPlayer={gameState.currentPlayer}
            isAIThinking={isAIThinking}
            onCellClick={handleCellClick}
          />
        </div>

        {/* Right panel */}
        <div className="w-full lg:w-56 order-3">
          <MoveHistory history={gameState.moveHistory} />

          {/* Tech info */}
          <div className="glass-card rounded-2xl p-5 mt-4">
            <div className="text-xs text-gray-400 mb-2 uppercase tracking-wider">テクノロジー</div>
            <div className="flex flex-wrap gap-1.5">
              {['Next.js 14', 'TypeScript', 'Tailwind CSS', 'Minimax', 'α-β Pruning'].map((tag) => (
                <span
                  key={tag}
                  className="text-[10px] px-2 py-1 rounded-full bg-gray-700/50 text-gray-400 border border-gray-600/30"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="text-center mt-8 text-xs text-gray-600">
        Built with Next.js + TypeScript + Cursor/Claude
      </div>
    </main>
  )
}
