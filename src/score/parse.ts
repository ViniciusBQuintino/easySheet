import type { NoteEvent, Score, TempoName } from './types'
import { isTempoName } from './tempo'

export type { NoteEvent, Score } from './types'

export class ScoreError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'ScoreError'
  }
}

const PITCH = /^[A-G](?:#|b)?[0-8]$/

export function parseScore(input: unknown): Score {
  if (!isRecord(input)) throw new ScoreError('Partitura inválida.')
  if (typeof input.title !== 'string' || input.title.length === 0) {
    throw new ScoreError('Título inválido.')
  }
  if (
    !isRecord(input.timeSignature) ||
    !isPositiveNumber(input.timeSignature.beats) ||
    !isPositiveNumber(input.timeSignature.beatValue)
  ) {
    throw new ScoreError('Compasso inválido.')
  }
  if (!isPositiveNumber(input.bpm)) throw new ScoreError('BPM precisa ser maior que zero.')
  if (!Array.isArray(input.notes)) throw new ScoreError('Partitura inválida.')
  const tempo = readTempo(input.tempo)

  return {
    title: input.title,
    timeSignature: {
      beats: input.timeSignature.beats,
      beatValue: input.timeSignature.beatValue,
    },
    bpm: input.bpm,
    ...(tempo ? { tempo } : {}),
    notes: input.notes.map(parseNote),
  }
}

function parseNote(input: unknown): NoteEvent {
  if (!isRecord(input) || !isPositiveNumber(input.beats)) {
    throw new ScoreError('Duração precisa ser maior que zero.')
  }
  if (input.rest === true) return { rest: true, beats: input.beats }
  if (typeof input.pitch !== 'string' || !PITCH.test(input.pitch)) {
    throw new ScoreError('Altura inválida.')
  }
  return { pitch: input.pitch, beats: input.beats }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isPositiveNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0
}

function readTempo(value: unknown): TempoName | undefined {
  if (value === undefined) return undefined
  if (typeof value === 'string' && isTempoName(value)) return value
  throw new ScoreError('Andamento inválido.')
}
