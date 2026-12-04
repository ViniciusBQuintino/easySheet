import rawScore from './scores/escala-de-sol.json'
import { builtinScores } from './library/builtins'
import {
  blankScore,
  createUserScore,
  deleteUserScore,
  duplicateScore,
  listLibrary,
  loadLibrary,
  recordUse,
  saveLibrary,
  updateUserScore,
  type LibraryData,
} from './library/library'
import { changeBeats, changePitch, insertNote, removeNote, setArticulation, setBpm, setTechnique, setTimeSignature, toggleDot } from './score/edit'
import { spellAccidental, type AccidentalName } from './score/accidental'
import { beamGroups } from './score/beams'
import { yForStep, layoutScore, ledgerStepsFor, type LayoutNote } from './score/layout'
import { appendBeam, appendNoteGlyph, appendRestGlyph, stemX } from './score/glyphs'
import { insertionIndex, placeExistingNote, placeNewNote, placeNewRest } from './score/placement'
import { parseScore } from './score/parse'
import { KEY_SIGNATURES, setKey } from './score/key'
import { noteAtBeat, timeline, totalBeats } from './score/timeline'
import { playClick } from './metronome/click'
import { metronomeTicks, noteOnsets } from './metronome/metronome'
import { judgePitch, midiToFrequency, pitchToMidi, shiftPitch, type Judgment } from './pitch/pitch'
import { playheadBeat, seekBeat } from './playhead/playhead'
import { TEMPO_MARKS, applyTempo, clearTempo, isTempoName } from './score/tempo'
import './style.css'

const SVG = 'http://www.w3.org/2000/svg'
const FIGURES = [
  { beats: 4, label: 'semibreve' },
  { beats: 2, label: 'mínima' },
  { beats: 1, label: 'semínima' },
  { beats: 0.5, label: 'colcheia' },
  { beats: 0.25, label: 'semicolcheia' },
  { beats: 0.125, label: 'fusa' },
  { beats: 0.0625, label: 'semifusa' },
]
const ACCIDENTALS: { id: AccidentalName; label: string }[] = [
  { id: 'sharp', label: '♯' },
  { id: 'flat', label: '♭' },
  { id: 'natural', label: '♮' },
  { id: 'double-sharp', label: '𝄪' },
  { id: 'double-flat', label: '𝄫' },
]
const ARTICULATIONS = [
  { id: 'staccato', label: 'Staccato' },
  { id: 'legato', label: 'Legato' },
  { id: 'tenuto', label: 'Tenuto' },
  { id: 'accent', label: 'Acento' },
  { id: 'fermata', label: 'Fermata' },
] as const
const TECHNIQUES = [
  { id: 'pizzicato', label: 'Pizzicato' },
  { id: 'up-bow', label: 'Arco ↑' },
  { id: 'down-bow', label: 'Arco ↓' },
  { id: 'vibrato', label: 'Vibrato' },
  { id: 'harmonic', label: 'Harmônico' },
  { id: 'spiccato', label: 'Spiccato' },
  { id: 'detache', label: 'Detaché' },
  { id: 'martele', label: 'Martelé' },
  { id: 'tremolo', label: 'Tremolo' },
] as const
const MARKS: Record<string, string> = {
  staccato: '•',
  legato: '⌒',
  tenuto: '–',
  accent: '>',
  fermata: '𝄐',
  pizzicato: 'pizz.',
  'up-bow': '∨',
  'down-bow': '⊓',
  vibrato: '∿',
  harmonic: '°',
  spiccato: 'spic.',
  detache: 'dét.',
  martele: 'mart.',
  tremolo: '///',
}

let library: LibraryData = loadLibrary(localStorage)
let openId: string | null = null
let openSource: 'builtin' | 'user' | null = null
let searchQuery = ''
let score = parseScore(rawScore)
let shown = layoutScore(score)
let selected = 0
let playing = false
let startedAt = 0
let beatOrigin = 0
let frame = 0
let heardHz = ''
let metronomeOn = false
let noteSoundOn = false
let lastBeat = 0

const root = document.querySelector('#app')
if (!root) throw new Error('Elemento #app não encontrado.')
const app: Element = root

