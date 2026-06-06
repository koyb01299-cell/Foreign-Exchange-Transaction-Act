import { useEffect, useRef, useState } from 'react'
import { check } from '../lib/quiz'
import { Store } from '../lib/storage'
import { Badges } from './shared'
import type { Question, QuizResult, AreaTally } from '../types'

export default function Quiz({
  questions,
  onFinish,
  onQuit,
}: {
  questions: Question[]
  onFinish: (r: QuizResult) => void
  onQuit: () => void
}) {
  const [idx, setIdx] = useState(0)
  const [answered, setAnswered] = useState(false)
  const [choice, setChoice] = useState<number | boolean | null>(null)
  const correctRef = useRef(0)
  const tally = useRef<AreaTally>({})
  const [, force] = useState(0)

  const total = questions.length
  const q = questions[idx]

  function answer(c: number | boolean) {
    if (answered) return
    setAnswered(true)
    setChoice(c)
    const ok = check(q, c)
    if (ok) correctRef.current++
    const t = tally.current
    if (!t[q.area]) t[q.area] = { a: 0, c: 0 }
    t[q.area].a++
    if (ok) t[q.area].c++
    Store.record(q, ok)
    force((v) => v + 1)
  }

  function next() {
    if (!answered) return
    if (idx >= total - 1) {
      const correct = correctRef.current
      onFinish({
        total,
        correct,
        pct: total ? Math.round((correct / total) * 100) : 0,
        tally: tally.current,
      })
      return
    }
    setIdx(idx + 1)
    setAnswered(false)
    setChoice(null)
  }

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Enter') {
        if (answered) next()
        return
      }
      if (answered) return
      if (q.type === 'ox') {
        if (/^[oO\u3157]$/.test(e.key)) answer(true)
        if (/^[xX\u314c]$/.test(e.key)) answer(false)
      } else {
        const num = parseInt(e.key, 10)
        if (num >= 1 && num <= q.opts.length) answer(num - 1)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [idx, answered])

  const ok = answered && check(q, choice as number | boolean)

  return (
    <section className="screen">
      <div className="quiz-top">
        <div className="progress"><div className="bar" style={{ width: (idx / total) * 100 + '%' }} /></div>
        <div className="quiz-meta">
          <span id="qpos">{idx + 1} / {total}</span>
          <span id="qscore">정답 {correctRef.current}</span>
          <button
            style={{ border: 0, background: 'none', fontSize: 13, color: 'var(--ink-faint)', textDecoration: 'underline', cursor: 'pointer' }}
            onClick={() => {
              if (confirm('그만두고 홈으로 갈까요? 지금까지 푼 기록은 저장돼요.')) onQuit()
            }}
          >
            그만두기
          </button>
        </div>
      </div>

      <div className="card q-card">
        <Badges q={q} />
        <p className="q-text">{q.q}</p>
        <div className="opts">
          {q.type === 'ox'
            ? ([['O', true], ['X', false]] as [string, boolean][]).map(([label, val]) => {
                let cls = 'opt-btn ox'
                if (answered) {
                  if (q.ans === val) cls += ' correct'
                  else if (choice === val) cls += ' wrong'
                }
                return (
                  <button key={label} className={cls} disabled={answered} onClick={() => answer(val)}>
                    {label}
                  </button>
                )
              })
            : q.opts.map((opt, i) => {
                let cls = 'opt-btn'
                if (answered) {
                  if (i === q.ans) cls += ' correct'
                  else if (choice === i) cls += ' wrong'
                }
                return (
                  <button key={i} className={cls} disabled={answered} onClick={() => answer(i)}>
                    <span className="num">{i + 1}</span>
                    <span>{opt}</span>
                  </button>
                )
              })}
        </div>
        {answered && (
          <div className="explain show">
            <span className={'tag ' + (ok ? 'o' : 'x')}>{ok ? '정답!' : '아쉬워요'}</span>
            {q.exp}
          </div>
        )}
      </div>

      <div className="q-actions">
        <button className="btn primary" disabled={!answered} onClick={next}>
          {idx === total - 1 ? '결과 보기' : '다음'}
        </button>
      </div>
      <p className="hint">단축키 — 선다 1·2·3·4 / 정오 O·X / 다음 Enter</p>
    </section>
  )
}
