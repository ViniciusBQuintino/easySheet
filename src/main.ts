import rawScore from './scores/escala-de-sol.json'
import { changeBeats, changePitch, insertNote, removeNote, setBpm } from './score/edit'
import { yForStep, layoutScore } from './score/layout'
import { parseScore } from './score/parse'
import { noteAtBeat, timeline, totalBeats } from './score/timeline'
import { judgePitch, shiftPitch, type Judgment } from './pitch/pitch'
import { playheadBeat } from './playhead/playhead'
import './style.css'

const SVG = 'http://www.w3.org/2000/svg'
const FIGURES = [
  { beats: 0.5, label: 'colcheia' },
  { beats: 1, label: 'semínima' },
  { beats: 2, label: 'mínima' },
  { beats: 4, label: 'semibreve' },
]

let score = parseScore(rawScore)
let selected = 0
let playing = false
let startedAt = 0
let beatOrigin = 0
let frame = 0
let heardHz = ''

const root = document.querySelector('#app')
if (!root) throw new Error('Elemento #app não encontrado.')
const app: Element = root

app.innerHTML = `
  <main class="app">
    <header>
      <h1 id="title"></h1>
      <p>Pratique a escala no tempo. A linha vertical é o cursor.</p>
    </header>
    <section class="panel">
      <div class="controls">
        <button id="play" type="button">Tocar</button>
        <label>BPM
          <input id="bpm" type="number" min="40" max="200" step="1" />
        </label>
        <label>Frequência ouvida (Hz)
          <input id="hz" type="number" min="0" step="0.01" placeholder="ex. 392" />
        </label>
      </div>
      <div class="sheet"><svg id="staff"></svg></div>
      <p id="status" class="status"></p>
      <div class="edit">
        <button id="pitch-up" class="secondary" type="button">Tom +</button>
        <button id="pitch-down" class="secondary" type="button">Tom −</button>
        <label>Figura
          <select id="figure"></select>
        </label>
        <button id="add" class="secondary" type="button">Adicionar nota</button>
        <button id="remove" class="secondary" type="button">Remover</button>
      </div>
    </section>
  </main>
`

const title = query('#title')
const playButton = query<HTMLButtonElement>('#play')
const bpmInput = query<HTMLInputElement>('#bpm')
const hzInput = query<HTMLInputElement>('#hz')
const staff = query<SVGSVGElement>('#staff')
const status = query('#status')
const figure = query<HTMLSelectElement>('#figure')

for (const item of FIGURES) {
  const option = document.createElement('option')
  option.value = String(item.beats)
  option.textContent = item.label
  figure.append(option)
}

playButton.addEventListener('click', togglePlay)
bpmInput.addEventListener('change', () => {
  const beat = currentBeat()
  try {
    score = setBpm(score, Number(bpmInput.value))
  } catch {
    bpmInput.value = String(score.bpm)
    return
  }
  beatOrigin = beat
  startedAt = performance.now()
  renderStaff()
  showStatus(beat)
})
hzInput.addEventListener('input', () => {
  heardHz = hzInput.value
  showStatus(currentBeat())
})
query('#pitch-up').addEventListener('click', () => nudge(1))
query('#pitch-down').addEventListener('click', () => nudge(-1))
figure.addEventListener('change', () => {
  score = changeBeats(score, selected, Number(figure.value))
  renderStaff()
  showStatus(currentBeat())
})
query('#add').addEventListener('click', () => {
  const current = score.notes[selected]
  const pitch = current && 'pitch' in current ? current.pitch : 'G4'
  const index = score.notes.length === 0 ? 0 : selected + 1
  score = insertNote(score, index, { pitch, beats: 1 })
  selected = index
  renderStaff()
  showStatus(currentBeat())
})
query('#remove').addEventListener('click', () => {
  if (score.notes.length === 0) return
  score = removeNote(score, selected)
  selected = Math.min(selected, Math.max(score.notes.length - 1, 0))
  renderStaff()
  showStatus(currentBeat())
})

renderAll(0)

function togglePlay() {
  if (playing) {
    beatOrigin = currentBeat()
    playing = false
    cancelAnimationFrame(frame)
    playButton.textContent = 'Tocar'
    return
  }
  if (beatOrigin >= totalBeats(score)) beatOrigin = 0
  startedAt = performance.now()
  playing = true
  playButton.textContent = 'Parar'
  frame = requestAnimationFrame(tick)
}

function tick(now: number) {
  const beat = Math.min(totalBeats(score), beatOrigin + playheadBeat(now - startedAt, score.bpm))
  moveCursor(beat)
  showStatus(beat)
  if (beat >= totalBeats(score)) {
    playing = false
    beatOrigin = totalBeats(score)
    playButton.textContent = 'Tocar'
    return
  }
  frame = requestAnimationFrame(tick)
}

function nudge(semitones: number) {
  const note = score.notes[selected]
  if (!note || !('pitch' in note)) return
  score = changePitch(score, selected, shiftPitch(note.pitch, semitones))
  renderStaff()
  showStatus(currentBeat())
}

function renderAll(beat: number) {
  title.textContent = score.title
  bpmInput.value = String(score.bpm)
  renderStaff()
  moveCursor(beat)
  showStatus(beat)
}

