import { startTransition, useEffect, useState } from 'react'
import Board from './components/Board.jsx'
import ControlPanel from './components/ControlPanel.jsx'
import RulePanel from './components/RulePanel.jsx'
import { runInference } from './ai/inferenceEngine.js'
import { getAutomaticMove } from './ai/minimax.js'
import {
  PLAYER_O,
  PLAYER_X,
  applyMove,
  createEmptyBoard,
  getAvailableMoves,
  getNextPlayer,
  isValidMove,
} from './utils/boardHelpers.js'
import { getGameStatus } from './utils/winner.js'

function getPlayersByStarter(starter) {
  return starter === 'human'
    ? { humanPlayer: PLAYER_X, aiPlayer: PLAYER_O }
    : { humanPlayer: PLAYER_O, aiPlayer: PLAYER_X }
}

function getDifficultyLabel(difficulty) {
  if (difficulty === 'easy') {
    return 'Seleccion aleatoria'
  }

  if (difficulty === 'medium') {
    return 'Sistema basado en reglas'
  }

  return 'Reglas de produccion + Minimax'
}

function getStatusLabel(gameStatus, humanPlayer) {
  if (gameStatus.status === 'won') {
    const winnerLabel = gameStatus.winner === humanPlayer ? 'Humano' : 'IA'
    return `${winnerLabel} gana con ${gameStatus.winner}`
  }

  if (gameStatus.status === 'draw') {
    return 'Empate: no hay mas movimientos posibles'
  }

  return 'Juego en curso'
}

function getResultLabel(gameStatus, humanPlayer) {
  if (gameStatus.status === 'won') {
    return gameStatus.winner === humanPlayer
      ? 'Resultado: Humano gana'
      : 'Resultado: IA gana'
  }

  if (gameStatus.status === 'draw') {
    return 'Resultado: Empate'
  }

  return null
}

function getBoardPositionLabel(index) {
  const labels = {
    0: 'superior izquierda',
    1: 'superior central',
    2: 'superior derecha',
    3: 'media izquierda',
    4: 'centro',
    5: 'media derecha',
    6: 'inferior izquierda',
    7: 'inferior central',
    8: 'inferior derecha',
  }

  return labels[index] ?? `casilla ${index + 1}`
}

function getWinningLineLabel(winningLine) {
  const lineKey = Array.isArray(winningLine) ? winningLine.join('-') : ''
  const labels = {
    '0-1-2': 'la fila superior',
    '3-4-5': 'la fila central',
    '6-7-8': 'la fila inferior',
    '0-3-6': 'la columna izquierda',
    '1-4-7': 'la columna central',
    '2-5-8': 'la columna derecha',
    '0-4-8': 'la diagonal principal',
    '2-4-6': 'la diagonal secundaria',
  }

  return labels[lineKey] ?? 'una linea ganadora'
}

function getResultDetail(gameStatus, lastMove, humanPlayer) {
  if (!gameStatus.isTerminal || !lastMove) {
    return null
  }

  const actorLabel = lastMove.player === humanPlayer ? 'Humano' : 'IA'
  const positionLabel = getBoardPositionLabel(lastMove.index)

  if (gameStatus.status === 'won') {
    const winningLineLabel = getWinningLineLabel(gameStatus.winningLine)
    return {
      title: 'Jugada decisiva',
      description: `${actorLabel} jugo en ${positionLabel} y completo ${winningLineLabel}.`,
    }
  }

  return {
    title: 'Ultima jugada',
    description: `${actorLabel} jugo en ${positionLabel} y completo el tablero para cerrar en empate.`,
  }
}

function getTurnLabel(gameStatus, currentPlayer, humanPlayer, isAiThinking) {
  if (gameStatus.status === 'won' || gameStatus.status === 'draw') {
    return 'Partida finalizada'
  }

  if (isAiThinking) {
    return 'Calculando movimiento de la IA'
  }

  if (currentPlayer === humanPlayer) {
    return `Turno del humano (${currentPlayer})`
  }

  return `Turno de la IA (${currentPlayer})`
}

function getAiThinkingLabel(difficulty, isAiThinking) {
  if (!isAiThinking) {
    return null
  }

  if (difficulty === 'hard') {
    return 'IA evaluando estados del juego con Minimax...'
  }

  return 'IA analizando jugada...'
}

