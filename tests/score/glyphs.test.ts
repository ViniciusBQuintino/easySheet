import { describe, expect, it } from 'vitest'
import { flagCount } from '../../src/score/glyphs'

describe('figuras', () => {
  it('FG-01 a perninha identifica as figuras curtas', () => {
    expect(flagCount(1)).toBe(0)
    expect(flagCount(0.5)).toBe(1)
    expect(flagCount(0.25)).toBe(2)
    expect(flagCount(0.125)).toBe(3)
    expect(flagCount(0.0625)).toBe(4)
  })
})
