import { describe, expect, it } from 'vitest'
import rawScale from '../../src/scores/escala-de-sol.json'
import { ScoreError, parseScore } from '../../src/score/parse'

const valid = {
  title: 'Escala de Sol',
  timeSignature: { beats: 4, beatValue: 4 },
  bpm: 72,
  notes: [
    { pitch: 'G4', beats: 1 },
    { rest: true, beats: 1 },
  ],
}

describe('partitura', () => {
  it('PT-01 conserva título, compasso, BPM e a ordem dos eventos', () => {
    expect(parseScore(valid)).toEqual(valid)
  })

  it('PT-02 aceita altura válida e duração positiva', () => {
    expect(parseScore({ ...valid, notes: [{ pitch: 'F#5', beats: 0.5 }] }).notes).toEqual([
      { pitch: 'F#5', beats: 0.5 },
    ])
  })

  it('PT-03 aceita pausa sem altura', () => {
    const score = parseScore({ ...valid, notes: [{ rest: true, beats: 2 }] })
    expect(score.notes[0]).toEqual({ rest: true, beats: 2 })
  })

  it('PT-04 recusa altura fora do padrão', () => {
    expect(() => parseScore({ ...valid, notes: [{ pitch: 'H4', beats: 1 }] })).toThrowError(
      new ScoreError('Altura inválida.'),
    )
  })

  it('PT-05 recusa duração menor ou igual a zero', () => {
    expect(() => parseScore({ ...valid, notes: [{ pitch: 'G4', beats: 0 }] })).toThrowError(
      new ScoreError('Duração precisa ser maior que zero.'),
    )
  })

  it('PT-06 recusa BPM menor ou igual a zero', () => {
    expect(() => parseScore({ ...valid, bpm: 0 })).toThrowError(
      new ScoreError('BPM precisa ser maior que zero.'),
    )
  })

  it('PT-16 a escala de sol versionada é uma partitura válida', () => {
    expect(parseScore(rawScale)).toMatchObject({
      title: 'Escala de Sol',
      timeSignature: { beats: 4, beatValue: 4 },
      bpm: 72,
      notes: [
        { pitch: 'G4', beats: 1 },
        { pitch: 'A4', beats: 1 },
        { pitch: 'B4', beats: 1 },
        { pitch: 'C5', beats: 1 },
        { pitch: 'D5', beats: 1 },
        { pitch: 'E5', beats: 1 },
        { pitch: 'F#5', beats: 1 },
        { pitch: 'G5', beats: 1 },
      ],
    })
  })
})
