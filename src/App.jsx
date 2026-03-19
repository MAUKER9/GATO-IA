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

function getParticipants(gameMode, starter) {
  if (gameMode === 'pvp') {
    return starter === 'human'
      ? {
        playerOneSymbol: PLAYER_X,
        playerTwoSymbol: PLAYER_O,
        humanPlayer: null,
        aiPlayer: null,
      }
      : {
        playerOneSymbol: PLAYER_O,
        playerTwoSymbol: PLAYER_X,
        humanPlayer: null,
        aiPlayer: null,
      }
  }

  return starter === 'human'
    ? {
      humanPlayer: PLAYER_X,
      aiPlayer: PLAYER_O,
      playerOneSymbol: null,
      playerTwoSymbol: null,
    }
    : {
      humanPlayer: PLAYER_O,
      aiPlayer: PLAYER_X,
      playerOneSymbol: null,
      playerTwoSymbol: null,
    }
}

function getActorLabelBySymbol(symbol, gameMode, participants) {
  if (!symbol) {
    return ''
  }

  if (gameMode === 'pvp') {
    if (symbol === participants.playerOneSymbol) {
      return 'Jugador 1'
    }

    if (symbol === participants.playerTwoSymbol) {
      return 'Jugador 2'
    }

    return 'Jugador'
  }

  if (symbol === participants.humanPlayer) {
    return 'Humano'
  }

  if (symbol === participants.aiPlayer) {
    return 'IA'
  }

  return 'Jugador'
}

function getDifficultyLabel(difficulty) {
  if (difficulty === 'easy') {
    return 'Selección aleatoria'
  }

  if (difficulty === 'medium') {
    return 'Sistema basado en reglas'
  }

  return 'Reglas de producción + Minimax'
}

function getStatusLabel(gameStatus, gameMode, participants) {
  if (gameStatus.status === 'won') {
    const winnerLabel = getActorLabelBySymbol(gameStatus.winner, gameMode, participants)
    return `${winnerLabel} gana con ${gameStatus.winner}`
  }

  if (gameStatus.status === 'draw') {
    return 'Empate: no hay más movimientos posibles'
  }

  return 'Juego en curso'
}

