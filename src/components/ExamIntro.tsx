import type { Question } from '../types'

export default function ExamIntro({
  questions,
  onSolve,
  onPaper,
  onRegen,
  onHome,
}: {
  questions: Question[]
  onSolve: () => void
  onPaper: () => void
  onRegen: () => void
  onHome: () => void
}) {
  const ox = questions.filter((q) => q.type === 'ox').length
  const mc = questions.length - ox
  return (
    <section className="screen">
      <div className="screen-head">
        <button className="back-btn" onClick={onHome}>‹</button>
        <h2><span className="ko">예상기출 모의고사</span></h2>
      </div>
      <div className="card exam-card">
        <div className="exam-badge">실전 형식</div>
        <h3 className="exam-title">이번 회차 · 40문</h3>
        <p className="exam-desc">
          정오형 {ox}문 + 선다형 {mc}문 · 문항당 1.75점 · 70점 만점 · 제한시간 50분
          <br />
          실제 대면평가와 동일한 구성으로 자동 출제했어요 (계산형 1문 포함).
        </p>
        <div className="exam-actions">
          <button className="btn primary" onClick={onSolve}>지금 풀기</button>
          <button className="btn ghost" onClick={onPaper}>시험지 PDF 출력</button>
          <button className="btn subtle" onClick={onRegen}>다른 회차로 새로 뽑기</button>
        </div>
      </div>
      <p className="tip">
        ‘시험지 PDF 출력’을 누르면 종이 시험지 형식으로 인쇄하거나
        <br />
        휴대폰에서 PDF로 저장해 지면으로도 풀 수 있어요.
      </p>
    </section>
  )
}
