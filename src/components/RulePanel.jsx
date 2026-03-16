function humanizeRuleId(ruleId) {
  if (!ruleId) {
    return 'Sin regla activa'
  }

  return ruleId
    .split('-')
    .map((fragment) => fragment.charAt(0).toUpperCase() + fragment.slice(1))
    .join(' ')
}

function getSimplifiedSearchLabel(searchLabel, minimaxActivated) {
  if (minimaxActivated) {
    return 'Minimax'
  }

  if (typeof searchLabel === 'string' && searchLabel.toLowerCase().includes('regla')) {
    return 'Reglas'
  }

  return 'Reglas'
}

function getShortExplanation(activeRule, minimaxActivated) {
  if (minimaxActivated) {
    return 'La IA evalua posibles jugadas mediante Minimax y selecciona la mejor.'
  }

  if (activeRule) {
    return 'La IA aplica reglas para seleccionar una jugada conveniente.'
  }

  return 'La IA analiza el tablero para elegir su siguiente jugada.'
}

function RulePanel({ lastAiDecision, previewRule, searchLabel, compact = false }) {
  const activeRule = lastAiDecision?.rule ?? previewRule ?? null
  const minimaxActivated = lastAiDecision?.minimaxActivated ?? false
  const simplifiedSearchLabel = getSimplifiedSearchLabel(searchLabel, minimaxActivated)
  const semanticExplanation = getShortExplanation(activeRule, minimaxActivated)
  const cardsGridClass = compact ? 'grid grid-cols-1 gap-2.5' : 'grid gap-3 sm:grid-cols-3'

  return (
    <section className="rounded-[2rem] border border-white/10 bg-slate-900/65 p-4 shadow-[0_24px_90px_rgba(0,0,0,0.25)] backdrop-blur xl:p-5">
      <div className="mb-3">
        <h2 className="text-xl font-semibold text-white sm:text-2xl">Decision actual</h2>
      </div>

      <div className="grid gap-2.5">
        <div className={cardsGridClass}>
          <div className="rounded-2xl border border-white/8 bg-slate-950/65 p-3 text-sm text-slate-300 backdrop-blur">
            <p className="text-xs uppercase tracking-[0.28em] text-slate-400">Regla detectada</p>
            <p className="mt-1.5 text-sm font-semibold text-white sm:text-base">{humanizeRuleId(activeRule?.ruleId)}</p>
          </div>

          <div className="rounded-2xl border border-white/8 bg-slate-950/65 p-3 text-sm text-slate-300 backdrop-blur">
            <p className="text-xs uppercase tracking-[0.28em] text-slate-400">Metodo de decision</p>
            <p className="mt-1.5 text-sm font-semibold text-white sm:text-base">{simplifiedSearchLabel}</p>
          </div>

          <div className="rounded-2xl border border-white/8 bg-slate-950/65 p-3 text-sm text-slate-300 backdrop-blur">
            <p className="text-xs uppercase tracking-[0.28em] text-slate-400">Minimax</p>
            <p className="mt-1.5 text-sm font-semibold text-white sm:text-base">{minimaxActivated ? 'Sí' : 'No'}</p>
          </div>
        </div>

        <div className="rounded-2xl border border-cyan-300/15 bg-cyan-300/8 p-3.5 text-sm leading-5 text-cyan-50 backdrop-blur">
          <p className="text-xs uppercase tracking-[0.28em] text-cyan-100">Motivo de la jugada</p>
          <p className="mt-1.5 text-sm font-medium text-cyan-50">{semanticExplanation}</p>
        </div>
      </div>
    </section>
  )
}

export default RulePanel
