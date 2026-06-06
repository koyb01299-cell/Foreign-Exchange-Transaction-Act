import { useState } from 'react'
import { Store } from '../lib/storage'
import { byId } from '../lib/quiz'
import { Badges } from './shared'
import type { Area } from '../types'

const SHORT: Record<Area, string> = { '1': '1차', '2': '2차', '3': '3차' }

export default function Stats() {
  const [, force] = useState(0)
  const s = Store.get()
  const pct = s.answered ? Math.round((s.correct / s.answered) * 100) : 0
  const wrongIds = Store.wrongIds()

  return (
    <section className="screen">
      <div className="card">
        <h2 style={{ fontFamily: 'var(--disp)', fontSize: 21, fontWeight: 700, marginBottom: 16 }}>학습 통계</h2>
        <div className="stat-grid">
          <div className="stat-box"><div className="v">{s.answered}</div><div className="l">푼 문제</div></div>
          <div className="stat-box"><div className="v">{s.correct}</div><div className="l">맞은 문제</div></div>
          <div className="stat-box"><div className="v">{pct}%</div><div className="l">정답률</div></div>
        </div>

        <h3 className="sub-title">영역별 정답률</h3>
        <div>
          {(['1', '2', '3'] as Area[]).map((a) => {
            const t = s.byArea[a] || { a: 0, c: 0 }
            const p = t.a ? Math.round((t.c / t.a) * 100) : 0
            return (
              <div className="ab-row" key={a}>
                <span className="nm">{SHORT[a]}</span>
                <span className="ab-bar"><i style={{ width: p + '%' }} /></span>
                <span className="vv">{t.c}/{t.a}</span>
              </div>
            )
          })}
        </div>

        <h3 className="sub-title">오답노트 <span className="muted">({wrongIds.length}문)</span></h3>
        <div className="bank-list">
          {wrongIds.length === 0 && <p className="muted">오답이 없어요. 잘하고 있어요!</p>}
          {wrongIds.map((id) => {
            const q = byId(id)
            if (!q) return null
            const ansLine = q.type === 'mc' ? '정답 ' + (q.ans + 1) + '번' : '정답 ' + (q.ans ? 'O' : 'X')
            return (
              <div className="bank-item is-revealed" key={id}>
                <Badges q={q} />
                <p className="bank-q">{q.q}</p>
                <div className="bank-ans"><b>{ansLine}</b> · {q.exp}</div>
              </div>
            )
          })}
        </div>

        <div className="result-actions" style={{ marginTop: 16 }}>
          <button
            className="btn ghost"
            onClick={() => {
              if (confirm('학습 기록과 오답노트를 모두 지울까요?')) {
                Store.reset()
                force((v) => v + 1)
              }
            }}
          >
            기록 초기화
          </button>
        </div>
      </div>
    </section>
  )
}
