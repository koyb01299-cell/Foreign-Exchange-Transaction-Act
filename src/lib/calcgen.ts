// calcgen.ts — 예상기출 출제 시 계산문제를 매번 새 숫자/해설로 생성
import type { MCQuestion } from '../types'

let gid = 0
const nid = () => 'gen' + ++gid + '-' + Math.floor(Math.random() * 1e6)
const ri = (min: number, max: number, step = 1) => {
  const n = Math.floor((max - min) / step) + 1
  return min + step * Math.floor(Math.random() * n)
}
const pick = <T,>(a: T[]): T => a[Math.floor(Math.random() * a.length)]
const shuffle = <T,>(a: T[]): T[] => {
  const b = a.slice()
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[b[i], b[j]] = [b[j], b[i]]
  }
  return b
}
const c = (n: number) => n.toLocaleString('en-US')

function numericMC(q: string, correct: number, cand: number[], exp: string): MCQuestion {
  const wrongs: number[] = []
  for (const w of cand) {
    if (wrongs.length >= 3) break
    const r = Math.round(w)
    if (r !== correct && r > 0 && !wrongs.includes(r)) wrongs.push(r)
  }
  const factors = [0.5, 1.5, 2, 0.75, 1.25]
  let i = 0
  while (wrongs.length < 3 && i < 30) {
    const r = Math.round(correct * factors[i % factors.length])
    i++
    if (r !== correct && r > 0 && !wrongs.includes(r)) wrongs.push(r)
  }
  const opts = shuffle([correct, ...wrongs]).map((n) => c(n) + '원')
  return { id: nid(), area: '3', src: '예상', tag: '계산', type: 'mc', q, opts, ans: opts.indexOf(c(correct) + '원'), exp }
}

function stringMC(q: string, correct: string, wrongs: string[], exp: string): MCQuestion {
  const set: string[] = [correct]
  for (const w of wrongs) {
    if (set.length >= 4) break
    if (!set.includes(w)) set.push(w)
  }
  const extras = ['포지션 없음', '산정 불가', '해당 없음', '계산 불가']
  let i = 0
  while (set.length < 4) {
    const e = extras[i++ % extras.length]
    if (!set.includes(e)) set.push(e)
  }
  const opts = shuffle(set)
  return { id: nid(), area: '3', src: '예상', tag: '계산', type: 'mc', q, opts, ans: opts.indexOf(correct), exp }
}

// 생산자금 = 신용장금액 × (1−원자재의존율) × 융자비율 × 융자단가
function genSaengsan(): MCQuestion {
  const amt = ri(50000, 400000, 10000)
  const dep = pick([0.25, 0.3, 0.4, 0.5, 0.6, 0.7])
  const ratio = pick([0.8, 0.9, 1.0])
  const unit = ri(1250, 1450, 10)
  const correct = Math.round(amt * (1 - dep) * ratio * unit)
  const q = `수출신용장 USD ${c(amt)} · 원자재의존율 ${Math.round(dep * 100)}% · 융자비율 ${Math.round(ratio * 100)}% · 융자단가 ${c(unit)}원일 때 생산자금 융자액은?`
  const exp = `생산자금 = 신용장금액 × (1−원자재의존율) × 융자비율 × 융자단가 = ${c(amt)} × ${(1 - dep).toFixed(2)} × ${ratio} × ${c(unit)} = ${c(correct)}원.`
  return numericMC(q, correct, [Math.round(amt * dep * ratio * unit), Math.round(amt * ratio * unit), Math.round(amt * (1 - dep) * unit), Math.round(correct * 0.5)], exp)
}

// 포괄금융 = 수출실적 × 융자단가 (용도 구분 없이 일괄, 원자재의존율로 나누지 않음)
function genPogwal(): MCQuestion {
  const sales = ri(50000, 400000, 10000)
  const unit = ri(1250, 1450, 10)
  const correct = sales * unit
  const q = `포괄금융 대상 업체의 수출실적 USD ${c(sales)} · 융자단가 ${c(unit)}원일 때 포괄금융 융자금액은?`
  const exp = `포괄금융은 용도 구분 없이 수출실적 × 융자단가로 산정(원자재의존율로 나누지 않음) = ${c(sales)} × ${c(unit)} = ${c(correct)}원.`
  return numericMC(q, correct, [Math.round(sales * unit * 0.6), Math.round(sales * unit * 0.4), Math.round(sales * 0.5 * unit)], exp)
}

