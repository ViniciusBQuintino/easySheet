import { describe, expect, it } from 'vitest'
import {
  blankScore,
  createUserScore,
  deleteUserScore,
  duplicateScore,
  emptyLibrary,
  listLibrary,
  loadLibrary,
  recordUse,
  saveLibrary,
  updateUserScore,
  type KeyValueStore,
} from '../../src/library/library'
import { applyTempo, clearTempo } from '../../src/score/tempo'
import { setTimeSignature } from '../../src/score/edit'
import { ScoreError, parseScore } from '../../src/score/parse'

const builtin = parseScore({
  title: 'Escala de Sol',
  timeSignature: { beats: 4, beatValue: 4 },
  bpm: 72,
  notes: [{ pitch: 'G4', beats: 1 }],
})

const estudo = parseScore({
  title: 'Estudo',
  timeSignature: { beats: 4, beatValue: 4 },
  bpm: 80,
  notes: [{ pitch: 'A4', beats: 1 }],
})

const builtins = [{ id: 'escala-de-sol', score: builtin }]

describe('biblioteca', () => {
  it('LB-01 lista as partituras prontas e as criadas', () => {
    const data = createUserScore(emptyLibrary(), 'user-1', estudo)
    expect(listLibrary(builtins, data, '').map((entry) => entry.score.title)).toEqual([
      'Escala de Sol',
      'Estudo',
    ])
  })

  it('LB-02 busca o título sem distinguir maiúsculas', () => {
    const data = createUserScore(emptyLibrary(), 'user-1', estudo)
    expect(listLibrary(builtins, data, 'sol').map((entry) => entry.id)).toEqual(['escala-de-sol'])
  })

  it('LB-03 a última utilização vem primeiro e as intactas ficam em ordem alfabética', () => {
    let data = createUserScore(emptyLibrary(), 'user-1', estudo)
    data = createUserScore(data, 'user-2', { ...estudo, title: 'Zebra' })
    data = recordUse(data, 'user-1', 30)
    data = recordUse(data, 'escala-de-sol', 10)
    expect(listLibrary(builtins, data, '').map((entry) => entry.score.title)).toEqual([
      'Estudo',
      'Escala de Sol',
      'Zebra',
    ])
  })

  it('LB-04 excluir partitura criada remove o uso e preserva a original', () => {
    let data = createUserScore(emptyLibrary(), 'user-1', estudo)
    data = recordUse(data, 'user-1', 10)
    const snapshot = structuredClone(data)
    const next = deleteUserScore(data, 'user-1')
    expect(next.userScores).toEqual([])
    expect(next.usage['user-1']).toBeUndefined()
    expect(data).toEqual(snapshot)
  })

  it('LB-05 excluir partitura pronta é recusado', () => {
    expect(() => deleteUserScore(emptyLibrary(), 'escala-de-sol')).toThrowError(
      new ScoreError('Só partituras criadas podem ser excluídas.'),
    )
  })

  it('LB-06 abrir registra a utilização', () => {
    const data = recordUse(recordUse(emptyLibrary(), 'escala-de-sol', 10), 'escala-de-sol', 25)
    expect(data.usage['escala-de-sol']).toEqual({ useCount: 2, lastUsedAt: 25 })
  })

  it('LB-07 duplicar cria uma cópia da pessoa', () => {
    const data = duplicateScore(emptyLibrary(), 'user-2', builtin)
    expect(data.userScores[0]).toMatchObject({
      id: 'user-2',
      score: { title: 'Escala de Sol (cópia)', notes: builtin.notes },
    })
  })

  it('LB-08 atualizar troca o conteúdo criado', () => {
    const data = updateUserScore(createUserScore(emptyLibrary(), 'user-1', estudo), 'user-1', {
      ...estudo,
      title: 'Estudo revisto',
    })
    expect(data.userScores[0]?.score.title).toBe('Estudo revisto')
  })

  it('LB-09 o armazenamento devolve o que foi gravado e trata lixo como vazio', () => {
    const memory = memoryStore()
    const data = createUserScore(emptyLibrary(), 'user-1', estudo)
    saveLibrary(memory, data)
    expect(loadLibrary(memory)).toEqual(data)
    expect(loadLibrary(memoryStore())).toEqual(emptyLibrary())
    expect(loadLibrary(memoryStore({ 'easysheet.library': '{nao' }))).toEqual(emptyLibrary())
  })

  it('LB-10 Andante grava o termo e o BPM, e limpar conserva o BPM', () => {
    const marked = applyTempo(builtin, 'Andante')
    expect(marked.tempo).toBe('Andante')
    expect(marked.bpm).toBe(92)
    const cleared = clearTempo(marked)
    expect(cleared.tempo).toBeUndefined()
    expect(cleared.bpm).toBe(92)
  })

  it('LB-11 aceita 2/4 e 3/4 e recusa 5/4', () => {
    expect(setTimeSignature(builtin, 3, 4).timeSignature).toEqual({ beats: 3, beatValue: 4 })
    expect(setTimeSignature(builtin, 2, 4).timeSignature.beats).toBe(2)
    expect(() => setTimeSignature(builtin, 5, 4)).toThrowError(new ScoreError('Compasso inválido.'))
  })

  it('LB-12 partitura nova nasce em 4/4 a 72 BPM', () => {
    expect(blankScore()).toMatchObject({
      title: 'Nova partitura',
      timeSignature: { beats: 4, beatValue: 4 },
      bpm: 72,
    })
  })

  it('LB-13 andamento conhecido entra na partitura e termo solto é recusado', () => {
    expect(parseScore({ ...builtin, tempo: 'Andante' }).tempo).toBe('Andante')
    expect(() => parseScore({ ...builtin, tempo: 'Rápido' })).toThrowError(
      new ScoreError('Andamento inválido.'),
    )
  })
})

function memoryStore(seed: Record<string, string> = {}): KeyValueStore {
  const values = { ...seed }
  return {
    getItem: (key) => values[key] ?? null,
    setItem: (key, value) => {
      values[key] = value
    },
  }
}
