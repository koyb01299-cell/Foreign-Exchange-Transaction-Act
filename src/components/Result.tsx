import type { QuizResult, Area } from '../types'

const SHORT: Record<Area, string> = { '1': '1차', '2': '2차', '3': '3차' }

export default function Result({
  result,
  onRetryWrong,
  onHome,
}: {
  result: QuizResult
  onRetryWrong: () => void
  onHome: () => void
}) {
  const ringStyle = { ['--p' as string]: result.pct + '%' } as React.CSSProperties
  return (
    <section className="screen">
      <div className="card result-card">
        <h2 style={{ fontFamily: 'var(--disp)', fontSize: 22, fontWeight: 700, marginBottom: 6 }}>수고했어요!</h2>
        <div className="score-ring" style={ringStyle}>
          <span>{result.pct}%</span>
        </div>
        <p className="score-line">
          {result.total}문 중 {result.correct}문 정답 · 70점 환산 약 {Math.round(result.pct * 0.7)}점
        </p>
        <div className="area-breakdown">
          {(['1', '2', '3'] as Area[])
            .filter((a) => result.tally[a])
            .map((a) => {
              const t = result.tally[a]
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
        <div className="result-actions">
          <button className="btn primary" onClick={onRetryWrong}>틀린 문제 다시 풀기</button>
          <button className="btn ghost" onClick={onHome}>홈으로</button>
        </div>
      </div>
    </section>
  )
}