function getResultLabel(gameStatus, gameMode, participants) {
  if (gameStatus.status === 'won') {
    const winnerLabel = getActorLabelBySymbol(gameStatus.winner, gameMode, participants)
    return `Resultado: ${winnerLabel} gana`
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

  return labels[lineKey] ?? 'una línea ganadora'
}

function getResultDetail(gameStatus, lastMove, gameMode, participants) {
  if (!gameStatus.isTerminal || !lastMove) {
    return null
  }

  const actorLabel = getActorLabelBySymbol(lastMove.player, gameMode, participants)
  const positionLabel = getBoardPositionLabel(lastMove.index)

  if (gameStatus.status === 'won') {
    const winningLineLabel = getWinningLineLabel(gameStatus.winningLine)
    return {
      title: 'Jugada decisiva',
      description: `${actorLabel} jugó en ${positionLabel} y completó ${winningLineLabel}.`,
    }
  }

  return {
    title: 'Última jugada',
    description: `${actorLabel} jugó en ${positionLabel} y completó el tablero para cerrar en empate.`,
  }
}

function getTurnLabel(gameStatus, currentPlayer, gameMode, participants, isAiThinking) {
  if (gameStatus.status === 'won' || gameStatus.status === 'draw') {
    return 'Partida finalizada'
  }

  if (gameMode === 'pvc' && isAiThinking) {
    return 'Calculando movimiento de la IA'
  }

  const currentLabel = getActorLabelBySymbol(currentPlayer, gameMode, participants)
  return `Turno de ${currentLabel} (${currentPlayer})`
}

function getAiThinkingLabel(gameMode, difficulty, isAiThinking) {
  if (gameMode !== 'pvc' || !isAiThinking) {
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
      reason: 'Modo fácil: la IA selecciona una casilla disponible al azar.',
      strategy: 'random',
      searchLabel: 'Selección aleatoria',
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
      reason: suggestedRule?.reason ?? 'No hubo regla dominante; se eligió una alternativa libre.',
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
  const [gameMode, setGameMode] = useState('pvc')
  const [starter, setStarter] = useState('human')
  const [difficulty, setDifficulty] = useState('hard')
  const [board, setBoard] = useState(createEmptyBoard)
  const [gameStarted, setGameStarted] = useState(false)
  const [isAiThinking, setIsAiThinking] = useState(false)
  const [lastAiDecision, setLastAiDecision] = useState(null)
  const [lastMove, setLastMove] = useState(null)
  const [resultModalDismissed, setResultModalDismissed] = useState(false)

  const isPvP = gameMode === 'pvp'
  const participants = getParticipants(gameMode, starter)
  const { humanPlayer, aiPlayer, playerOneSymbol, playerTwoSymbol } = participants

  const gameStatus = getGameStatus(board)
  const currentPlayer = gameStatus.isTerminal ? null : getNextPlayer(board)
  const previewAnalysis = !isPvP && aiPlayer ? runInference(board, aiPlayer) : null

  useEffect(() => {
    if (
      isPvP ||
      !gameStarted ||
      gameStatus.isTerminal ||
      !aiPlayer ||
      currentPlayer !== aiPlayer
    ) {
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
  }, [aiPlayer, board, currentPlayer, difficulty, gameStarted, gameStatus.isTerminal, isPvP])

  useEffect(() => {
    if (gameStatus.isTerminal) {
      setResultModalDismissed(false)
    }
  }, [gameStatus.isTerminal, board])

  function resetGame(nextStarter = starter, options = {}) {
    const preserveStarted = options.preserveStarted ?? gameStarted
    const nextAiThinking = !isPvP && preserveStarted && nextStarter === 'ai'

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

  function handleGameModeChange(nextGameMode) {
    setIsAiThinking(false)

    startTransition(() => {
      setGameMode(nextGameMode)
      setBoard(createEmptyBoard())
      setLastAiDecision(null)
      setLastMove(null)
      setGameStarted(false)
      setResultModalDismissed(false)
    })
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
    setIsAiThinking(!isPvP && currentPlayer === aiPlayer)
  }

  function handleCellClick(index) {
    if (!gameStarted || gameStatus.isTerminal || isAiThinking || !currentPlayer) {
      return
    }

    if (isPvP) {
      if (!isValidMove(board, index, currentPlayer)) {
        return
      }

      const nextBoard = applyMove(board, index, currentPlayer)

      startTransition(() => {
        setBoard(nextBoard)
        setLastMove({
          index,
          player: currentPlayer,
        })
        setLastAiDecision(null)
      })

      return
    }

    if (currentPlayer !== humanPlayer) {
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

  const statusLabel = getStatusLabel(gameStatus, gameMode, participants)
  const resultLabel = getResultLabel(gameStatus, gameMode, participants)
  const resultDetail = getResultDetail(gameStatus, lastMove, gameMode, participants)
  const turnLabel = getTurnLabel(gameStatus, currentPlayer, gameMode, participants, isAiThinking)
  const aiThinkingLabel = getAiThinkingLabel(gameMode, difficulty, isAiThinking)
  const searchLabel = lastAiDecision?.searchLabel ?? getDifficultyLabel(difficulty)

  const primaryLabel = isPvP ? 'Jugador 1' : 'Humano'
  const primaryPlayer = isPvP ? playerOneSymbol : humanPlayer
  const secondaryLabel = isPvP ? 'Jugador 2' : 'IA'
  const secondaryPlayer = isPvP ? playerTwoSymbol : aiPlayer

  const playingHint = isPvP
    ? 'Los jugadores se alternan en el mismo dispositivo. X realiza el primer movimiento.'
    : 'Haz tu movimiento y la IA responderá automáticamente según la dificultad elegida.'

  const sidePanel = isPvP ? (
    <section className="rounded-[2rem] border border-white/10 bg-slate-900/65 p-4 shadow-[0_24px_90px_rgba(0,0,0,0.25)] backdrop-blur xl:p-5">
      <div className="mb-3">
        <h2 className="text-xl font-semibold text-white sm:text-2xl">Modo actual</h2>
      </div>

      <div className="rounded-2xl border border-cyan-300/15 bg-cyan-300/8 p-3.5 text-sm leading-6 text-cyan-50 backdrop-blur">
        <p className="text-xs uppercase tracking-[0.28em] text-cyan-100">Jugador vs Jugador</p>
        <p className="mt-1.5">
          La IA no interviene en este modo. El turno cambia automáticamente entre Jugador 1 y
          Jugador 2.
        </p>
      </div>
    </section>
  ) : (
    <RulePanel
      lastAiDecision={lastAiDecision}
      previewRule={previewAnalysis?.selectedMove ?? null}
      searchLabel={searchLabel}
      compact
    />
  )

  return (
    <main className="min-h-screen w-full bg-[radial-gradient(circle_at_top,_rgba(34,211,238,0.22),_transparent_28%),linear-gradient(160deg,_#07111d_0%,_#030712_48%,_#111827_100%)] px-5 py-4 text-white sm:px-6">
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
              gameMode={gameMode}
              starter={starter}
              difficulty={difficulty}
              onGameModeChange={handleGameModeChange}
              onStarterChange={handleStarterChange}
              onDifficultyChange={handleDifficultyChange}
              humanPlayer={humanPlayer}
              aiPlayer={aiPlayer}
              playerOneSymbol={playerOneSymbol}
              playerTwoSymbol={playerTwoSymbol}
              disabled={gameStarted}
            />
          </div>

          <div className="order-3 grid gap-4 lg:col-start-2 lg:row-start-2">
            <Board
              board={board}
              onCellClick={handleCellClick}
              onStart={handleStartGame}
              onRestart={() => resetGame()}
              sidePanel={sidePanel}
              disabled={!gameStarted || isAiThinking || gameStatus.isTerminal}
              gameStarted={gameStarted}
              showResultModal={Boolean(resultLabel) && !resultModalDismissed}
              onDismissResult={handleAcceptResult}
              winningLine={gameStatus.winningLine}
              statusLabel={statusLabel}
              resultLabel={resultLabel}
              resultDetail={resultDetail}
              turnLabel={turnLabel}
              primaryLabel={primaryLabel}
              primaryPlayer={primaryPlayer}
              secondaryLabel={secondaryLabel}
              secondaryPlayer={secondaryPlayer}
              aiThinkingLabel={aiThinkingLabel}
              isAiThinking={isAiThinking}
              playingHint={playingHint}
            />
          </div>
        </div>
      </div>
    </main>
  )
}

export default App