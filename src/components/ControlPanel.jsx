const MODE_OPTIONS = [
  {
    value: 'pvc',
    label: 'Jugador vs IA',
    hint: 'Un jugador humano compite contra la inteligencia artificial.',
  },
  {
    value: 'pvp',
    label: 'Jugador vs Jugador',
    hint: 'Dos jugadores humanos compiten en el mismo dispositivo.',
  },
]

const DIFFICULTY_OPTIONS = [
  {
    value: 'easy',
    label: 'Fácil',
    hint: 'La IA selecciona movimientos aleatorios entre las casillas disponibles.',
  },
  {
    value: 'medium',
    label: 'Medio',
    hint: 'La IA utiliza reglas IF-THEN para detectar jugadas básicas como ganar o bloquear.',
  },
  {
    value: 'hard',
    label: 'Difícil',
    hint: 'La IA aplica reglas estratégicas y el algoritmo Minimax con poda alpha-beta para evaluar posibles jugadas y elegir la mejor.',
    details: [
      'Minimax: analiza los posibles estados del juego para elegir la mejor jugada.',
      'Alpha-beta: optimiza Minimax descartando ramas que no cambian la decisión final.',
    ],
  },
]

function getStarterOptions(gameMode) {
  if (gameMode === 'pvp') {
    return [
      {
        value: 'human',
        label: 'Jugador 1 inicia',
        hint: 'El Jugador 1 toma X y realiza el primer movimiento.',
      },
      {
        value: 'ai',
        label: 'Jugador 2 inicia',
        hint: 'El Jugador 2 toma X y realiza el primer movimiento.',
      },
    ]
  }

  return [
    {
      value: 'human',
      label: 'Humano inicia',
      hint: 'El jugador humano toma X y realiza el primer movimiento.',
    },
    {
      value: 'ai',
      label: 'IA inicia',
      hint: 'La IA toma X y realiza el primer movimiento.',
    },
  ]
}

function SegmentGroup({ title, options, value, onChange, disabled = false }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-400">{title}</p>
      <div className="mt-1.5 grid gap-1.5">
        {options.map((option) => {
          const active = option.value === value

          return (
            <button
              key={option.value}
              type="button"
              onClick={() => onChange(option.value)}
              disabled={disabled}
              className={`rounded-2xl border px-3 py-2 text-left transition ${disabled
                  ? active
                    ? 'cursor-not-allowed border-cyan-300/35 bg-cyan-300/8 text-slate-200'
                    : 'cursor-not-allowed border-white/8 bg-slate-950/45 text-slate-500'
                  : active
                    ? 'border-cyan-300/70 bg-cyan-300/12 text-white shadow-[0_0_22px_rgba(103,232,249,0.18)]'
                    : 'border-white/10 bg-slate-950/60 text-slate-300 hover:border-white/20 hover:bg-slate-900/80'
                }`}
            >
              <div className="text-sm font-semibold sm:text-[15px]">{option.label}</div>
              <div className="mt-0.5 text-xs leading-5 text-slate-400 sm:text-sm">{option.hint}</div>
              {option.details ? (
                <div className="mt-1 space-y-0.5 text-[11px] leading-4 text-slate-400 sm:text-xs sm:leading-5">
                  {option.details.map((detail) => (
                    <p key={detail}>{detail}</p>
                  ))}
                </div>
              ) : null}
            </button>
          )
        })}
      </div>
    </div>
  )
}

function ControlPanel({
  gameMode,
  starter,
  difficulty,
  onGameModeChange,
  onStarterChange,
  onDifficultyChange,
  humanPlayer,
  aiPlayer,
  playerOneSymbol,
  playerTwoSymbol,
  disabled = false,
}) {
  const isPvP = gameMode === 'pvp'
  const starterOptions = getStarterOptions(gameMode)

  return (
    <section className="rounded-[2rem] border border-white/10 bg-slate-900/65 p-3.5 shadow-[0_24px_90px_rgba(0,0,0,0.25)] backdrop-blur xl:p-4">
      <div className="mb-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.35em] text-amber-200/70">
            Configuración
          </p>
        </div>
      </div>

      <div className="grid gap-3">
        <div className="rounded-2xl border border-white/8 bg-slate-950/65 p-3 text-sm text-slate-300">
          <p className="font-semibold text-white">Asignación actual</p>

          {isPvP ? (
            <>
              <p className="mt-1.5">
                Jugador 1 juega con{' '}
                <span className="font-semibold text-emerald-200">{playerOneSymbol}</span>.
              </p>
              <p>
                Jugador 2 juega con{' '}
                <span className="font-semibold text-amber-200">{playerTwoSymbol}</span>.
              </p>
            </>
          ) : (
            <>
              <p className="mt-1.5">
                Humano juega con{' '}
                <span className="font-semibold text-emerald-200">{humanPlayer}</span>.
              </p>
              <p>
                IA juega con <span className="font-semibold text-amber-200">{aiPlayer}</span>.
              </p>
            </>
          )}
        </div>

        <SegmentGroup
          title="Modo de juego"
          options={MODE_OPTIONS}
          value={gameMode}
          onChange={onGameModeChange}
          disabled={disabled}
        />

        <SegmentGroup
          title="Quién inicia"
          options={starterOptions}
          value={starter}
          onChange={onStarterChange}
          disabled={disabled}
        />

        {!isPvP ? (
          <SegmentGroup
            title="Dificultad"
            options={DIFFICULTY_OPTIONS}
            value={difficulty}
            onChange={onDifficultyChange}
            disabled={disabled}
          />
        ) : null}
      </div>
    </section>
  )
}

export default ControlPanel