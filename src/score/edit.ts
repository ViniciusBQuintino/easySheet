import { ScoreError } from './parse'
import type { ArticulationName, NoteEvent, Score, TechniqueName } from './types'

const PITCH = /^[A-G](?:##|bb|#|b)?[0-8]$/
const PLAIN_BEATS = [4, 2, 1, 0.5, 0.25, 0.125, 0.0625]

export function insertNote(score: Score, index: number, note: NoteEvent): Score {
  if (index < 0 || index > score.notes.length) throw new ScoreError('Índice inválido.')
  const notes = score.notes.slice()
  notes.splice(index, 0, note)
  return { ...score, notes }
}

export function moveNote(score: Score, fromIndex: number, toIndex: number): Score {
  const note = score.notes[fromIndex]
  if (!note) throw new ScoreError('Índice inválido.')
  const remaining = removeNote(score, fromIndex)
  const index = Math.max(0, Math.min(toIndex, remaining.notes.length))
  return insertNote(remaining, index, note)
}

export function removeNote(score: Score, index: number): Score {
  assertIndex(score, index)
  return { ...score, notes: score.notes.filter((_, noteIndex) => noteIndex !== index) }
}

export function changePitch(score: Score, index: number, pitch: string): Score {
  const current = assertIndex(score, index)
  if ('rest' in current) throw new ScoreError('Pausa não tem altura.')
  if (!PITCH.test(pitch)) throw new ScoreError('Altura inválida.')
  const notes = score.notes.slice()
  notes[index] = { ...current, pitch }
  return { ...score, notes }
}

export function changeBeats(score: Score, index: number, beats: number): Score {
  const current = assertIndex(score, index)
  if (!Number.isFinite(beats) || beats <= 0) {
    throw new ScoreError('Duração precisa ser maior que zero.')
  }
  const notes = score.notes.slice()
  notes[index] = { ...current, beats }
  return { ...score, notes }
}

export function setArticulation(score: Score, index: number, articulation?: ArticulationName): Score {
  const current = assertIndex(score, index)
  if ('rest' in current) throw new ScoreError('Pausa não tem articulação.')
  const notes = score.notes.slice()
  const next: NoteEvent = { ...current }
  if (articulation) next.articulation = articulation
  else delete next.articulation
  notes[index] = next
  return { ...score, notes }
}

export function setTechnique(score: Score, index: number, technique?: TechniqueName): Score {
  const current = assertIndex(score, index)
  if ('rest' in current) throw new ScoreError('Pausa não tem técnica.')
  const notes = score.notes.slice()
  const next: NoteEvent = { ...current }
  if (technique) next.technique = technique
  else delete next.technique
  notes[index] = next
  return { ...score, notes }
}

export function toggleDot(beats: number): number {
  const plain = beats / 1.5
  if (PLAIN_BEATS.some((item) => Math.abs(item - plain) < 1e-6)) return plain
  return beats * 1.5
}

export function setBpm(score: Score, bpm: number): Score {
  if (!Number.isFinite(bpm) || bpm <= 0) throw new ScoreError('BPM precisa ser maior que zero.')
  return { ...score, bpm }
}

export function setTimeSignature(score: Score, beats: number, beatValue: number): Score {
  const allowed = beats === 2 || beats === 3 || beats === 4
  if (!allowed || beatValue !== 4) throw new ScoreError('Compasso inválido.')
  return { ...score, timeSignature: { beats, beatValue } }
}

function assertIndex(score: Score, index: number): NoteEvent {
  const note = score.notes[index]
  if (!note) throw new ScoreError('Índice inválido.')
  return note
}
