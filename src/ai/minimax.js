import {
  applyMove,
  assertPlayerTurn,
  boardToKey,
  getAvailableMoves,
  getMoveCategory,
  getOpponent,
  validatePlayer,
} from '../utils/boardHelpers.js'
import { getGameStatus, validateGameState } from '../utils/winner.js'
import { runInference } from './inferenceEngine.js'

function getPositionWeight(index) {
  const category = getMoveCategory(index)

  if (category === 'center') {
    return 3
  }

  if (category === 'corner') {
    return 2
  }

  return 1
}

function buildRecommendationScores(recommendations) {
  const scores = new Map()

  recommendations.forEach((recommendation, position) => {
    const weightedScore = recommendation.priority * 10 - position
    const currentScore = scores.get(recommendation.index) ?? Number.NEGATIVE_INFINITY

    if (weightedScore > currentScore) {
      scores.set(recommendation.index, weightedScore)
    }
  })

  return scores
}

function orderMoves(moves, recommendationScores, depth) {
  return [...moves].sort((leftMove, rightMove) => {
    const leftRecommendation = depth === 0 ? recommendationScores.get(leftMove) ?? 0 : 0
    const rightRecommendation = depth === 0 ? recommendationScores.get(rightMove) ?? 0 : 0

    if (rightRecommendation !== leftRecommendation) {
      return rightRecommendation - leftRecommendation
    }

    const leftWeight = getPositionWeight(leftMove)
    const rightWeight = getPositionWeight(rightMove)

    if (rightWeight !== leftWeight) {
      return rightWeight - leftWeight
    }

    return leftMove - rightMove
  })
}

function evaluateTerminalScore(status, maximizingPlayer, depth) {
  if (status.status === 'draw') {
    return 0
  }

  return status.winner === maximizingPlayer ? 10 - depth : depth - 10
}

function search(board, currentPlayer, maximizingPlayer, depth, alpha, beta, context) {
  context.nodesVisited += 1

  const status = getGameStatus(board)

  if (status.isTerminal) {
    context.terminalNodes += 1
    return {
      score: evaluateTerminalScore(status, maximizingPlayer, depth),
      move: null,
    }
  }

  const cacheKey = `${boardToKey(board)}|${currentPlayer}|${maximizingPlayer}`
  const cached = context.cache.get(cacheKey)

  if (cached) {
    context.cacheHits += 1
    return cached
  }

  const maximizingTurn = currentPlayer === maximizingPlayer
  const orderedMoves = orderMoves(getAvailableMoves(board), context.recommendationScores, depth)
  let bestResult = {
    score: maximizingTurn ? Number.NEGATIVE_INFINITY : Number.POSITIVE_INFINITY,
    move: orderedMoves[0] ?? null,
  }

  for (const move of orderedMoves) {
    const nextBoard = applyMove(board, move, currentPlayer)
    const childResult = search(
      nextBoard,
      getOpponent(currentPlayer),
      maximizingPlayer,
      depth + 1,
      alpha,
      beta,
      context
    )

    const candidate = {
      score: childResult.score,
      move,
    }

    if (maximizingTurn) {
      if (candidate.score > bestResult.score) {
        bestResult = candidate
      }

      alpha = Math.max(alpha, candidate.score)
    } else {
      if (candidate.score < bestResult.score) {
        bestResult = candidate
      }

      beta = Math.min(beta, candidate.score)
    }

    if (beta <= alpha) {
      // La poda alpha-beta evita explorar ramas que ya no pueden mejorar la decisión final.
      break
    }
  }

  context.cache.set(cacheKey, bestResult)
  return bestResult
}

export function minimax(board, currentPlayer, maximizingPlayer, options = {}) {
  validateGameState(board)
  validatePlayer(currentPlayer)
  validatePlayer(maximizingPlayer)

  const recommendationScores = options.recommendationScores ?? new Map()
  const context = {
    recommendationScores,
    cache: new Map(),
    nodesVisited: 0,
    terminalNodes: 0,
    cacheHits: 0,
  }

  const result = search(
    board,
    currentPlayer,
    maximizingPlayer,
    0,
    Number.NEGATIVE_INFINITY,
    Number.POSITIVE_INFINITY,
    context
  )

  return {
    ...result,
    nodesVisited: context.nodesVisited,
    terminalNodes: context.terminalNodes,
    cacheHits: context.cacheHits,
  }
}

export function getBestMoveByMinimax(board, player, options = {}) {
  validateGameState(board)
  validatePlayer(player)

  const status = getGameStatus(board)

  if (status.isTerminal) {
    return {
      index: null,
      score: 0,
      reason: 'La partida ya terminó',
      strategy: 'none',
      nodesVisited: 0,
      terminalNodes: 0,
      cacheHits: 0,
    }
  }

  assertPlayerTurn(board, player)

  const inferenceResult = options.inferenceResult ?? runInference(board, player)
  const recommendationScores = buildRecommendationScores(inferenceResult.recommendations)
  const result = minimax(board, player, player, {
    recommendationScores,
  })

  return {
    index: result.move,
    score: result.score,
    reason: 'Minimax explora el espacio de estados completo y elige la mejor utilidad',
    strategy: inferenceResult.recommendations.length > 0 ? 'minimax+rules' : 'minimax',
    nodesVisited: result.nodesVisited,
    terminalNodes: result.terminalNodes,
    cacheHits: result.cacheHits,
    inference: inferenceResult,
  }
}

export function getAutomaticMove(board, player, options = {}) {
  validateGameState(board)
  validatePlayer(player)

  const status = getGameStatus(board)

  if (status.isTerminal) {
    return {
      index: null,
      score: 0,
      reason: 'La partida ya terminó',
      strategy: 'none',
      inference: null,
    }
  }

  assertPlayerTurn(board, player)

  const inferenceResult = options.inferenceResult ?? runInference(board, player)
  const forcedRecommendation = inferenceResult.selectedMove?.category === 'forced'
    ? inferenceResult.selectedMove
    : null

  if (forcedRecommendation) {
    return {
      index: forcedRecommendation.index,
      score: null,
      reason: forcedRecommendation.reason,
      strategy: 'rules',
      inference: inferenceResult,
      nodesVisited: 0,
      terminalNodes: 0,
      cacheHits: 0,
    }
  }

  const minimaxResult = getBestMoveByMinimax(board, player, {
    inferenceResult,
  })

  return {
    ...minimaxResult,
    inference: inferenceResult,
  }
}

export default getAutomaticMove
