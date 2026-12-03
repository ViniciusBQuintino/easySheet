import { timeline, totalBeats } from './timeline'
import type { Score } from './types'

export const BEAT_WIDTH = 56
export const STAFF_LEFT = 48

const LETTERS = 'CDEFGAB'
const PITCH = /^([A-G])([#b]?)([0-8])$/
const LINE_GAP = 12
const BOTTOM_LINE_Y = 96
const STAFF_STEPS = [0, 2, 4, 6, 8]

export type StaffLine = { step: number; y: number; ledger: boolean }

export type LayoutNote = {
  index: number
  x: number
  y: number | null
  staffStep: number | null
  ledgerSteps: number[]
  accidental: '' | '#' | 'b'
  rest: boolean
}

export type Layout = {
  notes: LayoutNote[]
  staffLineYs: StaffLine[]
  barlineBeats: number[]
  playheadX: (beat: number) => number
  width: number
}

export function staffStep(pitch: string): number {
  return diatonic(pitch) - diatonic('E4')
}

export function xAtBeat(beat: number): number {
  return STAFF_LEFT + beat * BEAT_WIDTH
}

export function yForStep(step: number): number {
  return BOTTOM_LINE_Y - step * (LINE_GAP / 2)
}

export function layoutScore(score: Score): Layout {
  const notes = timeline(score).map((event): LayoutNote => {
    if (event.rest || !event.pitch) {
      return {
        index: event.index,
        x: xAtBeat(event.startBeat),
        y: null,
        staffStep: null,
        ledgerSteps: [],
        accidental: '',
        rest: true,
      }
    }
    const step = staffStep(event.pitch)
    const accidental = event.pitch.includes('#') ? '#' : event.pitch.includes('b') ? 'b' : ''
    return {
      index: event.index,
      x: xAtBeat(event.startBeat),
      y: yForStep(step),
      staffStep: step,
      ledgerSteps: ledgerStepsFor(step),
      accidental,
      rest: false,
    }
  })

  const ledgerSteps = new Set(notes.flatMap((note) => note.ledgerSteps))
  const staffLineYs: StaffLine[] = [
    ...STAFF_STEPS.map((step) => ({ step, y: yForStep(step), ledger: false })),
    ...[...ledgerSteps]
      .sort((a, b) => a - b)
      .map((step) => ({ step, y: yForStep(step), ledger: true })),
  ]

  const measure = score.timeSignature.beats
  const end = totalBeats(score)
  const barlineBeats: number[] = []
  for (let beat = 0; beat <= end; beat += measure) barlineBeats.push(beat)

  return {
    notes,
    staffLineYs,
    barlineBeats,
    playheadX: xAtBeat,
    width: xAtBeat(end) + 32,
  }
}

function diatonic(pitch: string): number {
  const match = PITCH.exec(pitch)
  if (!match) throw new Error('Altura inválida.')
  return Number(match[3]) * 7 + LETTERS.indexOf(match[1])
}

function ledgerStepsFor(step: number): number[] {
  const steps: number[] = []
  if (step <= -2) {
    for (let current = -2; current >= step; current -= 2) steps.push(current)
  }
  if (step >= 10) {
    for (let current = 10; current <= step; current += 2) steps.push(current)
  }
  return steps
}
