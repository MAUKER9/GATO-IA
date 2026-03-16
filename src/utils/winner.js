import {
  PLAYER_O,
  PLAYER_X,
  WINNING_LINES,
  countMarks,
  isBoardFull,
  validateBoard,
} from './boardHelpers.js'

function getWinningPlayers(board) {
  return [PLAYER_X, PLAYER_O].filter((player) =>
    WINNING_LINES.some((line) => line.every((index) => board[index] === player))
  )
}

export function isReachableGameState(board) {
  if (!validateBoardSafely(board)) {
    return false
  }

  const xCount = countMarks(board, PLAYER_X)
  const oCount = countMarks(board, PLAYER_O)
  const winningPlayers = getWinningPlayers(board)

  if (winningPlayers.length > 1) {
    return false
  }

  if (winningPlayers[0] === PLAYER_X && xCount !== oCount + 1) {
    return false
  }

  if (winningPlayers[0] === PLAYER_O && xCount !== oCount) {
    return false
  }

  return true
}

function validateBoardSafely(board) {
  try {
    validateBoard(board)
    return true
  } catch {
    return false
  }
}

export function validateGameState(board) {
  validateBoard(board)

  if (!isReachableGameState(board)) {
    throw new Error('El tablero representa un estado imposible para una partida válida')
  }

  return true
}

export function getWinningLine(board) {
  validateGameState(board)

  for (const line of WINNING_LINES) {
    const [firstIndex, secondIndex, thirdIndex] = line
    const firstCell = board[firstIndex]

    if (
      firstCell !== null &&
      firstCell === board[secondIndex] &&
      firstCell === board[thirdIndex]
    ) {
      return {
        winner: firstCell,
        line,
      }
    }
  }

  return null
}

export function getWinner(board) {
  return getWinningLine(board)?.winner ?? null
}

export function isDraw(board) {
  validateGameState(board)
  return getWinner(board) === null && isBoardFull(board)
}

export function getGameStatus(board) {
  validateGameState(board)

  const winningResult = getWinningLine(board)

  if (winningResult) {
    return {
      status: 'won',
      winner: winningResult.winner,
      winningLine: winningResult.line,
      isTerminal: true,
    }
  }

  if (isBoardFull(board)) {
    return {
      status: 'draw',
      winner: null,
      winningLine: null,
      isTerminal: true,
    }
  }

  return {
    status: 'ongoing',
    winner: null,
    winningLine: null,
    isTerminal: false,
  }
}

export function isGameOver(board) {
  return getGameStatus(board).isTerminal
}
