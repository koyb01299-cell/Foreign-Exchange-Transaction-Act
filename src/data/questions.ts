import raw from './questions.json'
import type { Question, Area } from '../types'

export const QBANK = raw as unknown as Question[]

export const QMETA = {
  total: QBANK.length,
  gichul: QBANK.filter((q) => q.src === '기출').length,
  ox: QBANK.filter((q) => q.type === 'ox').length,
  mc: QBANK.filter((q) => q.type === 'mc').length,
  byArea: (['1', '2', '3'] as Area[]).reduce(
    (acc, a) => {
      acc[a] = QBANK.filter((q) => q.area === a).length
      return acc
    },
    {} as Record<Area, number>,
  ),
}
