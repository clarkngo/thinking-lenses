<script setup lang="ts">
// Predict, then see: each round asks what will happen, then runs it.
// Used by AI and system design pages. Data: labs.<id> = { mode, rounds, intro?, done?, ... }
//   descent: { start, target?, rounds: [{ q, options, answer, explain, rates: [lr, ...] }] }
//            gradient descent on f(x) = x²; one rate draws its path, several give a table of steps
//   embed:   { axes: [x, y], items: [{ label, v: [x, y] }], rounds: [{ query, v, explain }] }
//            pick the item most similar to the query; the answer is computed by cosine similarity
//   queue:   { mu, rounds: [{ q, options, answer, explain, lambda, cap? }] }
//            one server, random arrivals (M/M/1, or M/M/1/cap), simulated on reveal
//   ring:    { keys: [h, ...], rounds: [{ q, options, answer, explain, scheme: mod | ring, before, after }] }
//            mod: before/after are server names, owner = names[h % n]
//            ring: before/after are [name, position 0–99], owner = next server clockwise
import { ref, computed, watch } from 'vue'
import { useData } from 'vitepress'

interface Round {
  q?: string
  options?: string[]
  answer?: number
  explain?: string
  rates?: number[]
  query?: string
  v?: [number, number]
  lambda?: number
  cap?: number
  scheme?: 'mod' | 'ring'
  before?: (string | [string, number])[]
  after?: (string | [string, number])[]
}
interface Spec {
  mode: 'descent' | 'embed' | 'queue' | 'ring'
  rounds: Round[]
  intro?: string
  done?: string
  start?: number
  target?: number
  axes?: [string, string]
  items?: { label: string; v: [number, number] }[]
  mu?: number
  keys?: number[]
}

const props = defineProps<{ id: string }>()
const { frontmatter } = useData()
const spec = computed<Spec | undefined>(() => frontmatter.value.labs?.[props.id])
const mode = computed(() => spec.value?.mode)

const i = ref(0)
const picked = ref<number | null>(null)
const score = ref(0)
const finished = ref(false)
const round = computed(() => spec.value?.rounds[i.value])

// ---------- embed: answers are computed, not typed ----------
const items = computed(() => spec.value?.items ?? [])
const cos = (a: number[], b: number[]) => (a[0] * b[0] + a[1] * b[1]) / (Math.hypot(a[0], a[1]) * Math.hypot(b[0], b[1]))
const dist = (a: number[], b: number[]) => Math.hypot(a[0] - b[0], a[1] - b[1])
const ranked = computed(() => {
  const r = round.value
  if (mode.value !== 'embed' || !r?.v) return []
  return items.value
    .map((it, k) => ({ k, label: it.label, c: cos(r.v!, it.v), d: dist(r.v!, it.v) }))
    .sort((a, b) => b.c - a.c)
})
const nearestByDistance = computed(() => [...ranked.value].sort((a, b) => a.d - b.d)[0])

const question = computed(() => {
  const r = round.value
  if (!r) return ''
  if (mode.value === 'embed') return `Which word is most similar to “${r.query}”?`
  return r.q ?? ''
})
const options = computed<string[]>(() => (mode.value === 'embed' ? items.value.map((it) => it.label) : round.value?.options ?? []))
const answer = computed(() => (mode.value === 'embed' ? ranked.value[0]?.k ?? 0 : round.value?.answer ?? 0))

function pick(k: number) {
  if (picked.value !== null) return
  picked.value = k
  if (k === answer.value) score.value++
  if (mode.value === 'queue') runQueue()
}
function next() {
  picked.value = null
  if (i.value + 1 >= (spec.value?.rounds.length ?? 0)) finished.value = true
  else i.value++
}
function reset() {
  i.value = 0
  picked.value = null
  score.value = 0
  finished.value = false
  qres.value = null
}
watch(() => props.id, reset)
const revealed = computed(() => picked.value !== null)

