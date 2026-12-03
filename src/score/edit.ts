import { ScoreError } from './parse'
import type { NoteEvent, Score } from './types'

const PITCH = /^[A-G](?:#|b)?[0-8]$/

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
  notes[index] = { pitch, beats: current.beats }
  return { ...score, notes }
}

export function changeBeats(score: Score, index: number, beats: number): Score {
  const current = assertIndex(score, index)
  if (!Number.isFinite(beats) || beats <= 0) {
    throw new ScoreError('Duração precisa ser maior que zero.')
  }
  const notes = score.notes.slice()
  notes[index] = 'rest' in current ? { rest: true, beats } : { pitch: current.pitch, beats }
  return { ...score, notes }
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