app.innerHTML = `
  <main class="app">
    <section id="library" class="panel">
      <header>
        <h1>Partituras</h1>
        <p>As prontas ficam no aplicativo. As que você criar ficam neste navegador.</p>
      </header>
      <div class="controls">
        <label>Busca
          <input id="search" type="search" placeholder="Nome da partitura" />
        </label>
        <button id="new-score" type="button">Nova partitura</button>
      </div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Nome</th>
              <th>Compasso</th>
              <th>Andamento</th>
              <th>Último uso</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody id="score-rows"></tbody>
        </table>
      </div>
    </section>
    <section id="editor" hidden>
      <button id="back" class="secondary back" type="button">Voltar</button>
      <div class="workspace">
        <section class="card score-card">
          <h2>Partitura</h2>
          <label class="title-field">Nome
            <input id="score-title" type="text" />
          </label>
          <div class="controls playback">
            <button id="play" type="button">Tocar</button>
            <label>BPM
              <input id="bpm" type="number" min="25" max="220" step="1" />
            </label>
            <label class="check">
              <input id="metronome" type="checkbox" />
              Metrônomo
            </label>
            <label class="check">
              <input id="note-sound" type="checkbox" />
              Som na nota
            </label>
          </div>
          <div class="sheet"><svg id="staff"></svg></div>
          <p id="status" class="status"></p>
        </section>
        <section class="card actions-card">
          <div class="tabs" role="tablist">
            <button id="tab-insert" class="tab" type="button" role="tab" aria-selected="true" aria-controls="panel-insert">Inserir</button>
            <button id="tab-score" class="tab" type="button" role="tab" aria-selected="false" aria-controls="panel-score">Partitura</button>
            <button id="tab-properties" class="tab" type="button" role="tab" aria-selected="false" aria-controls="panel-properties">Propriedades</button>
          </div>
          <div id="panel-insert" class="tab-panel" role="tabpanel">
            <p class="hint">Notas</p>
            <div id="note-tokens" class="glyph-row"></div>
            <p class="hint">Pausas</p>
            <div id="rest-tokens" class="glyph-row"></div>
            <p class="hint">Alterações</p>
            <div id="accidental-tokens" class="glyph-row"></div>
            <p class="hint">Articulação</p>
            <div id="articulation-tokens" class="glyph-row"></div>
            <p class="hint">Técnicas de violino</p>
            <div id="technique-tokens" class="glyph-row"></div>
          </div>
          <div id="panel-score" class="tab-panel" role="tabpanel" hidden>
            <div class="controls stack">
              <label>Clave
                <select id="clef" disabled>
                  <option>Sol</option>
                </select>
              </label>
              <label>Compasso
                <select id="meter">
                  <option value="2">2/4</option>
                  <option value="3">3/4</option>
                  <option value="4">4/4</option>
                </select>
              </label>
              <label>Andamento
                <select id="tempo"></select>
              </label>
              <label>Armadura
                <select id="key-signature"></select>
              </label>
            </div>
            <div class="actions">
              <button id="duplicate-open" class="secondary" type="button">Duplicar partitura</button>
            </div>
          </div>
          <div id="panel-properties" class="tab-panel" role="tabpanel" hidden>
            <p id="prop-summary" class="hint">Nenhuma nota selecionada.</p>
            <p id="prop-frequency" class="hint"></p>
            <div class="actions">
              <button id="pitch-up" class="secondary" type="button">Tom +</button>
              <button id="pitch-down" class="secondary" type="button">Tom −</button>
              <button id="octave-up" class="secondary" type="button">Oitava +</button>
              <button id="octave-down" class="secondary" type="button">Oitava −</button>
              <button id="dot" class="secondary" type="button">Ponto</button>
            </div>
            <div class="controls stack">
              <label>Duração
                <select id="figure"></select>
              </label>
              <label>Frequência ouvida (Hz)
                <input id="hz" type="number" min="0" step="0.01" placeholder="ex. 392" />
              </label>
            </div>
            <div class="actions">
              <button id="duplicate-note" class="secondary" type="button">Duplicar</button>
              <button id="remove" class="secondary" type="button">Remover</button>
            </div>
          </div>
        </section>
      </div>
    </section>
  </main>
`

const scoreTitle = query<HTMLInputElement>('#score-title')
const playButton = query<HTMLButtonElement>('#play')
const bpmInput = query<HTMLInputElement>('#bpm')
const meterInput = query<HTMLSelectElement>('#meter')
const tempoInput = query<HTMLSelectElement>('#tempo')
const hzInput = query<HTMLInputElement>('#hz')
const metronomeInput = query<HTMLInputElement>('#metronome')
const noteSoundInput = query<HTMLInputElement>('#note-sound')
const staff = query<SVGSVGElement>('#staff')
const status = query('#status')
const figure = query<HTMLSelectElement>('#figure')
const keyInput = query<HTMLSelectElement>('#key-signature')
const propSummary = query('#prop-summary')
const propFrequency = query('#prop-frequency')
const sheetWrap = query<HTMLElement>('.sheet')
const tokens = query('#note-tokens')
const restTokens = query('#rest-tokens')
const accidentalTokens = query('#accidental-tokens')
const articulationTokens = query('#articulation-tokens')
const techniqueTokens = query('#technique-tokens')
const librarySection = query<HTMLElement>('#library')
const editorSection = query<HTMLElement>('#editor')
const searchInput = query<HTMLInputElement>('#search')
const scoreRows = query<HTMLElement>('#score-rows')
let laidOutWidth = -1
new ResizeObserver(() => {
  if (editorSection.hidden || sheetWrap.clientWidth === laidOutWidth) return
  renderStaff()
  moveCursor(currentBeat())
}).observe(sheetWrap)