// ---------- descent on f(x) = x² ----------
const start = computed(() => spec.value?.start ?? 4)
const target = computed(() => spec.value?.target ?? 0.01)
function path(lr: number, n = 8) {
  const xs = [start.value]
  for (let s = 0; s < n; s++) xs.push(xs[s] - lr * 2 * xs[s])
  return xs
}
function stepsTo(lr: number) {
  let x = start.value
  for (let s = 1; s <= 200; s++) {
    x -= lr * 2 * x
    if (Math.abs(x) < target.value) return s
    if (Math.abs(x) > 1e6) return null
  }
  return null
}
const XMAX = 6
const DX = (x: number) => 50 + (Math.max(-XMAX, Math.min(XMAX, x)) / XMAX) * 44
const DY = (x: number) => 54 - (Math.min(XMAX * XMAX, x * x) / (XMAX * XMAX)) * 48
const parabola = computed(() => {
  const pts: string[] = []
  for (let x = -XMAX; x <= XMAX + 1e-9; x += 0.25) pts.push(`${DX(x).toFixed(2)},${DY(x).toFixed(2)}`)
  return pts.join(' ')
})
const oneRate = computed(() => (round.value?.rates?.length === 1 ? round.value.rates[0] : null))
const trail = computed(() => (oneRate.value !== null && revealed.value ? path(oneRate.value) : [start.value]))
const fmt = (x: number) => (Math.abs(x) < 0.001 && x !== 0 ? x.toExponential(0) : Number(x.toFixed(3)).toString())

// ---------- embed plot ----------
const E = (t: number) => 50 + (t / 1.2) * 44
const EY = (t: number) => 50 - (t / 1.2) * 44

