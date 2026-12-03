import { describe, expect, it } from 'vitest'
import { beamGroups } from '../../src/score/beams'
import type { TimedNote } from '../../src/score/timeline'

function track(durations: number[], rests: number[] = []): TimedNote[] {
  let startBeat = 0
  return durations.map((beats, index) => {
    const note: TimedNote = { index, startBeat, beats, pitch: 'G4' }
    if (rests.includes(index)) {
      delete note.pitch
      note.rest = true
    }
    startBeat += beats
    return note
  })
}

describe('união das figuras', () => {
  it('UN-01 duas colcheias no mesmo tempo formam um grupo', () => {
    expect(beamGroups(track([0.5, 0.5]))).toEqual([{ indexes: [0, 1], levels: [1, 1] }])
  })

  it('UN-02 uma figura curta sozinha não forma grupo', () => {
    expect(beamGroups(track([0.5]))).toEqual([])
    expect(beamGroups(track([0.25]))).toEqual([])
  })

  it('UN-03 uma pausa entre figuras curtas separa os grupos', () => {
    expect(beamGroups(track([0.5, 0.5, 0.5], [1]))).toEqual([])
  })

  it('UN-04 uma figura longa separa os grupos', () => {
    expect(beamGroups(track([0.5, 1, 0.5]))).toEqual([])
    expect(beamGroups(track([0.5, 2, 0.5]))).toEqual([])
    expect(beamGroups(track([0.5, 4, 0.5]))).toEqual([])
  })

  it('UN-05 quatro semicolcheias no mesmo tempo formam um grupo', () => {
    expect(beamGroups(track([0.25, 0.25, 0.25, 0.25]))).toEqual([
      { indexes: [0, 1, 2, 3], levels: [2, 2, 2, 2] },
    ])
  })

  it('UN-06 colcheia e semicolcheia no mesmo tempo pedem traços diferentes', () => {
    expect(beamGroups(track([0.5, 0.25, 0.25]))).toEqual([{ indexes: [0, 1, 2], levels: [1, 2, 2] }])
  })

  it('UN-07 a união não atravessa o tempo', () => {
    expect(beamGroups(track([0.5, 0.5, 0.5, 0.5]))).toEqual([
      { indexes: [0, 1], levels: [1, 1] },
      { indexes: [2, 3], levels: [1, 1] },
    ])
  })

  it('UN-08 fusa e semifusa seguem a mesma regra', () => {
    expect(beamGroups(track([0.125, 0.125]))).toEqual([{ indexes: [0, 1], levels: [3, 3] }])
    expect(beamGroups(track([0.0625, 0.0625]))).toEqual([{ indexes: [0, 1], levels: [4, 4] }])
  })
})
