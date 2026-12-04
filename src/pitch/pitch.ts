const SEMITONE: Record<string, number> = {
  C: 0,
  D: 2,
  E: 4,
  F: 5,
  G: 7,
  A: 9,
  B: 11,
}

const SHARPS = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
const FLATS = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B']
const PITCH = /^([A-G])(##|bb|#|b)?([0-8])$/

export type Judgment = 'correct' | 'close' | 'wrong'

export function pitchToMidi(pitch: string): number {
  const match = PITCH.exec(pitch)
  if (!match) throw new Error('Altura inválida.')
  const letter = match[1]
  const accidental = match[2] ?? ''
  const shift = accidental === '##' ? 2 : accidental === '#' ? 1 : accidental === 'bb' ? -2 : accidental === 'b' ? -1 : 0
  let semitone = SEMITONE[letter] + shift
  let octave = Number(match[3])
  if (semitone < 0) {
    semitone += 12
    octave -= 1
  } else if (semitone > 11) {
    semitone -= 12
    octave += 1
  }
  return (octave + 1) * 12 + semitone
}

export function midiToFrequency(midi: number): number {
  return 440 * 2 ** ((midi - 69) / 12)
}

export function shiftPitch(pitch: string, semitones: number): string {
  const midi = pitchToMidi(pitch) + semitones
  const octave = Math.floor(midi / 12) - 1
  const semitone = ((midi % 12) + 12) % 12
  const name = semitones < 0 ? FLATS[semitone] : SHARPS[semitone]
  return `${name}${octave}`
}

export function judgePitch(expectedPitch: string, detectedHz: number): Judgment {
  if (!(detectedHz > 0)) return 'wrong'
  const expectedHz = midiToFrequency(pitchToMidi(expectedPitch))
  const cents = Math.abs(1200 * Math.log2(detectedHz / expectedHz))
  if (cents <= 20 + 1e-6) return 'correct'
  if (cents <= 50 + 1e-6) return 'close'
  return 'wrong'
}