// ---------- queue: one server, random arrivals ----------
function rng(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
interface QRes {
  samples: number[]
  W: number
  blocked: number
  inSystemAt60: number
  lastWait: number
}
const qres = ref<QRes | null>(null)
const mu = computed(() => spec.value?.mu ?? 10)
function simulate(lam: number, cap: number | undefined, horizon: number, seed: number) {
  const r = rng(seed)
  const exp = (rate: number) => -Math.log(1 - r()) / rate
  let t = 0
  let lastDep = 0
  const deps: number[] = [] // departures of accepted requests still in the system
  let head = 0
  const arr: number[] = []
  const dep: number[] = []
  let blocked = 0
  let total = 0
  let sumW = 0
  while (t < horizon) {
    t += exp(lam)
    if (t >= horizon) break
    total++
    while (head < deps.length && deps[head] <= t) head++
    if (cap !== undefined && deps.length - head >= cap) {
      blocked++
      continue
    }
    const d = Math.max(t, lastDep) + exp(mu.value)
    lastDep = d
    deps.push(d)
    arr.push(t)
    dep.push(d)
    sumW += d - t
  }
  return { arr, dep, blocked, total, W: sumW / Math.max(1, arr.length) }
}
function runQueue() {
  const r = round.value!
  const lam = r.lambda ?? 5
  const short = simulate(lam, r.cap, 60, 7 + i.value)
  const samples: number[] = []
  let a = 0
  let d = 0
  const deps = [...short.dep].sort((x, y) => x - y)
  for (let t = 0; t <= 60; t += 0.25) {
    while (a < short.arr.length && short.arr[a] <= t) a++
    while (d < deps.length && deps[d] <= t) d++
    samples.push(a - d)
  }
  const stable = lam < mu.value || r.cap !== undefined
  const long = stable ? simulate(lam, r.cap, 20000, 99 + i.value) : short
  qres.value = {
    samples,
    W: long.W,
    blocked: long.blocked / Math.max(1, long.total),
    inSystemAt60: samples[samples.length - 1],
    lastWait: short.dep.length ? short.dep[short.dep.length - 1] - short.arr[short.arr.length - 1] : 0
  }
}
const qmax = computed(() => Math.max(10, ...(qres.value?.samples ?? [0])))
const qline = computed(() =>
  (qres.value?.samples ?? []).map((n, k) => `${(4 + (k / 240) * 92).toFixed(2)},${(36 - (n / qmax.value) * 28).toFixed(2)}`).join(' ')
)
const theoryW = computed(() => {
  const r = round.value
  if (!r?.lambda) return null
  const lam = r.lambda
  if (r.cap === undefined) return lam < mu.value ? 1 / (mu.value - lam) : null
  const rho = lam / mu.value
  const p = Array.from({ length: r.cap + 1 }, (_, n) => rho ** n)
  const z = p.reduce((x, y) => x + y, 0)
  const L = p.reduce((s, x, n) => s + (n * x) / z, 0)
  const block = p[r.cap] / z
  return L / (lam * (1 - block))
})

// ---------- ring ----------
const COLORS: Record<string, string> = { A: '#6366f1', B: '#10b981', C: '#f59e0b', D: '#a855f7', E: '#06b6d4' }
const keys = computed(() => spec.value?.keys ?? [])
function owners(list: (string | [string, number])[] | undefined, scheme: string | undefined) {
  if (!list) return []
  if (scheme === 'mod') {
    const names = list as string[]
    return keys.value.map((h) => names[h % names.length])
  }
  const s = [...(list as [string, number][])].sort((a, b) => a[1] - b[1])
  return keys.value.map((h) => (s.find(([, p]) => h <= p) ?? s[0])[0])
}
const before = computed(() => owners(round.value?.before, round.value?.scheme))
const after = computed(() => owners(round.value?.after, round.value?.scheme))
const shownOwners = computed(() => (revealed.value ? after.value : before.value))
const moved = computed(() => keys.value.filter((_, k) => before.value[k] !== after.value[k]).length)
const shownServers = computed(() => (revealed.value ? round.value?.after : round.value?.before) ?? [])
const RP = (pos: number, rad: number) => {
  const a = (pos / 100) * 2 * Math.PI - Math.PI / 2
  return { x: 50 + rad * Math.cos(a), y: 50 + rad * Math.sin(a) }
}
const loads = computed(() => {
  const c: Record<string, number> = {}
  for (const o of shownOwners.value) c[o] = (c[o] ?? 0) + 1
  return Object.entries(c).sort()
})
const serverName = (s: string | [string, number]) => (typeof s === 'string' ? s : s[0])
</script>

<template>
  <div v-if="spec" class="lab-play">
    <p v-if="spec.intro" class="how">{{ spec.intro }}</p>
    <p class="status">Round {{ Math.min(i + 1, spec.rounds.length) }} of {{ spec.rounds.length }}</p>

    <!-- descent -->
    <template v-if="mode === 'descent' && round && !finished">
      <svg v-if="round.rates?.length === 1" viewBox="0 0 100 60" role="img" aria-label="Gradient descent on a parabola" class="plot">
        <polyline :points="parabola" class="curve" />
        <line x1="50" y1="54" x2="50" y2="56" class="axis" />
        <text x="50" y="59" class="lbl mid">0</text>
        <text :x="DX(start)" y="59" class="lbl mid">{{ start }}</text>
        <polyline v-if="trail.length > 1" :points="trail.map((x) => `${DX(x)},${DY(x)}`).join(' ')" class="path" />
        <g v-for="(x, k) in trail" :key="k">
          <circle :cx="DX(x)" :cy="DY(x)" :r="k === 0 ? 1.6 : 1.1" class="ball" :class="{ first: k === 0, off: Math.abs(x) > XMAX }" />
        </g>
        <text x="2" y="5" class="lbl">loss = x²</text>
      </svg>
      <p class="status">
        Start at x = {{ start }}. Each step: x ← x − rate × 2x (the slope of x² is 2x).
        <template v-if="oneRate !== null"> Rate: <strong>{{ oneRate }}</strong>.</template>
      </p>
      <p v-if="revealed && oneRate !== null" class="status mono">x: {{ trail.map(fmt).join(' → ') }}</p>
      <table v-if="revealed && round.rates && round.rates.length > 1" class="tbl">
        <thead>
          <tr><th>rate</th><th>steps to |x| &lt; {{ target }}</th></tr>
        </thead>
        <tbody>
          <tr v-for="lr in round.rates" :key="lr">
            <td>{{ lr }}</td>
            <td>{{ stepsTo(lr) ?? 'never' }}</td>
          </tr>
        </tbody>
      </table>
    </template>

    <!-- embed -->
    <template v-if="mode === 'embed' && round && !finished">
      <svg viewBox="0 0 100 100" role="img" aria-label="Word vectors" class="plot square">
        <line x1="6" y1="50" x2="94" y2="50" class="axis" />
        <line x1="50" y1="6" x2="50" y2="94" class="axis" />
        <text x="94" y="48" class="lbl end">{{ spec.axes?.[0] }} →</text>
        <text x="52" y="8" class="lbl">↑ {{ spec.axes?.[1] }}</text>
        <g v-for="(it, k) in items" :key="it.label" :class="{ best: revealed && k === answer, mine: revealed && k === picked && k !== answer }">
          <line x1="50" y1="50" :x2="E(it.v[0])" :y2="EY(it.v[1])" class="vec" />
          <circle :cx="E(it.v[0])" :cy="EY(it.v[1])" r="1.4" class="pt" />
          <text :x="E(it.v[0]) + (it.v[0] < 0 ? -2 : 2)" :y="EY(it.v[1]) + 1" class="lbl" :class="{ end: it.v[0] < 0 }">{{ it.label }}</text>
        </g>
        <line x1="50" y1="50" :x2="E(round.v![0])" :y2="EY(round.v![1])" class="qvec" />
        <circle :cx="E(round.v![0])" :cy="EY(round.v![1])" r="1.6" class="qpt" />
        <text :x="E(round.v![0]) + (round.v![0] < 0 ? 2.5 : -2.5)" :y="EY(round.v![1]) - 2.5" class="lbl q" :class="{ end: round.v![0] >= 0 }">{{ round.query }}</text>
      </svg>
      <table v-if="revealed" class="tbl">
        <thead>
          <tr><th>word</th><th>cosine</th><th>distance</th></tr>
        </thead>
        <tbody>
          <tr v-for="r in ranked" :key="r.label" :class="{ hi: r.k === answer }">
            <td>{{ r.label }}</td>
            <td>{{ r.c.toFixed(2) }}</td>
            <td>{{ r.d.toFixed(2) }}{{ r.k === nearestByDistance?.k ? ' (closest)' : '' }}</td>
          </tr>
        </tbody>
      </table>
    </template>

    <!-- queue -->
    <template v-if="mode === 'queue' && round && !finished">
      <p class="status">
        One server finishes <strong>{{ mu }}</strong> requests a second on average. Requests arrive at random, <strong>{{ round.lambda }}</strong> a
        second on average<template v-if="round.cap"> and at most <strong>{{ round.cap }}</strong> may be in the system: more are rejected</template>.
        The server is busy {{ Math.round(((round.lambda ?? 0) / mu) * 100) }}% of the time{{ (round.lambda ?? 0) > mu ? ' (it would need to be)' : '' }}.
      </p>
      <template v-if="revealed && qres">
        <svg viewBox="0 0 100 42" role="img" aria-label="Requests in the system over 60 seconds" class="plot">
          <line x1="4" y1="36" x2="96" y2="36" class="axis" />
          <polyline :points="qline" class="qline" />
          <text x="4" y="41" class="lbl">0 s</text>
          <text x="96" y="41" class="lbl end">60 s</text>
          <text x="5" y="3.5" class="lbl">requests in the system (peak {{ Math.max(...qres.samples) }})</text>
        </svg>
        <p class="status">
          <template v-if="theoryW !== null">
            Average time in the system: <strong>{{ qres.W.toFixed(2) }} s</strong> measured over a long run (theory:
            {{ theoryW.toFixed(2) }} s), against {{ (1 / mu).toFixed(2) }} s of actual work.
            <template v-if="round.cap"> Rejected: <strong>{{ (qres.blocked * 100).toFixed(1) }}%</strong>.</template>
          </template>
          <template v-else>
            After 60 s, <strong>{{ qres.inSystemAt60 }}</strong> requests are in the system and the latest arrival waits about
            <strong>{{ qres.lastWait.toFixed(1) }} s</strong>. There is no average: it keeps growing.
          </template>
        </p>
      </template>
    </template>

    <!-- ring -->
    <template v-if="mode === 'ring' && round && !finished">
      <svg viewBox="0 0 100 100" role="img" aria-label="Keys assigned to servers" class="plot square">
        <circle v-if="round.scheme === 'ring'" cx="50" cy="50" r="36" class="ringline" />
        <template v-if="round.scheme === 'ring'">
          <g v-for="s in shownServers as [string, number][]" :key="s[0]">
            <rect :x="RP(s[1], 36).x - 2.6" :y="RP(s[1], 36).y - 2.6" width="5.2" height="5.2" rx="1" :fill="COLORS[s[0]]" />
            <text :x="RP(s[1], 44).x" :y="RP(s[1], 44).y + 1.2" class="lbl mid big">{{ s[0] }}</text>
          </g>
        </template>
        <g v-for="(h, k) in keys" :key="h">
          <circle
            :cx="RP(h, round.scheme === 'ring' ? 28 : 30).x"
            :cy="RP(h, round.scheme === 'ring' ? 28 : 30).y"
            r="2.2"
            :fill="COLORS[shownOwners[k]]"
            class="key"
            :class="{ moved: revealed && before[k] !== after[k] }"
          />
          <text :x="RP(h, 21.5).x" :y="RP(h, 21.5).y + 1" class="lbl mid">{{ h }}</text>
        </g>
        <text v-if="round.scheme === 'mod'" x="50" y="51.5" class="lbl mid">server = key % {{ shownServers.length }}</text>
      </svg>
      <p class="status">
        <template v-if="round.scheme === 'ring'">Each key (dot, labelled with its hash 0–99) goes to the next server clockwise.</template>
        <template v-else>Each key goes to server number key % n.</template>
        Servers: {{ [...new Set(shownServers.map(serverName))].join(', ') }}. Keys per server:
        <template v-for="([s, n], k) in loads" :key="s">{{ k ? ', ' : '' }}<span :style="{ color: COLORS[s], fontWeight: 600 }">{{ s }}</span> {{ n }}</template>.
      </p>
      <p v-if="revealed" class="status"><strong>{{ moved }} of {{ keys.length }}</strong> keys changed server (ringed in red).</p>
    </template>

    <!-- shared: predict, then see -->
    <template v-if="!finished && round">
      <p class="question"><strong>{{ revealed ? '' : 'Predict: ' }}</strong>{{ question }}</p>
      <div class="btns">
        <button
          v-for="(o, k) in options"
          :key="k"
          :disabled="revealed && k !== picked && k !== answer"
          :class="{ right: revealed && k === answer, wrongpick: revealed && k === picked && k !== answer }"
          @click="pick(k)"
        >
          {{ o }}
        </button>
      </div>
      <p v-if="revealed" class="msg" :class="{ ok: picked === answer }">
        {{ picked === answer ? 'Right.' : 'Not quite: that was a useful guess to get wrong.' }} {{ round.explain }}
      </p>
      <button v-if="revealed" class="next" @click="next">{{ i + 1 >= spec.rounds.length ? 'Finish' : 'Next round' }}</button>
    </template>

    <div v-if="finished" class="done">
      <p><strong>Done.</strong> You predicted {{ score }} of {{ spec.rounds.length }} correctly.</p>
      <p v-if="spec.done">{{ spec.done }}</p>
    </div>
    <button class="reset" @click="reset">{{ finished ? 'Play again' : 'Restart' }}</button>
  </div>
</template>

<style scoped>
.lab-play {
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
.mono {
  font-family: var(--vp-font-family-mono);
  font-size: 0.78rem;
  word-break: break-word;
}
.question {
  margin: 0.75rem 0 0;
}
.plot {
  display: block;
  width: 100%;
  max-width: 520px;
  margin: 0.5rem auto 0;
}
.plot.square {
  max-width: 360px;
}
.lbl {
  font-size: 2.6px;
  fill: var(--vp-c-text-2);
  font-family: var(--vp-font-family-mono);
}
.lbl.end {
  text-anchor: end;
}
.lbl.mid {
  text-anchor: middle;
}
.lbl.big {
  font-size: 3.6px;
  font-weight: 700;
  fill: var(--vp-c-text-1);
}
.lbl.q {
  fill: var(--vp-c-brand-1);
  font-weight: 700;
}
.axis {
  stroke: var(--vp-c-divider);
  stroke-width: 0.3;
}
.curve {
  fill: none;
  stroke: var(--vp-c-text-3);
  stroke-width: 0.5;
}
.path {
  fill: none;
  stroke: var(--vp-c-warning-1);
  stroke-width: 0.35;
}
.ball {
  fill: var(--vp-c-warning-1);
}
.ball.first {
  fill: var(--vp-c-brand-1);
}
.ball.off {
  fill: var(--vp-c-danger-1);
}
.vec {
  stroke: var(--vp-c-text-3);
  stroke-width: 0.3;
}
.pt {
  fill: var(--vp-c-text-2);
}
.best .pt {
  fill: var(--vp-c-success-1);
}
.best .vec {
  stroke: var(--vp-c-success-1);
  stroke-width: 0.6;
}
.mine .pt {
  fill: var(--vp-c-danger-1);
}
.qvec {
  stroke: var(--vp-c-brand-1);
  stroke-width: 0.6;
  stroke-dasharray: 1.5 1;
}
.qpt {
  fill: var(--vp-c-brand-1);
}
.qline {
  fill: none;
  stroke: var(--vp-c-brand-1);
  stroke-width: 0.5;
}
.ringline {
  fill: none;
  stroke: var(--vp-c-divider);
  stroke-width: 0.6;
}
.key {
  stroke: var(--vp-c-bg);
  stroke-width: 0.4;
}
.key.moved {
  stroke: var(--vp-c-danger-1);
  stroke-width: 1;
}
.tbl {
  margin: 0.5rem 0 0;
  font-size: 0.82rem;
}
.tbl td,
.tbl th {
  padding: 0.2rem 0.6rem;
}
.tbl tr.hi td {
  font-weight: 700;
  color: var(--vp-c-success-1);
}
.msg {
  margin: 0.6rem 0 0;
  padding: 0.5rem 0.75rem;
  border-radius: 8px;
  font-size: 0.9rem;
  background: var(--vp-c-warning-soft);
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
  text-align: left;
}
.btns button:disabled {
  opacity: 0.35;
  cursor: default;
}
.btns button.right {
  border-color: var(--vp-c-success-1);
  background: var(--vp-c-success-soft);
}
.btns button.wrongpick {
  border-color: var(--vp-c-danger-1);
  background: var(--vp-c-danger-soft);
}
button {
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  padding: 0.4rem 0.9rem;
  font-weight: 600;
  background: var(--vp-c-bg);
}
.next {
  margin-top: 0.6rem;
  border-color: var(--vp-c-brand-1);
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
.reset {
  margin-top: 0.75rem;
}
</style>
