import type { TimedNote } from '../score/timeline'

export function metronomeOnsets(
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
