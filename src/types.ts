export type Area = '1' | '2' | '3'
export type Src = '기출' | '예상'
export type QType = 'mc' | 'ox'

export interface BaseQuestion {
  id: string
  area: Area
  src: Src
  q: string
  exp: string
  tag?: string
}
export interface MCQuestion extends BaseQuestion {
  type: 'mc'
  opts: string[]
  ans: number
}
export interface OXQuestion extends BaseQuestion {
  type: 'ox'
  ans: boolean
}
export type Question = MCQuestion | OXQuestion

export interface ShortQuestion {
  id: string
  area: Area
  type: 'short'
  q: string
  answers: string[]
  exp: string
}
export interface EssayQuestion {
  id: string
  area: Area
  type: 'essay'
  q: string
  points: string[]
  exp: string
}
export type SubjQuestion = ShortQuestion | EssayQuestion

export interface Card {
  id: string
  area: Area
  front: string
  back: string
  tag?: string
}

export interface Filters {
  src: string
  area: string
  type: string
  count: string
  order: string
}

export interface AreaTally {
  [area: string]: { a: number; c: number }
}

export interface QuizResult {
  total: number
  correct: number
  pct: number
  tally: AreaTally
}

export type Screen = 'home' | 'setup' | 'exam' | 'paper' | 'quiz' | 'result' | 'bank' | 'stats' | 'subject' | 'cards'
