import type { Score } from './types'

export type TimedNote = {
  index: number
  startBeat: number
  beats: number
  pitch?: string
  rest?: true
}

export function timeline(score: Score): TimedNote[] {
  let startBeat = 0
  return score.notes.map((note, index) => {
    const timed: TimedNote = {
      index,
      startBeat,
      beats: note.beats,
      ...('rest' in note ? { rest: true as const } : { pitch: note.pitch }),
    }
    startBeat += note.beats
    return timed
  })
}

export function noteAtBeat(notes: TimedNote[], beat: number): TimedNote | null {
  return notes.find((note) => beat >= note.startBeat && beat < note.startBeat + note.beats) ?? null
}

export function totalBeats(score: Score): number {
  return score.notes.reduce((sum, note) => sum + note.beats, 0)
}
