// =============================================================================
// AI Engine — Minimax with Alpha-Beta Pruning
// =============================================================================
// Three difficulty levels:
//   Easy   — depth 1, random bias
//   Medium — depth 4, basic heuristic
//   Hard   — depth 6, positional + mobility + stability heuristic
// =============================================================================

import {
  type Board,
  type Player,
  type Position,
  type Difficulty,
  getValidMoves,
  makeMove,
  countPieces,
  cloneBoard,
} from './game-engine'

// ---------------------------------------------------------------------------
// Positional weight matrix (corner control strategy)
// ---------------------------------------------------------------------------
const POSITION_WEIGHTS = [
  [120, -20,  20,   5,   5,  20, -20, 120],
  [-20, -40,  -5,  -5,  -5,  -5, -40, -20],
  [ 20,  -5,  15,   3,   3,  15,  -5,  20],
  [  5,  -5,   3,   3,   3,   3,  -5,   5],
  [  5,  -5,   3,   3,   3,   3,  -5,   5],
  [ 20,  -5,  15,   3,   3,  15,  -5,  20],
  [-20, -40,  -5,  -5,  -5,  -5, -40, -20],
  [120, -20,  20,   5,   5,  20, -20, 120],
]

// ---------------------------------------------------------------------------
// Dynamic weight adjustment near corners
// ---------------------------------------------------------------------------
function getAdjustedWeights(board: Board): number[][] {
  const w = POSITION_WEIGHTS.map((row) => [...row])
  const corners: [number, number][] = [[0, 0], [0, 7], [7, 0], [7, 7]]
  const adjacents: Record<string, [number, number][]> = {
    '0,0': [[0, 1], [1, 0], [1, 1]],
    '0,7': [[0, 6], [1, 7], [1, 6]],
    '7,0': [[6, 0], [7, 1], [6, 1]],
    '7,7': [[6, 7], [7, 6], [6, 6]],
  }

  for (const [cr, cc] of corners) {
    if (board[cr][cc] !== null) {
      // Corner is occupied — adjacent cells become valuable
      const adj = adjacents[`${cr},${cc}`]
      for (const [ar, ac] of adj) {
        w[ar][ac] = Math.abs(w[ar][ac])
      }
    }
  }
  return w
}

// ---------------------------------------------------------------------------
// Stability: count pieces that can never be flipped
// ---------------------------------------------------------------------------
function countStablePieces(board: Board, player: Player): number {
  let stable = 0
  const corners: [number, number][] = [[0, 0], [0, 7], [7, 0], [7, 7]]

  for (const [cr, cc] of corners) {
    if (board[cr][cc] === player) {
      stable++
      // Extend along edges from corner
      for (const [dr, dc] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
        let r = cr + dr
        let c = cc + dc
        while (r >= 0 && r < 8 && c >= 0 && c < 8 && board[r][c] === player) {
          stable++
          r += dr
          c += dc
        }
      }
    }
  }
  return stable
}

// ---------------------------------------------------------------------------
// Evaluation function
// ---------------------------------------------------------------------------
function evaluate(board: Board, aiPlayer: Player): number {
  const opp = aiPlayer === 'black' ? 'white' : 'black'
  const pieces = countPieces(board)
  const totalPieces = pieces.black + pieces.white

  // --- Piece count ---
  const pieceScore = (pieces[aiPlayer] - pieces[opp])

  // --- Positional score ---
  const weights = getAdjustedWeights(board)
  let positionalScore = 0
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      if (board[r][c] === aiPlayer) positionalScore += weights[r][c]
      else if (board[r][c] === opp) positionalScore -= weights[r][c]
    }
  }

  // --- Mobility (number of valid moves) ---
  const aiMobility = getValidMoves(board, aiPlayer).length
  const oppMobility = getValidMoves(board, opp).length
  const mobilityScore = aiMobility - oppMobility

  // --- Corner control ---
  const corners: [number, number][] = [[0, 0], [0, 7], [7, 0], [7, 7]]
  let cornerScore = 0
  for (const [r, c] of corners) {
    if (board[r][c] === aiPlayer) cornerScore += 25
    else if (board[r][c] === opp) cornerScore -= 25
  }

  // --- Stability ---
  const stabilityScore = countStablePieces(board, aiPlayer) - countStablePieces(board, opp)

  // --- Phase-dependent weighting ---
  if (totalPieces < 20) {
    // Early game: prioritize mobility and position
    return positionalScore * 3 + mobilityScore * 5 + cornerScore * 10
  } else if (totalPieces < 50) {
    // Mid game: balanced strategy
    return positionalScore * 2 + mobilityScore * 3 + cornerScore * 10 + stabilityScore * 5
  } else {
    // End game: piece count dominates
    return pieceScore * 10 + cornerScore * 10 + stabilityScore * 8
  }
}

