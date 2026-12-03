import rawScore from '../scores/escala-de-sol.json'
import { parseScore } from '../score/parse'
import type { Score } from '../score/types'

export const builtinScores: { id: string; score: Score }[] = [
  { id: 'escala-de-sol', score: parseScore(rawScore) },
]
