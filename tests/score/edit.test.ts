import { describe, expect, it } from 'vitest'
import { changeBeats, changePitch, insertNote, removeNote, setBpm } from '../../src/score/edit'
import { ScoreError, parseScore } from '../../src/score/parse'
import { shiftPitch } from '../../src/pitch/pitch'
import { timeline } from '../../src/score/timeline'

const original = parseScore({
  title: 'Trecho',
  timeSignature: { beats: 4, beatValue: 4 },
  bpm: 72,
  notes: [
    { pitch: 'G4', beats: 1 },
    { pitch: 'A4', beats: 1 },
  ],
})

describe('edição', () => {
  it('PT-08 inserir empurra os eventos seguintes', () => {
    const next = insertNote(original, 1, { pitch: 'B4', beats: 1 })
    expect(timeline(next).map((event) => [event.pitch, event.startBeat])).toEqual([
      ['G4', 0],
      ['B4', 1],
      ['A4', 2],
    ])
  })

  it('PT-09 remover fecha o espaço', () => {
    const next = removeNote(original, 0)
    expect(timeline(next).map((event) => [event.pitch, event.startBeat])).toEqual([['A4', 0]])
  })

  it('PT-10 trocar a altura preserva duração e início', () => {
    const next = changePitch(original, 0, 'C5')
    expect(timeline(next)[0]).toMatchObject({ pitch: 'C5', beats: 1, startBeat: 0 })
    expect(timeline(next)[1].startBeat).toBe(1)
  })

  it('PT-11 trocar a duração recalcula os inícios seguintes', () => {
    const next = changeBeats(original, 0, 2)
    expect(timeline(next).map((event) => event.startBeat)).toEqual([0, 2])
  })

  it('PT-12 trocar o BPM preserva durações e inícios', () => {
    const next = setBpm(original, 120)
    expect(next.bpm).toBe(120)
    expect(timeline(next).map((event) => [event.beats, event.startBeat])).toEqual([
      [1, 0],
      [1, 1],
    ])
  })

  it('PT-13 sobe e desce semitons com a grafia combinada', () => {
    expect(shiftPitch('G4', 1)).toBe('G#4')
    expect(shiftPitch('G#4', -1)).toBe('G4')
    expect(shiftPitch('C4', -1)).toBe('B3')
  })

  it('PT-14 recusa altura em pausa', () => {
    const withRest = parseScore({
      ...original,
      notes: [{ rest: true, beats: 1 }],
    })
    expect(() => changePitch(withRest, 0, 'G4')).toThrowError(new ScoreError('Pausa não tem altura.'))
  })

  it('PT-15 a partitura original permanece igual', () => {
    const snapshot = structuredClone(original)
    insertNote(original, 0, { pitch: 'C4', beats: 1 })
    changePitch(original, 0, 'D4')
    changeBeats(original, 0, 2)
    removeNote(original, 1)
    setBpm(original, 90)
    expect(original).toEqual(snapshot)
  })

  it('PT-06 setBpm recusa BPM menor ou igual a zero', () => {
    expect(() => setBpm(original, 0)).toThrowError(new ScoreError('BPM precisa ser maior que zero.'))
  })
})
