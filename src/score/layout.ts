import { timeline, totalBeats } from './timeline'
import type { Score } from './types'

export const BEAT_WIDTH = 56
export const STAFF_LEFT = 48

const LETTERS = 'CDEFGAB'
const PITCH = /^([A-G])([#b]?)([0-8])$/
const LINE_GAP = 12
const BOTTOM_LINE_Y = 96
const STAFF_STEPS = [0, 2, 4, 6, 8]
const NOTE_INSET = 16
const RIGHT_PAD = 24
const VIEW_TOP = -48
const VIEW_BOTTOM = 168
export const SYSTEM_PITCH = 230

export type StaffLine = { step: number; y: number; ledger: boolean }

export type LayoutNote = {
  index: number
  x: number
  y: number | null
  originY: number
  staffStep: number | null
  ledgerSteps: number[]
  accidental: '' | '#' | 'b'
  rest: boolean
}

export type LayoutBarline = { beat: number; x: number; y1: number; y2: number }

export type Layout = {
  notes: LayoutNote[]
  staffLineYs: StaffLine[]
  barlineBeats: number[]
  barlines: LayoutBarline[]
  systems: { originY: number }[]
  playheadX: (beat: number) => number
  originAt: (beat: number) => number
  beatAt: (x: number, y: number) => number
  stepAt: (y: number) => number
  top: number
  width: number
  height: number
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

export function staffStepAtY(y: number): number {
  return Math.round((BOTTOM_LINE_Y - y) / (LINE_GAP / 2))
}

export function beatAtX(x: number): number {
  return (x - STAFF_LEFT) / BEAT_WIDTH
}

export function pitchFromStaffStep(step: number): string {
  const index = diatonic('E4') + step
  const octave = Math.floor(index / 7)
  const letter = LETTERS[((index % 7) + 7) % 7]
  if (octave < 0 || octave > 8) throw new Error('Altura inválida.')
  return `${letter}${octave}`
}

export function layoutScore(score: Score, options?: { maxWidth?: number }): Layout {
  const measure = score.timeSignature.beats
  const end = totalBeats(score)
  const span = NOTE_INSET + measure * BEAT_WIDTH
  const lastBeat = end === 0 ? measure : Math.ceil(end / measure) * measure
  const measureCount = lastBeat / measure
  let perLine = measureCount
  if (options?.maxWidth && options.maxWidth > 0) {
    perLine = 1
    while (perLine < measureCount && STAFF_LEFT + (perLine + 1) * span + RIGHT_PAD <= options.maxWidth) {
      perLine += 1
    }
  }
  const lineCount = Math.ceil(measureCount / perLine)

  const place = (beat: number) => {
    const clamped = Math.max(0, Math.min(beat, lastBeat))
    let measureIndex = Math.floor((clamped + 1e-9) / measure)
    if (measureIndex >= measureCount) measureIndex = measureCount - 1
    const into = clamped - measureIndex * measure
    const system = Math.floor(measureIndex / perLine)
    const column = measureIndex % perLine
    return {
      x: STAFF_LEFT + column * span + NOTE_INSET + into * BEAT_WIDTH,
      originY: system * SYSTEM_PITCH,
      system,
      column,
      measureIndex,
    }
  }

  const notes = timeline(score).map((event): LayoutNote => {
    const placed = place(event.startBeat)
    if (event.rest || !event.pitch) {
      return {
        index: event.index,
        x: placed.x,
        y: null,
        originY: placed.originY,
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
      x: placed.x,
      y: placed.originY + yForStep(step),
      originY: placed.originY,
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

  const barlineBeats: number[] = []
  for (let beat = 0; beat <= lastBeat; beat += measure) barlineBeats.push(beat)

  const systems = Array.from({ length: lineCount }, (_, index) => ({ originY: index * SYSTEM_PITCH }))
  const barlines: LayoutBarline[] = []
  for (let index = 0; index < measureCount; index += 1) {
    const system = Math.floor(index / perLine)
    const column = index % perLine
    const originY = system * SYSTEM_PITCH
    const left = STAFF_LEFT + column * span
    barlines.push({ beat: index * measure, x: left, y1: originY + yForStep(8), y2: originY + yForStep(0) })
    const closesLine = column === perLine - 1 || index === measureCount - 1
    if (closesLine) {
      barlines.push({
        beat: (index + 1) * measure,
        x: left + span,
        y1: originY + yForStep(8),
        y2: originY + yForStep(0),
      })
    }
  }

  const systemAtY = (y: number) => {
    if (lineCount <= 1) return 0
    return Math.min(lineCount - 1, Math.max(0, Math.floor((y - VIEW_TOP) / SYSTEM_PITCH)))
  }

  return {
    notes,
    staffLineYs,
    barlineBeats,
    barlines,
    systems,
    playheadX: (beat) => place(beat).x,
    originAt: (beat) => place(beat).originY,
    beatAt: (x, y) => {
      const system = systemAtY(y)
      const columns = Math.min(perLine, measureCount - system * perLine)
      const column = Math.min(Math.max(columns - 1, 0), Math.max(0, Math.floor((x - STAFF_LEFT) / span)))
      const into = Math.min(measure, Math.max(0, (x - STAFF_LEFT - column * span - NOTE_INSET) / BEAT_WIDTH))
      return (system * perLine + column) * measure + into
    },
    stepAt: (y) => staffStepAtY(y - systemAtY(y) * SYSTEM_PITCH),
    top: VIEW_TOP,
    width: STAFF_LEFT + Math.min(perLine, measureCount) * span + RIGHT_PAD,
    height: VIEW_BOTTOM + (lineCount - 1) * SYSTEM_PITCH - VIEW_TOP,
  }
}

function diatonic(pitch: string): number {
  const match = PITCH.exec(pitch)
  if (!match) throw new Error('Altura inválida.')
  return Number(match[3]) * 7 + LETTERS.indexOf(match[1])
}

export function ledgerStepsFor(step: number): number[] {
  const steps: number[] = []
  if (step <= -2) {
    for (let current = -2; current >= step; current -= 2) steps.push(current)
  }
  if (step >= 10) {
    for (let current = 10; current <= step; current += 2) steps.push(current)
  }
  return steps
}