const emptyTempo = document.createElement('option')
emptyTempo.value = ''
emptyTempo.textContent = 'Sem indicação'
tempoInput.append(emptyTempo)
for (const mark of TEMPO_MARKS) {
  const option = document.createElement('option')
  option.value = mark.name
  option.textContent = mark.name
  tempoInput.append(option)
}

for (const item of KEY_SIGNATURES) {
  const option = document.createElement('option')
  option.value = item.id
  option.textContent = item.label
  keyInput.append(option)
}

for (const item of FIGURES) {
  tokens.append(figureToken('note', item.beats, item.label))
  restTokens.append(figureToken('rest', item.beats, `pausa de ${item.label}`))
}

for (const item of ACCIDENTALS) {
  accidentalTokens.append(textToken(item.label, `acidente ${item.label}`, () => applySelectedAccidental(item.id)))
}
for (const item of ARTICULATIONS) {
  articulationTokens.append(textToken(item.label, item.label, () => applyArticulation(item.id)))
}
for (const item of TECHNIQUES) {
  techniqueTokens.append(textToken(item.label, item.label, () => applyTechnique(item.id)))
}

for (const tab of ['insert', 'score', 'properties'] as const) {
  query(`#tab-${tab}`).addEventListener('click', () => selectTab(tab))
}

sheetWrap.addEventListener('pointerdown', (event) => {
  if (event.button !== 0) return
  const target = event.target
  if (!(target instanceof Element) || target.closest('[data-index]')) return
  const point = svgPoint(event)
  seekPlayback(shown.beatAt(point.x, point.y))
})
sheetWrap.addEventListener('dragover', (event) => {
  event.preventDefault()
  if (event.dataTransfer) event.dataTransfer.dropEffect = 'copy'
  showGuide(svgPoint(event).x, svgPoint(event).y)
})
sheetWrap.addEventListener('dragleave', (event) => {
  const next = event.relatedTarget
  if (next instanceof Node && sheetWrap.contains(next)) return
  hideGuide()
})
sheetWrap.addEventListener('drop', (event) => {
  event.preventDefault()
  hideGuide()
  const payload = event.dataTransfer?.getData('text/plain') ?? ''
  pausePlayback()
  const point = svgPoint(event)
  if (payload.startsWith('move:')) {
    moveNoteTo(Number(payload.slice(5)), point.x, point.y)
    return
  }
  const kind = payload.startsWith('rest:') ? 'rest' : payload.startsWith('note:') ? 'note' : ''
  const beats = Number(payload.slice(payload.indexOf(':') + 1))
  if (!kind || !FIGURES.some((item) => item.beats === beats)) return
  const beat = shown.beatAt(point.x, point.y)
  try {
    const next =
      kind === 'rest'
        ? placeNewRest(score, beats, beat)
        : placeNewNote(score, beats, beat, shown.stepAt(point.y))
    selected = insertionIndex(timeline(score), beat)
    remember(next)
  } catch {
    return
  }
  renderStaff()
  showStatus(currentBeat())
})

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
    remember(setBpm(score, Number(bpmInput.value)))
  } catch {
    bpmInput.value = String(score.bpm)
    return
  }
  beatOrigin = beat
  startedAt = performance.now()
  lastBeat = beat
  renderStaff()
  showStatus(beat)
})
hzInput.addEventListener('input', () => {
  heardHz = hzInput.value
  showStatus(currentBeat())
})
metronomeInput.addEventListener('change', () => {
  metronomeOn = metronomeInput.checked
  lastBeat = currentBeat()
})
noteSoundInput.addEventListener('change', () => {
  noteSoundOn = noteSoundInput.checked
  lastBeat = currentBeat()
})
query('#pitch-up').addEventListener('click', () => nudge(1))
query('#pitch-down').addEventListener('click', () => nudge(-1))
query('#octave-up').addEventListener('click', () => nudge(12))
query('#octave-down').addEventListener('click', () => nudge(-12))
query('#dot').addEventListener('click', () => {
  const note = score.notes[selected]
  if (!note) return
  remember(changeBeats(score, selected, toggleDot(note.beats)))
  renderStaff()
  showStatus(currentBeat())
})
query('#duplicate-note').addEventListener('click', () => {
  const note = score.notes[selected]
  if (!note) return
  remember(insertNote(score, selected + 1, { ...note }))
  selected += 1
  renderStaff()
  showStatus(currentBeat())
})
figure.addEventListener('change', () => {
  remember(changeBeats(score, selected, Number(figure.value)))
  renderStaff()
  showStatus(currentBeat())
})
query('#remove').addEventListener('click', () => {
  if (score.notes.length === 0) return
  remember(removeNote(score, selected))
  selected = Math.min(selected, Math.max(score.notes.length - 1, 0))
  renderStaff()
  showStatus(currentBeat())
})

