import { describe, expect, it } from 'vitest'
import { midiToFrequency, pitchToMidi } from '../../src/pitch/pitch'
import { changePitch, setArticulation, toggleDot } from '../../src/score/edit'
import { layoutScore } from '../../src/score/layout'
import { parseScore } from '../../src/score/parse'
import { spellAccidental } from '../../src/score/accidental'
import { setKey } from '../../src/score/key'

function quarters(count: number) {
  return parseScore({
    title: 'Clave',
    timeSignature: { beats: 4, beatValue: 4 },
    bpm: 72,
    notes: Array.from({ length: count }, () => ({ pitch: 'G4', beats: 1 })),
  })
}

describe('clave e alterações', () => {
  it('CL-01 a pauta não desenha clave', () => {
    const wrapped = layoutScore(quarters(5), { maxWidth: 280 })
    expect(wrapped.systems.length).toBeGreaterThan(1)
    expect(wrapped.clefs).toHaveLength(0)
  })

  it('AC-01 sustenido e bequadro trocam o acidente', () => {
    expect(spellAccidental('F4', 'sharp')).toBe('F#4')
    expect(spellAccidental('F#4', 'natural')).toBe('F4')
    expect(spellAccidental('Fb4', 'flat')).toBe('Fb4')
  })

  it('AC-02 dobrado sustenido e dobrado bemol', () => {
    expect(spellAccidental('B4', 'double-sharp')).toBe('B##4')
    expect(spellAccidental('B##4', 'double-flat')).toBe('Bbb4')
  })

  it('AC-03 o dobrado acidente vale dois semitons', () => {
    expect(pitchToMidi('F##4')).toBe(pitchToMidi('G4'))
    expect(pitchToMidi('Gbb4')).toBe(pitchToMidi('F4'))
    expect(midiToFrequency(pitchToMidi('F##4'))).toBe(midiToFrequency(pitchToMidi('G4')))
  })

  it('AC-04 trocar a altura conserva a articulação', () => {
    const marked = setArticulation(quarters(1), 0, 'staccato')
    const next = changePitch(marked, 0, 'A4')
    expect(next.notes[0]).toEqual({ pitch: 'A4', beats: 1, articulation: 'staccato' })
  })

  it('AR-10 a armadura de Sol maior repete um sustenido em cada linha', () => {
    const plain = layoutScore(quarters(5))
    expect(plain.signature).toHaveLength(0)
    const bar = plain.barlines.find((item) => item.beat === 4)!
    const keyed = layoutScore(setKey(quarters(5), 'G'), { maxWidth: bar.x + 8 })
    expect(keyed.signature.filter((item) => item.pitch === 'F#')).toHaveLength(keyed.systems.length)
    expect(keyed.signature[0].x).toBeLessThan(keyed.barlines[0].x)
  })

  it('PT-12 o ponto de aumento dobra meia duração e desfaz', () => {
    expect(toggleDot(1)).toBe(1.5)
    expect(toggleDot(1.5)).toBe(1)
  })
})
