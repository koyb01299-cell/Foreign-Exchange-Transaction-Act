import { useState } from 'react'
import { poolSize } from '../lib/quiz'
import type { Filters } from '../types'

type Opt = { v: string; label: string }
const GROUPS: { name: keyof Filters; label: string; opts: Opt[] }[] = [
  { name: 'src', label: '범위', opts: [{ v: 'all', label: '전체' }, { v: '기출', label: '기출' }, { v: '예상', label: '예상' }] },
  { name: 'area', label: '영역', opts: [{ v: 'all', label: '전체' }, { v: '1', label: '1차' }, { v: '2', label: '2차' }, { v: '3', label: '3차' }] },
  { name: 'type', label: '유형', opts: [{ v: 'all', label: '전체' }, { v: 'ox', label: '정오형 O/X' }, { v: 'mc', label: '선다형' }] },
  { name: 'count', label: '문항 수', opts: [{ v: '10', label: '10' }, { v: '20', label: '20' }, { v: '50', label: '50' }, { v: 'all', label: '전체' }] },
  { name: 'order', label: '순서', opts: [{ v: 'random', label: '랜덤' }, { v: 'seq', label: '순차' }] },
]

export default function Setup({
  onStartFilters,
  onBack,
}: {
  onStartFilters: (f: Filters) => void
  onBack: () => void
}) {
  const [f, setF] = useState<Filters>({ src: 'all', area: 'all', type: 'all', count: '20', order: 'random' })
  const n = poolSize(f)

  return (
    <section className="screen">
      <div className="screen-head">
        <button className="back-btn" onClick={onBack}>‹</button>
        <h2><span className="ko">직접 고르기</span></h2>
      </div>
      <div className="card">
        {GROUPS.map((g) => (
          <div className="filter-group" key={g.name}>
            <label>{g.label}</label>
            <div className="seg">
              {g.opts.map((o) => (
                <button
                  key={o.v}
                  className={'opt' + (f[g.name] === o.v ? ' active' : '')}
                  onClick={() => setF({ ...f, [g.name]: o.v })}
                >
                  {o.label}
                </button>
              ))}
            </div>
          </div>
        ))}
        <p className="pool-count">선택한 범위에 <b>{n}</b>문이 있어요.</p>
        <button className="btn primary" disabled={n === 0} onClick={() => onStartFilters(f)}>
          시작하기
        </button>
      </div>
    </section>
  )
}
