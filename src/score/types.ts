export type TimeSignature = {
  beats: number
  beatValue: number
}

export type ArticulationName = 'staccato' | 'legato' | 'tenuto' | 'accent' | 'fermata'

export type TechniqueName =
  | 'pizzicato'
  | 'up-bow'
  | 'down-bow'
  | 'vibrato'
  | 'harmonic'
  | 'spiccato'
  | 'detache'
  | 'martele'
  | 'tremolo'

export type NoteEvent = (
  | { pitch: string; beats: number }
  | { rest: true; beats: number }
) & {
  articulation?: ArticulationName
  technique?: TechniqueName
}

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

export type KeyName = 'C' | 'G' | 'D' | 'A' | 'F' | 'Bb'

export type Score = {
  title: string
  timeSignature: TimeSignature
  bpm: number
  tempo?: TempoName
  key?: KeyName
  notes: NoteEvent[]
}
