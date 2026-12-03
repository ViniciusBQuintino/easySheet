import { moveNote, changePitch, insertNote } from './edit'
import { pitchFromStaffStep, staffStep } from './layout'
import type { Score } from './types'
import { timeline } from './timeline'

export function insertionIndex(events: { startBeat: number; beats: number }[], dropBeat: number): number {
  const index = events.findIndex((event) => dropBeat < event.startBeat + event.beats / 2)
  return index === -1 ? events.length : index
}

export function placeNewNote(score: Score, beats: number, dropBeat: number, step: number): Score {
  const index = insertionIndex(timeline(score), dropBeat)
  return insertNote(score, index, { pitch: pitchFromStaffStep(step), beats })
}

export function placeNewRest(score: Score, beats: number, dropBeat: number): Score {
  const index = insertionIndex(timeline(score), dropBeat)
  return insertNote(score, index, { rest: true, beats })
}

export function placeExistingNote(
  score: Score,
  fromIndex: number,
  dropBeat: number,
  step: number,
): { score: Score; index: number } {
  let next = score
  const current = score.notes[fromIndex]
  if (current && 'pitch' in current && staffStep(current.pitch) !== step) {
    next = changePitch(next, fromIndex, pitchFromStaffStep(step))
  }
  const index = insertionIndex(timeline(removeForPlacement(next, fromIndex)), dropBeat)
  return { score: moveNote(next, fromIndex, index), index }
}

function removeForPlacement(score: Score, index: number): Score {
  return {
    ...score,
    notes: score.notes.filter((_, noteIndex) => noteIndex !== index),
  }
}