searchInput.addEventListener('input', () => {
  searchQuery = searchInput.value
  showLibrary()
})
query('#new-score').addEventListener('click', () => {
  const id = newScoreId()
  library = createUserScore(library, id, blankScore())
  saveLibrary(localStorage, library)
  openEntry(id)
})
query('#back').addEventListener('click', () => {
  pausePlayback()
  openId = null
  openSource = null
  showLibrary()
})
query('#duplicate-open').addEventListener('click', () => {
  const id = newScoreId()
  library = duplicateScore(library, id, score)
  saveLibrary(localStorage, library)
  openEntry(id)
})
scoreTitle.addEventListener('change', () => {
  const title = scoreTitle.value.trim()
  if (title.length === 0) {
    scoreTitle.value = score.title
    return
  }
  remember({ ...score, title })
})
meterInput.addEventListener('change', () => {
  try {
    remember(setTimeSignature(score, Number(meterInput.value), 4))
  } catch {
    meterInput.value = String(score.timeSignature.beats)
  }
  renderStaff()
})
tempoInput.addEventListener('change', () => {
  const name = tempoInput.value
  if (name === '') remember(clearTempo(score))
  else if (isTempoName(name)) remember(applyTempo(score, name))
  bpmInput.value = String(score.bpm)
  showStatus(currentBeat())
})
keyInput.addEventListener('change', () => {
  const name = keyInput.value
  if (name === 'C' || name === 'G' || name === 'D' || name === 'A' || name === 'F' || name === 'Bb') {
    remember(setKey(score, name))
    renderStaff()
  }
})

showLibrary()

function pausePlayback() {
  if (!playing) return
  beatOrigin = currentBeat()
  playing = false
  cancelAnimationFrame(frame)
  playButton.textContent = 'Tocar'
}

function togglePlay() {
  if (playing) {
    pausePlayback()
    return
  }
  if (beatOrigin >= totalBeats(score)) beatOrigin = 0
  startedAt = performance.now()
  playing = true
  playButton.textContent = 'Parar'
  soundBetween(beatOrigin - 0.001, beatOrigin)
  lastBeat = beatOrigin
  frame = requestAnimationFrame(tick)
}

function tick(now: number) {
  const beat = Math.min(totalBeats(score), beatOrigin + playheadBeat(now - startedAt, score.bpm))
  soundBetween(lastBeat, beat)
  lastBeat = beat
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
  remember(changePitch(score, selected, shiftPitch(note.pitch, semitones)))
  renderStaff()
  showStatus(currentBeat())
}

function renderAll(beat: number) {
  scoreTitle.value = score.title
  bpmInput.value = String(score.bpm)
  meterInput.value = String(score.timeSignature.beats)
  tempoInput.value = score.tempo ?? ''
  keyInput.value = score.key ?? 'C'
  renderStaff()
  moveCursor(beat)
  showStatus(beat)
}

function remember(next: typeof score) {
  score = next
  if (openSource === 'user' && openId) {
    library = updateUserScore(library, openId, score)
    saveLibrary(localStorage, library)
  }
}

