function formatFactDetails(fact) {
  const details = Object.entries(fact)
    .filter(([key]) => key !== 'type')
    .map(([key, value]) => {
      const normalizedValue = Array.isArray(value) ? value.join(', ') : String(value)
      return `${key}: ${normalizedValue}`
    })

  return details.join(' | ')
}

function formatStatus(status, winner) {
  if (status === 'won') {
    return `Victoria de ${winner}`
  }

  if (status === 'draw') {
    return 'Empate'
  }

  return 'Juego en curso'
}

function InfoPanel({
  analysis,
  gameStatus,
  currentPlayer,
  humanPlayer,
  aiPlayer,
  searchLabel,
  exploredDepth,
  terminalLabel,
  spaceExplanation,
  bfsStats,
  dfsStats,
  board,
  isAiThinking,
}) {
  const factGroups = analysis.knowledgeBase.facts.reduce((groups, fact) => {
    groups[fact.type] = (groups[fact.type] ?? 0) + 1
    return groups
  }, {})

  const featuredFacts = analysis.knowledgeBase.facts
    .filter((fact) => !['line-state', 'empty-cell', 'available-move', 'occupied-cell'].includes(fact.type))
    .slice(0, 8)

  return (
    <section className="rounded-[2rem] border border-white/10 bg-slate-900/65 p-5 shadow-[0_24px_90px_rgba(0,0,0,0.25)] backdrop-blur xl:p-6">
      <div className="mb-5">
        <p className="text-xs font-semibold uppercase tracking-[0.35em] text-cyan-200/70">
          Sistema de IA
        </p>
        <h2 className="mt-2 text-2xl font-semibold text-white">Panel de inferencia</h2>
      </div>

      <div className="grid gap-4">
        <div className="grid gap-3 md:grid-cols-2">
          <div className="rounded-2xl border border-white/8 bg-slate-950/65 p-4">
            <p className="text-xs uppercase tracking-[0.28em] text-slate-400">Estado actual</p>
            <p className="mt-2 text-lg font-semibold text-white">
              {formatStatus(gameStatus.status, gameStatus.winner)}
            </p>
            <div className="mt-3 space-y-1 text-sm text-slate-300">
              <p>Humano: {humanPlayer}</p>
              <p>IA: {aiPlayer}</p>
              <p>Turno actual: {currentPlayer ?? 'Sin turno'}</p>
              <p>Estado terminal: {terminalLabel}</p>
              <p>Casillas libres: {board.filter((cell) => cell === null).length}</p>
            </div>
          </div>

          <div className="rounded-2xl border border-white/8 bg-slate-950/65 p-4">
            <p className="text-xs uppercase tracking-[0.28em] text-slate-400">Busqueda usada</p>
            <p className="mt-2 text-lg font-semibold text-white">{searchLabel}</p>
            <div className="mt-3 space-y-1 text-sm text-slate-300">
              <p>Profundidad explorada: {exploredDepth}</p>
              <p>Hechos detectados: {analysis.knowledgeBase.facts.length}</p>
              <p>Reglas disparadas: {analysis.firedRules.length}</p>
              <p>{isAiThinking ? 'La IA esta evaluando el siguiente turno.' : 'La IA espera la siguiente jugada.'}</p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-white/8 bg-slate-950/65 p-4">
          <p className="text-xs uppercase tracking-[0.28em] text-slate-400">Hechos detectados</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {Object.entries(factGroups).map(([type, count]) => (
              <span
                key={type}
                className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-200"
              >
                {type} x{count}
              </span>
            ))}
          </div>

          <div className="mt-4 grid gap-2">
            {featuredFacts.map((fact, index) => (
              <div
                key={`${fact.type}-${index}`}
                className="rounded-xl border border-white/8 bg-slate-900/80 px-3 py-2 text-sm text-slate-300"
              >
                <span className="font-semibold text-white">{fact.type}</span>
                <span className="text-slate-400"> | {formatFactDetails(fact)}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-white/8 bg-slate-950/65 p-4">
          <p className="text-xs uppercase tracking-[0.28em] text-slate-400">Espacio de estados</p>
          <p className="mt-3 text-sm leading-6 text-slate-300">{spaceExplanation}</p>

          <div className="mt-4 grid gap-3 md:grid-cols-2">
            <div className="rounded-xl border border-cyan-300/15 bg-cyan-300/8 p-3 text-sm text-cyan-50">
              <p className="font-semibold">BFS academico</p>
              <p className="mt-2">Nodos visitados: {bfsStats?.visitedNodes ?? 0}</p>
              <p>Frontera maxima: {bfsStats?.maxFrontierSize ?? 0}</p>
              <p>Profundidad demo: {bfsStats?.maxDepthExplored ?? 0}</p>
            </div>

            <div className="rounded-xl border border-amber-300/15 bg-amber-300/8 p-3 text-sm text-amber-50">
              <p className="font-semibold">DFS academico</p>
              <p className="mt-2">Nodos visitados: {dfsStats?.visitedNodes ?? 0}</p>
              <p>Frontera maxima: {dfsStats?.maxFrontierSize ?? 0}</p>
              <p>Profundidad demo: {dfsStats?.maxDepthExplored ?? 0}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default InfoPanel
