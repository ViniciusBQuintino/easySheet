import { describe, expect, it } from 'vitest'
import { pitchFromStaffStep, staffStep, staffStepAtY, yForStep } from '../../src/score/layout'
import { placeExistingNote, placeNewNote, placeNewRest } from '../../src/score/placement'
import { parseScore } from '../../src/score/parse'

const score = parseScore({
  title: 'Trecho',
  timeSignature: { beats: 4, beatValue: 4 },
  bpm: 72,
  notes: [
    { pitch: 'G4', beats: 1 },
    { pitch: 'F#5', beats: 1 },
    { rest: true, beats: 1 },
  ],
})

describe('arrastar notas', () => {
  it('AR-01 soltar antes da primeira nota insere no início', () => {
    const next = placeNewNote(score, 1, 0.1, 4)
    expect(next.notes.map((note) => ('pitch' in note ? note.pitch : 'rest'))).toEqual([
      'B4',
      'G4',
      'F#5',
      'rest',
    ])
  })

  it('AR-02 soltar antes do centro do meio insere naquele índice', () => {
    const next = placeNewNote(score, 0.5, 1.2, 2)
    expect(next.notes.map((note) => ('pitch' in note ? note.pitch : 'rest'))).toEqual([
      'G4',
      'G4',
      'F#5',
      'rest',
    ])
    expect(next.notes[1]).toMatchObject({ beats: 0.5 })
  })

  it('AR-03 soltar depois da última nota acrescenta no fim', () => {
    const next = placeNewNote(score, 2, 3.2, 0)
    expect(next.notes.at(-1)).toEqual({ pitch: 'E4', beats: 2 })
  })

  it('AR-04 arrastar muda grau e posição', () => {
    const next = placeExistingNote(score, 0, 2.6, 5).score
    expect(next.notes.map((note) => ('pitch' in note ? note.pitch : 'rest'))).toEqual([
      'F#5',
      'rest',
      'C5',
    ])
  })

  it('AR-05 arrastar sem mudar o grau conserva o acidente', () => {
    const next = placeExistingNote(score, 1, 0.1, staffStep('F#5')).score
    expect(next.notes.map((note) => ('pitch' in note ? note.pitch : 'rest'))).toEqual([
      'F#5',
      'G4',
      'rest',
    ])
  })

  it('AR-06 pausa arrastada só muda de lugar', () => {
    const next = placeExistingNote(score, 2, 0.1, 6).score
    expect(next.notes.map((note) => ('pitch' in note ? note.pitch : 'rest'))).toEqual([
      'rest',
      'G4',
      'F#5',
    ])
  })

  it('AR-09 soltar uma pausa insere silêncio naquele ponto', () => {
    const next = placeNewRest(score, 1, 0.1)
    expect(next.notes[0]).toEqual({ rest: true, beats: 1 })
    expect(next.notes).toHaveLength(score.notes.length + 1)
  })

  it('AR-07 a partitura original permanece igual', () => {
    const snapshot = structuredClone(score)
    placeNewNote(score, 1, 0, 2)
    placeExistingNote(score, 0, 2, 4)
    expect(score).toEqual(snapshot)
  })

  it('AR-08 graus da pauta e a coordenada vertical se correspondem', () => {
    expect(pitchFromStaffStep(2)).toBe('G4')
    expect(pitchFromStaffStep(0)).toBe('E4')
    expect(pitchFromStaffStep(-2)).toBe('C4')
    expect(staffStepAtY(yForStep(2))).toBe(2)
    expect(staffStepAtY(yForStep(-2))).toBe(-2)
  })
})
