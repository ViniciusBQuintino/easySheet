import type { KeyName, Score } from './types'

export const KEY_SIGNATURES: { id: KeyName; label: string; accidentals: { pitch: string; step: number }[] }[] = [
  { id: 'C', label: 'Dó maior', accidentals: [] },
  { id: 'G', label: 'Sol maior', accidentals: [{ pitch: 'F#', step: 8 }] },
  { id: 'D', label: 'Ré maior', accidentals: [{ pitch: 'F#', step: 8 }, { pitch: 'C#', step: 5 }] },
  { id: 'A', label: 'Lá maior', accidentals: [{ pitch: 'F#', step: 8 }, { pitch: 'C#', step: 5 }, { pitch: 'G#', step: 9 }] },
  { id: 'F', label: 'Fá maior', accidentals: [{ pitch: 'Bb', step: 4 }] },
  { id: 'Bb', label: 'Sib maior', accidentals: [{ pitch: 'Bb', step: 4 }, { pitch: 'Eb', step: 7 }] },
]

export function isKeyName(value: string): value is KeyName {
  return KEY_SIGNATURES.some((item) => item.id === value)
}

export function keyAccidentals(key: KeyName | undefined) {
  return KEY_SIGNATURES.find((item) => item.id === (key ?? 'C'))?.accidentals ?? []
}

export function setKey(score: Score, key: KeyName): Score {
  if (!isKeyName(key)) throw new Error('Armadura inválida.')
  if (key === 'C') {
    const next = { ...score }
    delete next.key
    return next
  }
  return { ...score, key }
}
