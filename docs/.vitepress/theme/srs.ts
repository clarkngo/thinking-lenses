// Tiny spaced-repetition scheduler (Leitner boxes), stored in the browser.
// A card climbs one box each time you recall it, and each box waits longer:
// tomorrow → 3 days → 1 week → 3 weeks → 2 months. Forgetting sends it back to box 1.

export const INTERVALS = [0, 1, 3, 7, 21, 60] // days to wait, by box
const KEY = 'thinking-lenses:srs:v1'

export type Grade = 'again' | 'hard' | 'good'
export interface CardState {
  box: number
  due: string // YYYY-MM-DD, local time
}
export type Deck = Record<string, CardState>

export function dateIn(days: number): string {
  const d = new Date()
  d.setDate(d.getDate() + days)
  return d.toLocaleDateString('en-CA')
}
export const today = () => dateIn(0)

export function load(): Deck {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '{}')
  } catch {
    return {}
  }
}
export function save(deck: Deck) {
  localStorage.setItem(KEY, JSON.stringify(deck))
}

export function intervalFor(cur: CardState | undefined, g: Grade): { box: number; days: number } {
  const box = cur?.box ?? 0
  if (g === 'again') return { box: 1, days: 1 }
  if (g === 'hard') {
    const b = Math.max(box, 1)
    return { box: b, days: Math.max(1, Math.ceil(INTERVALS[b] / 2)) }
  }
  const b = Math.min(box + 1, INTERVALS.length - 1)
  return { box: b, days: INTERVALS[b] }
}

export function next(cur: CardState | undefined, g: Grade): CardState {
  const { box, days } = intervalFor(cur, g)
  return { box, due: dateIn(days) }
}

export function whenLabel(days: number): string {
  if (days <= 1) return 'tomorrow'
  if (days < 7) return `in ${days} days`
  if (days < 30) return `in ${Math.round(days / 7)} week${days >= 14 ? 's' : ''}`
  return `in ${Math.round(days / 30)} month${days >= 60 ? 's' : ''}`
}

export function prettyDate(iso: string): string {
  if (iso <= today()) return 'today'
  if (iso === dateIn(1)) return 'tomorrow'
  return new Date(iso + 'T12:00').toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })
}