function renderStaff() {
  const layout = layoutScore(score)
  const height = 150
  staff.setAttribute('width', String(layout.width))
  staff.setAttribute('height', String(height))
  staff.setAttribute('viewBox', `0 0 ${layout.width} ${height}`)
  staff.replaceChildren()

  for (const line of layout.staffLineYs) {
    if (line.ledger) continue
    staff.append(lineAt(28, layout.width - 16, line.y))
  }
  for (const beat of layout.barlineBeats) {
    staff.append(lineAt(layout.playheadX(beat), layout.playheadX(beat), yForStep(0), yForStep(8)))
  }

  const cursor = lineAt(layout.playheadX(0), layout.playheadX(0), 28, 124)
  cursor.id = 'cursor'
  cursor.setAttribute('stroke', '#c4552a')
  cursor.setAttribute('stroke-width', '2')
  staff.append(cursor)

  for (const note of layout.notes) {
    const source = score.notes[note.index]
    const group = svg<SVGGElement>('g')
    group.dataset.index = String(note.index)
    group.style.cursor = 'pointer'
    if (note.rest) {
      const mark = svg<SVGRectElement>('rect')
      mark.setAttribute('x', String(note.x - 5))
      mark.setAttribute('y', String(yForStep(4) - 8))
      mark.setAttribute('width', '10')
      mark.setAttribute('height', '16')
      mark.setAttribute('fill', '#1d1914')
      group.append(mark)
    } else if (note.y !== null && source && 'beats' in source) {
      for (const step of note.ledgerSteps) {
        const y = layout.staffLineYs.find((line) => line.step === step)?.y
        if (y === undefined) continue
        group.append(lineAt(note.x - 12, note.x + 12, y))
      }
      if (note.accidental) {
        const accidental = svg<SVGTextElement>('text')
        accidental.setAttribute('x', String(note.x - 16))
        accidental.setAttribute('y', String(note.y + 4))
        accidental.setAttribute('font-size', '16')
        accidental.textContent = note.accidental
        group.append(accidental)
      }
      const head = svg<SVGEllipseElement>('ellipse')
      head.setAttribute('cx', String(note.x))
      head.setAttribute('cy', String(note.y))
      head.setAttribute('rx', '7')
      head.setAttribute('ry', '5')
      head.setAttribute('fill', source.beats < 2 ? '#1d1914' : '#fffdf8')
      head.setAttribute('stroke', '#1d1914')
      head.setAttribute('stroke-width', '1.5')
      group.append(head)
      if (source.beats < 4 && note.staffStep !== null) {
        const stemDown = note.staffStep >= 4
        const stem = lineAt(note.x + 6, note.x + 6, note.y, note.y + (stemDown ? 28 : -28))
        group.append(stem)
      }
    }
    group.addEventListener('click', () => {
      selected = note.index
      syncFigure()
      showStatus(currentBeat())
    })
    staff.append(group)
  }
  syncFigure()
  moveCursor(currentBeat())
}

function moveCursor(beat: number) {
  const layout = layoutScore(score)
  const cursor = staff.querySelector('#cursor')
  const x = String(layout.playheadX(Math.min(beat, totalBeats(score))))
  cursor?.setAttribute('x1', x)
  cursor?.setAttribute('x2', x)
}

function showStatus(beat: number) {
  const event = noteAtBeat(timeline(score), beat)
  syncFigure()
  if (!event) {
    setStatus(beat >= totalBeats(score) && totalBeats(score) > 0 ? 'Fim da partitura.' : 'Partitura vazia.', null)
    return
  }
  if (event.rest || !event.pitch) {
    setStatus('Pausa.', null)
    return
  }
  const hz = Number(heardHz)
  if (heardHz === '' || !Number.isFinite(hz)) {
    setStatus(`Nota esperada: ${event.pitch}.`, null)
    return
  }
  const judgment = judgePitch(event.pitch, hz)
  setStatus(`${event.pitch}: ${label(judgment)}.`, judgment)
}

function setStatus(text: string, judgment: Judgment | null) {
  status.textContent = text
  if (judgment) status.dataset.judgment = judgment
  else delete status.dataset.judgment
}

function syncFigure() {
  const note = score.notes[selected]
  const known = FIGURES.some((item) => item.beats === note?.beats)
  figure.disabled = !note
  query<HTMLButtonElement>('#pitch-up').disabled = !note || !('pitch' in note)
  query<HTMLButtonElement>('#pitch-down').disabled = !note || !('pitch' in note)
  query<HTMLButtonElement>('#remove').disabled = score.notes.length === 0
  if (note && known) figure.value = String(note.beats)
}

function currentBeat() {
  if (!playing) return beatOrigin
  return Math.min(totalBeats(score), beatOrigin + playheadBeat(performance.now() - startedAt, score.bpm))
}

function label(judgment: Judgment) {
  if (judgment === 'correct') return 'certa'
  if (judgment === 'close') return 'quase'
  return 'errada'
}

function lineAt(x1: number, x2: number, y1: number, y2 = y1) {
  const line = svg<SVGLineElement>('line')
  line.setAttribute('x1', String(x1))
  line.setAttribute('x2', String(x2))
  line.setAttribute('y1', String(y1))
  line.setAttribute('y2', String(y2))
  line.setAttribute('stroke', '#1d1914')
  line.setAttribute('stroke-width', '1')
  return line
}

function svg<T extends SVGElement>(name: string) {
  return document.createElementNS(SVG, name) as T
}

function query<T extends Element = HTMLElement>(selector: string) {
  const element = app.querySelector(selector)
  if (!element) throw new Error(`Elemento ${selector} não encontrado.`)
  return element as T
}
