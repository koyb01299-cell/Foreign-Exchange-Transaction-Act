import { useMemo, useRef, useState } from 'react'
import { buildSubjectExam } from '../lib/quiz'
import { Store } from '../lib/storage'
import type { Area, MCQuestion, ShortQuestion, EssayQuestion } from '../types'

const SUBJ_NAME: Record<Area, string> = {
  '1': '1차 평가 · 외국환거래 법규',
  '2': '2차 평가 · 송금·수표·예금·사고 실무',
  '3': '3차 평가 · 외환시장·무역·회계',
}

function normalize(s: string): string {
  return s.toLowerCase().replace(/\s+/g, '').replace(/[.\-·,()/'"]/g, '')
}
function isMatch(input: string, answers: string[]): boolean {
  const n = normalize(input)
  if (!n) return false
  return answers.some((a) => {
    const na = normalize(a)
    return !!na && (n === na || n.includes(na))
  })
}

type State = { answered: boolean; correct: boolean }

function MCItem({ q, onState }: { q: MCQuestion; onState: (s: State) => void }) {
  const [picked, setPicked] = useState<number | null>(null)
  function pick(i: number) {
    if (picked !== null) return
    setPicked(i)
    const ok = i === q.ans
    Store.record(q, ok)
    onState({ answered: true, correct: ok })
  }
  const done = picked !== null
  const ok = done && picked === q.ans
  return (
    <div className="card q-card">
      <div className="badges"><span className="badge b-area">{q.area}차</span><span className="badge b-type-mc">객관식</span></div>
      <p className="q-text">{q.q}</p>
      <div className="opts">
        {q.opts.map((opt, i) => {
          let cls = 'opt-btn'
          if (done) {
            if (i === q.ans) cls += ' correct'
            else if (i === picked) cls += ' wrong'
          }
          return (
            <button key={i} className={cls} disabled={done} onClick={() => pick(i)}>
              <span className="num">{i + 1}</span>
              <span>{opt}</span>
            </button>
          )
        })}
      </div>
      {done && (
        <div className="explain show">
          <span className={'tag ' + (ok ? 'o' : 'x')}>{ok ? '정답!' : '아쉬워요'}</span>
          {q.exp}
        </div>
      )}
    </div>
  )
}

function ShortItem({ q, onState }: { q: ShortQuestion; onState: (s: State) => void }) {
  const [val, setVal] = useState('')
  const [done, setDone] = useState(false)
  const [mark, setMark] = useState(false)
  function checkIt() {
    if (done) return
    const auto = isMatch(val, q.answers)
    setMark(auto)
    setDone(true)
    onState({ answered: true, correct: auto })
  }
  function setSelf(v: boolean) {
    setMark(v)
    onState({ answered: true, correct: v })
  }
  return (
    <div className="card q-card">
      <div className="badges"><span className="badge b-area">{q.area}차</span><span className="badge b-type-short">주관식 단답</span></div>
      <p className="q-text">{q.q}</p>
      {!done ? (
        <>
          <input
            className="subj-input"
            value={val}
            autoFocus
            placeholder="정답을 입력하세요"
            onChange={(e) => setVal(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') checkIt() }}
          />
          <button className="btn primary" style={{ marginTop: 12 }} onClick={checkIt}>정답 확인</button>
        </>
      ) : (
        <>
          {val.trim() && <p className="subj-yours">내 답: <b>{val}</b></p>}
          <div className="subj-model">
            <span className="subj-model-label">모범답안</span>
            {q.answers[0]}
          </div>
          <div className="explain show"><span className={'tag ' + (mark ? 'o' : 'x')}>{mark ? '정답!' : '확인'}</span>{q.exp}</div>
          <div className="self-grade">
            <span>자가 채점:</span>
            <button className={'sg-btn' + (mark ? ' on-o' : '')} onClick={() => setSelf(true)}>맞음</button>
            <button className={'sg-btn' + (!mark ? ' on-x' : '')} onClick={() => setSelf(false)}>틀림</button>
          </div>
        </>
      )}
    </div>
  )
}

function EssayItem({ q, onState }: { q: EssayQuestion; onState: (s: State) => void }) {
  const [val, setVal] = useState('')
  const [revealed, setRevealed] = useState(false)
  const [mark, setMark] = useState<boolean | null>(null)
  function reveal() {
    if (revealed) return
    setRevealed(true)
    onState({ answered: true, correct: false })
  }
  function setSelf(v: boolean) {
    setMark(v)
    onState({ answered: true, correct: v })
  }
  return (
    <div className="card q-card">
      <div className="badges"><span className="badge b-area">{q.area}차</span><span className="badge b-type-essay">서술형</span></div>
      <p className="q-text">{q.q}</p>
      <textarea
        className="subj-textarea"
        value={val}
        placeholder="답안을 작성하거나 머릿속으로 정리한 뒤 ‘모범답안 보기’를 누르세요."
        onChange={(e) => setVal(e.target.value)}
      />
      {!revealed ? (
        <button className="btn primary" style={{ marginTop: 12 }} onClick={reveal}>모범답안 보기</button>
      ) : (
        <>
          <div className="subj-model">
            <span className="subj-model-label">채점 포인트 (핵심)</span>
            <ul className="essay-points">
              {q.points.map((p, i) => <li key={i}>{p}</li>)}
            </ul>
          </div>
          <div className="self-grade">
            <span>자가 채점:</span>
            <button className={'sg-btn' + (mark === true ? ' on-o' : '')} onClick={() => setSelf(true)}>충분히 작성</button>
            <button className={'sg-btn' + (mark === false ? ' on-x' : '')} onClick={() => setSelf(false)}>더 볼게요</button>
          </div>
        </>
      )}
    </div>
  )
}

export default function SubjectExam({ area, onHome }: { area: Area; onHome: () => void }) {
  const [set, setSet] = useState(() => buildSubjectExam(area))
  const items = useMemo(
    () => [
      ...set.mc.map((q) => ({ kind: 'mc' as const, mc: q })),
      ...set.short.map((s) => ({ kind: 'short' as const, short: s })),
      ...set.essay.map((e) => ({ kind: 'essay' as const, essay: e })),
    ],
    [set],
  )
  const total = items.length
  const [phase, setPhase] = useState<'intro' | 'run' | 'done'>('intro')
  const [idx, setIdx] = useState(0)
  const [pending, setPending] = useState<State>({ answered: false, correct: false })
  const score = useRef({ mc: 0, short: 0, essay: 0 })

  function restart() {
    setSet(buildSubjectExam(area))
    score.current = { mc: 0, short: 0, essay: 0 }
    setIdx(0)
    setPending({ answered: false, correct: false })
    setPhase('intro')
  }
  function next() {
    if (!pending.answered) return
    if (pending.correct) score.current[items[idx].kind]++
    if (idx >= total - 1) {
      setPhase('done')
      return
    }
    setIdx(idx + 1)
    setPending({ answered: false, correct: false })
  }

  if (phase === 'intro') {
    return (
      <section className="screen">
        <div className="screen-head">
          <button className="back-btn" onClick={onHome}>‹</button>
          <h2><span className="ko">차수별 평가 모의고사</span></h2>
        </div>
        <div className="card exam-card">
          <div className="exam-badge">{SUBJ_NAME[area]}</div>
          <h3 className="exam-title">객관식 15 · 주관식 4 · 서술형 1</h3>
          <p className="exam-desc">
            해당 차수 범위에서 객관식 15문(자동 채점), 주관식 단답 4문(정답 매칭 + 자가 채점),
            서술형 1문(모범답안 보고 자가 채점)으로 구성했어요. 매번 새로 출제됩니다.
          </p>
          <div className="exam-actions">
            <button className="btn primary" onClick={() => setPhase('run')}>시작하기</button>
            <button className="btn ghost" onClick={onHome}>홈으로</button>
          </div>
        </div>
        <p className="tip">주관식·서술형은 스스로 채점하는 학습용이에요. 객관식 점수만 자동 집계됩니다.</p>
      </section>
    )
  }

  if (phase === 'done') {
    const mcPct = set.mc.length ? Math.round((score.current.mc / set.mc.length) * 100) : 0
    const ringStyle = { ['--p' as string]: mcPct + '%' } as React.CSSProperties
    return (
      <section className="screen">
        <div className="card result-card">
          <h2 style={{ fontFamily: 'var(--disp)', fontSize: 22, fontWeight: 700, marginBottom: 6 }}>{area}차 모의고사 완료!</h2>
          <div className="score-ring" style={ringStyle}><span>{mcPct}%</span></div>
          <p className="score-line">객관식 {score.current.mc}/{set.mc.length} 정답</p>
          <div className="subj-result">
            <div className="sr-row"><span>객관식 (자동)</span><b>{score.current.mc} / {set.mc.length}</b></div>
            <div className="sr-row"><span>주관식 (자가)</span><b>{score.current.short} / {set.short.length}</b></div>
            <div className="sr-row"><span>서술형 (자가)</span><b>{score.current.essay} / {set.essay.length}</b></div>
          </div>
          <div className="result-actions">
            <button className="btn primary" onClick={restart}>다시 풀기 (새 문제)</button>
            <button className="btn ghost" onClick={onHome}>홈으로</button>
          </div>
        </div>
      </section>
    )
  }

  const it = items[idx]
  return (
    <section className="screen">
      <div className="quiz-top">
        <div className="progress"><div className="bar" style={{ width: (idx / total) * 100 + '%' }} /></div>
        <div className="quiz-meta">
          <span id="qpos">{idx + 1} / {total}</span>
          <span id="qscore">{area}차 모의고사</span>
          <button
            style={{ border: 0, background: 'none', fontSize: 13, color: 'var(--ink-faint)', textDecoration: 'underline', cursor: 'pointer' }}
            onClick={() => { if (confirm('그만두고 홈으로 갈까요?')) onHome() }}
          >그만두기</button>
        </div>
      </div>

      {it.kind === 'mc' && <MCItem key={idx} q={it.mc} onState={setPending} />}
      {it.kind === 'short' && <ShortItem key={idx} q={it.short} onState={setPending} />}
      {it.kind === 'essay' && <EssayItem key={idx} q={it.essay} onState={setPending} />}

      <div className="q-actions">
        <button className="btn primary" disabled={!pending.answered} onClick={next}>
          {idx === total - 1 ? '결과 보기' : '다음'}
        </button>
      </div>
    </section>
  )
}
