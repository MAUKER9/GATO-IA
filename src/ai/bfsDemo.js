import { createEmptyBoard, getNextPlayer } from '../utils/boardHelpers.js'
import { createStateNode, expandStateNode } from '../utils/stateTree.js'

function createVisitRecord(stateNode) {
  return {
    key: stateNode.key,
    board: [...stateNode.board],
    currentPlayer: stateNode.currentPlayer,
    depth: stateNode.depth,
    move: stateNode.move,
    status: stateNode.status.status,
    winner: stateNode.status.winner,
  }
}

export function runBfsDemo(
  board = createEmptyBoard(),
  currentPlayer = getNextPlayer(board),
  options = {}
) {
  const maxDepth = options.maxDepth ?? 4
  const useVisited = options.useVisited ?? true
  const targetPredicate = options.targetPredicate ?? null
  const root = createStateNode(board, currentPlayer)
  const queue = [root]
  const visited = new Set(useVisited ? [root.key] : [])
  const visitOrder = []
  let expandedNodes = 0
  let maxFrontierSize = queue.length
  let found = null

  while (queue.length > 0) {
    const currentNode = queue.shift()
    const record = createVisitRecord(currentNode)
    visitOrder.push(record)

    if (targetPredicate && targetPredicate(currentNode)) {
      found = record
      break
    }

    if (currentNode.status.isTerminal || currentNode.depth >= maxDepth) {
      continue
    }

    expandedNodes += 1

    for (const childNode of expandStateNode(currentNode)) {
      if (useVisited && visited.has(childNode.key)) {
        continue
      }

      if (useVisited) {
        visited.add(childNode.key)
      }

      queue.push(childNode)
    }

    maxFrontierSize = Math.max(maxFrontierSize, queue.length)
  }

  return {
    algorithm: 'BFS',
    root: createVisitRecord(root),
    visitOrder,
    found,
    stats: {
      visitedNodes: visitOrder.length,
      expandedNodes,
      maxFrontierSize,
      uniqueStates: useVisited ? visited.size : null,
      maxDepthExplored: Math.max(0, ...visitOrder.map((record) => record.depth)),
    },
    options: {
      maxDepth,
      useVisited,
    },
  }
}

export function findFirstWinningStateBfs(
  board = createEmptyBoard(),
  currentPlayer = getNextPlayer(board),
  targetPlayer = currentPlayer,
  options = {}
) {
  return runBfsDemo(board, currentPlayer, {
    ...options,
    targetPredicate: (stateNode) => stateNode.status.winner === targetPlayer,
  })
}

export default runBfsDemo
