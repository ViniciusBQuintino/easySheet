import { describe, expect, it } from 'vitest'
import { judgePitch, midiToFrequency, pitchToMidi } from '../../src/pitch/pitch'
import { playheadBeat, seekBeat } from '../../src/playhead/playhead'

function hzAtCents(pitch: string, cents: number): number {
  return midiToFrequency(pitchToMidi(pitch)) * 2 ** (cents / 1200)
}

describe('cursor e julgamento', () => {
  it('CU-01 no instante 0 o cursor está no tempo 0', () => {
    expect(playheadBeat(0, 72)).toBe(0)
  })

  it('CU-02 cinco segundos a 72 BPM avançam 6 tempos', () => {
    expect(playheadBeat(5000, 72)).toBe(6)
  })

  it('CU-03 tempo negativo permanece em zero', () => {
    expect(playheadBeat(-10, 72)).toBe(0)
  })

  it('CU-07 G4 soa a aproximadamente 391,995 Hz', () => {
    expect(midiToFrequency(pitchToMidi('G4'))).toBeCloseTo(391.995, 3)
  })

  it('CU-08 até 20 cents é correta e logo acima é quase', () => {
    expect(judgePitch('G4', hzAtCents('G4', 0))).toBe('correct')
    expect(judgePitch('G4', hzAtCents('G4', 20))).toBe('correct')
    expect(judgePitch('G4', hzAtCents('G4', 20.1))).toBe('close')
  })

  it('CU-09 50 cents é quase e logo acima é errada', () => {
    expect(judgePitch('A4', hzAtCents('A4', 50))).toBe('close')
    expect(judgePitch('A4', hzAtCents('A4', 50.1))).toBe('wrong')
  })

  it('CU-10 desvio para baixo usa o mesmo limite', () => {
    expect(judgePitch('G4', hzAtCents('G4', -20))).toBe('correct')
    expect(judgePitch('G4', hzAtCents('G4', -50))).toBe('close')
    expect(judgePitch('G4', hzAtCents('G4', -50.1))).toBe('wrong')
  })

  it('CU-12 frequência ouvida inválida é errada', () => {
    expect(judgePitch('G4', 0)).toBe('wrong')
    expect(judgePitch('G4', -1)).toBe('wrong')
  })

  it('CU-13 o clique fica entre o início e o fim da partitura', () => {
    expect(seekBeat(-1, 8)).toBe(0)
    expect(seekBeat(3.5, 8)).toBe(3.5)
    expect(seekBeat(12, 8)).toBe(8)
    expect(seekBeat(2, 0)).toBe(0)
  })
})
