import type { Question, Area } from '../types'

export const AREA: Record<Area, string> = { '1': '1차 법규', '2': '2차 실무', '3': '3차 외환' }

export function esc(): void {
  /* React escapes by default; helper kept for parity */
}

export function Badges({ q }: { q: Question }) {
  return (
    <div className="badges">
      <span className="badge b-area">{AREA[q.area]}</span>
      {q.type === 'ox' ? (
        <span className="badge b-type-ox">정오형 O/X</span>
      ) : (
        <span className="badge b-type-mc">선다형</span>
      )}
      <span className={'badge b-src' + (q.src === '기출' ? ' gichul' : '')}>{q.src}</span>
      {q.tag ? <span className="badge b-tag">{q.tag}</span> : null}
    </div>
  )
}

export function BottomNav({
  active,
  onNav,
}: {
  active: 'home' | 'bank' | 'stats'
  onNav: (k: 'home' | 'bank' | 'stats') => void
}) {
  return (
    <nav className="bottomnav">
      <button className={'nav-btn' + (active === 'home' ? ' active' : '')} onClick={() => onNav('home')}>
        <svg viewBox="0 0 24 24"><path d="M3 10.5 12 3l9 7.5" /><path d="M5 9.5V20h14V9.5" /></svg>
        <span>홈</span>
      </button>
      <button className={'nav-btn' + (active === 'bank' ? ' active' : '')} onClick={() => onNav('bank')}>
        <svg viewBox="0 0 24 24"><path d="M5 4h12a1 1 0 0 1 1 1v15H6a1 1 0 0 0-2 2z" /><path d="M18 16H6a1 1 0 0 0-1 1" /></svg>
        <span>문제은행</span>
      </button>
      <button className={'nav-btn' + (active === 'stats' ? ' active' : '')} onClick={() => onNav('stats')}>
        <svg viewBox="0 0 24 24"><path d="M5 20V11M12 20V5M19 20v-6M3 20h18" /></svg>
        <span>통계</span>
      </button>
    </nav>
  )
}