function showLibrary() {
  pausePlayback()
  librarySection.hidden = false
  editorSection.hidden = true
  scoreRows.replaceChildren()
  const entries = listLibrary(builtinScores, library, searchQuery)
  if (entries.length === 0) {
    const row = document.createElement('tr')
    const cell = document.createElement('td')
    cell.colSpan = 5
    cell.textContent = 'Nenhuma partitura com esse nome.'
    row.append(cell)
    scoreRows.append(row)
    return
  }
  for (const entry of entries) {
    const row = document.createElement('tr')
    row.append(
      cell(entry.score.title),
      cell(`${entry.score.timeSignature.beats}/${entry.score.timeSignature.beatValue}`),
      cell(tempoLabel(entry.score)),
      cell(entry.lastUsedAt === null ? 'Nunca' : new Date(entry.lastUsedAt).toLocaleString('pt-BR')),
    )
    const actions = document.createElement('td')
    actions.className = 'row-actions'
    actions.append(rowButton('Abrir', () => openEntry(entry.id)))
    actions.append(
      rowButton('Duplicar', () => {
        const id = newScoreId()
        library = duplicateScore(library, id, entry.score)
        saveLibrary(localStorage, library)
        showLibrary()
      }),
    )
    if (entry.source === 'user') {
      actions.append(
        rowButton('Excluir', () => {
          library = deleteUserScore(library, entry.id)
          saveLibrary(localStorage, library)
          showLibrary()
        }),
      )
    }
    row.append(actions)
    scoreRows.append(row)
  }
}

function openEntry(id: string) {
  const entry = listLibrary(builtinScores, library, '').find((item) => item.id === id)
  if (!entry) return
  pausePlayback()
  library = recordUse(library, id, Date.now())
  saveLibrary(localStorage, library)
  openId = id
  openSource = entry.source
  score = entry.score
  selected = 0
  beatOrigin = 0
  lastBeat = 0
  librarySection.hidden = true
  editorSection.hidden = false
  renderAll(0)
}

function tempoLabel(current: typeof score) {
  return current.tempo ? `${current.tempo} · ${current.bpm}` : `${current.bpm} BPM`
}

function cell(text: string) {
  const item = document.createElement('td')
  item.textContent = text
  return item
}

function rowButton(label: string, onClick: () => void) {
  const button = document.createElement('button')
  button.type = 'button'
  button.className = 'secondary'
  button.textContent = label
  button.addEventListener('click', onClick)
  return button
}

function textToken(label: string, name: string, onClick: () => void) {
  const button = document.createElement('button')
  button.type = 'button'
  button.className = 'token text-token secondary'
  button.textContent = label
  button.setAttribute('aria-label', name)
  button.addEventListener('click', onClick)
  return button
}

function selectTab(name: 'insert' | 'score' | 'properties') {
  for (const tab of ['insert', 'score', 'properties'] as const) {
    const button = query<HTMLButtonElement>(`#tab-${tab}`)
    const panel = query(`#panel-${tab}`)
    const selectedTab = tab === name
    button.setAttribute('aria-selected', String(selectedTab))
    panel.hidden = !selectedTab
  }
}

function applySelectedAccidental(accidental: AccidentalName) {
  const note = score.notes[selected]
  if (!note || !('pitch' in note)) return
  remember(changePitch(score, selected, spellAccidental(note.pitch, accidental)))
  renderStaff()
  showStatus(currentBeat())
}

function applyArticulation(articulation: (typeof ARTICULATIONS)[number]['id']) {
  const note = score.notes[selected]
  if (!note || !('pitch' in note)) return
  remember(setArticulation(score, selected, note.articulation === articulation ? undefined : articulation))
  renderStaff()
}

function applyTechnique(technique: (typeof TECHNIQUES)[number]['id']) {
  const note = score.notes[selected]
  if (!note || !('pitch' in note)) return
  remember(setTechnique(score, selected, note.technique === technique ? undefined : technique))
  renderStaff()
}

function accidentalGlyph(accidental: string) {
  if (accidental === '##') return '𝄪'
  if (accidental === 'bb') return '𝄫'
  if (accidental === '#') return '♯'
  if (accidental === 'b') return '♭'
  return ''
}

function appendExpression(
  group: SVGGElement,
  x: number,
  y: number,
  source: { articulation?: string; technique?: string },
) {
  const labels = [source.articulation, source.technique].flatMap((item) => (item && MARKS[item] ? [MARKS[item]] : []))
  if (labels.length === 0) return
  const text = svg<SVGTextElement>('text')
  text.setAttribute('x', String(x + 10))
  text.setAttribute('y', String(y - 16))
  text.setAttribute('font-size', '12')
  text.setAttribute('fill', '#1c1c1c')
  text.textContent = labels.join(' ')
  group.append(text)
}