function pickRandomMove(board) {
  const availableMoves = getAvailableMoves(board)

  if (availableMoves.length === 0) {
    return null
  }

  const randomIndex = Math.floor(Math.random() * availableMoves.length)
  return availableMoves[randomIndex]
}

function buildAiDecision(board, aiPlayer, difficulty) {
  const inference = runInference(board, aiPlayer)
  const suggestedRule = inference.selectedMove ?? null

  if (difficulty === 'easy') {
    const move = pickRandomMove(board)

    return {
      index: move,
      reason: 'Modo facil: la IA selecciona una casilla disponible al azar.',
      strategy: 'random',
      searchLabel: 'Seleccion aleatoria',
      exploredDepth: 0,
      minimaxActivated: false,
      rule: suggestedRule,
      ruleApplied: false,
      inference,
      nodesVisited: 0,
      terminalNodes: 0,
      cacheHits: 0,
    }
  }

  if (difficulty === 'medium') {
    return {
      index: suggestedRule?.index ?? pickRandomMove(board),
      reason: suggestedRule?.reason ?? 'No hubo regla dominante; se eligio una alternativa libre.',
      strategy: 'rules-only',
      searchLabel: 'Sistema basado en reglas',
      exploredDepth: 1,
      minimaxActivated: false,
      rule: suggestedRule,
      ruleApplied: Boolean(suggestedRule),
      inference,
      nodesVisited: 0,
      terminalNodes: 0,
      cacheHits: 0,
    }
  }

  const automaticMove = getAutomaticMove(board, aiPlayer, {
    inferenceResult: inference,
  })

  return {
    ...automaticMove,
    searchLabel: automaticMove.strategy.includes('minimax')
      ? 'Minimax con poda alpha-beta'
      : 'Sistema basado en reglas',
    exploredDepth: automaticMove.strategy.includes('minimax') ? getAvailableMoves(board).length : 1,
    minimaxActivated: automaticMove.strategy.includes('minimax'),
    rule: automaticMove.inference?.selectedMove ?? suggestedRule,
    ruleApplied: automaticMove.strategy === 'rules',
    inference: automaticMove.inference ?? inference,
  }
}

