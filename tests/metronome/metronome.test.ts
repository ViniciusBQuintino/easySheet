import { describe, expect, it } from 'vitest'
import { metronomeTicks, noteOnsets } from '../../src/metronome/metronome'
import { parseScore } from '../../src/score/parse'
import { timeline } from '../../src/score/timeline'

const events = timeline(
  parseScore({
    title: 'Trecho',
    timeSignature: { beats: 4, beatValue: 4 },
    bpm: 72,
    notes: [
      { pitch: 'G4', beats: 1 },
      { rest: true, beats: 1 },
      { pitch: 'A4', beats: 1 },
    ],
  }),
)

describe('metrônomo', () => {
  it('ME-01 desligado não produz toque', () => {
    expect(metronomeTicks(false, -0.001, 4)).toEqual([])
  })

  it('ME-02 ligado toca cada tempo inteiro atravessado', () => {
    expect(metronomeTicks(true, -0.001, 2)).toEqual([0, 1, 2])
  })

  it('ME-03 o tempo que já passou não toca de novo', () => {
    expect(metronomeTicks(true, 1, 1.9)).toEqual([])
  })

  it('ME-04 o tempo exatamente no fim do intervalo toca', () => {
    expect(metronomeTicks(true, 0.2, 2)).toEqual([1, 2])
  })

  it('ME-05 pausa não tira nem acrescenta toque', () => {
    expect(metronomeTicks(true, 0.5, 2.5)).toEqual([1, 2])
  })
})

describe('som na nota', () => {
  it('SN-01 desligado não produz clique', () => {
    expect(noteOnsets(false, events, 0, 3)).toEqual([])
  })

  it('SN-02 ligado clica nas notas alcançadas, em ordem', () => {
    expect(noteOnsets(true, events, -0.001, 3).map((note) => note.pitch)).toEqual(['G4', 'A4'])
  })

  it('SN-03 pausa não produz clique', () => {
    expect(noteOnsets(true, events, 0.5, 1.5)).toEqual([])
  })

  it('SN-04 nota que já começou não clica de novo', () => {
    expect(noteOnsets(true, events, 0, 0.9)).toEqual([])
  })

  it('SN-05 o início exatamente no fim do intervalo produz clique', () => {
    expect(noteOnsets(true, events, 1, 2).map((note) => note.pitch)).toEqual(['A4'])
  })
})
