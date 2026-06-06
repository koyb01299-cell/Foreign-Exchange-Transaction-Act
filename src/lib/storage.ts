import type { Question } from '../types'

export interface StoreData {
  answered: number
  correct: number
  byArea: Record<string, { a: number; c: number }>
  wrong: Record<string, true>
}

const KEY = 'oekuk_quiz_v1'
let mem: StoreData | null = null

function fresh(): StoreData {
  return { answered: 0, correct: 0, byArea: {}, wrong: {} }
}

function read(): StoreData {
  if (mem) return mem
  try {
    const rawStr = localStorage.getItem(KEY)
    mem = rawStr ? (JSON.parse(rawStr) as StoreData) : fresh()
  } catch {
    mem = fresh()
  }
  if (!mem.byArea) mem.byArea = {}
  if (!mem.wrong) mem.wrong = {}
  return mem
}

function write(): void {
  try {
    if (mem) localStorage.setItem(KEY, JSON.stringify(mem))
  } catch {
    /* ignore (in-memory fallback) */
  }
}

export const Store = {
  get(): StoreData {
    return read()
  },
  record(q: Question, ok: boolean): void {
    const s = read()
    s.answered++
    if (ok) s.correct++
    if (!s.byArea[q.area]) s.byArea[q.area] = { a: 0, c: 0 }
    s.byArea[q.area].a++
    if (ok) s.byArea[q.area].c++
    if (ok) delete s.wrong[q.id]
    else s.wrong[q.id] = true
    write()
  },
  wrongIds(): string[] {
    return Object.keys(read().wrong || {})
  },
  reset(): void {
    mem = fresh()
    write()
  },
}
