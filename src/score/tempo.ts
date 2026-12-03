import type { TempoName } from './types'

export const TEMPO_MARKS: { name: TempoName; bpm: number }[] = [
  { name: 'Grave', bpm: 35 },
  { name: 'Largo', bpm: 50 },
  { name: 'Adagio', bpm: 65 },
  { name: 'Andante', bpm: 92 },
  { name: 'Moderato', bpm: 114 },
  { name: 'Allegretto', bpm: 110 },
  { name: 'Allegro', bpm: 144 },
  { name: 'Vivace', bpm: 166 },
  { name: 'Presto', bpm: 184 },
  { name: 'Prestissimo', bpm: 208 },
]

export function isTempoName(value: string): value is TempoName {
  return TEMPO_MARKS.some((mark) => mark.name === value)
}

export function applyTempo<T extends { bpm: number; tempo?: TempoName }>(score: T, name: TempoName): T {
  const mark = TEMPO_MARKS.find((item) => item.name === name)
  if (!mark) return score
  return { ...score, tempo: name, bpm: mark.bpm }
}

export function clearTempo<T extends { tempo?: TempoName }>(score: T): T {
  const next = { ...score }
  delete next.tempo
  return next
}
