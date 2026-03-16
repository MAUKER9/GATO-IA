import {
  CENTER_INDEX,
  CORNER_INDICES,
  EDGE_INDICES,
  WINNING_LINES,
  boardToKey,
  countMarks,
  getAvailableMoves,
  getMoveCategory,
  getOpponent,
  validatePlayer,
} from '../utils/boardHelpers.js'
import { getGameStatus, validateGameState } from '../utils/winner.js'

function stableSerialize(value) {
  if (Array.isArray(value)) {
    return `[${value.map(stableSerialize).join(',')}]`
  }

  if (value && typeof value === 'object') {
    const entries = Object.keys(value)
      .sort()
      .map((key) => `${JSON.stringify(key)}:${stableSerialize(value[key])}`)

    return `{${entries.join(',')}}`
  }

  return JSON.stringify(value)
}

export function createFact(type, payload = {}) {
  return {
    type,
    ...payload,
  }
}

export function getFactKey(fact) {
  return `${fact.type}:${stableSerialize(
    Object.fromEntries(Object.entries(fact).filter(([key]) => key !== 'type'))
  )}`
}

function createFactIndex(facts) {
  return facts.reduce((index, fact) => {
    if (!index[fact.type]) {
      index[fact.type] = []
    }

    index[fact.type].push(fact)
    return index
  }, {})
}

function dedupeFacts(facts) {
  const uniqueFacts = []
  const seen = new Set()

  for (const fact of facts) {
    const factKey = getFactKey(fact)

    if (!seen.has(factKey)) {
      seen.add(factKey)
      uniqueFacts.push(fact)
    }
  }

  return {
    uniqueFacts,
    factSet: seen,
  }
}

function getLineState(board, line, player, opponent) {
  const playerIndices = line.filter((index) => board[index] === player)
  const opponentIndices = line.filter((index) => board[index] === opponent)
  const emptyIndices = line.filter((index) => board[index] === null)

  return {
    line,
    playerIndices,
    opponentIndices,
    emptyIndices,
    playerCount: playerIndices.length,
    opponentCount: opponentIndices.length,
  }
}

function getWinningMovesForPlayer(board, player) {
  const opponent = getOpponent(player)

  return WINNING_LINES.reduce((moves, line) => {
    const lineState = getLineState(board, line, player, opponent)

    if (lineState.playerCount === 2 && lineState.opponentCount === 0 && lineState.emptyIndices.length === 1) {
      moves.push({
        index: lineState.emptyIndices[0],
        line,
      })
    }

    return moves
  }, [])
}

function simulateMove(board, index, player) {
  validateGameState(board)
  validatePlayer(player)

  if (!getAvailableMoves(board).includes(index)) {
    throw new Error(`No se puede simular la jugada ${index} porque la casilla no está libre`)
  }

  // La simulación táctica permite analizar amenazas futuras sin forzar el turno real del tablero.
  const nextBoard = [...board]
  nextBoard[index] = player

  return nextBoard
}

function getForkMoves(board, player) {
  return getAvailableMoves(board).reduce((forkMoves, index) => {
    const nextBoard = simulateMove(board, index, player)
    const winningMoves = getWinningMovesForPlayer(nextBoard, player)
    const uniqueThreats = [...new Set(winningMoves.map((move) => move.index))]

    if (uniqueThreats.length >= 2) {
      forkMoves.push({
        index,
        resultingWinningMoves: uniqueThreats,
      })
    }

    return forkMoves
  }, [])
}

function getOppositeCornerMoves(board, opponent) {
  const oppositeCornerPairs = [
    [0, 8],
    [2, 6],
  ]

  return oppositeCornerPairs.reduce((moves, [corner, oppositeCorner]) => {
    if (board[corner] === opponent && board[oppositeCorner] === null) {
      moves.push({
        index: oppositeCorner,
        againstCorner: corner,
      })
    }

    if (board[oppositeCorner] === opponent && board[corner] === null) {
      moves.push({
        index: corner,
        againstCorner: oppositeCorner,
      })
    }

    return moves
  }, [])
}

