import { addFact, createKnowledgeBase, getFactsByType, hasFact } from './facts.js'
import { PRODUCTION_RULES } from './rules.js'

function normalizeRules(rules) {
  return [...rules].sort((leftRule, rightRule) => rightRule.priority - leftRule.priority)
}

function normalizeArray(value) {
  if (!value) {
    return []
  }

  return Array.isArray(value) ? value : [value]
}

function sortRecommendations(recommendations) {
  return [...recommendations].sort((leftRecommendation, rightRecommendation) => {
    if (rightRecommendation.priority !== leftRecommendation.priority) {
      return rightRecommendation.priority - leftRecommendation.priority
    }

    if (leftRecommendation.index !== rightRecommendation.index) {
      return leftRecommendation.index - rightRecommendation.index
    }

    return leftRecommendation.ruleId.localeCompare(rightRecommendation.ruleId)
  })
}

function buildContext(knowledgeBase) {
  return {
    knowledgeBase,
    getFacts: (type) => getFactsByType(knowledgeBase, type),
    hasFact: (type, predicate) => hasFact(knowledgeBase, type, predicate),
  }
}

function buildResult(knowledgeBase, firedRules, derivedFacts, controlStrategy) {
  const recommendations = sortRecommendations(getFactsByType(knowledgeBase, 'rule-recommendation'))

  return {
    knowledgeBase,
    firedRules,
    derivedFacts,
    recommendations,
    selectedMove: recommendations[0] ?? null,
    controlStrategy,
  }
}

export class InferenceEngine {
  constructor(rules = PRODUCTION_RULES, options = {}) {
    this.rules = normalizeRules(rules)
    this.controlStrategy = options.controlStrategy ?? 'priority-forward-chaining'
    this.maxCycles = options.maxCycles ?? 3
  }

  run(boardOrKnowledgeBase, player, options = {}) {
    const knowledgeBase = Array.isArray(boardOrKnowledgeBase)
      ? createKnowledgeBase(boardOrKnowledgeBase, player)
      : boardOrKnowledgeBase

    const controlStrategy = options.controlStrategy ?? this.controlStrategy
    const stopOnRecommendation = options.stopOnRecommendation ?? false
    const maxCycles = options.maxCycles ?? this.maxCycles
    const firedRules = []
    const derivedFacts = []

    let cycle = 0
    let addedFacts = true

    while (addedFacts && cycle < maxCycles) {
      addedFacts = false
      cycle += 1

      // Encadenamiento hacia adelante: cada regla puede agregar nuevos hechos al conocimiento actual.
      for (const rule of this.rules) {
        const context = buildContext(knowledgeBase)
        const matches = normalizeArray(rule.when(context))

        if (matches.length === 0) {
          continue
        }

        const conclusions = normalizeArray(
          rule.then({
            rule,
            matches,
            ...context,
          })
        )

        const newFacts = []

        conclusions.forEach((fact) => {
          if (addFact(knowledgeBase, fact)) {
            newFacts.push(fact)
            derivedFacts.push(fact)
            addedFacts = true
          }
        })

        if (newFacts.length === 0) {
          continue
        }

        firedRules.push({
          id: rule.id,
          priority: rule.priority,
          description: rule.description,
          matches: matches.length,
          derivedFacts: newFacts.length,
        })

        const producedRecommendation = newFacts.some((fact) => fact.type === 'rule-recommendation')

        if (producedRecommendation && (stopOnRecommendation || rule.haltOnMatch || controlStrategy === 'first-hit')) {
          return buildResult(knowledgeBase, firedRules, derivedFacts, controlStrategy)
        }
      }
    }

    return buildResult(knowledgeBase, firedRules, derivedFacts, controlStrategy)
  }
}

export const defaultInferenceEngine = new InferenceEngine()

export function runInference(board, player, options = {}) {
  return defaultInferenceEngine.run(board, player, options)
}

export function inferBestMove(board, player, options = {}) {
  return runInference(board, player, options).selectedMove
}

export default defaultInferenceEngine
