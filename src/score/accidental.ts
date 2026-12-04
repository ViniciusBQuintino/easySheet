export type AccidentalName = 'sharp' | 'flat' | 'natural' | 'double-sharp' | 'double-flat'

const SIGN: Record<AccidentalName, string> = {
  sharp: '#',
  flat: 'b',
  natural: '',
  'double-sharp': '##',
  'double-flat': 'bb',
}

const PITCH = /^([A-G])(?:##|bb|#|b)?([0-8])$/

export function spellAccidental(pitch: string, accidental: AccidentalName): string {
  const match = PITCH.exec(pitch)
  if (!match) throw new Error('Altura inválida.')
  return `${match[1]}${SIGN[accidental]}${match[2]}`
}