function figureToken(kind: 'note' | 'rest', beats: number, label: string) {
  const token = document.createElement('div')
  token.className = 'token'
  token.draggable = true
  token.role = 'button'
  token.tabIndex = 0
  token.setAttribute('aria-label', label)
  const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  icon.setAttribute('viewBox', '0 0 36 48')
  icon.setAttribute('width', '36')
  icon.setAttribute('height', '48')
  icon.setAttribute('aria-hidden', 'true')
  if (kind === 'note') appendNoteGlyph(icon, 16, 32, beats, false, '#1d1914')
  else appendRestGlyph(icon, 18, 24, beats, '#1d1914')
  token.append(icon)
  token.addEventListener('dragstart', (event) => {
    event.dataTransfer?.setData('text/plain', `${kind}:${beats}`)
    if (event.dataTransfer) event.dataTransfer.effectAllowed = 'copy'
    const ghost = icon.cloneNode(true) as SVGSVGElement
    ghost.style.position = 'fixed'
    ghost.style.left = '-1000px'
    ghost.style.top = '0'
    document.body.append(ghost)
    event.dataTransfer?.setDragImage(ghost, 18, 24)
    token.addEventListener('dragend', () => ghost.remove(), { once: true })
  })
  return token
}

function newScoreId() {
  return `user-${crypto.randomUUID()}`
}

function renderStaff() {
  const wrap = window.matchMedia('(min-width: 840px)').matches
  const available = sheetWrap.clientWidth
  shown = layoutScore(score, wrap && available > 0 ? { maxWidth: available } : undefined)
  laidOutWidth = available
  const layout = shown
  staff.setAttribute('width', String(layout.width))
  staff.setAttribute('height', String(layout.height))
  staff.setAttribute('viewBox', `0 ${layout.top} ${layout.width} ${layout.height}`)
  staff.replaceChildren()

  for (const system of layout.systems) {
    for (const line of layout.staffLineYs) {
      if (line.ledger) continue
      staff.append(lineAt(16, layout.width - 16, system.originY + line.y))
    }
  }
  for (const item of layout.signature) {
    const mark = svg<SVGTextElement>('text')
    mark.setAttribute('x', String(item.x))
    mark.setAttribute('y', String(item.y + 5))
    mark.setAttribute('font-size', '18')
    mark.setAttribute('fill', '#1c1c1c')
    mark.textContent = item.pitch.includes('b') ? '♭' : '♯'
    staff.append(mark)
  }
  for (const bar of layout.barlines) {
    const mark = lineAt(bar.x, bar.x, bar.y1, bar.y2)
    mark.setAttribute('stroke-width', '1.8')
    staff.append(mark)
  }

  const cursor = lineAt(layout.playheadX(0), layout.playheadX(0), 28, 124)
  cursor.id = 'cursor'
  cursor.setAttribute('stroke', '#c4552a')
  cursor.setAttribute('stroke-width', '2')
  staff.append(cursor)

  const guide = lineAt(0, 0, 28, 124)
  guide.id = 'drop-guide'
  guide.setAttribute('stroke', '#c4552a')
  guide.setAttribute('stroke-dasharray', '3 3')
  guide.setAttribute('visibility', 'hidden')
  staff.append(guide)

  const joins = new Map<number, { stemDown: boolean; stemEnd: number }>()
  for (const beam of beamGroups(timeline(score))) {
    const members = beam.indexes
      .map((index) => layout.notes.find((item) => item.index === index))
      .filter((item): item is LayoutNote => item !== undefined && item.y !== null)
    if (members.length < 2) continue
    const furthest = members.reduce((best, item) =>
      Math.abs((item.staffStep ?? 0) - 4) > Math.abs((best.staffStep ?? 0) - 4) ? item : best,
    )
    const stemDown = (furthest.staffStep ?? 0) >= 4
    const edge = stemDown ? Math.max(...members.map((item) => item.y ?? 0)) : Math.min(...members.map((item) => item.y ?? 0))
    const stemEnd = edge + (stemDown ? 28 : -28)
    for (const member of members) joins.set(member.index, { stemDown, stemEnd })
  }

  for (const note of layout.notes) {
    const source = score.notes[note.index]
    const group = svg<SVGGElement>('g')
    const sourceNote = score.notes[note.index]
    const isSelected = note.index === selected
    const join = joins.get(note.index)
    group.dataset.index = String(note.index)
    group.setAttribute('role', 'button')
    group.setAttribute('aria-pressed', String(isSelected))
    group.setAttribute('aria-label', sourceNote && 'pitch' in sourceNote ? sourceNote.pitch : 'Pausa')
    group.style.cursor = 'pointer'
    const ink = isSelected ? '#8f2d2d' : '#1d1914'
    if (note.rest && source && 'beats' in source) {
      appendRestGlyph(group, note.x, note.originY + yForStep(4), source.beats, ink)
    } else if (note.y !== null && source && 'beats' in source) {
      for (const step of note.ledgerSteps) {
        group.append(lineAt(note.x - 12, note.x + 12, note.originY + yForStep(step)))
      }
      if (note.accidental) {
        const accidental = svg<SVGTextElement>('text')
        accidental.setAttribute('x', String(note.x - 16))
        accidental.setAttribute('y', String(note.y + 4))
        accidental.setAttribute('font-size', '16')
        accidental.setAttribute('fill', ink)
        accidental.textContent = accidentalGlyph(note.accidental)
        group.append(accidental)
      }
      const stemDown = join?.stemDown ?? (note.staffStep ?? 0) >= 4
      appendNoteGlyph(group, note.x, note.y, source.beats, stemDown, ink, join?.stemEnd)
      appendExpression(group, note.x, note.y, source)
    }
    group.style.touchAction = 'none'
    group.addEventListener('pointerdown', (event) => startNoteDrag(event, note.index))
    staff.append(group)
  }
  drawBeams(layout.notes, joins)
  syncFigure()
  moveCursor(currentBeat())
}

