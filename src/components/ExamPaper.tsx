import type { Question, MCQuestion, OXQuestion } from '../types'

const CIRC = ['①', '②', '③', '④']

export default function ExamPaper({
  questions,
  onBack,
}: {
  questions: Question[]
  onBack: () => void
}) {
  const ox = questions.filter((q): q is OXQuestion => q.type === 'ox')
  const mc = questions.filter((q): q is MCQuestion => q.type === 'mc')

  return (
    <div className="paper-screen">
      <div className="paper-toolbar no-print">
        <button className="back-btn" onClick={onBack}>‹</button>
        <button className="btn primary" onClick={() => window.print()}>인쇄 / PDF로 저장</button>
      </div>

      <div className="exam-paper">
        {/* ===== 문제지 ===== */}
        <div className="paper-head">
          <h1>외국환업무 대면평가 예상 모의고사</h1>
          <p className="paper-sub">정오형 10문 · 선다형 30문 · 문항당 1.75점 · 70점 만점 · 제한시간 50분</p>
          <div className="paper-meta">
            <span>이름 ____________</span>
            <span>날짜 ____________</span>
            <span>점수 ______ / 70</span>
          </div>
        </div>

        <h2 className="paper-section">【 정오형 】 다음 설명이 옳으면 O, 틀리면 X 에 표시하시오. (1 ~ 10)</h2>
        <div className="paper-list">
          {ox.map((q, i) => (
            <div className="paper-q" key={q.id}>
              <span className="pq-num">{i + 1}.</span>
              <span className="pq-body">
                {q.q}
                <span className="ox-mark">(&nbsp;&nbsp;O&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;X&nbsp;&nbsp;)</span>
              </span>
            </div>
          ))}
        </div>

        <h2 className="paper-section">【 선다형 】 다음 중 가장 알맞은 것을 고르시오. (11 ~ 40)</h2>
        <div className="paper-list cols2">
          {mc.map((q, i) => (
            <div className="paper-q" key={q.id}>
              <span className="pq-num">{i + 11}.</span>
              <span className="pq-body">
                <span className="pq-stem">{q.q}</span>
                <span className="pq-opts">
                  {q.opts.map((o, j) => (
                    <span className="pq-opt" key={j}>
                      {CIRC[j]} {o}
                    </span>
                  ))}
                </span>
              </span>
            </div>
          ))}
        </div>

        {/* ===== 답안지 (별지) ===== */}
        <div className="answer-key">
          <h2 className="paper-section">답 안 지</h2>
          <div className="key-grid">
            {ox.map((q, i) => (
              <span key={q.id}>{i + 1}. {q.ans ? 'O' : 'X'}</span>
            ))}
            {mc.map((q, i) => (
              <span key={q.id}>{i + 11}. {q.ans + 1}</span>
            ))}
          </div>
        </div>

        {/* ===== 해설지 (별지) ===== */}
        <div className="explain-sheet">
          <h2 className="paper-section">해 설 지</h2>
          <div className="exp-list">
            {ox.map((q, i) => (
              <div className="exp-item" key={q.id}>
                <span className="ei-num">{i + 1}.</span>
                <span><b className="ei-ans">정답 {q.ans ? 'O' : 'X'}</b> {q.exp}</span>
              </div>
            ))}
            {mc.map((q, i) => (
              <div className="exp-item" key={q.id}>
                <span className="ei-num">{i + 11}.</span>
                <span><b className="ei-ans">정답 {q.ans + 1}번</b> {q.exp}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