function App() {
  const [starter, setStarter] = useState('human')
  const [difficulty, setDifficulty] = useState('hard')
  const [board, setBoard] = useState(createEmptyBoard)
  const [gameStarted, setGameStarted] = useState(false)
  const [isAiThinking, setIsAiThinking] = useState(false)
  const [lastAiDecision, setLastAiDecision] = useState(null)
  const [lastMove, setLastMove] = useState(null)
  const [resultModalDismissed, setResultModalDismissed] = useState(false)

  const { humanPlayer, aiPlayer } = getPlayersByStarter(starter)
  const gameStatus = getGameStatus(board)
  const currentPlayer = gameStatus.isTerminal ? null : getNextPlayer(board)
  const previewAnalysis = runInference(board, aiPlayer)

  useEffect(() => {
    if (!gameStarted || gameStatus.isTerminal || currentPlayer !== aiPlayer) {
      return undefined
    }

    const timerId = window.setTimeout(() => {
      const decision = buildAiDecision(board, aiPlayer, difficulty)

      if (decision.index === null || decision.index === undefined) {
        setIsAiThinking(false)
        return
      }

      const nextBoard = applyMove(board, decision.index, aiPlayer)

      startTransition(() => {
        setBoard(nextBoard)
        setLastMove({
          index: decision.index,
          player: aiPlayer,
        })
        setLastAiDecision({
          ...decision,
          boardBefore: [...board],
          boardAfter: nextBoard,
          player: aiPlayer,
        })
      })

      setIsAiThinking(false)
    }, 550)

    return () => window.clearTimeout(timerId)
  }, [aiPlayer, board, currentPlayer, difficulty, gameStarted, gameStatus.isTerminal])

  useEffect(() => {
    if (gameStatus.isTerminal) {
      setResultModalDismissed(false)
    }
  }, [gameStatus.isTerminal, board])

  function resetGame(nextStarter = starter, options = {}) {
    const preserveStarted = options.preserveStarted ?? gameStarted
    const nextAiThinking = preserveStarted && nextStarter === 'ai'

    startTransition(() => {
      setStarter(nextStarter)
      setBoard(createEmptyBoard())
      setLastAiDecision(null)
      setLastMove(null)
      setGameStarted(preserveStarted)
      setResultModalDismissed(false)
    })
    setIsAiThinking(nextAiThinking)
  }

  function handleStarterChange(nextStarter) {
    resetGame(nextStarter)
  }

  function handleDifficultyChange(nextDifficulty) {
    setDifficulty(nextDifficulty)
  }

  function handleStartGame() {
    if (gameStarted || gameStatus.isTerminal) {
      return
    }

    setGameStarted(true)
    setResultModalDismissed(false)
    setIsAiThinking(currentPlayer === aiPlayer)
  }

  function handleCellClick(index) {
    if (!gameStarted || gameStatus.isTerminal || currentPlayer !== humanPlayer || isAiThinking) {
      return
    }

    if (!isValidMove(board, index, humanPlayer)) {
      return
    }

    const nextBoard = applyMove(board, index, humanPlayer)
    const nextStatus = getGameStatus(nextBoard)
    const aiWillPlay = !nextStatus.isTerminal && getNextPlayer(nextBoard) === aiPlayer

    setIsAiThinking(aiWillPlay)
    startTransition(() => {
      setBoard(nextBoard)
      setLastMove({
        index,
        player: humanPlayer,
      })
      setLastAiDecision(null)
    })
  }

  function handleAcceptResult() {
    resetGame(starter, { preserveStarted: false })
  }

  const statusLabel = getStatusLabel(gameStatus, humanPlayer)
  const resultLabel = getResultLabel(gameStatus, humanPlayer)
  const resultDetail = getResultDetail(gameStatus, lastMove, humanPlayer)
  const turnLabel = getTurnLabel(gameStatus, currentPlayer, humanPlayer, isAiThinking)
  const aiThinkingLabel = getAiThinkingLabel(difficulty, isAiThinking)
  const searchLabel = lastAiDecision?.searchLabel ?? getDifficultyLabel(difficulty)

  return (
    <main className="w-full min-h-screen px-5 py-4 sm:px-6 bg-[radial-gradient(circle_at_top,_rgba(34,211,238,0.22),_transparent_28%),linear-gradient(160deg,_#07111d_0%,_#030712_48%,_#111827_100%)] text-white">
      <div className="w-full">
        <div className="grid gap-4 lg:grid-cols-[340px_minmax(0,1fr)] lg:items-start">
          <header className="order-1 relative z-10 rounded-[2rem] border border-white/10 bg-slate-900/55 p-4 shadow-[0_20px_90px_rgba(2,6,23,0.35)] backdrop-blur lg:col-start-2 lg:row-start-1">
            <div className="mt-1 flex flex-col items-center justify-center gap-2 text-center">
              <div>
                <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                  Juego del Gato con IA
                </h1>
              </div>
            </div>
          </header>

          <div className="order-2 lg:col-start-1 lg:row-start-1 lg:row-span-2">
            <ControlPanel
              starter={starter}
              difficulty={difficulty}
              onStarterChange={handleStarterChange}
              onDifficultyChange={handleDifficultyChange}
              humanPlayer={humanPlayer}
              aiPlayer={aiPlayer}
              disabled={gameStarted}
            />
          </div>

          <div className="order-3 grid gap-4 lg:col-start-2 lg:row-start-2">
            <Board
              board={board}
              onCellClick={handleCellClick}
              onStart={handleStartGame}
              onRestart={() => resetGame()}
              sidePanel={(
                <RulePanel
                  lastAiDecision={lastAiDecision}
                  previewRule={previewAnalysis.selectedMove}
                  searchLabel={searchLabel}
                  compact
                />
              )}
              disabled={!gameStarted || isAiThinking || gameStatus.isTerminal || currentPlayer !== humanPlayer}
              gameStarted={gameStarted}
              showResultModal={Boolean(resultLabel) && !resultModalDismissed}
              onDismissResult={handleAcceptResult}
              winningLine={gameStatus.winningLine}
              statusLabel={statusLabel}
              resultLabel={resultLabel}
              resultDetail={resultDetail}
              turnLabel={turnLabel}
              humanPlayer={humanPlayer}
              aiPlayer={aiPlayer}
              aiThinkingLabel={aiThinkingLabel}
              isAiThinking={isAiThinking}
            />
          </div>
        </div>

      </div>
    </main>
  )
}

export default App