function drawBeams(notes: LayoutNote[], joins: Map<number, { stemDown: boolean; stemEnd: number }>) {
  const layer = svg<SVGGElement>('g')
  layer.setAttribute('pointer-events', 'none')
  for (const beam of beamGroups(timeline(score))) {
    const members = beam.indexes
      .map((index) => notes.find((item) => item.index === index))
      .filter((item): item is LayoutNote => item !== undefined && joins.has(item.index))
    if (members.length < 2) continue
    const join = joins.get(members[0].index)
    if (!join) continue
    const xs = members.map((item) => stemX(item.x, join.stemDown))
    const maxLevel = Math.max(...beam.levels)
    for (let level = 1; level <= maxLevel; level += 1) {
      const y = join.stemEnd + (join.stemDown ? -1 : 1) * (level - 1) * 6
      let start = -1
      const flush = (end: number) => {
        if (start < 0) return
        const toward = start === end ? (start > 0 ? -12 : 12) : 0
        const x1 = xs[start]
        const x2 = toward === 0 ? xs[end] : xs[start] + toward
        appendBeam(layer, x1, x2, y, '#1d1914')
        start = -1
      }
      for (let index = 0; index < beam.levels.length; index += 1) {
        if (beam.levels[index] >= level) {
          if (start < 0) start = index
        } else flush(index - 1)
      }
      flush(beam.levels.length - 1)
    }
  }
  staff.append(layer)
}

function moveCursor(beat: number) {
  const cursor = staff.querySelector('#cursor')
  const at = Math.min(beat, totalBeats(score))
  const x = String(shown.playheadX(at))
  const origin = shown.originAt(at)
  cursor?.setAttribute('x1', x)
  cursor?.setAttribute('x2', x)
  cursor?.setAttribute('y1', String(origin + 28))
  cursor?.setAttribute('y2', String(origin + 124))
  if (playing) followPlayback(at, origin)
}

function followPlayback(beat: number, origin: number) {
  const fits = shown.width <= sheetWrap.clientWidth + 1
  if (!fits) sheetWrap.scrollLeft = Math.max(0, shown.playheadX(beat) - 72)
  const pixelTop = origin - shown.top
  if (pixelTop > sheetWrap.scrollTop + 8) sheetWrap.scrollTop = Math.max(0, pixelTop - 8)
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
  const pitched = Boolean(note && 'pitch' in note)
  figure.disabled = !note
  query<HTMLButtonElement>('#pitch-up').disabled = !pitched
  query<HTMLButtonElement>('#pitch-down').disabled = !pitched
  query<HTMLButtonElement>('#octave-up').disabled = !pitched
  query<HTMLButtonElement>('#octave-down').disabled = !pitched
  query<HTMLButtonElement>('#dot').disabled = !note
  query<HTMLButtonElement>('#remove').disabled = score.notes.length === 0
  query<HTMLButtonElement>('#duplicate-note').disabled = !note
  if (note && known) figure.value = String(note.beats)
  if (!note) {
    propSummary.textContent = 'Nenhuma nota selecionada.'
    propFrequency.textContent = ''
    return
  }
  if (!pitched || !('pitch' in note)) {
    propSummary.textContent = 'Pausa selecionada.'
    propFrequency.textContent = ''
    return
  }
  propSummary.textContent = `Altura ${note.pitch}`
  propFrequency.textContent = `Frequência ${midiToFrequency(pitchToMidi(note.pitch)).toFixed(1)} Hz`
}

function soundBetween(fromBeat: number, toBeat: number) {
  const events = timeline(score)
  const clicks = metronomeTicks(metronomeOn, fromBeat, toBeat).length + noteOnsets(noteSoundOn, events, fromBeat, toBeat).length
  for (let index = 0; index < clicks; index += 1) playClick()
}

