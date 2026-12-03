export function playheadBeat(elapsedMs: number, bpm: number): number {
  if (elapsedMs <= 0) return 0
  return (elapsedMs / 60000) * bpm
}
