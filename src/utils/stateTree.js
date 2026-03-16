import {
  BOARD_CELLS,
  applyMove,
  boardToKey,
  createEmptyBoard,
  getAvailableMoves,
  getNextPlayer,
  getOpponent,
  validatePlayer,
} from './boardHelpers.js'
import { getGameStatus, validateGameState } from './winner.js'

export function serializeState(board, currentPlayer) {
  validateGameState(board)
  validatePlayer(currentPlayer)

  return `${boardToKey(board)}|${currentPlayer}`
}

export function createStateNode(
  board = createEmptyBoard(),
  currentPlayer = getNextPlayer(board),
  options = {}
) {
  validateGameState(board)
  validatePlayer(currentPlayer)

  const status = getGameStatus(board)

  if (!status.isTerminal && currentPlayer !== getNextPlayer(board)) {
    throw new Error(`El jugador ${currentPlayer} no corresponde con el turno del tablero actual`)
  }

  return {
    key: serializeState(board, currentPlayer),
    board: [...board],
    currentPlayer,
    depth: options.depth ?? 0,
    move: options.move ?? null,
    parentKey: options.parentKey ?? null,
    status,
    children: [],
  }
}

export function expandStateNode(stateNode) {
  if (stateNode.status.isTerminal) {
    return []
  }

  return getAvailableMoves(stateNode.board).map((move) =>
    createStateNode(applyMove(stateNode.board, move, stateNode.currentPlayer), getOpponent(stateNode.currentPlayer), {
      depth: stateNode.depth + 1,
      move,
      parentKey: stateNode.key,
    })
  )
}

export function buildStateTree(
  board = createEmptyBoard(),
  currentPlayer = getNextPlayer(board),
  options = {}
) {
  const maxDepth = options.maxDepth ?? BOARD_CELLS

  function build(node) {
    if (node.status.isTerminal || node.depth >= maxDepth) {
      return node
    }

    const children = expandStateNode(node).map(build)

    return {
      ...node,
      children,
    }
  }

  return build(createStateNode(board, currentPlayer))
}

export function flattenStateTree(rootNode) {
  const nodes = []

  function visit(node) {
    nodes.push(node)
    node.children.forEach(visit)
  }

  visit(rootNode)
  return nodes
}

export function summarizeStateTree(rootNode) {
  return flattenStateTree(rootNode).reduce(
    (summary, node) => {
      summary.totalNodes += 1
      summary.maxDepth = Math.max(summary.maxDepth, node.depth)

      if (!node.status.isTerminal) {
        summary.ongoing += 1
        return summary
      }

      summary.terminalNodes += 1

      if (node.status.status === 'draw') {
        summary.draws += 1
      }

      if (node.status.winner === 'X') {
        summary.xWins += 1
      }

      if (node.status.winner === 'O') {
        summary.oWins += 1
      }

      return summary
    },
    {
      totalNodes: 0,
      terminalNodes: 0,
      ongoing: 0,
      draws: 0,
      xWins: 0,
      oWins: 0,
      maxDepth: 0,
    }
  )
}

export default buildStateTree
