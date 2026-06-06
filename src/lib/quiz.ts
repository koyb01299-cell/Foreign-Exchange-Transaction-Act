import { QBANK } from '../data/questions'
import { SHORT, ESSAY } from '../data/subjective'
import { genProdOrPogwal, genOtherCalc } from './calcgen'
import { genExamOX, genOXSet } from './oxgen'
import type { Question, Filters, Area, MCQuestion, ShortQuestion, EssayQuestion } from '../types'

export const ALL: Question[] = QBANK

function shuffle<T>(arr: T[]): T[] {
  const a = arr.slice()
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export function filterPool(f: Filters): Question[] {
  return ALL.filter((q) => {
    if (f.src !== 'all' && q.src !== f.src) return false
    if (f.area !== 'all' && q.area !== f.area) return false
    if (f.type !== 'all' && q.type !== f.type) return false
    return true
  })
}

export function poolSize(f: Filters): number {
  return filterPool(f).length
}

export function build(f: Filters): Question[] {
  let pool = filterPool(f)
  pool = f.order === 'seq' ? pool.slice() : shuffle(pool)
  if (f.count !== 'all') {
    const n = parseInt(f.count, 10)
    if (!Number.isNaN(n)) pool = pool.slice(0, n)
  }
  return pool
}

export function buildFromIds(ids: string[]): Question[] {
  const map = new Map(ALL.map((q) => [q.id, q]))
  const list = ids.map((id) => map.get(id)).filter((q): q is Question => !!q)
  return shuffle(list)
}

export function check(q: Question, choice: number | boolean): boolean {
  return choice === q.ans
}

export function byId(id: string): Question | undefined {
  return ALL.find((q) => q.id === id)
}

export function getCalcIds(): string[] {
  return ALL.filter((q) => q.tag === '계산').map((q) => q.id)
}

/**
 * 예상기출 모의고사 (실전 동일 구조)
 * - 정오형 10 + 선다형 30 = 40문, 매번 완전 랜덤
 * - 1·2·3권 균등 배분 (MC 영역당 10문, OX [4,3,3] 무작위)
 * - 선다형에 동적 계산 2문(① 생산자금/포괄금융 반드시 1문 + ② 그 외 계산 1문) 포함
 *   → 계산문제는 매 회차 숫자·해설이 새로 생성됨
 */
export function buildExam(): Question[] {
  const areas = ['1', '2', '3'] as const
  const poolOf = (a: string, type: 'ox' | 'mc', noCalc = false) =>
    ALL.filter((q) => q.area === a && q.type === type && (!noCalc || q.tag !== '계산'))

  // 정오형 10문: 개념 기반 동적 생성 (매 회차 단어 변형, 정확히 5 O + 5 X, 영역 분산)
  const ox = genExamOX()

  // 선다형 30문: 영역당 10문 (계산 제외 풀에서 추출)
  const mc1 = shuffle(poolOf('1', 'mc', true)).slice(0, 10)
  const mc2 = shuffle(poolOf('2', 'mc', true)).slice(0, 10)
  const mc3base = shuffle(poolOf('3', 'mc', true)).slice(0, 8)
  const calcProdPogwal = genProdOrPogwal() // 생산자금/포괄금융 반드시 포함
  const calcOther = genOtherCalc() // 그 외 계산 1문
  const mc3 = shuffle([calcProdPogwal, calcOther, ...mc3base])

  const mc = shuffle([...mc1, ...mc2, ...mc3])
  return [...ox, ...mc] // 정오형 10 → 선다형 30 순서
}

// 정오형 연습 세트 (절반은 O, 절반은 X, 매번 새 문제)
export function buildOXPractice(n = 20): Question[] {
  return genOXSet(n, Math.round(n / 2))
}

/**
 * 차수별(1·2·3차) 평가 대비 모의고사
 * - 객관식 15 + 주관식(단답) 4 + 서술형 1, 해당 영역에서만 출제
 * - 객관식은 계산형 제외 풀에서 추출
 */
export interface SubjectExamSet {
  area: Area
  mc: MCQuestion[]
  short: ShortQuestion[]
  essay: EssayQuestion[]
}
export function buildSubjectExam(area: Area): SubjectExamSet {
  const mcPool = ALL.filter(
    (q): q is MCQuestion => q.area === area && q.type === 'mc' && q.tag !== '계산',
  )
  const mc = shuffle(mcPool).slice(0, 15)
  const short = shuffle(SHORT.filter((s) => s.area === area)).slice(0, 4)
  const essay = shuffle(ESSAY.filter((e) => e.area === area)).slice(0, 1)
  return { area, mc, short, essay }
}
