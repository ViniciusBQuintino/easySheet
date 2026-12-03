import { describe, expect, it } from 'vitest'
import { BEAT_WIDTH, layoutScore, staffStep } from '../../src/score/layout'
import { parseScore } from '../../src/score/parse'

const score = parseScore({
  title: 'Pauta',
  timeSignature: { beats: 4, beatValue: 4 },
  bpm: 72,
  notes: [
    { pitch: 'G4', beats: 1 },
    { pitch: 'A4', beats: 1 },
    { rest: true, beats: 1 },
    { pitch: 'C4', beats: 1 },
    { pitch: 'G4', beats: 1 },
    { pitch: 'A4', beats: 1 },
    { pitch: 'B4', beats: 1 },
    { pitch: 'C5', beats: 1 },
  ],
})

describe('pauta', () => {
  it('PA-01 Sol4 cai na segunda linha de baixo para cima', () => {
    const layout = layoutScore(score)
    const lineSteps = layout.staffLineYs.map((line) => line.step)
    expect(staffStep('G4')).toBe(2)
    expect(lineSteps).toContain(2)
    expect(layout.notes[0].y).toBe(layout.staffLineYs.find((line) => line.step === 2)?.y)
  })

  it('PA-02 o passo segue a letra, e o acidente não muda a altura', () => {
    expect(staffStep('A4') - staffStep('G4')).toBe(1)
    expect(staffStep('F#5')).toBe(staffStep('F5'))
  })

  it('PA-03 um tempo depois anda uma largura de tempo', () => {
    const layout = layoutScore(score)
    expect(layout.notes[1].x - layout.notes[0].x).toBe(BEAT_WIDTH)
  })

  it('PA-04 o cursor no tempo 0 alinha com a primeira nota', () => {
    const layout = layoutScore(score)
    expect(layout.playheadX(0)).toBe(layout.notes[0].x)
    expect(layout.playheadX(2) - layout.playheadX(0)).toBe(BEAT_WIDTH * 2)
  })

  it('PA-05 pausa ocupa tempo e não tem passo na pauta', () => {
    const layout = layoutScore(score)
    expect(layout.notes[2].x - layout.notes[1].x).toBe(BEAT_WIDTH)
    expect(layout.notes[2].staffStep).toBeNull()
  })

  it('PA-06 barras nos tempos 0, 4 e 8', () => {
    expect(layoutScore(score).barlineBeats).toEqual([0, 4, 8])
  })

  it('PA-07 Dó4 pede linha suplementar dois passos abaixo do Mi4', () => {
    const layout = layoutScore(score)
    expect(layout.notes[3].ledgerSteps).toContain(-2)
  })
})
