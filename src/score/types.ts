export type TimeSignature = {
  beats: number
  beatValue: number
}

export type NoteEvent =
  | { pitch: string; beats: number }
  | { rest: true; beats: number }

export type Score = {
  title: string
  timeSignature: TimeSignature
  bpm: number
  notes: NoteEvent[]
}