export function createKnowledgeBase(board, player) {
  validateGameState(board)
  validatePlayer(player)

  const opponent = getOpponent(player)
  const status = getGameStatus(board)
  const availableMoves = getAvailableMoves(board)
  const facts = [
    createFact('board-status', {
      status: status.status,
      winner: status.winner,
    }),
    createFact('current-player', { player }),
    createFact('opponent-player', { player: opponent }),
    createFact('move-count', {
      total: countMarks(board, player) + countMarks(board, opponent),
    }),
  ]

  board.forEach((cell, index) => {
    if (cell === null) {
      facts.push(createFact('empty-cell', { index }))
      facts.push(createFact('available-move', { index, category: getMoveCategory(index) }))
      return
    }

    facts.push(createFact('occupied-cell', { index, player: cell }))
  })

  if (board[CENTER_INDEX] === null) {
    facts.push(createFact('center-available', { index: CENTER_INDEX }))
  }

  CORNER_INDICES.filter((index) => board[index] === null).forEach((index) => {
    facts.push(createFact('corner-available', { index }))
  })

  EDGE_INDICES.filter((index) => board[index] === null).forEach((index) => {
    facts.push(createFact('edge-available', { index }))
  })

  WINNING_LINES.forEach((line) => {
    const lineState = getLineState(board, line, player, opponent)

    facts.push(
      createFact('line-state', {
        line,
        playerCount: lineState.playerCount,
        opponentCount: lineState.opponentCount,
        emptyIndices: lineState.emptyIndices,
      })
    )

    if (lineState.playerCount === 2 && lineState.opponentCount === 0 && lineState.emptyIndices.length === 1) {
      facts.push(
        createFact('winning-move', {
          player,
          index: lineState.emptyIndices[0],
          line,
        })
      )
    }

    if (lineState.opponentCount === 2 && lineState.playerCount === 0 && lineState.emptyIndices.length === 1) {
      facts.push(
        createFact('blocking-move', {
          player,
          opponent,
          index: lineState.emptyIndices[0],
          line,
        })
      )
    }
  })

  // Estos hechos derivados alimentan directamente a las reglas IF-THEN del sistema experto.
  getForkMoves(board, player).forEach((forkMove) => {
    facts.push(
      createFact('fork-move', {
        player,
        index: forkMove.index,
        resultingWinningMoves: forkMove.resultingWinningMoves,
      })
    )
  })

  getForkMoves(board, opponent).forEach((forkThreat) => {
    facts.push(
      createFact('opponent-fork-threat', {
        player,
        opponent,
        index: forkThreat.index,
        resultingWinningMoves: forkThreat.resultingWinningMoves,
      })
    )
  })

  getOppositeCornerMoves(board, opponent).forEach((move) => {
    facts.push(
      createFact('opposite-corner-move', {
        index: move.index,
        againstCorner: move.againstCorner,
      })
    )
  })

  const { uniqueFacts, factSet } = dedupeFacts(facts)

  return {
    board: [...board],
    boardKey: boardToKey(board),
    player,
    opponent,
    status,
    availableMoves,
    facts: uniqueFacts,
    factIndex: createFactIndex(uniqueFacts),
    factSet,
  }
}

export function getFactsByType(knowledgeBase, type) {
  return knowledgeBase.factIndex[type] ?? []
}

export function hasFact(knowledgeBase, type, predicate = () => true) {
  return getFactsByType(knowledgeBase, type).some(predicate)
}

export function addFact(knowledgeBase, fact) {
  const factKey = getFactKey(fact)

  if (knowledgeBase.factSet.has(factKey)) {
    return false
  }

  knowledgeBase.factSet.add(factKey)
  knowledgeBase.facts.push(fact)

  if (!knowledgeBase.factIndex[fact.type]) {
    knowledgeBase.factIndex[fact.type] = []
  }

  knowledgeBase.factIndex[fact.type].push(fact)
  return true
}

export default createKnowledgeBase
