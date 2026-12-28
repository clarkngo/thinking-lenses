<script setup lang="ts">
// Stage 5–6 games: you make each choice, the game shows what it costs.
// Data lives in frontmatter: plays.<id> = { mode, ..., intro?, done? }
//   coins:  { rounds: [{ coins: [25, 10, 5, 1], amount: 63 }, ...] }   pay with as few coins as you can
//   dp:     { coins: [1, 3, 4], n: 10 }                               fill dp[a] = fewest coins for amount a
//   merge:  { intervals: [[1, 4], ...] }  (sorted by start)            merge overlapping intervals
//   trie:   { words: ['car', ...], queries: ['ca', ...] }              build a trie, then look up prefixes
//   amortized: { n: 17, charge: 3 }                                    append to a doubling array; predict each cost
//   budget: { budget: 1e7, cases: [{ n, text? }] }                     pick the slowest complexity that still fits
//   limiter: { window: 10, limit: 3, times: [0, 1, ...] }              run a sliding-window-log rate limiter
import { ref, computed, watch } from 'vue'
import { useData } from 'vitepress'

type Mode = 'coins' | 'dp' | 'merge' | 'trie' | 'amortized' | 'budget' | 'limiter'
interface Spec {
  mode: Mode
  rounds?: { coins: number[]; amount: number }[]
  coins?: number[]
  n?: number
  intervals?: [number, number][]
  words?: string[]
  queries?: string[]
  charge?: number
  budget?: number
  cases?: { n: number; text?: string }[]
  window?: number
  limit?: number
  times?: number[]
  intro?: string
  done?: string
}
interface Choice { key: string; label: string }

const props = defineProps<{ id: string }>()
const { frontmatter } = useData()
const spec = computed<Spec | undefined>(() => frontmatter.value.plays?.[props.id])
const mode = computed(() => spec.value?.mode)

const msg = ref<{ text: string; ok: boolean } | null>(null)
const mistakes = ref(0)
const finished = ref(false)
const result = ref('')
const say = (text: string, ok = true) => (msg.value = { text, ok })
const wrong = (text: string) => {
  mistakes.value++
  say(`Not quite. ${text}`, false)
}

// ---------- shared: fewest coins by DP, and biggest-coin-first ----------
function fewest(coins: number[], amount: number): number[] | null {
  const best: (number[] | null)[] = [[]]
  for (let a = 1; a <= amount; a++) {
    best[a] = null
    for (const c of coins) {
      const prev = a >= c ? best[a - c] : null
      if (prev && (!best[a] || prev.length + 1 < best[a]!.length)) best[a] = [...prev, c]
    }
  }
  return best[amount] ? [...best[amount]!].sort((x, y) => y - x) : null
}
function greedy(coins: number[], amount: number): number[] {
  const out: number[] = []
  for (const c of [...coins].sort((x, y) => y - x))
    while (amount >= c) {
      out.push(c)
      amount -= c
    }
  return out
}
const sumText = (xs: number[]) => xs.join(' + ')

// ---------- coins ----------
const round = ref(0)
const picked = ref<number[]>([])
const roundLog = ref<{ amount: number; coins: number[]; you: number[]; best: number[]; greedy: number[] }[]>([])
const curRound = computed(() => spec.value?.rounds?.[round.value])
const remaining = computed(() => (curRound.value?.amount ?? 0) - picked.value.reduce((a, b) => a + b, 0))
function pickCoin(c: number) {
  const r = curRound.value!
  if (c > remaining.value) return
  picked.value = [...picked.value, c]
  if (remaining.value > 0) {
    msg.value = null
    return
  }
  const best = fewest(r.coins, r.amount)!
  const g = greedy(r.coins, r.amount)
  roundLog.value = [...roundLog.value, { amount: r.amount, coins: r.coins, you: picked.value, best, greedy: g }]
  const you = picked.value.length
  if (you > best.length) mistakes.value++
  const text =
    you > best.length
      ? `You used ${you} coins (${sumText(picked.value)}). It can be done with ${best.length}: ${sumText(best)}.`
      : `${you} coins (${sumText(picked.value)}): that's the fewest possible.`
  const gText = g.length > best.length ? ` Always taking the biggest coin that fits gives ${sumText(g)}: ${g.length} coins, not the fewest.` : ` Always taking the biggest coin that fits also gives ${g.length}.`
  say(text + gText, you === best.length)
  round.value++
  picked.value = []
  if (round.value >= (spec.value?.rounds?.length ?? 0)) {
    finished.value = true
    const gFails = roundLog.value.filter((l) => l.greedy.length > l.best.length).length
    result.value = `Biggest-coin-first was optimal in ${roundLog.value.length - gFails} of ${roundLog.value.length} rounds.`
  }
}
const undoCoin = () => {
  picked.value = picked.value.slice(0, -1)
  msg.value = null
}