// 원자재자금 = 신용장금액 × 원자재의존율 × 융자비율 × 융자단가
function genWonjaje(): MCQuestion {
  const amt = ri(50000, 400000, 10000)
  const dep = pick([0.3, 0.4, 0.5, 0.6, 0.7])
  const ratio = pick([0.9, 1.0])
  const unit = ri(1250, 1450, 10)
  const correct = Math.round(amt * dep * ratio * unit)
  const q = `수출신용장 USD ${c(amt)} · 원자재의존율 ${Math.round(dep * 100)}% · 융자비율 ${Math.round(ratio * 100)}% · 융자단가 ${c(unit)}원일 때 원자재자금은?`
  const exp = `원자재자금 = 신용장금액 × 원자재의존율 × 융자비율 × 융자단가 = ${c(amt)} × ${dep} × ${ratio} × ${c(unit)} = ${c(correct)}원.`
  return numericMC(q, correct, [Math.round(amt * (1 - dep) * ratio * unit), Math.round(amt * ratio * unit), Math.round(amt * dep * unit)], exp)
}

// 순외화포지션 = 외화자산 − 외화부채
function genNetting(): MCQuestion {
  const asset = ri(100, 1000, 50)
  const liab = ri(100, 1000, 50)
  const net = asset - liab
  const correct = net > 0 ? `${c(net)}만달러 롱(매입초과)` : net < 0 ? `${c(-net)}만달러 숏(매도초과)` : '스퀘어(0)'
  const w1 = net >= 0 ? `${c(Math.abs(net) || asset)}만달러 숏` : `${c(-net)}만달러 롱`
  const w2 = `${c(asset + liab)}만달러`
  const w3 = net === 0 ? `${c(asset)}만달러 롱` : '스퀘어(0)'
  const q = `외화자산 ${c(asset)}만달러 · 외화부채 ${c(liab)}만달러일 때 환리스크 관리대상 순포지션은?`
  const exp = `순포지션 = 외화자산 − 외화부채 = ${c(asset)} − ${c(liab)} = ${net > 0 ? c(net) + '만달러 롱' : net < 0 ? c(-net) + '만달러 숏' : '스퀘어(0)'}.`
  return stringMC(q, correct, [w1, w2, w3], exp)
}

// KRX 미국달러선물 손익 = 가격변동(원) × $10,000 × 계약수
function genKRX(): MCQuestion {
  const move = pick([0.5, 1, 2, 3, 4, 5, 10])
  const lots = pick([1, 1, 1, 2, 5])
  const dir = pick(['매수', '매도'])
  const updown = pick(['상승', '하락'])
  const pnl = Math.round(move * 10000 * lots)
  const profit = (dir === '매수') === (updown === '상승')
  const correct = `${c(pnl)}원 ${profit ? '이익' : '손실'}`
  const q = `한국거래소 미국달러선물 ${lots}계약 ${dir} 후 환율이 ${move}원 ${updown}하면 손익은?`
  const exp = `미국달러선물 1계약 = US $10,000. 손익 = 가격변동 × $10,000 × 계약수 = ${move} × 10,000 × ${lots} = ${c(pnl)}원이며, ${dir} 후 ${updown}이므로 ${profit ? '이익' : '손실'}.`
  return stringMC(q, correct, [`${c(pnl)}원 ${profit ? '손실' : '이익'}`, `${c(Math.round(move * 1000 * lots))}원 ${profit ? '이익' : '손실'}`, `${c(pnl * 10)}원 ${profit ? '이익' : '손실'}`], exp)
}

// 기한부 만기일 기산점
function genManki(): MCQuestion {
  const days = pick([30, 60, 90, 120])
  if (Math.random() < 0.5) {
    return stringMC(`at ${days} days after sight 기한부 환어음의 만기일 기산점은?`, '어음 인수일(일람일)', ['선적일', '발행일', '대금 결제일'], 'after sight = 어음 인수일(일람일)을 기산점으로 만기를 계산한다.')
  }
  return stringMC(`at ${days} days after B/L date 기한부 환어음의 만기일 기산점은?`, '선하증권(B/L) 발행일(선적일)', ['어음 인수일', '대금 결제일', '서류 도착일'], 'after B/L date = 선하증권 발행일(선적일)을 기산점으로 만기를 계산한다.')
}

// 반드시 생산자금 또는 포괄금융 (실제 출제 이력)
export function genProdOrPogwal(): MCQuestion {
  return pick([genSaengsan, genPogwal])()
}
// 그 외 계산 유형
export function genOtherCalc(): MCQuestion {
  return pick([genWonjaje, genNetting, genKRX, genManki])()
}
