import { flagCount } from './glyphs'
import type { TimedNote } from './timeline'

export type BeamGroup = {
  indexes: number[]
  levels: number[]
}

export function beamGroups(events: TimedNote[]): BeamGroup[] {
  const groups: BeamGroup[] = []
  let indexes: number[] = []
  let levels: number[] = []
  let beat = -1

  const flush = () => {
    if (indexes.length >= 2) groups.push({ indexes, levels })
    indexes = []
    levels = []
    beat = -1
  }

  for (const event of events) {
    const level = event.rest || !event.pitch ? 0 : flagCount(event.beats)
    const start = Math.floor(event.startBeat + 1e-9)
    const end = Math.floor(event.startBeat + event.beats - 1e-9)
    const joins = level > 0 && start === end && start === beat
    if (!joins) flush()
    if (level > 0 && start === end) {
      if (beat === -1) beat = start
      indexes.push(event.index)
      levels.push(level)
    }
  }
  flush()
  return groups
}