// ---------- dp ----------
const dp = ref<(number | null)[]>([])
const via = ref<(number | null)[]>([])
const a = ref(1)
const dpCoins = computed(() => spec.value?.coins ?? [])
const candidates = computed(() => dpCoins.value.filter((c) => c <= a.value && dp.value[a.value - c] !== null))
function chooseDp(c: number) {
  const vals = candidates.value.map((k) => dp.value[a.value - k]! + 1)
  const min = Math.min(...vals)
  const mine = dp.value[a.value - c]! + 1
  if (mine !== min) {
    const bc = candidates.value.find((k) => dp.value[a.value - k]! + 1 === min)!
    return wrong(`Last coin ${c} gives dp[${a.value - c}] + 1 = ${mine}, but last coin ${bc} gives dp[${a.value - bc}] + 1 = ${min}. Take the smallest.`)
  }
  const d = [...dp.value]
  d[a.value] = min
  dp.value = d
  const v = [...via.value]
  v[a.value] = c
  via.value = v
  say(`Right. dp[${a.value}] = dp[${a.value - c}] + 1 = ${min}.`)
  a.value++
  if (a.value > (spec.value?.n ?? 0)) {
    finished.value = true
    const n = spec.value!.n!
    const used: number[] = []
    for (let x = n; x > 0; x -= via.value[x]!) used.push(via.value[x]!)
    result.value = `dp[${n}] = ${dp.value[n]}: ${sumText(used.sort((x, y) => y - x))}, found by following each cell's last coin back to 0. ${n} cells, each from at most ${dpCoins.value.length} earlier ones.`
  }
}

// ---------- merge ----------
const iv = computed(() => spec.value?.intervals ?? [])
const k = ref(1) // next interval to place
const merged = ref<[number, number][]>([])
function chooseMerge(key: string) {
  const [s, e] = iv.value[k.value]
  const cur = merged.value[merged.value.length - 1]
  const overlaps = s <= cur[1]
  if ((key === 'merge') !== overlaps) {
    if (overlaps) return wrong(`[${s}, ${e}] starts at ${s}, before the current interval ends at ${cur[1]}: they overlap, so merge.`)
    return wrong(`[${s}, ${e}] starts at ${s}, after the current interval ends at ${cur[1]}. Nothing later can start earlier (they're sorted), so the current one is finished.`)
  }
  const m = merged.value.map((x) => [...x] as [number, number])
  if (overlaps) {
    const last = m[m.length - 1]
    const grew = e > last[1]
    last[1] = Math.max(last[1], e)
    say(grew ? `Right. The current interval stretches to [${last[0]}, ${last[1]}].` : `Right. [${s}, ${e}] sits inside [${last[0]}, ${last[1]}]: the end stays ${last[1]}, because you keep the max of the two ends.`)
  } else {
    m.push([s, e])
    say(`Right. [${cur[0]}, ${cur[1]}] is final. [${s}, ${e}] starts a new one.`)
  }
  merged.value = m
  k.value++
  if (k.value >= iv.value.length) {
    finished.value = true
    result.value = `${iv.value.length} intervals became ${merged.value.length}: ${merged.value.map(([x, y]) => `[${x}, ${y}]`).join(', ')}. One pass after sorting, comparing each interval with the last merged one only.`
  }
}
const lo = computed(() => Math.min(...iv.value.map((x) => x[0])))
const hi = computed(() => Math.max(...iv.value.map((x) => x[1])))
const X = (t: number) => 4 + ((t - lo.value) / Math.max(1, hi.value - lo.value)) * 78

