export type TimeSignature = {
  beats: number
  beatValue: number
}

export type NoteEvent =
  | { pitch: string; beats: number }
  | { rest: true; beats: number }

export type TempoName =
  | 'Grave'
  | 'Largo'
  | 'Adagio'
  | 'Andante'
  | 'Moderato'
  | 'Allegretto'
  | 'Allegro'
  | 'Vivace'
  | 'Presto'
  | 'Prestissimo'

export type Score = {
  title: string
  timeSignature: TimeSignature
  bpm: number
  tempo?: TempoName
  notes: NoteEvent[]
}