// ---------------------------------------------------------------------------
// Minimax with Alpha-Beta Pruning
// ---------------------------------------------------------------------------
function minimax(
  board: Board,
  depth: number,
  alpha: number,
  beta: number,
  maximizing: boolean,
  aiPlayer: Player,
): number {
  const currentPlayer = maximizing ? aiPlayer : (aiPlayer === 'black' ? 'white' : 'black')
  const moves = getValidMoves(board, currentPlayer)

  if (depth === 0 || moves.length === 0) {
    return evaluate(board, aiPlayer)
  }

  if (maximizing) {
    let maxEval = -Infinity
    for (const move of moves) {
      const { newBoard } = makeMove(board, move.row, move.col, currentPlayer)
      const evalScore = minimax(newBoard, depth - 1, alpha, beta, false, aiPlayer)
      maxEval = Math.max(maxEval, evalScore)
      alpha = Math.max(alpha, evalScore)
      if (beta <= alpha) break // Prune
    }
    return maxEval
  } else {
    let minEval = Infinity
    for (const move of moves) {
      const { newBoard } = makeMove(board, move.row, move.col, currentPlayer)
      const evalScore = minimax(newBoard, depth - 1, alpha, beta, true, aiPlayer)
      minEval = Math.min(minEval, evalScore)
      beta = Math.min(beta, evalScore)
      if (beta <= alpha) break // Prune
    }
    return minEval
  }
}

// ---------------------------------------------------------------------------
// Public: Get AI move
// ---------------------------------------------------------------------------
export function getAIMove(
  board: Board,
  aiPlayer: Player,
  difficulty: Difficulty,
): Position | null {
  const moves = getValidMoves(board, aiPlayer)
  if (moves.length === 0) return null

  const depth = difficulty === 'easy' ? 1 : difficulty === 'medium' ? 4 : 6

  if (difficulty === 'easy') {
    // Easy: mostly random with slight positional bias
    if (Math.random() < 0.6) {
      return moves[Math.floor(Math.random() * moves.length)]
    }
  }

  let bestMove = moves[0]
  let bestScore = -Infinity

  for (const move of moves) {
    const { newBoard } = makeMove(board, move.row, move.col, aiPlayer)
    const score = minimax(newBoard, depth - 1, -Infinity, Infinity, false, aiPlayer)

    // Add slight randomness for Medium to prevent perfect play
    const noise = difficulty === 'medium' ? (Math.random() - 0.5) * 5 : 0

    if (score + noise > bestScore) {
      bestScore = score + noise
      bestMove = move
    }
  }

  return bestMove
}

// ---------------------------------------------------------------------------
// AI thinking statistics (for UI display)
// ---------------------------------------------------------------------------
export function getAIStats(
  board: Board,
  aiPlayer: Player,
  difficulty: Difficulty,
): { evaluatedNodes: number; bestScore: number } {
  const moves = getValidMoves(board, aiPlayer)
  const depth = difficulty === 'easy' ? 1 : difficulty === 'medium' ? 4 : 6
  let evaluatedNodes = 0

  function countingMinimax(
    b: Board,
    d: number,
    alpha: number,
    beta: number,
    max: boolean,
    ai: Player,
  ): number {
    evaluatedNodes++
    const cp = max ? ai : (ai === 'black' ? 'white' : 'black')
    const m = getValidMoves(b, cp)
    if (d === 0 || m.length === 0) return evaluate(b, ai)
    if (max) {
      let v = -Infinity
      for (const mv of m) {
        const { newBoard } = makeMove(b, mv.row, mv.col, cp)
        v = Math.max(v, countingMinimax(newBoard, d - 1, alpha, beta, false, ai))
        alpha = Math.max(alpha, v)
        if (beta <= alpha) break
      }
      return v
    } else {
      let v = Infinity
      for (const mv of m) {
        const { newBoard } = makeMove(b, mv.row, mv.col, cp)
        v = Math.min(v, countingMinimax(newBoard, d - 1, alpha, beta, true, ai))
        beta = Math.min(beta, v)
        if (beta <= alpha) break
      }
      return v
    }
  }

  let bestScore = -Infinity
  for (const move of moves) {
    const { newBoard } = makeMove(board, move.row, move.col, aiPlayer)
    const s = countingMinimax(newBoard, depth - 1, -Infinity, Infinity, false, aiPlayer)
    bestScore = Math.max(bestScore, s)
  }

  return { evaluatedNodes, bestScore }
}