// ---------- trie ----------
interface TNode { ch: string; kids: number[]; end: boolean; parent: number | null }
const nodes = ref<TNode[]>([])
const w = ref(0) // word index
const pos = ref(0) // letter index in the word
const at = ref(0) // current node
const q = ref(-1) // query index, -1 while building
const words = computed(() => spec.value?.words ?? [])
const queries = computed(() => spec.value?.queries ?? [])
const childWith = (n: number, ch: string) => nodes.value[n].kids.find((c) => nodes.value[c].ch === ch)
const letter = computed(() => words.value[w.value]?.[pos.value] ?? '')
function finishWord() {
  const ns = [...nodes.value]
  ns[at.value] = { ...ns[at.value], end: true }
  nodes.value = ns
  const word = words.value[w.value]
  w.value++
  pos.value = 0
  at.value = 0
  if (w.value >= words.value.length) {
    q.value = 0
    return ` "${word}" is in: its last node is marked as a word end. The trie is built: ${nodes.value.length - 1} nodes for ${words.value.reduce((s, x) => s + x.length, 0)} letters. Now look things up.`
  }
  return ` "${word}" is in: its last node is marked as a word end.`
}
function chooseTrie(key: string) {
  if (q.value >= 0) return chooseQuery(key)
  const ch = letter.value
  const existing = childWith(at.value, ch)
  if ((key === 'follow') !== (existing !== undefined)) {
    if (existing !== undefined) return wrong(`This node already has a child '${ch}'. Words with the same prefix share nodes: follow it.`)
    return wrong(`This node has no child '${ch}' yet, so there's nothing to follow. Create it.`)
  }
  let text: string
  if (existing !== undefined) {
    at.value = existing
    text = `Right. '${ch}' is shared with an earlier word.`
  } else {
    const ns = [...nodes.value, { ch, kids: [], end: false, parent: at.value }]
    const id = ns.length - 1
    ns[at.value] = { ...ns[at.value], kids: [...ns[at.value].kids, id] }
    nodes.value = ns
    at.value = id
    text = `Right. New node '${ch}'.`
  }
  pos.value++
  if (pos.value >= words.value[w.value].length) text += finishWord()
  say(text)
}
// walk a query; returns the node or null
function walk(s: string): number | null {
  let n = 0
  for (const ch of s) {
    const c = childWith(n, ch)
    if (c === undefined) return null
    n = c
  }
  return n
}
const queryPath = ref<number[]>([])
function chooseQuery(key: string) {
  const s = queries.value[q.value]
  const n = walk(s)
  const right = n === null ? 'none' : nodes.value[n].end ? 'word' : 'prefix'
  if (key !== right) {
    if (right === 'none') return wrong(`Follow "${s}" letter by letter from the root: the path breaks off, so nothing starts with "${s}".`)
    if (right === 'word') return wrong(`The path for "${s}" exists and its last node is marked as a word end: "${s}" is a word.`)
    return wrong(`The path for "${s}" exists, but its last node isn't marked as a word end: it's only a prefix of longer words.`)
  }
  const path: number[] = []
  let cur = 0
  for (const ch of s) {
    const c = childWith(cur, ch)
    if (c === undefined) break
    path.push(c)
    cur = c
  }
  queryPath.value = path
  if (right === 'none') {
    const kept = s.slice(0, path.length)
    say(`Right: "${s}" is not there. The path breaks after ${kept ? `"${kept}"` : 'the root'}: ${path.length + 1} steps to know, however many words the trie holds.`)
  } else {
    const label = right === 'word' ? 'a word' : 'a prefix, not a word'
    say(`Right: "${s}" is ${label}, found in ${s.length} steps, however many words the trie holds.`)
  }
  q.value++
  if (q.value >= queries.value.length) {
    finished.value = true
    result.value = `Every lookup took one step per letter of the query, not per word stored.`
  }
}

// trie layout: leaves get consecutive slots, parents sit above the middle of their children
const layout = computed(() => {
  const pos: Record<number, { x: number; y: number }> = {}
  let slot = 0
  let depth = 0
  function place(n: number, d: number): number {
    depth = Math.max(depth, d)
    const ks = nodes.value[n].kids
    const x = ks.length ? ks.map((c) => place(c, d + 1)).reduce((s, v) => s + v, 0) / ks.length : slot++
    pos[n] = { x, y: d }
    return x
  }
  if (nodes.value.length) place(0, 0)
  return { pos, slots: Math.max(slot, 1), depth }
})
const TW = computed(() => Math.max(60, layout.value.slots * 12))
const tx = (n: number) => 6 + (layout.value.pos[n]?.x ?? 0) * 12
const ty = (n: number) => 6 + (layout.value.pos[n]?.y ?? 0) * 11

// ---------- amortized ----------
const size = ref(0)
const cap = ref(1)
const costs = ref<number[]>([])
const bank = ref(0)
const lowest = ref(0)
const charge = computed(() => spec.value?.charge ?? 3)
function chooseAmortized(key: string) {
  const full = size.value === cap.value
  if ((key === 'copy') !== full) {
    if (full) return wrong(`${cap.value === 1 ? 'The only slot is' : `All ${cap.value} slots are`} taken. Allocate ${cap.value * 2} and copy the ${size.value} item${size.value === 1 ? '' : 's'} across first.`)
    return wrong(`${cap.value - size.value} slot${cap.value - size.value === 1 ? ' is' : 's are'} still free, so nothing needs copying.`)
  }
  const cost = full ? 1 + size.value : 1
  if (full) cap.value *= 2
  size.value++
  costs.value = [...costs.value, cost]
  bank.value += charge.value - cost
  lowest.value = Math.min(lowest.value, bank.value)
  say(
    full
      ? `Right. Full: copy ${cost - 1} into a new array of ${cap.value}, then write. Cost ${cost}. ${
          cost > charge.value
            ? `This append paid in ${charge.value}; the bank covers the other ${cost - charge.value}.`
            : `This append's ${charge.value} cover it${charge.value > cost ? ` and ${charge.value - cost} go${charge.value - cost === 1 ? 'es' : ''} into the bank` : ''}.`
        }`
      : `Right. Cost 1. The other ${charge.value - 1} of this append's ${charge.value} go into the bank for the next copy.`
  )
  if (size.value >= (spec.value?.n ?? 0)) {
    finished.value = true
    const total = costs.value.reduce((x, y) => x + y, 0)
    result.value = `${size.value} appends cost ${total} in total: ${(total / size.value).toFixed(2)} per append, though the most expensive single append cost ${Math.max(...costs.value)}. The bank never went below ${lowest.value}.`
  }
}

