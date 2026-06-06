import { useEffect, useMemo, useRef, useState } from 'react'
import { CARDS } from '../data/cards'
import type { Area, Card } from '../types'

const KKEY = 'oekuk_cards_known_v1'
function loadKnown(): Record<string, true> {
  try {
    const raw = localStorage.getItem(KKEY)
    return raw ? (JSON.parse(raw) as Record<string, true>) : {}
  } catch {
    return {}
  }
}
function saveKnown(k: Record<string, true>) {
  try { localStorage.setItem(KKEY, JSON.stringify(k)) } catch { /* ignore */ }
}
function shuffle<T>(arr: T[]): T[] {
  const a = arr.slice()
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

const AREAS: { k: 'all' | Area; label: string }[] = [
  { k: 'all', label: '전체' },
  { k: '1', label: '1차 법규' },
  { k: '2', label: '2차 실무' },
  { k: '3', label: '3차 외환' },
]

export default function Cards({ onHome }: { onHome: () => void }) {
  const known = useRef<Record<string, true>>(loadKnown())
  const [, force] = useState(0)
  const [areaSel, setAreaSel] = useState<'all' | Area>('all')
  const [deck, setDeck] = useState<Card[]>(() => shuffle(CARDS))
  const [idx, setIdx] = useState(0)
  const [flipped, setFlipped] = useState(false)

  function rebuild(a: 'all' | Area) {
    const base = a === 'all' ? CARDS : CARDS.filter((c) => c.area === a)
    setDeck(shuffle(base))
    setIdx(0)
    setFlipped(false)
  }
  function selectArea(a: 'all' | Area) { setAreaSel(a); rebuild(a) }
  function reshuffle() { setDeck((d) => shuffle(d)); setIdx(0); setFlipped(false) }
  function go(step: number) {
    setFlipped(false)
    setIdx((i) => Math.min(Math.max(i + step, 0), deck.length - 1))
  }
  function toggleKnown() {
    const c = deck[idx]
    if (known.current[c.id]) delete known.current[c.id]
    else known.current[c.id] = true
    saveKnown(known.current)
    force((v) => v + 1)
  }

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); setFlipped((f) => !f) }
      else if (e.key === 'ArrowRight') go(1)
      else if (e.key === 'ArrowLeft') go(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [idx, deck])

  const knownCount = useMemo(() => deck.filter((c) => known.current[c.id]).length, [deck, idx, flipped])
  const c = deck[idx]
  const isKnown = !!(c && known.current[c.id])

  return (
    <section className="screen">
      <div className="screen-head">
        <button className="back-btn" onClick={onHome}>‹</button>
        <h2><span className="ko">플래시카드</span></h2>
      </div>

      <div className="seg small" style={{ marginBottom: 14 }}>
        {AREAS.map((a) => (
          <button key={a.k} className={'opt' + (areaSel === a.k ? ' active' : '')} onClick={() => selectArea(a.k)}>{a.label}</button>
        ))}
      </div>

      <div className="flash-meta">
        <span>{idx + 1} / {deck.length}</span>
        <span>외운 카드 {knownCount}</span>
        <button className="flash-shuffle" onClick={reshuffle}>↻ 섞기</button>
      </div>

      <div className={'flash' + (isKnown ? ' known' : '')} onClick={() => setFlipped((f) => !f)}>
        {isKnown && <span className="flash-check">✓ 외움</span>}
        <span className="flash-tag">{flipped ? '설명' : `${c.area}차 · 핵심 용어`}</span>
        <p className="flash-text" key={c.id + (flipped ? 'b' : 'f')}>{flipped ? c.back : c.front}</p>
        <span className="flash-hint">{flipped ? '탭하면 앞면으로' : '탭하면 정답 보기'}</span>
      </div>

      <div className="flash-controls">
        <button className="btn ghost" disabled={idx === 0} onClick={() => go(-1)}>‹ 이전</button>
        <button className={'btn' + (isKnown ? ' subtle' : ' primary')} onClick={toggleKnown}>
          {isKnown ? '외움 해제' : '✓ 외웠어요'}
        </button>
        <button className="btn ghost" disabled={idx >= deck.length - 1} onClick={() => go(1)}>다음 ›</button>
      </div>
      <p className="hint">탭 — 카드 뒤집기 / ← → 이전·다음 / Space·Enter 뒤집기</p>
    </section>
  )
}
