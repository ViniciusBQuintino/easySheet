import { describe, expect, it } from 'vitest'
import { metronomeOnsets } from '../../src/metronome/metronome'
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
  it('ME-01 desligado não produz clique', () => {
    expect(metronomeOnsets(false, events, 0, 3)).toEqual([])
  })

  it('ME-02 ligado clica nas notas alcançadas, em ordem', () => {
    expect(metronomeOnsets(true, events, -0.001, 3).map((note) => note.pitch)).toEqual(['G4', 'A4'])
  })

  it('ME-03 pausa não produz clique', () => {
    expect(metronomeOnsets(true, events, 0.5, 1.5)).toEqual([])
  })

  it('ME-04 nota que já começou não clica de novo', () => {
    expect(metronomeOnsets(true, events, 0, 0.9)).toEqual([])
  })

  it('ME-05 o início exatamente no fim do intervalo produz clique', () => {
    expect(metronomeOnsets(true, events, 1, 2).map((note) => note.pitch)).toEqual(['A4'])
  })
})
