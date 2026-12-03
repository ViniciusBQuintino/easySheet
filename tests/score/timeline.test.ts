import { describe, expect, it } from 'vitest'
import { parseScore } from '../../src/score/parse'
import { noteAtBeat, timeline } from '../../src/score/timeline'

const score = parseScore({
  title: 'Trecho',
  timeSignature: { beats: 4, beatValue: 4 },
  bpm: 72,
  notes: [
    { pitch: 'G4', beats: 1 },
    { pitch: 'A4', beats: 0.5 },
    { rest: true, beats: 0.5 },
  ],
})

describe('linha do tempo', () => {
  it('PT-07 soma as durações anteriores para achar o início', () => {
    expect(timeline(score).map((event) => event.startBeat)).toEqual([0, 1, 1.5])
  })

  it('CU-04 devolve o evento que contém o tempo', () => {
    const events = timeline(score)
    expect(noteAtBeat(events, 1.2)?.pitch).toBe('A4')
  })

  it('CU-05 no instante exato do fim, a nota é a seguinte', () => {
    const events = timeline(score)
    expect(noteAtBeat(events, 1)?.pitch).toBe('A4')
  })

  it('CU-06 depois do fim não há nota esperada', () => {
    expect(noteAtBeat(timeline(score), 2)).toBeNull()
  })

  it('CU-11 pausa não tem altura esperada', () => {
    const rest = noteAtBeat(timeline(score), 1.5)
    expect(rest?.rest).toBe(true)
    expect(rest?.pitch).toBeUndefined()
  })
})
