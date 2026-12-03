import { ScoreError, parseScore } from '../score/parse'
import type { Score } from '../score/types'

export type KeyValueStore = {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
}

export type Usage = {
  useCount: number
  lastUsedAt: number
}

export type LibraryData = {
  userScores: { id: string; score: Score }[]
  usage: Record<string, Usage>
}

export type LibraryEntry = {
  id: string
  source: 'builtin' | 'user'
  score: Score
  lastUsedAt: number | null
  useCount: number
}

const KEY = 'easysheet.library'

export function emptyLibrary(): LibraryData {
  return { userScores: [], usage: {} }
}

export function blankScore(): Score {
  return parseScore({
    title: 'Nova partitura',
    timeSignature: { beats: 4, beatValue: 4 },
    bpm: 72,
    notes: [{ pitch: 'G4', beats: 1 }],
  })
}

export function listLibrary(
  builtins: { id: string; score: Score }[],
  data: LibraryData,
  query: string,
): LibraryEntry[] {
  const needle = query.trim().toLocaleLowerCase('pt-BR')
  const entries = [
    ...builtins.map((item) => decorate(item, 'builtin', data)),
    ...data.userScores.map((item) => decorate(item, 'user', data)),
  ].filter((entry) => entry.score.title.toLocaleLowerCase('pt-BR').includes(needle))

  return entries.sort((left, right) => {
    if (left.lastUsedAt === null && right.lastUsedAt === null) {
      return left.score.title.localeCompare(right.score.title, 'pt-BR')
    }
    if (left.lastUsedAt === null) return 1
    if (right.lastUsedAt === null) return -1
    return right.lastUsedAt - left.lastUsedAt
  })
}

export function createUserScore(data: LibraryData, id: string, score: Score): LibraryData {
  return { ...data, userScores: [...data.userScores, { id, score }] }
}

export function updateUserScore(data: LibraryData, id: string, score: Score): LibraryData {
  if (!data.userScores.some((item) => item.id === id)) throw new ScoreError('Partitura não encontrada.')
  return {
    ...data,
    userScores: data.userScores.map((item) => (item.id === id ? { id, score } : item)),
  }
}

export function deleteUserScore(data: LibraryData, id: string): LibraryData {
  if (!data.userScores.some((item) => item.id === id)) {
    throw new ScoreError('Só partituras criadas podem ser excluídas.')
  }
  const usage = { ...data.usage }
  delete usage[id]
  return { userScores: data.userScores.filter((item) => item.id !== id), usage }
}

export function duplicateScore(data: LibraryData, id: string, score: Score): LibraryData {
  return createUserScore(data, id, { ...score, title: `${score.title} (cópia)` })
}

export function recordUse(data: LibraryData, id: string, at: number): LibraryData {
  const current = data.usage[id]
  return {
    ...data,
    usage: {
      ...data.usage,
      [id]: { useCount: (current?.useCount ?? 0) + 1, lastUsedAt: at },
    },
  }
}

export function loadLibrary(store: KeyValueStore): LibraryData {
  const raw = store.getItem(KEY)
  if (!raw) return emptyLibrary()
  try {
    return normalize(JSON.parse(raw))
  } catch {
    return emptyLibrary()
  }
}

export function saveLibrary(store: KeyValueStore, data: LibraryData) {
  store.setItem(KEY, JSON.stringify(data))
}

function decorate(
  item: { id: string; score: Score },
  source: 'builtin' | 'user',
  data: LibraryData,
): LibraryEntry {
  const usage = data.usage[item.id]
  return {
    id: item.id,
    source,
    score: item.score,
    lastUsedAt: usage?.lastUsedAt ?? null,
    useCount: usage?.useCount ?? 0,
  }
}

function normalize(input: unknown): LibraryData {
  if (!isRecord(input) || !Array.isArray(input.userScores) || !isRecord(input.usage)) return emptyLibrary()
  const userScores: LibraryData['userScores'] = []
  for (const item of input.userScores) {
    if (!isRecord(item) || typeof item.id !== 'string') continue
    try {
      userScores.push({ id: item.id, score: parseScore(item.score) })
    } catch {
      continue
    }
  }
  const usage: LibraryData['usage'] = {}
  for (const [id, value] of Object.entries(input.usage)) {
    if (!isRecord(value) || typeof value.useCount !== 'number' || typeof value.lastUsedAt !== 'number') continue
    usage[id] = { useCount: value.useCount, lastUsedAt: value.lastUsedAt }
  }
  return { userScores, usage }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}
