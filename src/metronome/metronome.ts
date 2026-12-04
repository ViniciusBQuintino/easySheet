import type { TimedNote } from '../score/timeline'

export function metronomeTicks(enabled: boolean, fromBeat: number, toBeat: number): number[] {
  if (!enabled || toBeat <= fromBeat) return []
  const ticks: number[] = []
  for (let beat = Math.floor(fromBeat) + 1; beat <= toBeat + 1e-9; beat += 1) ticks.push(beat)
  return ticks
}

export function noteOnsets(
  enabled: boolean,
  events: TimedNote[],
  fromBeat: number,
  toBeat: number,
): TimedNote[] {
  if (!enabled || toBeat <= fromBeat) return []
  return events.filter(
    (event) => event.pitch !== undefined && event.startBeat > fromBeat && event.startBeat <= toBeat,
  )
}