function seekPlayback(beat: number) {
  const at = seekBeat(beat, totalBeats(score))
  beatOrigin = at
  if (playing) startedAt = performance.now()
  soundBetween(at - 0.001, at)
  lastBeat = at
  moveCursor(at)
  showStatus(at)
}

function snappedStep(y: number): number {
  return Math.min(24, Math.max(-12, shown.stepAt(y)))
}

function moveNoteTo(index: number, x: number, y: number) {
  try {
    const placed = placeExistingNote(score, index, shown.beatAt(x, y), snappedStep(y))
    remember(placed.score)
    selected = placed.index
  } catch {
    renderStaff()
    return
  }
  renderStaff()
  showStatus(currentBeat())
}

function startNoteDrag(event: PointerEvent, index: number) {
  if (event.button !== 0) return
  const group = event.currentTarget
  if (!(group instanceof SVGGElement)) return
  try {
    group.setPointerCapture(event.pointerId)
  } catch {
    // O navegador só captura um ponteiro real.
  }
  const start = svgPoint(event)
  const origin = layoutScore(score).notes.find((note) => note.index === index)
  let dragged = false
  const onMove = (moveEvent: PointerEvent) => {
    const point = svgPoint(moveEvent)
    if (!dragged && Math.hypot(point.x - start.x, point.y - start.y) <= 6) return
    dragged = true
    if (!origin) return
    group.setAttribute('visibility', 'hidden')
    showGuide(point.x, point.y)
    paintDragPreview(index, point.x, point.y, origin)
  }
  const onUp = (upEvent: PointerEvent) => {
    group.removeEventListener('pointermove', onMove)
    group.removeEventListener('pointerup', onUp)
    hideGuide()
    staff.querySelector('#drag-preview')?.remove()
    if (!dragged) {
      selected = index
      const point = svgPoint(upEvent)
      seekPlayback(shown.beatAt(point.x, point.y))
      renderStaff()
      return
    }
    pausePlayback()
    const point = svgPoint(upEvent)
    moveNoteTo(index, point.x, point.y)
  }
  group.addEventListener('pointermove', onMove)
  group.addEventListener('pointerup', onUp)
}

function paintDragPreview(index: number, x: number, y: number, origin: LayoutNote) {
  const preview = dragPreview()
  preview.replaceChildren()
  const source = score.notes[index]
  if (!source) return
  const ink = '#8f2d2d'
  const originY = systemOrigin(y)
  if (origin.rest) {
    appendRestGlyph(preview, x, originY + yForStep(4), source.beats, ink)
    return
  }
  const step = snappedStep(y)
  const noteY = originY + yForStep(step)
  for (const ledger of ledgerStepsFor(step)) {
    preview.append(lineAt(x - 12, x + 12, originY + yForStep(ledger)))
  }
  if (origin.staffStep === step && origin.accidental) {
    const accidental = svg<SVGTextElement>('text')
    accidental.setAttribute('x', String(x - 16))
    accidental.setAttribute('y', String(noteY + 4))
    accidental.setAttribute('font-size', '16')
    accidental.setAttribute('fill', ink)
    accidental.textContent = accidentalGlyph(origin.accidental)
    preview.append(accidental)
  }
  appendNoteGlyph(preview, x, noteY, source.beats, step >= 4, ink)
}

function dragPreview() {
  const existing = staff.querySelector('#drag-preview')
  if (existing instanceof SVGGElement) return existing
  const preview = svg<SVGGElement>('g')
  preview.id = 'drag-preview'
  staff.append(preview)
  return preview
}

function svgPoint(event: { clientX: number; clientY: number }) {
  const point = staff.createSVGPoint()
  point.x = event.clientX
  point.y = event.clientY
  const matrix = staff.getScreenCTM()
  if (!matrix) return { x: 0, y: 0 }
  const local = point.matrixTransform(matrix.inverse())
  return { x: local.x, y: local.y }
}

function showGuide(x: number, y = 0) {
  const guide = staff.querySelector('#drop-guide')
  if (!guide) return
  const origin = systemOrigin(y)
  guide.setAttribute('x1', String(x))
  guide.setAttribute('x2', String(x))
  guide.setAttribute('y1', String(origin + 28))
  guide.setAttribute('y2', String(origin + 124))
  guide.setAttribute('visibility', 'visible')
}

function systemOrigin(y: number) {
  if (shown.systems.length <= 1) return 0
  const pitch = shown.systems[1].originY - shown.systems[0].originY
  const index = Math.min(shown.systems.length - 1, Math.max(0, Math.floor((y - shown.top) / pitch)))
  return shown.systems[index]?.originY ?? 0
}

function hideGuide() {
  staff.querySelector('#drop-guide')?.setAttribute('visibility', 'hidden')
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
