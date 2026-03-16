export const BOARD_SIZE = 3
export const BOARD_CELLS = BOARD_SIZE * BOARD_SIZE

export const EMPTY_CELL = null
export const PLAYER_X = 'X'
export const PLAYER_O = 'O'
export const PLAYERS = [PLAYER_X, PLAYER_O]
export const STARTING_PLAYER = PLAYER_X

export const CENTER_INDEX = 4
export const CORNER_INDICES = [0, 2, 6, 8]
export const EDGE_INDICES = [1, 3, 5, 7]

export const WINNING_LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
]

export function createEmptyBoard() {
  return Array.from({ length: BOARD_CELLS }, () => EMPTY_CELL)
}

export function isPlayer(player) {
  return PLAYERS.includes(player)
}

export function validatePlayer(player) {
  if (!isPlayer(player)) {
    throw new Error(`Jugador inválido: ${player}`)
  }

  return true
}

export function getOpponent(player) {
  validatePlayer(player)
  return player === PLAYER_X ? PLAYER_O : PLAYER_X
}

export function isBoardShapeValid(board) {
  return Array.isArray(board) && board.length === BOARD_CELLS
}

export function isBoardContentValid(board) {
  return isBoardShapeValid(board) && board.every((cell) => cell === EMPTY_CELL || isPlayer(cell))
}

export function countMarks(board, player) {
  validatePlayer(player)

  if (!isBoardShapeValid(board)) {
    return 0
  }

  return board.filter((cell) => cell === player).length
}

export function isBoardTurnValid(board) {
  if (!isBoardContentValid(board)) {
    return false
  }

  const xCount = countMarks(board, PLAYER_X)
  const oCount = countMarks(board, PLAYER_O)

  return xCount === oCount || xCount === oCount + 1
}

export function isValidBoard(board) {
  return isBoardTurnValid(board)
}

export function validateBoard(board) {
  if (!isValidBoard(board)) {
    throw new Error('El tablero debe ser un arreglo de 9 posiciones con turnos válidos de X y O')
  }

  return true
}

export function cloneBoard(board) {
  validateBoard(board)
  return [...board]
}

export function boardToKey(board) {
  validateBoard(board)
  return board.map((cell) => cell ?? "-").join('')
}

export function isBoardFull(board) {
  validateBoard(board)
  return board.every((cell) => cell !== EMPTY_CELL)
}

export function isCellEmpty(board, index) {
  validateBoard(board)
  return Number.isInteger(index) && index >= 0 && index < BOARD_CELLS && board[index] === EMPTY_CELL
}

export function getAvailableMoves(board) {
  validateBoard(board)

  return board.reduce((moves, cell, index) => {
    if (cell === EMPTY_CELL) {
      moves.push(index)
    }

    return moves
  }, [])
}

export function getMoveCategory(index) {
  if (index === CENTER_INDEX) {
    return 'center'
  }

  if (CORNER_INDICES.includes(index)) {
    return 'corner'
  }

  if (EDGE_INDICES.includes(index)) {
    return 'edge'
  }

  return 'unknown'
}

export function getNextPlayer(board) {
  validateBoard(board)

  const xCount = countMarks(board, PLAYER_X)
  const oCount = countMarks(board, PLAYER_O)

  return xCount === oCount ? STARTING_PLAYER : PLAYER_O
}

export function isExpectedTurn(board, player) {
  if (!isValidBoard(board) || !isPlayer(player)) {
    return false
  }

  return getNextPlayer(board) === player
}

export function assertPlayerTurn(board, player) {
  validateBoard(board)
  validatePlayer(player)

  const expectedPlayer = getNextPlayer(board)

  if (expectedPlayer !== player) {
    throw new Error(`No es el turno de ${player}. El siguiente jugador válido es ${expectedPlayer}`)
  }

  return true
}

export function isValidMove(board, index, player = null) {
  if (!isValidBoard(board)) {
    return false
  }

  if (!Number.isInteger(index) || index < 0 || index >= BOARD_CELLS) {
    return false
  }

  if (board[index] !== EMPTY_CELL) {
    return false
  }

  if (player === null) {
    return true
  }

  if (!isPlayer(player)) {
    return false
  }

  return isExpectedTurn(board, player)
}

export function applyMove(board, index, player) {
  validateBoard(board)
  validatePlayer(player)

  if (!isValidMove(board, index, player)) {
    throw new Error(`La jugada ${index} para ${player} no es válida`)
  }

  const nextBoard = [...board]
  nextBoard[index] = player

  return nextBoard
}
