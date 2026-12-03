import { describe, expect, it } from 'vitest'
import { layoutScore } from '../../src/score/layout'
import { parseScore } from '../../src/score/parse'

function quarters(count: number, beatsPerMeasure: number) {
  return parseScore({
    title: 'Compassos',
    timeSignature: { beats: beatsPerMeasure, beatValue: 4 },
    bpm: 72,
    notes: Array.from({ length: count }, () => ({ pitch: 'G4', beats: 1 })),
  })
}

describe('compassos e linhas', () => {
  it('LI-01 a quinta semínima de um 4/4 fica depois da barra', () => {
    const layout = layoutScore(quarters(5, 4))
    const bar = layout.barlines.find((item) => item.beat === 4)
    expect(bar).toBeDefined()
    expect(layout.notes[3].x).toBeLessThan(bar!.x)
    expect(layout.notes[4].x).toBeGreaterThan(bar!.x)
  })

  it('LI-02 cinco tempos em 4/4 fecham dois compassos', () => {
    expect(layoutScore(quarters(5, 4)).barlineBeats).toEqual([0, 4, 8])
  })

  it('LI-03 a largura de um compasso manda o seguinte para baixo', () => {
    const linear = layoutScore(quarters(5, 4))
    const bar = linear.barlines.find((item) => item.beat === 4)!
    const wrapped = layoutScore(quarters(5, 4), { maxWidth: bar.x + 8 })
    expect(wrapped.notes[4].originY).toBeGreaterThan(wrapped.notes[0].originY)
    expect(wrapped.notes[4].x).toBeLessThan(wrapped.notes[3].x)
  })

  it('LI-04 sem limite de largura a quinta semínima segue na mesma linha', () => {
    const layout = layoutScore(quarters(5, 4))
    expect(layout.notes[4].originY).toBe(layout.notes[0].originY)
    expect(layout.notes[4].x).toBeGreaterThan(layout.notes[3].x)
  })

  it('LI-05 em 3/4 a quarta semínima fica depois da barra', () => {
    const layout = layoutScore(quarters(4, 3))
    const bar = layout.barlines.find((item) => item.beat === 3)
    expect(bar).toBeDefined()
    expect(layout.notes[2].x).toBeLessThan(bar!.x)
    expect(layout.notes[3].x).toBeGreaterThan(bar!.x)
  })
})
