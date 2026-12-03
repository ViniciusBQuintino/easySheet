const SVG = 'http://www.w3.org/2000/svg'

export function flagCount(beats: number): number {
  if (beats <= 0.0625) return 4
  if (beats <= 0.125) return 3
  if (beats <= 0.25) return 2
  if (beats <= 0.5) return 1
  return 0
}

export function stemX(x: number, stemDown: boolean): number {
  return stemDown ? x - 6 : x + 6
}

export function appendNoteGlyph(
  parent: SVGElement,
  x: number,
  y: number,
  beats: number,
  stemDown: boolean,
  color: string,
  stemEnd?: number,
) {
  const head = svg<SVGEllipseElement>('ellipse')
  head.setAttribute('cx', String(x))
  head.setAttribute('cy', String(y))
  head.setAttribute('rx', '7')
  head.setAttribute('ry', '5')
  head.setAttribute('fill', beats < 2 ? color : '#fff')
  head.setAttribute('stroke', color)
  head.setAttribute('stroke-width', '1.5')
  parent.append(head)
  if (beats >= 4) return
  const stem = stemX(x, stemDown)
  const tip = stemEnd ?? y + (stemDown ? 28 : -28)
  parent.append(line(stem, stem, y, tip, color))
  if (stemEnd !== undefined) return
  const flags = flagCount(beats)
  for (let index = 0; index < flags; index += 1) {
    const start = tip + (stemDown ? -6 : 6) * index
    parent.append(flag(stem, start, stemDown, color))
  }
}

export function appendBeam(parent: SVGElement, x1: number, x2: number, y: number, color: string) {
  const mark = line(x1, x2, y, y, color)
  mark.setAttribute('stroke-width', '3')
  mark.setAttribute('stroke-linecap', 'butt')
  parent.append(mark)
}

export function appendRestGlyph(parent: SVGElement, x: number, y: number, beats: number, color: string) {
  if (beats >= 4) {
    parent.append(line(x - 8, x + 8, y - 10, y - 10, color))
    parent.append(box(x - 6, y - 9, 12, 7, color))
    return
  }
  if (beats >= 2) {
    parent.append(line(x - 8, x + 8, y + 2, y + 2, color))
    parent.append(box(x - 6, y + 3, 12, 7, color))
    return
  }
  if (beats >= 1) {
    const path = svg<SVGPathElement>('path')
    path.setAttribute(
      'd',
      `M ${x + 5} ${y - 16} L ${x - 5} ${y - 8} L ${x + 4} ${y - 1} L ${x - 5} ${y + 7} L ${x + 3} ${y + 16}`,
    )
    path.setAttribute('fill', 'none')
    path.setAttribute('stroke', color)
    path.setAttribute('stroke-width', '2.4')
    path.setAttribute('stroke-linecap', 'round')
    path.setAttribute('stroke-linejoin', 'round')
    parent.append(path)
    return
  }
  const hooks = Math.max(flagCount(beats), 1)
  parent.append(line(x - 1, x - 1, y - 16, y + 4, color))
  for (let index = 0; index < hooks; index += 1) {
    const path = svg<SVGPathElement>('path')
    const top = y - 16 + index * 8
    path.setAttribute('d', `M ${x - 1} ${top} C ${x + 12} ${top + 1}, ${x + 10} ${top + 12}, ${x} ${top + 9}`)
    path.setAttribute('fill', 'none')
    path.setAttribute('stroke', color)
    path.setAttribute('stroke-width', '1.8')
    path.setAttribute('stroke-linecap', 'round')
    parent.append(path)
  }
  const dot = svg<SVGCircleElement>('circle')
  dot.setAttribute('cx', String(x + 3))
  dot.setAttribute('cy', String(y + 10))
  dot.setAttribute('r', '2.4')
  dot.setAttribute('fill', color)
  parent.append(dot)
}

function flag(x: number, y: number, stemDown: boolean, color: string) {
  const path = svg<SVGPathElement>('path')
  const end = stemDown ? y - 14 : y + 14
  const bend = stemDown ? y - 6 : y + 6
  path.setAttribute('d', `M ${x} ${y} C ${x + 12} ${bend}, ${x + 14} ${end}, ${x + 1} ${end}`)
  path.setAttribute('fill', 'none')
  path.setAttribute('stroke', color)
  path.setAttribute('stroke-width', '1.7')
  path.setAttribute('stroke-linecap', 'round')
  return path
}

function line(x1: number, x2: number, y1: number, y2: number, color: string) {
  const mark = svg<SVGLineElement>('line')
  mark.setAttribute('x1', String(x1))
  mark.setAttribute('x2', String(x2))
  mark.setAttribute('y1', String(y1))
  mark.setAttribute('y2', String(y2))
  mark.setAttribute('stroke', color)
  mark.setAttribute('stroke-width', '1.4')
  return mark
}

function box(x: number, y: number, width: number, height: number, color: string) {
  const mark = svg<SVGRectElement>('rect')
  mark.setAttribute('x', String(x))
  mark.setAttribute('y', String(y))
  mark.setAttribute('width', String(width))
  mark.setAttribute('height', String(height))
  mark.setAttribute('fill', color)
  return mark
}

function svg<T extends SVGElement>(name: string) {
  return document.createElementNS(SVG, name) as T
}
