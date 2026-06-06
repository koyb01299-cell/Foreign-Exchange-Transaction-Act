import { useDeferredValue, useMemo, useState } from 'react'
import { ALL } from '../lib/quiz'
import { Badges } from './shared'
import type { Question } from '../types'

export default function Bank() {
  const [area, setArea] = useState('all')
  const [src, setSrc] = useState('all')
  const [type, setType] = useState('all')
  const [text, setText] = useState('')
  const [revealAll, setRevealAll] = useState(false)
  const [revealed, setRevealed] = useState<Record<string, boolean>>({})
  const deferredText = useDeferredValue(text)

  const list = useMemo(() => {
    const t = deferredText.trim().toLowerCase()
    return ALL.filter((q) => {
      if (area !== 'all' && q.area !== area) return false
      if (src !== 'all' && q.src !== src) return false
      if (type !== 'all' && q.type !== type) return false
      if (t) {
        const hay = (q.q + ' ' + (q.type === 'mc' ? q.opts.join(' ') : '') + ' ' + q.exp).toLowerCase()
        if (hay.indexOf(t) === -1) return false
      }
      return true
    })
  }, [area, src, type, deferredText])

  function seg(value: string, set: (v: string) => void, opts: [string, string][]) {
    return (
      <div className="seg small">
        {opts.map(([v, label]) => (
          <button key={v} className={'opt' + (value === v ? ' active' : '')} onClick={() => set(v)}>
            {label}
          </button>
        ))}
      </div>
    )
  }

  return (
    <section className="screen">
      <div className="bank-controls">
        <input
          type="search"
          placeholder="검색 (예: 거주자, 포괄금융, Usance)"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        {seg(area, setArea, [['all', '전체'], ['1', '1차'], ['2', '2차'], ['3', '3차']])}
        {seg(src, setSrc, [['all', '전체'], ['기출', '기출'], ['예상', '예상']])}
        {seg(type, setType, [['all', '전체'], ['ox', '정오형'], ['mc', '선다형']])}
        <label className="reveal-toggle">
          <input type="checkbox" checked={revealAll} onChange={(e) => setRevealAll(e.target.checked)} />
          정답 모두 보기
        </label>
      </div>
      <p className="bank-count">총 <b>{list.length}</b>문</p>
      <div className="bank-list">
        {list.length === 0 && <p className="muted">조건에 맞는 문제가 없어요.</p>}
        {list.map((q: Question) => {
          const isRev = revealAll || !!revealed[q.id]
          const ansLine =
            q.type === 'mc' ? '정답 ' + (q.ans + 1) + '번' : '정답 ' + (q.ans ? 'O (맞다)' : 'X (틀리다)')
          return (
            <div className={'bank-item' + (isRev ? ' is-revealed' : '')} key={q.id}>
              <Badges q={q} />
              <p className="bank-q">{q.q}</p>
              {q.type === 'mc' ? (
                <div className="bank-opts">
                  {q.opts.map((o, i) => (
                    <span key={i} className={'o' + (i === q.ans ? ' is-ans' : '')}>
                      {i + 1}. {o}
                    </span>
                  ))}
                </div>
              ) : (
                <div className="bank-opts ox">
                  <span className={'o' + (q.ans ? ' is-ans' : '')}>O</span>
                  <span className={'o' + (!q.ans ? ' is-ans' : '')}>X</span>
                </div>
              )}
              <button
                className="reveal-btn"
                onClick={() => setRevealed((m) => ({ ...m, [q.id]: !m[q.id] }))}
              >
                {isRev ? '정답 숨기기' : '정답 확인'}
              </button>
              <div className="bank-ans"><b>{ansLine}</b> · {q.exp}</div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