// ---------- budget ----------
const LOG2 = Math.log10(2)
const classes: { label: string; lg: (n: number) => number }[] = [
  { label: 'O(log n)', lg: (n) => Math.log10(Math.max(1, Math.log2(n))) },
  { label: 'O(√n)', lg: (n) => 0.5 * Math.log10(n) },
  { label: 'O(n)', lg: (n) => Math.log10(n) },
  { label: 'O(n log n)', lg: (n) => Math.log10(n) + Math.log10(Math.max(1, Math.log2(n))) },
  { label: 'O(n²)', lg: (n) => 2 * Math.log10(n) },
  { label: 'O(n³)', lg: (n) => 3 * Math.log10(n) },
  { label: 'O(2ⁿ)', lg: (n) => n * LOG2 },
  {
    label: 'O(n!)',
    lg: (n) => {
      if (n <= 1000) {
        let t = 0
        for (let i = 2; i <= n; i++) t += Math.log10(i)
        return t
      }
      return n * Math.log10(n / Math.E) + 0.5 * Math.log10(2 * Math.PI * n)
    }
  }
]
const SUP: Record<string, string> = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻' }
const sup = (x: number) => String(x).split('').map((c) => SUP[c] ?? c).join('')
function steps(lg: number): string {
  if (lg < 6) return Math.round(10 ** lg).toLocaleString('en-US')
  const e = Math.floor(lg)
  if (e > 300) return `about 10${sup(e)}`
  return `about ${(10 ** (lg - e)).toFixed(1)} × 10${sup(e)}`
}
const caseIdx = ref(0)
const caseLog = ref<{ n: number; label: string }[]>([])
const budgetLg = computed(() => Math.log10(spec.value?.budget ?? 1e7))
const curCase = computed(() => spec.value?.cases?.[caseIdx.value])
const nFmt = (n: number) => (n >= 1e6 && Number.isInteger(Math.log10(n)) ? `10${sup(Math.log10(n))}` : n.toLocaleString('en-US'))
function chooseBudget(key: string) {
  const n = curCase.value!.n
  const fits = classes.map((c) => c.lg(n) <= budgetLg.value + 1e-9)
  const best = fits.lastIndexOf(true)
  const i = Number(key)
  const c = classes[i]
  if (i !== best) {
    if (!fits[i]) return wrong(`At n = ${nFmt(n)}, ${c.label} is ${steps(c.lg(n))} steps: over the budget of ${steps(budgetLg.value)}.`)
    return wrong(`${c.label} fits (${steps(c.lg(n))} steps), but so does ${classes[best].label} (${steps(classes[best].lg(n))}). The constraint allows something slower, and that's the hint: look for the slowest that fits.`)
  }
  const next = classes[best + 1]
  say(`Right. ${c.label} at n = ${nFmt(n)} is ${steps(c.lg(n))} steps.${next ? ` ${next.label} would be ${steps(next.lg(n))}: too many.` : ''}`)
  caseLog.value = [...caseLog.value, { n, label: c.label }]
  caseIdx.value++
  if (caseIdx.value >= (spec.value?.cases?.length ?? 0)) {
    finished.value = true
    result.value = caseLog.value.map((x) => `n ≤ ${nFmt(x.n)} → ${x.label}`).join(' · ') + '.'
  }
}

