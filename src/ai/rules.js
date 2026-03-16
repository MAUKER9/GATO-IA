function createRecommendation(rule, index, reason, extra = {}) {
  return {
    type: 'rule-recommendation',
    ruleId: rule.id,
    priority: rule.priority,
    index,
    reason,
    ...extra,
  }
}

// Reglas de producción ordenadas por prioridad para el mecanismo de control.
export const PRODUCTION_RULES = [
  {
    id: 'ganar-en-un-movimiento',
    priority: 100,
    haltOnMatch: true,
    description: 'IF existe una jugada ganadora inmediata THEN jugarla',
    when: ({ knowledgeBase, getFacts }) =>
      knowledgeBase.status.status === 'ongoing'
        ? getFacts('winning-move').filter((fact) => fact.player === knowledgeBase.player)
        : [],
    then: ({ rule, matches }) =>
      matches.map((match) =>
        createRecommendation(rule, match.index, 'Completa una línea ganadora inmediata', {
          category: 'forced',
          line: match.line,
        })
      ),
  },
  {
    id: 'bloquear-derrota-inmediata',
    priority: 90,
    haltOnMatch: true,
    description: 'IF el oponente puede ganar en el siguiente turno THEN bloquearlo',
    when: ({ knowledgeBase, getFacts }) =>
      knowledgeBase.status.status === 'ongoing' ? getFacts('blocking-move') : [],
    then: ({ rule, matches }) =>
      matches.map((match) =>
        createRecommendation(rule, match.index, 'Bloquea una victoria inmediata del oponente', {
          category: 'forced',
          line: match.line,
        })
      ),
  },
  {
    id: 'crear-fork',
    priority: 80,
    haltOnMatch: false,
    description: 'IF existe una jugada que crea dos amenazas THEN crear el fork',
    when: ({ knowledgeBase, getFacts }) =>
      knowledgeBase.status.status === 'ongoing' ? getFacts('fork-move') : [],
    then: ({ rule, matches }) =>
      matches.map((match) =>
        createRecommendation(rule, match.index, 'Crea una doble amenaza para el siguiente turno', {
          category: 'tactical',
          resultingWinningMoves: match.resultingWinningMoves,
        })
      ),
  },
  {
    id: 'bloquear-fork-oponente',
    priority: 70,
    haltOnMatch: false,
    description: 'IF el oponente puede crear un fork THEN ocupar esa casilla de corte',
    when: ({ knowledgeBase, getFacts }) =>
      knowledgeBase.status.status === 'ongoing' ? getFacts('opponent-fork-threat') : [],
    then: ({ rule, matches }) =>
      matches.map((match) =>
        createRecommendation(rule, match.index, 'Evita que el oponente cree una doble amenaza', {
          category: 'tactical',
          resultingWinningMoves: match.resultingWinningMoves,
        })
      ),
  },
  {
    id: 'tomar-centro',
    priority: 60,
    haltOnMatch: false,
    description: 'IF el centro está libre THEN tomar el centro',
    when: ({ knowledgeBase, getFacts }) =>
      knowledgeBase.status.status === 'ongoing' ? getFacts('center-available') : [],
    then: ({ rule, matches }) =>
      matches.map((match) =>
        createRecommendation(rule, match.index, 'Ocupa el centro para maximizar opciones futuras', {
          category: 'heuristic',
        })
      ),
  },
  {
    id: 'tomar-esquina-opuesta',
    priority: 50,
    haltOnMatch: false,
    description: 'IF el oponente ocupa una esquina THEN tomar la esquina opuesta libre',
    when: ({ knowledgeBase, getFacts }) =>
      knowledgeBase.status.status === 'ongoing' ? getFacts('opposite-corner-move') : [],
    then: ({ rule, matches }) =>
      matches.map((match) =>
        createRecommendation(rule, match.index, 'Responde a una esquina rival con la esquina opuesta', {
          category: 'heuristic',
          againstCorner: match.againstCorner,
        })
      ),
  },
  {
    id: 'tomar-esquina-libre',
    priority: 40,
    haltOnMatch: false,
    description: 'IF hay una esquina libre THEN tomar una esquina',
    when: ({ knowledgeBase, getFacts }) =>
      knowledgeBase.status.status === 'ongoing' ? getFacts('corner-available') : [],
    then: ({ rule, matches }) =>
      matches.map((match) =>
        createRecommendation(rule, match.index, 'Ocupar una esquina mantiene buenas bifurcaciones', {
          category: 'heuristic',
        })
      ),
  },
  {
    id: 'tomar-borde-libre',
    priority: 30,
    haltOnMatch: false,
    description: 'IF solo quedan bordes convenientes THEN tomar un borde',
    when: ({ knowledgeBase, getFacts }) =>
      knowledgeBase.status.status === 'ongoing' ? getFacts('edge-available') : [],
    then: ({ rule, matches }) =>
      matches.map((match) =>
        createRecommendation(rule, match.index, 'Usa un borde como alternativa restante', {
          category: 'heuristic',
        })
      ),
  },
]

export default PRODUCTION_RULES
