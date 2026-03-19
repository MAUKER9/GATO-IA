import Cell from './Cell.jsx'

function Board({
  theme = 'dark',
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
  primaryLabel,
  primaryPlayer,
  secondaryLabel,
  secondaryPlayer,
  aiThinkingLabel,
  isAiThinking,
  playingHint,
}) {
  const winningSet = new Set(winningLine ?? [])
  const isLight = theme === 'light'

  const footerMessage = !gameStarted
    ? 'Pulsa Iniciar para habilitar la partida.'
    : resultLabel
      ? 'La partida ha terminado. Usa Reiniciar para comenzar una nueva ronda.'
      : aiThinkingLabel
        ? aiThinkingLabel
        : playingHint

  return (
    <section
      className={`ui-fade-up rounded-[2rem] p-4 backdrop-blur xl:p-5 ${
        isLight
          ? 'border border-slate-200/80 bg-white/76 shadow-[0_24px_90px_rgba(148,163,184,0.2)]'
          : 'border border-white/10 bg-slate-900/65 shadow-[0_24px_90px_rgba(0,0,0,0.3)]'
      }`}
      style={{ '--enter-delay': '100ms' }}
    >
      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p
            className={`text-xs font-semibold uppercase tracking-[0.35em] ${
              isLight ? 'text-cyan-700' : 'text-cyan-200/70'
            }`}
          >
            Tablero 3x3
          </p>
          <h2 className={`mt-1.5 text-xl font-semibold sm:text-2xl ${isLight ? 'text-slate-900' : 'text-white'}`}>
            Partida en curso
          </h2>
        </div>

        <div className="flex flex-wrap gap-1.5 text-xs sm:text-sm">
          <span
            className={`rounded-full border px-2.5 py-1 ${
              isLight
                ? 'border-emerald-400/30 bg-emerald-100 text-emerald-700'
                : 'border-emerald-300/20 bg-emerald-400/10 text-emerald-100'
            }`}
          >
            {primaryLabel}: {primaryPlayer}
          </span>
          <span
            className={`rounded-full border px-2.5 py-1 ${
              isLight
                ? 'border-amber-400/30 bg-amber-100 text-amber-700'
                : 'border-amber-300/20 bg-amber-400/10 text-amber-100'
            }`}
          >
            {secondaryLabel}: {secondaryPlayer}
          </span>
        </div>
      </div>

      <div
        className={`mb-4 grid gap-2.5 rounded-[1.6rem] p-2.5 ${
          isLight ? 'border border-slate-200 bg-slate-50/75' : 'border border-white/8 bg-slate-950/70'
        }`}
      >
        <div
          className={`flex flex-wrap items-center justify-between gap-2 rounded-2xl px-3 py-2.5 ${
            isLight ? 'border border-slate-200 bg-white/75' : 'border border-white/8 bg-slate-900/70'
          }`}
        >
          <div>
            <p className={`text-xs uppercase tracking-[0.28em] ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
              Estado
            </p>
            <p className={`mt-1 text-sm font-semibold sm:text-base ${isLight ? 'text-slate-900' : 'text-white'}`}>
              {statusLabel}
            </p>
          </div>
          <div className="text-right">
            <p className={`text-xs uppercase tracking-[0.28em] ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
              Turno
            </p>
            <p
              className={`mt-1 text-sm font-semibold sm:text-base ${
                isLight ? 'text-cyan-700' : 'text-cyan-100'
              }`}
            >
              {turnLabel}
            </p>
          </div>
        </div>

        <div className="grid items-center gap-3 lg:grid-cols-[320px_minmax(0,460px)_320px] lg:justify-center">
          <div
            className={`grid gap-3 rounded-[1.7rem] p-3 backdrop-blur transition lg:self-center lg:justify-self-start ${
              isLight
                ? 'border border-slate-200 bg-white/72 shadow-[0_20px_70px_rgba(148,163,184,0.16)]'
                : 'border border-white/10 bg-slate-900/55 shadow-[0_20px_70px_rgba(0,0,0,0.25)]'
            } ${showResultModal ? 'pointer-events-none opacity-0' : 'opacity-100'}`}
          >
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={onStart}
                disabled={gameStarted}
                className={`rounded-full px-4 py-2 text-sm font-semibold backdrop-blur transition ${
                  gameStarted
                    ? isLight
                      ? 'cursor-not-allowed border border-slate-200 bg-slate-100 text-slate-400'
                      : 'cursor-not-allowed border border-white/10 bg-white/5 text-slate-500'
                    : isLight
                      ? 'border border-emerald-400/40 bg-emerald-100 text-emerald-700 hover:border-emerald-500/60 hover:bg-emerald-200/70'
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
                    ? isLight
                      ? 'cursor-not-allowed border border-slate-200 bg-slate-100 text-slate-400'
                      : 'cursor-not-allowed border border-white/10 bg-white/5 text-slate-500'
                    : isLight
                      ? 'border border-amber-400/40 bg-amber-100 text-amber-700 hover:border-amber-500/60 hover:bg-amber-200/70'
                      : 'border border-amber-300/35 bg-amber-300/12 text-amber-50 hover:border-amber-200/60 hover:bg-amber-300/18'
                }`}
              >
                Reiniciar
              </button>
            </div>

            <div
              className={`rounded-2xl px-3.5 py-2.5 text-xs backdrop-blur sm:text-sm ${
                !gameStarted
                  ? isLight
                    ? 'border border-slate-200 bg-slate-50/85 text-slate-600'
                    : 'border border-white/8 bg-slate-950/55 text-slate-300'
                  : isAiThinking
                    ? isLight
                      ? 'border border-amber-300/50 bg-amber-100/80 text-amber-700'
                      : 'border border-amber-300/20 bg-amber-300/10 text-amber-50'
                    : resultLabel
                      ? isLight
                        ? 'border border-cyan-300/45 bg-cyan-50/90 text-cyan-800'
                        : 'border border-cyan-300/15 bg-cyan-300/8 text-cyan-50'
                      : isLight
                        ? 'border border-slate-200 bg-slate-50/85 text-slate-600'
                        : 'border border-white/8 bg-slate-950/55 text-slate-300'
              }`}
            >
              <p className={isAiThinking ? 'animate-pulse font-medium' : ''}>{footerMessage}</p>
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
                  theme={theme}
                />
              ))}
            </div>

            {showResultModal ? (
              <div
                className={`ui-fade-in absolute inset-0 z-10 flex items-center justify-center rounded-[1.7rem] ${
                  isLight ? 'bg-white/20 backdrop-blur-[2px]' : 'bg-slate-950/35 backdrop-blur-[2px]'
                }`}
              >
                <div
                  className={`ui-scale-in mx-4 w-full max-w-xs rounded-[1.7rem] p-5 text-center backdrop-blur-md ${
                    isLight
                      ? 'border border-cyan-300/35 bg-white/82 shadow-[0_20px_70px_rgba(148,163,184,0.25)]'
                      : 'border border-cyan-300/20 bg-slate-900/80 shadow-[0_20px_70px_rgba(0,0,0,0.35)]'
                  }`}
                >
                  <p
                    className={`text-xs font-semibold uppercase tracking-[0.35em] ${
                      isLight ? 'text-cyan-700' : 'text-cyan-100/75'
                    }`}
                  >
                    Resultado final
                  </p>
                  <p className={`mt-3 text-xl font-semibold ${isLight ? 'text-slate-900' : 'text-white'}`}>
                    {resultLabel}
                  </p>
                  <div className="mt-4 flex justify-center gap-2">
                    <button
                      type="button"
                      onClick={onDismissResult}
                      className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                        isLight
                          ? 'border border-slate-200 bg-slate-100 text-slate-700 hover:border-slate-300 hover:bg-white'
                          : 'border border-white/15 bg-white/5 text-slate-100 hover:border-white/25 hover:bg-white/10'
                      }`}
                    >
                      Aceptar
                    </button>
                    <button
                      type="button"
                      onClick={onRestart}
                      className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                        isLight
                          ? 'border border-cyan-400/45 bg-cyan-100 text-cyan-800 hover:border-cyan-500/60 hover:bg-cyan-200/80'
                          : 'border border-cyan-300/35 bg-cyan-300/12 text-cyan-50 hover:border-cyan-200/60 hover:bg-cyan-300/18'
                      }`}
                    >
                      Reintentar
                    </button>
                  </div>
                </div>
              </div>
            ) : null}
          </div>

          <div
            className={`grid gap-3 transition lg:self-center lg:justify-self-start ${showResultModal ? 'pointer-events-none opacity-0' : 'opacity-100'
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