// ---------- limiter ----------
const reqIdx = ref(0)
const queue = ref<number[]>([])
const verdicts = ref<('ok' | 'no')[]>([])
const maxQueue = ref(0)
const win = computed(() => spec.value?.window ?? 10)
const lim = computed(() => spec.value?.limit ?? 3)
const times = computed(() => spec.value?.times ?? [])
function chooseLimiter(key: string) {
  const t = times.value[reqIdx.value]
  const q = queue.value
  const expired = q.length > 0 && q[0] <= t - win.value
  const right = expired ? 'drop' : q.length < lim.value ? 'allow' : 'reject'
  if (key !== right) {
    if (right === 'drop') return wrong(`The oldest logged request, at ${q[0]}, is ${t - q[0]} seconds old: outside the ${win.value}-second window. Drop it before deciding.`)
    if (key === 'drop') return wrong(q.length ? `The oldest logged request, at ${q[0]}, is only ${t - q[0]} seconds old: still inside the window.` : 'The log is empty: nothing to drop.')
    if (right === 'allow') return wrong(q.length ? `Only ${q.length} request${q.length === 1 ? '' : 's'} in the last ${win.value} seconds, under the limit of ${lim.value}: allow it.` : `The log is empty: nothing in the last ${win.value} seconds. Allow it.`)
    return wrong(`${q.length} requests in the last ${win.value} seconds already: the limit is ${lim.value}. Reject it.`)
  }
  if (right === 'drop') {
    const old = q[0]
    queue.value = q.slice(1)
    say(`Right. The request at ${old} leaves the window.`)
    return
  }
  if (right === 'allow') {
    queue.value = [...q, t]
    maxQueue.value = Math.max(maxQueue.value, queue.value.length)
    say(`Right. Allowed and logged: ${queue.value.length} of ${lim.value} in the window.`)
  } else say(`Right. Rejected (and not logged): the window is full until ${q[0] + win.value}.`)
  verdicts.value = [...verdicts.value, right === 'allow' ? 'ok' : 'no']
  reqIdx.value++
  if (reqIdx.value >= times.value.length) {
    finished.value = true
    const ok = verdicts.value.filter((v) => v === 'ok').length
    result.value = `${ok} allowed, ${verdicts.value.length - ok} rejected. The log never held more than ${maxQueue.value} timestamps, so memory per user is capped by the limit, not by traffic.`
  }
}
const TL = (t: number) => 4 + (t / Math.max(1, Math.max(...times.value))) * 90

// ---------- choices ----------
const choices = computed<Choice[]>(() => {
  if (finished.value) return []
  if (mode.value === 'dp')
    return candidates.value.map((c) => ({ key: String(c), label: `Last coin ${c}: dp[${a.value - c}] + 1` }))
  if (mode.value === 'merge') {
    const cur = merged.value[merged.value.length - 1]
    return [
      { key: 'merge', label: `Merge into [${cur[0]}, ${cur[1]}]` },
      { key: 'new', label: 'Start a new interval' }
    ]
  }
  if (mode.value === 'amortized')
    return [
      { key: 'free', label: 'Cost 1: a slot is free' },
      { key: 'copy', label: `Cost 1 + ${size.value}: full, copy first` }
    ]
  if (mode.value === 'budget') return classes.map((c, i) => ({ key: String(i), label: c.label }))
  if (mode.value === 'limiter') {
    const c: Choice[] = []
    if (queue.value.length) c.push({ key: 'drop', label: `Drop the oldest (${queue.value[0]})` })
    c.push({ key: 'allow', label: 'Allow' }, { key: 'reject', label: 'Reject' })
    return c
  }
  if (mode.value === 'trie') {
    if (q.value >= 0)
      return [
        { key: 'word', label: 'A word' },
        { key: 'prefix', label: 'Only a prefix' },
        { key: 'none', label: 'Not there' }
      ]
    return [
      { key: 'follow', label: `Follow existing '${letter.value}'` },
      { key: 'create', label: `Create new '${letter.value}'` }
    ]
  }
  return []
})
function choose(key: string) {
  if (mode.value === 'dp') return chooseDp(Number(key))
  if (mode.value === 'merge') return chooseMerge(key)
  if (mode.value === 'trie') return chooseTrie(key)
  if (mode.value === 'amortized') return chooseAmortized(key)
  if (mode.value === 'budget') return chooseBudget(key)
  if (mode.value === 'limiter') return chooseLimiter(key)
}

function reset() {
  msg.value = null
  mistakes.value = 0
  finished.value = false
  result.value = ''
  const s = spec.value
  if (!s) return
  round.value = 0
  picked.value = []
  roundLog.value = []
  dp.value = Array.from({ length: (s.n ?? 0) + 1 }, (_, i) => (i === 0 ? 0 : null))
  via.value = dp.value.map(() => null)
  a.value = 1
  k.value = 1
  merged.value = s.intervals?.length ? [[...s.intervals[0]] as [number, number]] : []
  nodes.value = [{ ch: '', kids: [], end: false, parent: null }]
  w.value = 0
  pos.value = 0
  at.value = 0
  q.value = -1
  queryPath.value = []
  size.value = 0
  cap.value = 1
  costs.value = []
  bank.value = 0
  lowest.value = 0
  caseIdx.value = 0
  caseLog.value = []
  reqIdx.value = 0
  queue.value = []
  verdicts.value = []
  maxQueue.value = 0
}
watch(spec, reset, { immediate: true })
</script>

