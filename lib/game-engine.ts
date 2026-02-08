// =============================================================================
// Reversi (Othello) Game Engine — Pure TypeScript, zero dependencies
// =============================================================================

export type CellState = 'black' | 'white' | null
export type Player = 'black' | 'white'
export type Board = CellState[][]
export type Position = { row: number; col: number }
export type Difficulty = 'easy' | 'medium' | 'hard'

export interface GameState {
  board: Board
  currentPlayer: Player
  scores: { black: number; white: number }
  validMoves: Position[]
  lastMove: Position | null
  flippedCells: Position[]
  isGameOver: boolean
  winner: Player | 'draw' | null
  moveHistory: Array<{ player: Player; position: Position; flipped: Position[] }>
}

const BOARD_SIZE = 8
const DIRECTIONS = [
  [-1, -1], [-1, 0], [-1, 1],
  [0, -1],           [0, 1],
  [1, -1],  [1, 0],  [1, 1],
]

// ---------------------------------------------------------------------------
// Board utilities
// ---------------------------------------------------------------------------
export function createInitialBoard(): Board {
  const board: Board = Array.from({ length: BOARD_SIZE }, () =>
    Array.from({ length: BOARD_SIZE }, () => null),
  )
  // Standard starting position
  board[3][3] = 'white'
  board[3][4] = 'black'
  board[4][3] = 'black'
  board[4][4] = 'white'
  return board
}

export function cloneBoard(board: Board): Board {
  return board.map((row) => [...row])
}

function isInBounds(row: number, col: number): boolean {
  return row >= 0 && row < BOARD_SIZE && col >= 0 && col < BOARD_SIZE
}

function opponent(player: Player): Player {
  return player === 'black' ? 'white' : 'black'
}

// ---------------------------------------------------------------------------
// Move validation
// ---------------------------------------------------------------------------
export function getFlippableCells(
  board: Board,
  row: number,
  col: number,
  player: Player,
): Position[] {
  if (board[row][col] !== null) return []

  const flippable: Position[] = []
  const opp = opponent(player)

  for (const [dr, dc] of DIRECTIONS) {
    const line: Position[] = []
    let r = row + dr
    let c = col + dc

    while (isInBounds(r, c) && board[r][c] === opp) {
      line.push({ row: r, col: c })
      r += dr
      c += dc
    }

    if (line.length > 0 && isInBounds(r, c) && board[r][c] === player) {
      flippable.push(...line)
    }
  }

  return flippable
}

export function getValidMoves(board: Board, player: Player): Position[] {
  const moves: Position[] = []
  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      if (getFlippableCells(board, r, c, player).length > 0) {
        moves.push({ row: r, col: c })
      }
    }
  }
  return moves
}

// ---------------------------------------------------------------------------
// Move execution
// ---------------------------------------------------------------------------
export function makeMove(
  board: Board,
  row: number,
  col: number,
  player: Player,
): { newBoard: Board; flipped: Position[] } {
  const flipped = getFlippableCells(board, row, col, player)
  if (flipped.length === 0) throw new Error('Invalid move')

  const newBoard = cloneBoard(board)
  newBoard[row][col] = player
  for (const { row: r, col: c } of flipped) {
    newBoard[r][c] = player
  }
  return { newBoard, flipped }
}

// ---------------------------------------------------------------------------
// Scoring
// ---------------------------------------------------------------------------
export function countPieces(board: Board): { black: number; white: number } {
  let black = 0
  let white = 0
  for (const row of board) {
    for (const cell of row) {
      if (cell === 'black') black++
      else if (cell === 'white') white++
    }
  }
  return { black, white }
}

// ---------------------------------------------------------------------------
// Game state management
// ---------------------------------------------------------------------------
export function createInitialGameState(): GameState {
  const board = createInitialBoard()
  const validMoves = getValidMoves(board, 'black')
  return {
    board,
    currentPlayer: 'black',
    scores: countPieces(board),
    validMoves,
    lastMove: null,
    flippedCells: [],
    isGameOver: false,
    winner: null,
    moveHistory: [],
  }
}

export function applyMove(state: GameState, row: number, col: number): GameState {
  const { newBoard, flipped } = makeMove(state.board, row, col, state.currentPlayer)
  const scores = countPieces(newBoard)
  const next = opponent(state.currentPlayer)

  const newHistory = [
    ...state.moveHistory,
    { player: state.currentPlayer, position: { row, col }, flipped },
  ]

  // Check if next player can move
  let nextValidMoves = getValidMoves(newBoard, next)
  let nextPlayer: Player = next

  if (nextValidMoves.length === 0) {
    // Next player has no moves, check if current player can move
    const currentValidMoves = getValidMoves(newBoard, state.currentPlayer)
    if (currentValidMoves.length === 0) {
      // Game over — neither player can move
      return {
        board: newBoard,
        currentPlayer: next,
        scores,
        validMoves: [],
        lastMove: { row, col },
        flippedCells: flipped,
        isGameOver: true,
        winner: scores.black > scores.white ? 'black' : scores.white > scores.black ? 'white' : 'draw',
        moveHistory: newHistory,
      }
    }
    // Skip next player's turn
    nextPlayer = state.currentPlayer
    nextValidMoves = currentValidMoves
  }

  return {
    board: newBoard,
    currentPlayer: nextPlayer,
    scores,
    validMoves: nextValidMoves,
    lastMove: { row, col },
    flippedCells: flipped,
    isGameOver: false,
    winner: null,
    moveHistory: newHistory,
  }
}
