// LeetCode practice log, stored in the browser.
// A problem you could not solve alone comes back for a re-solve from scratch in 3 days.
// Solving it alone pushes the next re-solve to 2 weeks; solving it alone twice in a row
// (two weeks apart) marks it mastered.
import { dateIn, today } from './srs'

const KEY = 'thinking-lenses:practice:v1'

export type Result = 'alone' | 'hint' | 'solution'
export interface Attempt {
  date: string
  result: Result
  min?: number
}
export interface ProblemState {
  box: number // 0: not yet solved alone, 1: solved alone once, 2: mastered
  due?: string // next re-solve; none when mastered
  log: Attempt[]
}
export type PracticeLog = Record<string, ProblemState>

export interface Problem {
  lc: number
  title: string
  slug: string
  level: 'Easy' | 'Medium' | 'Hard'
  hint: string
  sketch: string
}

export const RETRY_DAYS = 3
export const ALONE_DAYS = 14
export const RESULT_LABEL: Record<Result, string> = {
  alone: 'Solved alone',
  hint: 'Needed a hint',
  solution: 'Read the solution'
}

export const idOf = (p: { lc: number }) => `lc-${p.lc}`
export const lcUrl = (p: { slug: string }) => `https://leetcode.com/problems/${p.slug}/`

export function loadLog(): PracticeLog {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '{}')
  } catch {
    return {}
  }
}
export function saveLog(log: PracticeLog) {
  localStorage.setItem(KEY, JSON.stringify(log))
}

export function record(cur: ProblemState | undefined, result: Result, min?: number): ProblemState {
  const log = [...(cur?.log ?? []), { date: today(), result, ...(min ? { min } : {}) }]
  if (result !== 'alone') return { box: 0, due: dateIn(RETRY_DAYS), log }
  if ((cur?.box ?? 0) >= 1) return { box: 2, log } // second unaided solve in a row
  return { box: 1, due: dateIn(ALONE_DAYS), log }
}

export const solvedAlone = (s?: ProblemState) => !!s?.log.some((a) => a.result === 'alone')
export const isDue = (s?: ProblemState) => !!s?.due && s.due <= today()
