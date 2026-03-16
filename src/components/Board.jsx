import Cell from './Cell.jsx'

function Board({
  board,
  onCellClick,
  onStart,
  onRestart,
  sidePanel,
  disabled,
  gameStarted,
  showResultModal,
  onDismissResult,
  winningLine,
  statusLabel,
  resultLabel,
  turnLabel,
  humanPlayer,
  aiPlayer,
  aiThinkingLabel,
  isAiThinking,
}) {
  const winningSet = new Set(winningLine ?? [])
  const footerMessage = !gameStarted
    ? 'Pulsa Iniciar para habilitar la partida.'
    : resultLabel
      ? 'La partida ha terminado. Usa Reiniciar para comenzar una nueva ronda.'
      : aiThinkingLabel
      ? aiThinkingLabel
      : 'Haz tu movimiento y la IA respondera automaticamente segun la dificultad elegida.'

  return (
    <section className="rounded-[2rem] border border-white/10 bg-slate-900/65 p-4 shadow-[0_24px_90px_rgba(0,0,0,0.3)] backdrop-blur xl:p-5">
      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.35em] text-cyan-200/70">
            Tablero 3x3
          </p>
          <h2 className="mt-1.5 text-xl font-semibold text-white sm:text-2xl">Partida en curso</h2>
        </div>

        <div className="flex flex-wrap gap-1.5 text-xs sm:text-sm">
          <span className="rounded-full border border-emerald-300/20 bg-emerald-400/10 px-2.5 py-1 text-emerald-100">
            Humano: {humanPlayer}
          </span>
          <span className="rounded-full border border-amber-300/20 bg-amber-400/10 px-2.5 py-1 text-amber-100">
            IA: {aiPlayer}
          </span>
        </div>
      </div>

      <div className="mb-4 grid gap-2.5 rounded-[1.6rem] border border-white/8 bg-slate-950/70 p-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/8 bg-slate-900/70 px-3 py-2.5">
          <div>
            <p className="text-xs uppercase tracking-[0.28em] text-slate-400">Estado</p>
            <p className="mt-1 text-sm font-semibold text-white sm:text-base">{statusLabel}</p>
          </div>
          <div className="text-right">
            <p className="text-xs uppercase tracking-[0.28em] text-slate-400">Turno</p>
            <p className="mt-1 text-sm font-semibold text-cyan-100 sm:text-base">{turnLabel}</p>
          </div>
        </div>

        <div className="grid items-center gap-3 lg:grid-cols-[320px_minmax(0,460px)_320px] lg:justify-center">
          <div
            className={`grid gap-3 rounded-[1.7rem] border border-white/10 bg-slate-900/55 p-3 shadow-[0_20px_70px_rgba(0,0,0,0.25)] backdrop-blur transition lg:self-center lg:justify-self-start ${
              showResultModal ? 'pointer-events-none opacity-0' : 'opacity-100'
            }`}
          >
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={onStart}
                disabled={gameStarted}
                className={`rounded-full px-4 py-2 text-sm font-semibold backdrop-blur transition ${
                  gameStarted
                    ? 'cursor-not-allowed border border-white/10 bg-white/5 text-slate-500'
                    : 'border border-emerald-300/35 bg-emerald-300/12 text-emerald-50 hover:border-emerald-200/60 hover:bg-emerald-300/18'
                }`}
              >
                Iniciar
              </button>

              <button
                type="button"
                onClick={onRestart}
                disabled={!gameStarted}
                className={`rounded-full px-4 py-2 text-sm font-semibold backdrop-blur transition ${
                  !gameStarted
                    ? 'cursor-not-allowed border border-white/10 bg-white/5 text-slate-500'
                    : 'border border-amber-300/35 bg-amber-300/12 text-amber-50 hover:border-amber-200/60 hover:bg-amber-300/18'
                }`}
              >
                Reiniciar
              </button>
            </div>

            <div
              className={`rounded-2xl px-3.5 py-2.5 text-xs backdrop-blur sm:text-sm ${
                !gameStarted
                  ? 'border border-white/8 bg-slate-950/55 text-slate-300'
                  : isAiThinking
                  ? 'border border-amber-300/20 bg-amber-300/10 text-amber-50'
                  : resultLabel
                    ? 'border border-cyan-300/15 bg-cyan-300/8 text-cyan-50'
                    : 'border border-white/8 bg-slate-950/55 text-slate-300'
              }`}
            >
              <p className={isAiThinking ? 'font-medium animate-pulse' : ''}>{footerMessage}</p>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[420px] sm:max-w-[460px] lg:col-start-2">
            <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
              {board.map((cell, index) => (
                <Cell
                  key={index}
                  index={index}
                  value={cell}
                  onClick={onCellClick}
                  disabled={disabled || cell !== null}
                  isWinningCell={winningSet.has(index)}
                />
              ))}
            </div>

            {showResultModal ? (
              <div className="absolute inset-0 z-10 flex items-center justify-center rounded-[1.7rem] bg-slate-950/35 backdrop-blur-[2px]">
                <div className="mx-4 w-full max-w-xs rounded-[1.7rem] border border-cyan-300/20 bg-slate-900/80 p-5 text-center shadow-[0_20px_70px_rgba(0,0,0,0.35)] backdrop-blur-md">
                  <p className="text-xs font-semibold uppercase tracking-[0.35em] text-cyan-100/75">
                    Resultado final
                  </p>
                  <p className="mt-3 text-xl font-semibold text-white">{resultLabel}</p>
                  <div className="mt-4 flex justify-center gap-2">
                    <button
                      type="button"
                      onClick={onDismissResult}
                      className="rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm font-semibold text-slate-100 transition hover:border-white/25 hover:bg-white/10"
                    >
                      Aceptar
                    </button>
                    <button
                      type="button"
                      onClick={onRestart}
                      className="rounded-full border border-cyan-300/35 bg-cyan-300/12 px-4 py-2 text-sm font-semibold text-cyan-50 transition hover:border-cyan-200/60 hover:bg-cyan-300/18"
                    >
                      Reintentar
                    </button>
                  </div>
                </div>
              </div>
            ) : null}
          </div>

          <div
            className={`grid gap-3 transition lg:self-center lg:justify-self-start ${
              showResultModal ? 'pointer-events-none opacity-0' : 'opacity-100'
            }`}
          >
            {sidePanel}
          </div>
        </div>
      </div>

    </section>
  )
}

export default Board
