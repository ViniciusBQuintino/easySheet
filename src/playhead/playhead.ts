export function playheadBeat(elapsedMs: number, bpm: number): number {
  if (elapsedMs <= 0) return 0
  return (elapsedMs / 60000) * bpm
}

export function seekBeat(beat: number, total: number): number {
  if (!Number.isFinite(beat) || beat <= 0 || total <= 0) return 0
  return Math.min(beat, total)
}