<template>
  <div v-if="spec" class="choice-play">
    <p class="how">{{ spec.intro }}</p>

    <!-- coins -->
    <template v-if="mode === 'coins'">
      <template v-if="curRound && !finished">
        <p class="status">
          Round {{ round + 1 }} of {{ spec.rounds!.length }}. Coins: {{ curRound.coins.join(', ') }}. Pay exactly
          <strong>{{ curRound.amount }}</strong> with as few coins as you can.
        </p>
        <p class="status">
          Left to pay: <strong>{{ remaining }}</strong>
          <template v-if="picked.length"> · so far: {{ picked.join(' + ') }}</template>
        </p>
        <div class="btns">
          <button v-for="c in [...curRound.coins].sort((x, y) => y - x)" :key="c" class="coin" :disabled="c > remaining" @click="pickCoin(c)">{{ c }}</button>
          <button v-if="picked.length" class="plain" @click="undoCoin">Undo</button>
        </div>
      </template>
      <div v-if="roundLog.length" class="table-wrap">
        <table>
          <thead><tr><th>pay</th><th>coins</th><th>you</th><th>fewest</th><th>biggest first</th></tr></thead>
          <tbody>
            <tr v-for="(l, i) in roundLog" :key="i">
              <td>{{ l.amount }}</td>
              <td>{{ l.coins.join(', ') }}</td>
              <td>{{ l.you.length }}</td>
              <td>{{ l.best.length }}</td>
              <td :class="{ bad: l.greedy.length > l.best.length }">{{ l.greedy.length }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </template>

    <!-- dp -->
    <template v-if="mode === 'dp'">
      <p class="status">Coins: {{ dpCoins.join(', ') }}. dp[a] = the fewest coins that make amount a.</p>
      <div class="row">
        <span
          v-for="(v, i) in dp"
          :key="i"
          class="cell"
          :class="{ cur: i === a && !finished, from: !finished && candidates.some((c) => a - c === i) }"
        >
          <small>{{ i }}</small>{{ v ?? '?' }}
        </span>
      </div>
      <p v-if="!finished" class="status">Fill dp[{{ a }}]. Which last coin gives the fewest? (The outlined cells are the ones you can build on.)</p>
    </template>

    <!-- merge -->
    <template v-if="mode === 'merge'">
      <svg :viewBox="`0 0 100 ${iv.length * 5 + 17}`" role="img" aria-label="Intervals on a timeline">
        <text x="1" y="3" class="lbl">merged</text>
        <template v-for="(m, i) in merged" :key="'m' + i">
          <rect :x="X(m[0])" y="4.5" :width="Math.max(0.8, X(m[1]) - X(m[0]))" height="3.2" rx="1" class="mbar" />
        </template>
        <text x="1" y="14" class="lbl">input, sorted by start</text>
        <g v-for="(v, i) in iv" :key="i" :class="{ seen: i < k, now: i === k && !finished }">
          <rect :x="X(v[0])" :y="16 + i * 5" :width="Math.max(0.8, X(v[1]) - X(v[0]))" height="3" rx="1" class="ibar" />
          <text :x="X(v[1]) + 1.2" :y="18.4 + i * 5" class="lbl">[{{ v[0] }}, {{ v[1] }}]</text>
        </g>
      </svg>
      <p class="status">
        Merged so far: <strong>{{ merged.map(([x, y]) => `[${x}, ${y}]`).join(', ') }}</strong>
        <template v-if="!finished"> · next: [{{ iv[k][0] }}, {{ iv[k][1] }}]</template>
      </p>
    </template>

    <!-- trie -->
    <template v-if="mode === 'trie'">
      <svg :viewBox="`0 0 ${TW} ${(layout.depth + 1) * 11 + 4}`" role="img" aria-label="Trie" class="trie">
        <template v-for="(nd, i) in nodes" :key="'e' + i">
          <line v-if="nd.parent !== null" :x1="tx(nd.parent)" :y1="ty(nd.parent)" :x2="tx(i)" :y2="ty(i)" class="edge" />
        </template>
        <g v-for="(nd, i) in nodes" :key="i" class="tn" :class="{ at: q < 0 && i === at, path: queryPath.includes(i), end: nd.end }">
          <circle v-if="nd.end" :cx="tx(i)" :cy="ty(i)" r="4.4" class="ring" />
          <circle :cx="tx(i)" :cy="ty(i)" r="3.4" />
          <text :x="tx(i)" :y="ty(i) + 1.2" class="name">{{ i === 0 ? '·' : nd.ch }}</text>
        </g>
      </svg>
      <p v-if="q < 0" class="status">
        Inserting <strong>"{{ words[w] }}"</strong>: next letter '<strong>{{ letter }}</strong>'
        <template v-if="w + 1 < words.length"> · then: {{ words.slice(w + 1).join(', ') }}</template>
      </p>
      <p v-else-if="!finished" class="status">Look up <strong>"{{ queries[q] }}"</strong>. Double rings mark the end of a word.</p>
    </template>

    <!-- amortized -->
    <template v-if="mode === 'amortized'">
      <div class="row">
        <span v-for="i in cap" :key="i" class="cell" :class="{ empty: i > size }"><small>{{ i - 1 }}</small>{{ i <= size ? '■' : '·' }}</span>
      </div>
      <p class="status">
        {{ size }} of {{ cap }} slots used · each append puts <strong>{{ charge }}</strong> in the bank · bank:
        <strong>{{ bank }}</strong>
      </p>
      <svg v-if="costs.length" :viewBox="`0 0 100 22`" role="img" aria-label="Cost of each append" class="bars">
        <line x1="2" :y1="20 - charge * 1.1" x2="98" :y2="20 - charge * 1.1" class="avg" />
        <text x="2" :y="19 - charge * 1.1" class="lbl">{{ charge }} per append</text>
        <rect
          v-for="(c, i) in costs"
          :key="i"
          :x="2 + i * (96 / (spec.n ?? 1))"
          :y="20 - Math.min(c, 17) * 1.1"
          :width="96 / (spec.n ?? 1) - 0.8"
          :height="Math.min(c, 17) * 1.1"
          class="bar"
          :class="{ spike: c > 1 }"
        />
      </svg>
      <p v-if="!finished" class="status">Append #{{ size + 1 }}: what does it cost?</p>
    </template>

    <!-- budget -->
    <template v-if="mode === 'budget' && curCase">
      <p class="status">
        Case {{ caseIdx + 1 }} of {{ spec.cases!.length }}: <strong>n ≤ {{ nFmt(curCase.n) }}</strong>
        <template v-if="curCase.text"> · {{ curCase.text }}</template>
      </p>
      <p class="status">Budget: about {{ steps(budgetLg) }} simple steps (one second of Python). Pick the slowest complexity that still fits.</p>
    </template>
    <p v-if="mode === 'budget' && caseLog.length && !finished" class="status">
      <template v-for="(x, i) in caseLog" :key="i">{{ i ? ' · ' : '' }}n ≤ {{ nFmt(x.n) }} → <strong>{{ x.label }}</strong></template>
    </p>

    <!-- limiter -->
    <template v-if="mode === 'limiter'">
      <svg viewBox="0 0 100 16" role="img" aria-label="Requests on a timeline" class="bars">
        <rect
          v-if="!finished"
          :x="Math.max(4, TL(times[reqIdx] - win))"
          y="2"
          :width="TL(times[reqIdx]) - Math.max(4, TL(times[reqIdx] - win))"
          height="7"
          class="window"
        />
        <line x1="4" y1="9" x2="94" y2="9" class="edge" />
        <g v-for="(t, i) in times" :key="i">
          <circle :cx="TL(t)" cy="9" r="1.3" class="req" :class="[verdicts[i], { now: i === reqIdx && !finished }]" />
          <text :x="TL(t)" y="14.5" class="lbl mid">{{ t }}</text>
        </g>
      </svg>
      <p class="status">
        Limit: {{ lim }} requests per {{ win }} seconds. Log of allowed requests:
        <span v-for="t in queue" :key="t" class="chip">{{ t }}</span>
        <em v-if="!queue.length">empty</em>
      </p>
      <p v-if="!finished" class="status">Request at <strong>t = {{ times[reqIdx] }}</strong>. Anything logged at or before {{ times[reqIdx] - win }} has expired.</p>
    </template>

    <p v-if="msg" class="msg" :class="{ ok: msg.ok }">{{ msg.text }}</p>
    <div v-if="choices.length" class="btns">
      <button v-for="c in choices" :key="c.key" @click="choose(c.key)">{{ c.label }}</button>
    </div>

    <div v-if="finished" class="done">
      <p><strong>Done.</strong> {{ result }} Mistakes: {{ mistakes }}.</p>
      <p v-if="spec.done" class="insight">{{ spec.done }}</p>
    </div>
    <button class="reset" @click="reset">{{ finished ? 'Play again' : 'Restart' }}</button>
  </div>
</template>

<style scoped>
.choice-play {
  margin: 1rem 0;
  padding: 1rem 0.75rem;
  border-radius: 14px;
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg-soft);
}
.how {
  margin: 0 0 0.5rem;
  font-size: 0.9rem;
  color: var(--vp-c-text-2);
}
.status {
  font-size: 0.85rem;
  color: var(--vp-c-text-2);
  margin: 0.4rem 0 0;
}
.row {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem;
  justify-content: center;
  margin: 0.5rem 0;
  font-family: var(--vp-font-family-mono);
}
.cell {
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  min-width: 1.75rem;
  padding: 0.15rem;
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  background: var(--vp-c-bg);
  font-weight: 700;
  font-size: 0.88rem;
}
.cell small {
  font-size: 0.65rem;
  font-weight: 400;
  color: var(--vp-c-text-3);
}
.cell.cur {
  border-color: var(--vp-c-warning-1);
  background: var(--vp-c-warning-soft);
}
.cell.from {
  border-color: var(--vp-c-brand-1);
  border-width: 2px;
}
svg {
  width: 100%;
  max-width: 520px;
  display: block;
  margin: 0.25rem auto;
}
.lbl {
  font-size: 2.6px;
  fill: var(--vp-c-text-2);
  font-family: var(--vp-font-family-mono);
}
.mbar {
  fill: var(--vp-c-success-1);
}
.ibar {
  fill: var(--vp-c-text-3);
  opacity: 0.45;
}
.seen .ibar {
  fill: var(--vp-c-brand-1);
  opacity: 0.6;
}
.now .ibar {
  fill: var(--vp-c-warning-1);
  opacity: 1;
}
.trie {
  max-width: 420px;
}
.edge {
  stroke: var(--vp-c-text-3);
  stroke-width: 0.5;
}
.tn circle {
  fill: var(--vp-c-bg);
  stroke: var(--vp-c-text-2);
  stroke-width: 0.5;
}
.tn .ring {
  fill: none;
  stroke: var(--vp-c-brand-1);
  stroke-width: 0.5;
}
.tn.at circle:not(.ring) {
  fill: var(--vp-c-bg);
  stroke: var(--vp-c-warning-1);
  stroke-width: 0.9;
}
.tn.path circle:not(.ring) {
  fill: var(--vp-c-bg);
  stroke: var(--vp-c-success-1);
  stroke-width: 0.9;
}
.name {
  font-size: 3.4px;
  font-weight: 700;
  text-anchor: middle;
  fill: var(--vp-c-text-1);
}
.table-wrap {
  overflow-x: auto;
  margin-top: 0.6rem;
}
table {
  margin: 0;
  font-size: 0.85rem;
}
td,
th {
  white-space: nowrap;
}
.cell.empty {
  color: var(--vp-c-text-3);
  border-style: dashed;
}
.bars {
  max-width: 520px;
}
.bar {
  fill: var(--vp-c-brand-1);
  opacity: 0.55;
}
.bar.spike {
  fill: var(--vp-c-warning-1);
  opacity: 1;
}
.avg {
  stroke: var(--vp-c-success-1);
  stroke-width: 0.4;
  stroke-dasharray: 1 1;
}
.lbl.end {
  text-anchor: end;
}
.lbl.mid {
  text-anchor: middle;
}
.window {
  fill: var(--vp-c-brand-soft);
}
.req {
  fill: var(--vp-c-bg);
  stroke: var(--vp-c-text-2);
  stroke-width: 0.4;
}
.req.ok {
  fill: var(--vp-c-success-1);
  stroke: none;
}
.req.no {
  fill: var(--vp-c-danger-1);
  stroke: none;
}
.req.now {
  stroke: var(--vp-c-warning-1);
  stroke-width: 0.8;
}
.chip {
  display: inline-block;
  margin: 0 0.15rem;
  padding: 0 0.4rem;
  border-radius: 6px;
  border: 1px solid var(--vp-c-brand-1);
  background: var(--vp-c-bg);
  font-family: var(--vp-font-family-mono);
}
td.bad {
  color: var(--vp-c-danger-1);
  font-weight: 700;
}
.msg {
  margin: 0.6rem 0 0;
  padding: 0.5rem 0.75rem;
  border-radius: 8px;
  font-size: 0.9rem;
  background: var(--vp-c-danger-soft);
}
.msg.ok {
  background: var(--vp-c-success-soft);
}
.btns {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-top: 0.6rem;
}
.btns button {
  border-color: var(--vp-c-brand-1);
}
.btns button.coin {
  min-width: 3rem;
  border-radius: 999px;
  font-family: var(--vp-font-family-mono);
}
.btns button:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}
.btns button.plain {
  border-color: var(--vp-c-divider);
}
button {
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  padding: 0.4rem 0.9rem;
  font-weight: 600;
  background: var(--vp-c-bg);
}
.done {
  margin-top: 0.75rem;
  padding: 0.75rem;
  border-radius: 10px;
  background: var(--vp-c-brand-soft);
}
.done p {
  margin: 0.25rem 0;
}
.insight {
  font-size: 0.9rem;
}
.reset {
  margin-top: 0.75rem;
}
</style>
