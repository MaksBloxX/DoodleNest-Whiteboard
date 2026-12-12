import { useMemo, useState } from 'react'
import {
  ArrowLeft,
  ArrowDownToLine,
  Check,
  ListChecks,
  Plus,
  Network,
  Milestone,
  StickyNote,
  ChevronDown,
  NotebookPen,
  RotateCcw,
} from 'lucide-react'
import { useApp } from '../store'
import { type Note } from '../model'
import { PagePreview } from '../scene'
import { recolor, themes } from './kit'
import { buildBoard, layouts, parseLines, type Layout } from './builder'
import { applyLayout } from './actions'

export function Palettes({ value, choose }: { value: number; choose: (n: number) => void }) {
  return (
    <div className="lib-palettes">
      <label className="lib-label">
        Color palette <span>{themes[value].name}</span>
      </label>
      <div>
        {themes.map((t, i) => (
          <button
            key={t.name}
            className={i === value ? 'chosen' : ''}
            aria-pressed={i === value}
            aria-label={t.name + ' palette'}
            data-tip={t.name}
            onClick={() => choose(i)}
          >
            <span>
              {t.colors.slice(0, 3).map((c) => (
                <i key={c} style={{ background: c }} />
              ))}
            </span>
          </button>
        ))}
      </div>
    </div>
  )
}
export function Back({ onClick }: { onClick: () => void }) {
  return (
    <button className="lib-back" onClick={onClick}>
      <ArrowLeft size={16} />
      Back to library
    </button>
  )
}
const samples = [
  {
    title: 'My next project',
    text: 'Collect ideas\nSketch the flow\nMake a prototype\nTest with friends\nShare the result',
  },
  {
    title: 'পড়ার পরিকল্পনা',
    text: 'অধ্যায়টি পড়ি\nমূল কথা লিখি\nঅনুশীলন করি\nনিজেকে যাচাই করি\nভুলগুলো দেখি',
  },
]
function initial(n?: Note) {
  return n ? { title: n.title, text: n.text } : samples[0]
}
export function BuilderView({ back, note }: { back: () => void; note?: Note }) {
  const pages = useApp((s) => s.book.pages)
  const [layout, choose] = useState<Layout>('Mind map'),
    [name, rename] = useState(initial(note).title),
    [text, change] = useState(initial(note).text)
  const [palette, setPalette] = useState(0),
    [sample, setSample] = useState(0),
    [source, chooseSource] = useState(note?.id || '')
  const notes = useMemo(() => pages.flatMap((p) => p.notes.map((n) => ({ ...n, page: p.name }))), [pages])
  const rows = useMemo(() => parseLines(text), [text])
  const valid = rows.length >= 1 && rows.length <= 12 && rows.every((l) => l.label.length <= 100)
  const board = useMemo(
    () => (valid ? buildBoard(layout, name.trim() || layout, rows) : undefined),
    [layout, name, rows, valid],
  )
  const preview = useMemo(() => (board ? recolor(board.items, palette) : []), [board, palette])
  function setNote(id: string) {
    const selected = notes.find((n) => n.id === id)
    if (!selected) return
    chooseSource(id)
    rename(selected.title)
    change(selected.text)
  }
  function example() {
    const next = sample === 0 ? 1 : 0
    setSample(next)
    chooseSource('')
    change(samples[next].text)
    rename(samples[next].title)
  }
  return (
    <div className="lib-editor lib-builder scroll">
      <div className="lib-editor-top">
        <Back onClick={back} />
        <span className="local-badge">
          <Check size={14} />
          Works offline
        </span>
      </div>
      <div className="lib-build-body">
        <div className="lib-fields">
          <h2>Note to board</h2>
          <p>Turn each line into an editable part of your layout.</p>
          {!!notes.length && (
            <label className="lib-pick-note">
              <NotebookPen size={16} />
              <select value={source} aria-label="Choose a note" onChange={(e) => setNote(e.target.value)}>
                <option disabled value="">
                  Use a notebook note…
                </option>
                {notes.map((n) => (
                  <option key={n.id} value={n.id}>
                    {n.title || n.text.slice(0, 35) || 'Untitled note'} · {n.page}
                  </option>
                ))}
              </select>
              <ChevronDown size={15} />
            </label>
          )}
          <label className="lib-label" htmlFor="board-name">
            Board title
          </label>
          <input
            className="text-field"
            id="board-name"
            value={name}
            onChange={(e) => rename(e.target.value)}
            onFocus={(e) => e.target.select()}
            maxLength={80}
            placeholder={layout}
          />
          <div className="lib-label">
            <label htmlFor="board-text">One item per line</label>
            <button
              className="lib-link"
              onClick={() => {
                change('')
                chooseSource('')
                document.getElementById('board-text')?.focus()
              }}
            >
              Clear
            </button>
          </div>
          <textarea
            className="text-field scroll"
            id="board-text"
            value={text}
            onFocus={(e) => {
              if (samples.some((s) => s.text === text)) e.target.select()
            }}
            onChange={(e) => change(e.target.value)}
            placeholder={'First idea\nSecond idea\nThird idea'}
            maxLength={20000}
          />
          <div className="lib-sample">
            <span className={!valid ? 'invalid' : ''}>{rows.length} / 12 items</span>
            <button className="lib-link" onClick={example}>
              <RotateCcw size={13} />
              {sample === 0 ? 'বাংলা উদাহরণ' : 'English example'}
            </button>
          </div>
          {!valid && rows.length > 0 && (
            <p className="invalid">
              {rows.length > 12
                ? 'Use at most 12 lines per layout.'
                : 'Shorten each item to 100 characters or less.'}
            </p>
          )}
        </div>
        <div className="lib-live-preview">
          <div className="lib-layouts">
            {layouts.map((t, i) => {
              const Icon = [Network, Milestone, ListChecks, StickyNote][i]
              return (
                <button key={t} aria-pressed={layout === t} onClick={() => choose(t)}>
                  <Icon size={17} />
                  {t}
                </button>
              )
            })}
          </div>
          <div className="lib-paper">
            {board ? (
              <PagePreview items={preview} paper="transparent" padding={0.1} />
            ) : (
              <p className="muted">Enter 1–12 short lines to preview your board.</p>
            )}
          </div>
          <Palettes value={palette} choose={setPalette} />
        </div>
      </div>
      <div className="lib-builder-footer">
        <span>Your original note stays unchanged.</span>
        <button
          disabled={!board}
          className="btn outline"
          onClick={() => board && applyLayout(board, 'page', palette, false)}
        >
          <ArrowDownToLine size={16} />
          Add to canvas
        </button>
        <button
          disabled={!board}
          className="btn primary"
          onClick={() => board && applyLayout(board, 'page', palette, true)}
        >
          <Plus size={17} />
          Create page
        </button>
      </div>
    </div>
  )
}
