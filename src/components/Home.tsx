import { Store } from '../lib/storage'
import type { Area, Filters, Screen } from '../types'

const EXAM = new Date(2026, 5, 7) // 2026-06-07 대면평가

function greeting(): string {
  const h = new Date().getHours()
  if (h < 6) return '늦은 시간까지 고생이 많아요'
  if (h < 12) return '좋은 아침이에요'
  if (h < 18) return '좋은 오후예요'
  return '좋은 저녁이에요'
}
function ddayText(): string {
  const t = new Date()
  t.setHours(0, 0, 0, 0)
  const diff = Math.round((EXAM.getTime() - t.getTime()) / 86400000)
  if (diff > 0) return '대면평가 D-' + diff
  if (diff === 0) return '오늘이 시험일!'
  return '시험이 끝났어요'
}

export default function Home({
  onExam,
  onStartFilters,
  onWrong,
  onOX,
  onCalc,
  onSubject,
  onCards,
  onNav,
}: {
  onExam: () => void
  onStartFilters: (f: Partial<Filters>) => void
  onWrong: () => void
  onOX: () => void
  onCalc: () => void
  onSubject: (area: Area) => void
  onCards: () => void
  onNav: (s: Screen) => void
}) {
  const s = Store.get()
  const pct = s.answered ? Math.round((s.correct / s.answered) * 100) : 0
  const wrong = Store.wrongIds().length

  return (
    <section className="screen">
      <div className="hero">
        <div className="hi">{greeting()}</div>
        <h2>오늘도 한 걸음, 합격까지</h2>
        <span className="dday">{ddayText()}</span>
      </div>

      <div className="home-stat">
        <div><b>{s.answered}</b><span>푼 문제</span></div>
        <div><b>{pct}%</b><span>정답률</span></div>
        <div><b>{wrong}</b><span>오답</span></div>
      </div>

      <button className="cta" onClick={onExam}>
        <span className="arrow">›</span>
        <span className="big">예상기출 만들기</span>
        <span className="sub">정오 10 + 선다 30 · 실전 40문 · 시험지 PDF 출력</span>
      </button>

      <div className="section-label">차수별 평가 모의고사</div>
      <div className="subj-grid">
        <button className="subj-btn" onClick={() => onSubject('1')}><b>1차</b><span>법규</span></button>
        <button className="subj-btn" onClick={() => onSubject('2')}><b>2차</b><span>실무</span></button>
        <button className="subj-btn" onClick={() => onSubject('3')}><b>3차</b><span>외환</span></button>
      </div>
      <p className="subj-note">각 차수 · 객관식 15 + 주관식 4 + 서술형 1 (자가 채점)</p>

      <button className="cta2" onClick={onCards}>
        <span className="c2-ic">
          <svg viewBox="0 0 24 24" fill="none" strokeWidth={1.8}><rect x="3" y="6" width="12" height="14" rx="2" /><path d="M8 3h11a2 2 0 0 1 2 2v12" /></svg>
        </span>
        <span className="c2-txt"><b>플래시카드</b><small>핵심 개념 카드로 용어 암기</small></span>
        <span className="c2-arrow">›</span>
      </button>

      <div className="section-label">빠른 문제 풀이</div>
      <div className="chip-row">
        <button className="chip" onClick={() => onStartFilters({ src: '기출', count: 'all' })}>기출 60문</button>
        <button className="chip accent" onClick={onWrong}>오답 다시풀기</button>
      </div>
      <div className="chip-row" style={{ marginTop: 9 }}>
        <button className="chip" onClick={onOX}>정오형 O/X</button>
        <button className="chip" onClick={() => onStartFilters({ type: 'mc', count: '20' })}>선다형</button>
        <button className="chip" onClick={onCalc}>계산형</button>
      </div>
      <div className="chip-row" style={{ marginTop: 9 }}>
        <button className="chip area" onClick={() => onStartFilters({ area: '1', count: '20' })}>1차 법규</button>
        <button className="chip area" onClick={() => onStartFilters({ area: '2', count: '20' })}>2차 실무</button>
        <button className="chip area" onClick={() => onStartFilters({ area: '3', count: '20' })}>3차 외환</button>
      </div>

      <div className="section-label">더보기</div>
      <div className="hub">
        <div className="hub-cell" onClick={() => onNav('setup')}>
          <svg viewBox="0 0 24 24" fill="none" strokeWidth={1.8}><path d="M4 7h9M19 7h1M4 17h1M11 17h9" /><circle cx="16" cy="7" r="2.4" /><circle cx="8" cy="17" r="2.4" /></svg>
          <span>직접 고르기</span>
        </div>
        <div className="hub-cell" onClick={() => onNav('bank')}>
          <svg viewBox="0 0 24 24" fill="none" strokeWidth={1.8}><path d="M5 4h12a1 1 0 0 1 1 1v15H6a1 1 0 0 1-1-1z" /><path d="M18 16H6a1 1 0 0 0-1 1" /></svg>
          <span>문제은행</span>
        </div>
        <div className="hub-cell" onClick={() => onNav('stats')}>
          <svg viewBox="0 0 24 24" fill="none" strokeWidth={1.8}><path d="M5 20V11M12 20V5M19 20v-6M3 20h18" /></svg>
          <span>통계</span>
        </div>
      </div>
      <p className="tip">‘예상기출 만들기’를 누르면 실전 40문을 풀거나<br />시험지 PDF로 출력해 종이로도 풀 수 있어요.</p>
    </section>
  )
}
