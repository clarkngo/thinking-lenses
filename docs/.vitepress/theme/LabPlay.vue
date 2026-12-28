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
//   loss:    { rounds: [{ q, options, answer, explain, values?, loss?: mse | mae, probs? }] }
//            values: the best single guess under that loss, and each point's share; probs: −ln p
//   backprop:{ x, w, b, y, rounds: [{ q, options, answer, explain, grads?: [node, ...] }] }
//            L = (w·x + b − y)²; forward values appear after round 1, listed gradients on reveal
//   fit:     { train: [[x, y]], valid: [[x, y]], rounds: [{ q, options, answer, explain, degree? | degrees? }] }
//            least-squares polynomial; one degree draws the curve, several give a table
//   bpe:     { corpus: { word: count }, rounds: [{ explain }] }  each round = one merge; options and answer computed
//   attention: { d?, tokens: [{ label, k: [x, y], v: [x, y] }], rounds: [{ q, options, answer, explain, query, qv, scale?, reverse? }] }
//   params:  { rounds: [{ q, options, answer, explain, configs: [{ name, layers, d, vocab, context? }] }] }
//   bigram:  { sentences: [...], rounds: [{ q, options, answer, explain, given? | chain? }] }  counts next words in the sentences
//   sample:  { context?, logits: { token: x }, rounds: [{ q, options, answer, explain, temps?: [t, ...], topP?, topK? }] }
//   window:  { rounds: [{ q, options, answer, explain, limit + parts: [{ label, tokens, pin? }] | kv: { layers, d, bytes, share? } + lengths }] }
//            parts over the limit are cut oldest first (unpinned only); kv gives cache memory per conversation length
//   lora:    { rounds: [{ q, options, answer, explain, configs: [{ name, layers, d, vocab, r?, mats?, bits? }] }] }
//            no r = full fine-tune (16 bytes per parameter); r = LoRA on `mats` d×d matrices per layer
//   text:    { rounds: [{ q, options, answer, explain, show, better? }] }  a prompt or trace; `better` revealed after
//   retrieve: { chunks: [{ label, v: [x, y] }], rounds: [{ q, options, answer, explain, query, v, k, relevant: [label] }] }
//   reliability: { rounds: [{ q, options, answer, explain, rows: [{ label, p, n, retries?, detect? }] }] }
//   evalci:  { rounds: [{ q, options, answer, explain, rows: [{ label, pass, n }], ref? }] }  Wilson 95% intervals
//   cost:    { rounds: [{ q, options, answer, explain, calls: [{ label, requests, tin, tout, pin, pout, cached?, pcache?, share?, tps?, ttft? }] }] }
//            prices per million tokens, requests per day; `share` rows also give a blended total
//   abstain: { bins: [{ conf, n, correct }], rounds: [{ q, options, answer, explain, threshold? | thresholds: [...], penalty? }] }
//   psi:     { rounds: [{ q, options, answer, explain, labels, baseline, current }] }  population stability index
//   calc:    { rounds: [{ q, options, answer, explain, lines?: [{ label, f, name?, unit?, given? }], samples?: [ms, ...] }] }
//            lines are JavaScript expressions evaluated in order; `name` lets later lines use the value;
//            `given` lines show before the reveal. `samples` shows mean and nearest-rank percentiles.
import { ref, computed, watch } from 'vue'
import { useData } from 'vitepress'
import { optionOrder } from './shuffle'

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
  values?: number[]
  loss?: 'mse' | 'mae'
  probs?: number[]
  grads?: string[]
  degree?: number
  degrees?: number[]
  qv?: [number, number]
  scale?: number
  reverse?: boolean
  configs?: { name: string; layers: number; d: number; vocab: number; context?: number; r?: number; mats?: number; bits?: number }[]
  given?: string
  chain?: string
  temps?: number[]
  topP?: number
  topK?: number
  limit?: number
  parts?: { label: string; tokens: number; pin?: boolean }[]
  kv?: { layers: number; d: number; bytes: number; share?: number }
  lengths?: number[]
  show?: string
  better?: string
  k?: number
  relevant?: string[]
  rows?: { label: string; p?: number; n: number; retries?: number; detect?: number; pass?: number }[]
  ref?: number
  calls?: { label: string; requests: number; tin: number; tout: number; pin: number; pout: number; cached?: number; pcache?: number; share?: number; tps?: number; ttft?: number }[]
  threshold?: number
  thresholds?: number[]
  penalty?: number
  labels?: string[]
  baseline?: number[]
  current?: number[]
  lines?: { label: string; f: string; name?: string; unit?: string; given?: boolean; digits?: number }[]
  samples?: number[]
}
interface Spec {
  mode: 'descent' | 'embed' | 'queue' | 'ring' | 'loss' | 'backprop' | 'fit' | 'bpe' | 'attention' | 'params' | 'bigram' | 'sample' | 'window' | 'lora' | 'text' | 'retrieve' | 'reliability' | 'evalci' | 'cost' | 'abstain' | 'psi' | 'calc'
  rounds: Round[]
  intro?: string
  done?: string
  start?: number
  target?: number
  axes?: [string, string]
  items?: { label: string; v: [number, number] }[]
  mu?: number
  keys?: number[]
  x?: number
  w?: number
  b?: number
  y?: number
  train?: [number, number][]
  valid?: [number, number][]
  corpus?: Record<string, number>
  d?: number
  tokens?: { label: string; k: [number, number]; v: [number, number] }[]
  sentences?: string[]
  context?: string
  logits?: Record<string, number>
  chunks?: { label: string; v: [number, number] }[]
  bins?: { conf: number; n: number; correct: number }[]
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
  if (mode.value === 'bpe') return `Merge ${i.value + 1}: which pair of adjacent tokens is the most frequent across the corpus?`
  return r.q ?? ''
})
// written options are shown in an order seeded by the question, so the answer isn't always first
const order = computed(() => optionOrder(question.value, round.value?.options?.length ?? 0))
const options = computed<string[]>(() =>
  mode.value === 'embed'
    ? items.value.map((it) => it.label)
    : mode.value === 'bpe'
      ? bpeChoices.value.map(([pair]) => pair.replace('\u0000', ' + '))
      : order.value.map((j) => round.value!.options![j])
)
const answer = computed(() =>
  mode.value === 'embed'
    ? ranked.value[0]?.k ?? 0
    : mode.value === 'bpe'
      ? bpeChoices.value.findIndex(([pair]) => pair === bpeTop.value)
      : order.value.indexOf(round.value?.answer ?? 0)
)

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

// ---------- bpe: byte-pair merges ----------
// state after k merges is recomputed from the corpus, so Restart needs no extra reset
type Seg = { word: string; count: number; toks: string[] }
function applyMerges(k: number): Seg[] {
  let segs: Seg[] = Object.entries(spec.value?.corpus ?? {}).map(([word, count]) => ({ word, count, toks: word.split('') }))
  for (let m = 0; m < k; m++) {
    const top = pairCounts(segs)[0]?.[0]
    if (!top) break
    const [a, b] = top.split('\u0000')
    segs = segs.map((sg) => {
      const t: string[] = []
      for (let j = 0; j < sg.toks.length; j++) {
        if (j + 1 < sg.toks.length && sg.toks[j] === a && sg.toks[j + 1] === b) {
          t.push(a + b)
          j++
        } else t.push(sg.toks[j])
      }
      return { ...sg, toks: t }
    })
  }
  return segs
}
function pairCounts(segs: Seg[]): [string, number][] {
  const c = new Map<string, number>()
  for (const sg of segs) for (let j = 0; j + 1 < sg.toks.length; j++) {
    const key = sg.toks[j] + '\u0000' + sg.toks[j + 1]
    c.set(key, (c.get(key) ?? 0) + sg.count)
  }
  return [...c.entries()].sort((x, y) => y[1] - x[1])
}
const bpeBefore = computed(() => (mode.value === 'bpe' ? applyMerges(i.value) : []))
const bpeAfter = computed(() => (mode.value === 'bpe' ? applyMerges(i.value + 1) : []))
const bpeTop = computed(() => pairCounts(bpeBefore.value)[0]?.[0] ?? '')
const bpeChoices = computed(() => [...pairCounts(bpeBefore.value).slice(0, 4)].sort((x, y) => x[0].localeCompare(y[0])))
const bpeShown = computed(() => (revealed.value ? bpeAfter.value : bpeBefore.value))
const tokenTotal = (segs: Seg[]) => segs.reduce((t, sg) => t + sg.toks.length * sg.count, 0)
const letterTotal = computed(() => Object.entries(spec.value?.corpus ?? {}).reduce((t, [w, c]) => t + w.length * c, 0))
const pairLabel = (key: string) => key.replace('\u0000', ' + ')

// ---------- attention: softmax(q·k / √d) ----------
const attRows = computed(() => {
  const r = round.value
  if (mode.value !== 'attention' || !r?.qv) return []
  const d = spec.value?.d ?? 2
  const toks = [...(spec.value?.tokens ?? [])]
  if (r.reverse) toks.reverse()
  const scores = toks.map((t) => ((r.qv![0] * t.k[0] + r.qv![1] * t.k[1]) / Math.sqrt(d)) * (r.scale ?? 1))
  const mx = Math.max(...scores)
  const ex = scores.map((x) => Math.exp(x - mx))
  const z = ex.reduce((a, b) => a + b, 0)
  return toks.map((t, k) => ({ ...t, s: scores[k], w: ex[k] / z }))
})
const attOut = computed(() => attRows.value.reduce((o, t) => [o[0] + t.w * t.v[0], o[1] + t.w * t.v[1]], [0, 0]))

// ---------- params: transformer parameter counts ----------
const fmtCount = (n: number) => (n >= 1e9 ? `${(n / 1e9).toFixed(1)}B` : n >= 1e6 ? `${(n / 1e6).toFixed(1)}M` : n.toLocaleString('en-US'))
const paramRows = computed(() => {
  const cs = round.value?.configs ?? []
  const rows: { label: string; vals: string[] }[] = [
    { label: 'embeddings (vocab × d)', vals: cs.map((c) => fmtCount(c.vocab * c.d)) },
    { label: 'attention, all layers (4d² each)', vals: cs.map((c) => fmtCount(4 * c.d * c.d * c.layers)) },
    { label: 'MLP, all layers (8d² each)', vals: cs.map((c) => fmtCount(8 * c.d * c.d * c.layers)) },
    { label: 'total', vals: cs.map((c) => fmtCount(c.vocab * c.d + 12 * c.d * c.d * c.layers)) }
  ]
  if (cs.some((c) => c.context)) rows.push({ label: 'attention scores per head per layer (n²)', vals: cs.map((c) => (c.context ? fmtCount(c.context * c.context) : '–')) })
  return rows
})

// ---------- bigram: next-word counts ----------
const bigrams = computed(() => {
  const m = new Map<string, Map<string, number>>()
  for (const sent of spec.value?.sentences ?? []) {
    const w = [...sent.split(' '), '(end)']
    for (let k = 0; k + 1 < w.length; k++) {
      const row = m.get(w[k]) ?? new Map<string, number>()
      row.set(w[k + 1], (row.get(w[k + 1]) ?? 0) + 1)
      m.set(w[k], row)
    }
  }
  return m
})
const nextRow = (w: string) => {
  const row = bigrams.value.get(w) ?? new Map<string, number>()
  const tot = [...row.values()].reduce((a, b) => a + b, 0)
  return [...row.entries()].sort((a, b) => b[1] - a[1]).map(([t, n]) => ({ t, n, tot, p: n / tot }))
}
const chainSteps = computed(() => {
  const w = round.value?.chain?.split(' ') ?? []
  const steps: { a: string; b: string; n: number; tot: number; p: number; run: number }[] = []
  let run = 1
  for (let k = 0; k + 1 < w.length; k++) {
    const row = nextRow(w[k])
    const hit = row.find((x) => x.t === w[k + 1])
    const tot = row[0]?.tot ?? 0
    const p = hit ? hit.p : 0
    run *= p
    steps.push({ a: w[k], b: w[k + 1], n: hit?.n ?? 0, tot, p, run })
  }
  return steps
})
const pct = (p: number) => (p === 0 ? '0%' : p < 0.001 ? '<0.1%' : p < 0.1 ? `${(p * 100).toFixed(1)}%` : `${Math.round(p * 100)}%`)

// ---------- sample: temperature, top-k, top-p ----------
function softmaxT(T: number, keep?: Set<string>) {
  const lg = Object.entries(spec.value?.logits ?? {})
  const ex = lg.map(([t, x]) => [t, keep && !keep.has(t) ? 0 : Math.exp(x / T)] as [string, number])
  const z = ex.reduce((a, [, e]) => a + e, 0)
  return new Map(ex.map(([t, e]) => [t, e / z]))
}
const sampleCols = computed(() => {
  const r = round.value
  if (mode.value !== 'sample' || !r) return []
  const cols: { head: string; p: Map<string, number> }[] = []
  for (const T of r.temps ?? (r.topP || r.topK ? [] : [1])) cols.push({ head: `T = ${T}`, p: softmaxT(T) })
  if (r.topP || r.topK) {
    const base = softmaxT(1)
    const order = [...base.entries()].sort((a, b) => b[1] - a[1])
    const keep = new Set<string>()
    let acc = 0
    for (const [t, p] of order) {
      if (r.topK ? keep.size >= r.topK : acc >= r.topP!) break
      keep.add(t)
      acc += p
    }
    cols.push({ head: 'T = 1', p: base })
    cols.push({ head: r.topK ? `top-k = ${r.topK}` : `top-p = ${r.topP}`, p: softmaxT(1, keep) })
  }
  return cols
})

// ---------- window: what fits, and KV cache memory ----------
const windowParts = computed(() => {
  const r = round.value
  if (mode.value !== 'window' || !r?.parts) return []
  const total = r.parts.reduce((a, x) => a + x.tokens, 0)
  let over = Math.max(0, total - (r.limit ?? total))
  return r.parts.map((x) => {
    let kept = x.tokens
    if (over > 0 && !x.pin) {
      const cut = Math.min(over, x.tokens)
      kept -= cut
      over -= cut
    }
    return { ...x, kept }
  })
})
const windowTotal = computed(() => round.value?.parts?.reduce((a, x) => a + x.tokens, 0) ?? 0)
const kvRows = computed(() => {
  const kv = round.value?.kv
  if (!kv) return []
  const per = 2 * kv.layers * kv.d * kv.bytes * (kv.share ?? 1)
  return (round.value?.lengths ?? []).map((n) => ({ n, per, bytes: per * n }))
})
const fmtBytes = (b: number) => (b >= 2 ** 30 ? `${+(b / 2 ** 30).toFixed(1)} GB` : b >= 2 ** 20 ? `${+(b / 2 ** 20).toFixed(1)} MB` : `${+(b / 2 ** 10).toFixed(0)} KB`)

// ---------- lora: trainable parameters and training memory ----------
const loraRows = computed(() => {
  const cs = round.value?.configs ?? []
  const info = cs.map((c) => {
    const total = 2 * c.vocab * c.d + 12 * c.d * c.d * c.layers
    const train = c.r ? c.layers * (c.mats ?? 2) * 2 * c.d * c.r : total
    const mem = c.r ? total * ((c.bits ?? 16) / 8) + 16 * train : 16 * total
    return { total, train, mem }
  })
  return [
    { label: 'parameters in the model', vals: info.map((x) => fmtCount(x.total)) },
    { label: 'parameters trained', vals: info.map((x) => fmtCount(x.train)) },
    { label: 'share trained', vals: info.map((x) => (x.train === x.total ? '100%' : `${((100 * x.train) / x.total).toFixed(2)}%`)) },
    { label: 'training memory, before activations', vals: info.map((x) => `${Math.round(x.mem / 1e9 * 10) / 10} GB`) }
  ]
})

// ---------- retrieve: top-k by cosine ----------
const cosOf = (a: [number, number], b: [number, number]) => (a[0] * b[0] + a[1] * b[1]) / (Math.hypot(...a) * Math.hypot(...b))
const retrieved = computed(() => {
  const r = round.value
  if (mode.value !== 'retrieve' || !r?.v) return []
  const rel = new Set(r.relevant ?? [])
  return (spec.value?.chunks ?? [])
    .map((c) => ({ ...c, s: cosOf(c.v, r.v!), rel: rel.has(c.label) }))
    .sort((a, b) => b.s - a.s)
    .map((c, k) => ({ ...c, rank: k + 1, got: k < (r.k ?? 3) }))
})
const retrievalStats = computed(() => {
  const got = retrieved.value.filter((c) => c.got)
  const hits = got.filter((c) => c.rel).length
  const rel = retrieved.value.filter((c) => c.rel).length
  return { hits, rel, k: got.length }
})

// ---------- reliability: steps that must all succeed ----------
const stepOk = (p: number, r = 0, d = 1) => {
  let s = 0
  for (let k = 0; k <= r; k++) s += ((1 - p) * d) ** k
  return p * s
}
const relRows = computed(() =>
  (mode.value === 'reliability' ? round.value?.rows ?? [] : []).map((x) => {
    const step = stepOk(x.p ?? 1, x.retries ?? 0, x.detect ?? 1)
    return { ...x, step, task: step ** x.n }
  })
)

// ---------- evalci: Wilson intervals ----------
function wilson(k: number, n: number) {
  const z = 1.96
  const p = k / n
  const den = 1 + (z * z) / n
  const c = (p + (z * z) / (2 * n)) / den
  const h = (z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n))) / den
  return [c - h, c + h]
}
function erfc(x: number) {
  // Abramowitz–Stegun 7.1.26, accurate to about 1e-7
  const t = 1 / (1 + 0.3275911 * x)
  const y = t * (0.254829592 + t * (-0.284496736 + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429))))
  return y * Math.exp(-x * x)
}
const ciRows = computed(() =>
  (mode.value === 'evalci' ? round.value?.rows ?? [] : []).map((x) => {
    const [lo, hi] = wilson(x.pass ?? 0, x.n)
    return { ...x, rate: (x.pass ?? 0) / x.n, lo, hi }
  })
)
const pValue = computed(() => {
  const rs = round.value?.rows ?? []
  if (mode.value !== 'evalci' || rs.length !== 2) return null
  const [a, b] = rs
  const pool = ((a.pass ?? 0) + (b.pass ?? 0)) / (a.n + b.n)
  const se = Math.sqrt(pool * (1 - pool) * (1 / a.n + 1 / b.n))
  const z = ((a.pass ?? 0) / a.n - (b.pass ?? 0) / b.n) / se
  return erfc(Math.abs(z) / Math.SQRT2)
})

// ---------- cost: dollars per request and per month ----------
const money = (x: number) =>
  x >= 1000 ? `$${Math.round(x).toLocaleString('en-US')}` : x >= 1 ? `$${x.toFixed(2)}` : `$${x.toFixed(4)}`
const costRows = computed(() =>
  (mode.value === 'cost' ? round.value?.calls ?? [] : []).map((c) => {
    const cached = c.cached ?? 0
    const inCost = ((c.tin - cached) * c.pin + cached * (c.pcache ?? c.pin)) / 1e6
    const outCost = (c.tout * c.pout) / 1e6
    const per = inCost + outCost
    return { ...c, inCost, outCost, per, month: per * c.requests * 30, latency: c.tps ? (c.ttft ?? 0) + c.tout / c.tps : null }
  })
)
const blend = computed(() => {
  const rs = costRows.value.filter((c) => c.share !== undefined)
  if (!rs.length) return null
  return rs.reduce((a, c) => a + (c.share ?? 0) * c.month, 0)
})

// ---------- abstain: answer only above a confidence threshold ----------
function answerAbove(t: number) {
  const bs = (spec.value?.bins ?? []).filter((b) => b.conf >= t)
  const n = bs.reduce((a, b) => a + b.n, 0)
  const correct = bs.reduce((a, b) => a + b.correct, 0)
  const total = (spec.value?.bins ?? []).reduce((a, b) => a + b.n, 0)
  const pen = round.value?.penalty
  return { t, n, correct, wrong: n - correct, skipped: total - n, total, score: pen === undefined ? null : correct - pen * (n - correct) }
}
const abstainOne = computed(() => (mode.value === 'abstain' && round.value && !round.value.thresholds ? answerAbove(round.value.threshold ?? 0) : null))
const abstainTable = computed(() => (mode.value === 'abstain' ? (round.value?.thresholds ?? []).map(answerAbove) : []))
const bestScore = computed(() => Math.max(...abstainTable.value.map((x) => x.score ?? -Infinity)))

// ---------- psi: how far a distribution moved ----------
const psiValue = computed(() => {
  const b = round.value?.baseline ?? []
  const c = round.value?.current ?? []
  return b.reduce((a, x, k) => a + (c[k] - x) * Math.log(c[k] / x), 0)
})
const psiBand = computed(() => (psiValue.value < 0.1 ? 'stable (under 0.1)' : psiValue.value < 0.25 ? 'moderate shift (0.1–0.25): investigate' : 'major shift (over 0.25): act'))

// ---------- calc: a chain of named estimates ----------
const calcLines = computed(() => {
  const ls = mode.value === 'calc' ? round.value?.lines ?? [] : []
  const names: string[] = []
  const vals: number[] = []
  return ls.map((l) => {
    let v = NaN
    try {
      v = Number(new Function(...names, `return (${l.f})`)(...vals))
    } catch {
      v = NaN
    }
    if (l.name) {
      names.push(l.name)
      vals.push(v)
    }
    return { ...l, v }
  })
})
const sig = (x: number, digits?: number) =>
  !isFinite(x) ? '?' : Math.abs(x) >= 1 ? x.toLocaleString('en-US', { maximumSignificantDigits: digits ?? 3 }) : x.toLocaleString('en-US', { maximumSignificantDigits: digits ?? 4 })
const sampleStats = computed(() => {
  const xs = [...(round.value?.samples ?? [])].sort((a, b) => a - b)
  if (!xs.length) return null
  const at = (p: number) => xs[Math.ceil(p * xs.length) - 1]
  return { xs, mean: xs.reduce((a, b) => a + b, 0) / xs.length, p50: at(0.5), p95: at(0.95), p99: at(0.99), max: xs[xs.length - 1] }
})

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

// ---------- loss: one guess for every point ----------
const vals = computed(() => round.value?.values ?? [])
const bestGuess = computed(() => {
  const v = [...vals.value].sort((a, b) => a - b)
  if (!v.length) return 0
  if (round.value?.loss === 'mae') return v.length % 2 ? v[(v.length - 1) / 2] : (v[v.length / 2 - 1] + v[v.length / 2]) / 2
  return v.reduce((a, b) => a + b, 0) / v.length
})
const penalty = (v: number) => (round.value?.loss === 'mae' ? Math.abs(v - bestGuess.value) : (v - bestGuess.value) ** 2)
const penaltyTotal = computed(() => vals.value.reduce((t, v) => t + penalty(v), 0))
const vmax = computed(() => Math.max(1, ...vals.value) * 1.08)
const VX = (v: number) => 4 + (v / vmax.value) * 92
const stackY = (k: number) => 14 - vals.value.slice(0, k).filter((u) => u === vals.value[k]).length * 3.2
const r2 = (x: number) => Number(x.toFixed(2)).toString()

// ---------- backprop: L = (w·x + b − y)² ----------
const bp = computed(() => {
  const x = spec.value?.x ?? 2
  const w = spec.value?.w ?? 3
  const b = spec.value?.b ?? 1
  const y = spec.value?.y ?? 10
  const z = w * x
  const pv = z + b
  const e = pv - y
  const L = e * e
  const ge = 2 * e
  return {
    val: { x, w, b, y, z, p: pv, e, L } as Record<string, number>,
    grad: { L: 1, e: ge, p: ge, b: ge, y: -ge, z: ge, w: ge * x, x: ge * w } as Record<string, number>
  }
})
const shownGrads = computed(() => {
  const set = new Set<string>()
  const rs = spec.value?.rounds ?? []
  rs.forEach((r, k) => {
    if (k < i.value || (k === i.value && revealed.value) || finished.value) (r.grads ?? []).forEach((g) => set.add(g))
  })
  return set
})
const showForward = computed(() => i.value > 0 || revealed.value || finished.value)
const BPN: { id: string; x: number; y: number; label: string; op?: boolean; top?: boolean }[] = [
  { id: 'x', x: 12, y: 18, label: 'x' },
  { id: 'w', x: 12, y: 50, label: 'w' },
  { id: 'z', x: 30, y: 34, label: '×', op: true },
  { id: 'b', x: 40, y: 15, label: 'b', top: true },
  { id: 'p', x: 49, y: 34, label: '+', op: true },
  { id: 'y', x: 60, y: 15, label: 'y', top: true },
  { id: 'e', x: 68, y: 34, label: '−', op: true },
  { id: 'L', x: 88, y: 34, label: '²', op: true }
]
const sgn = (n: number) => (n < 0 ? `−${-n}` : `${n}`)
const BPE: [string, string][] = [['x', 'z'], ['w', 'z'], ['z', 'p'], ['b', 'p'], ['p', 'e'], ['y', 'e'], ['e', 'L']]
const bpNode = (id: string) => BPN.find((n) => n.id === id)!

// ---------- fit: least-squares polynomial (modified Gram–Schmidt QR) ----------
function polyfit(pts: [number, number][], d: number): number[] {
  const n = pts.length
  const m = d + 1
  const Q = pts.map(([x]) => Array.from({ length: m }, (_, j) => x ** j))
  const R = Array.from({ length: m }, () => new Array(m).fill(0))
  for (let j = 0; j < m; j++) {
    for (let k = 0; k < j; k++) {
      let r = 0
      for (let t = 0; t < n; t++) r += Q[t][k] * Q[t][j]
      R[k][j] = r
      for (let t = 0; t < n; t++) Q[t][j] -= r * Q[t][k]
    }
    let nr = 0
    for (let t = 0; t < n; t++) nr += Q[t][j] ** 2
    nr = Math.sqrt(nr)
    R[j][j] = nr
    for (let t = 0; t < n; t++) Q[t][j] /= nr
  }
  const qty = Array.from({ length: m }, (_, j) => pts.reduce((s, [, y], t) => s + Q[t][j] * y, 0))
  const c = new Array(m).fill(0)
  for (let j = m - 1; j >= 0; j--) {
    let v = qty[j]
    for (let k = j + 1; k < m; k++) v -= R[j][k] * c[k]
    c[j] = v / R[j][j]
  }
  return c
}
const peval = (c: number[], x: number) => c.reduce((s, a, j) => s + a * x ** j, 0)
const mse = (c: number[], pts: [number, number][]) => pts.reduce((s, [x, y]) => s + (peval(c, x) - y) ** 2, 0) / pts.length
const trainPts = computed(() => spec.value?.train ?? [])
const validPts = computed(() => spec.value?.valid ?? [])
const fitRow = (d: number) => {
  const c = polyfit(trainPts.value, d)
  return { d, c, tr: mse(c, trainPts.value), va: mse(c, validPts.value) }
}
const fitOne = computed(() => (round.value?.degree !== undefined ? fitRow(round.value.degree) : null))
const fitTable = computed(() => (round.value?.degrees ?? []).map(fitRow))
const bestVa = computed(() => Math.min(...fitTable.value.map((r) => r.va)))
const FX = (x: number) => 50 + x * 45
const FY = (y: number) => 27 - (Math.max(-2.2, Math.min(2.2, y)) / 2.2) * 23
const curve = computed(() => {
  if (!fitOne.value) return ''
  const pts: string[] = []
  for (let x = -1; x <= 1.0001; x += 0.01) pts.push(`${FX(x).toFixed(2)},${FY(peval(fitOne.value.c, x)).toFixed(2)}`)
  return pts.join(' ')
})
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

    <!-- loss -->
    <template v-if="mode === 'loss' && round && !finished">
      <template v-if="round.values">
        <svg viewBox="0 0 100 24" role="img" aria-label="Values on a number line" class="plot">
          <line x1="4" y1="17" x2="96" y2="17" class="axis" />
          <circle v-for="(v, k) in vals" :key="k" :cx="VX(v)" :cy="stackY(k)" r="1.4" class="pt" />
          <text v-for="t in [0, Math.round(vmax / 2), Math.floor(vmax)]" :key="t" :x="VX(t)" y="21.5" class="lbl mid">{{ t }}</text>
          <template v-if="revealed">
            <line :x1="VX(bestGuess)" y1="3" :x2="VX(bestGuess)" y2="17" class="guess" />
            <text :x="VX(bestGuess)" y="2.6" class="lbl mid q">best guess {{ r2(bestGuess) }}</text>
          </template>
        </svg>
        <p class="status">Values: {{ vals.join(', ') }}. Loss: <strong>{{ round.loss === 'mae' ? 'absolute error |guess − value|' : 'squared error (guess − value)²' }}</strong>, added up over all values.</p>
        <table v-if="revealed" class="tbl">
          <thead>
            <tr><th>value</th><th>penalty</th><th>share of total</th></tr>
          </thead>
          <tbody>
            <tr v-for="(v, k) in vals" :key="k" :class="{ hi: penalty(v) / penaltyTotal > 0.5 }">
              <td>{{ v }}</td>
              <td>{{ r2(penalty(v)) }}</td>
              <td>{{ Math.round((penalty(v) / penaltyTotal) * 100) }}%</td>
            </tr>
          </tbody>
        </table>
      </template>
      <table v-if="round.probs && revealed" class="tbl">
        <thead>
          <tr><th>probability given to the right answer</th><th>loss −ln p</th></tr>
        </thead>
        <tbody>
          <tr v-for="pr in round.probs" :key="pr">
            <td>{{ pr }}</td>
            <td>{{ (-Math.log(pr)).toFixed(2) }}</td>
          </tr>
        </tbody>
      </table>
    </template>

    <!-- backprop -->
    <template v-if="mode === 'backprop' && round && !finished">
      <svg viewBox="0 0 100 62" role="img" aria-label="Computation graph" class="plot">
        <line
          v-for="([a, c], k) in BPE"
          :key="k"
          :x1="bpNode(a).x"
          :y1="bpNode(a).y"
          :x2="bpNode(c).x"
          :y2="bpNode(c).y"
          class="edge"
        />
        <g v-for="n in BPN" :key="n.id">
          <circle :cx="n.x" :cy="n.y" r="4" :class="n.op ? 'opnode' : 'innode'" />
          <text :x="n.x" :y="n.y + 1.3" class="lbl mid big">{{ n.label }}</text>
          <text v-if="!n.op || showForward" :x="n.x" :y="n.top ? n.y - 10 : n.op ? n.y + 7.5 : n.y - 5.5" class="lbl mid">{{ n.id }} = {{ sgn(bp.val[n.id]) }}</text>
          <text v-if="shownGrads.has(n.id)" :x="n.x" :y="n.top ? n.y - 6 : n.op ? n.y + 11.5 : n.y + 8" class="lbl mid grad">∂L/∂{{ n.id }}={{ sgn(bp.grad[n.id]) }}</text>
        </g>
      </svg>
      <p class="status">L = (w·x + b − y)²: the squared error of a one-weight model. Values above each node, gradients (in orange) below.</p>
    </template>

    <!-- fit -->
    <template v-if="mode === 'fit' && round && !finished">
      <svg v-if="round.degree !== undefined" viewBox="0 0 100 58" role="img" aria-label="Polynomial fit" class="plot">
        <line x1="5" y1="27" x2="95" y2="27" class="axis" />
        <polyline v-if="revealed" :points="curve" class="fitcurve" />
        <circle v-for="([x, y], k) in trainPts" :key="'t' + k" :cx="FX(x)" :cy="FY(y)" r="1.3" class="trainpt" />
        <circle v-for="([x, y], k) in validPts" :key="'v' + k" :cx="FX(x)" :cy="FY(y)" r="1.3" class="validpt" />
        <text x="50" y="57" class="lbl mid">● training (fitted)   ○ validation (held out)</text>
      </svg>
      <p v-if="round.degree !== undefined" class="status">
        Fit a polynomial of degree <strong>{{ round.degree }}</strong> to the 10 filled points by least squares.
        <template v-if="revealed && fitOne">
          Training error <strong>{{ fitOne.tr.toFixed(3) }}</strong> · validation error <strong>{{ fitOne.va.toFixed(3) }}</strong> (mean squared).
        </template>
      </p>
      <table v-if="revealed && fitTable.length" class="tbl">
        <thead>
          <tr><th>degree</th><th>training error</th><th>validation error</th></tr>
        </thead>
        <tbody>
          <tr v-for="r in fitTable" :key="r.d" :class="{ hi: r.va === bestVa }">
            <td>{{ r.d }}</td>
            <td>{{ r.tr.toFixed(3) }}</td>
            <td>{{ r.va.toFixed(3) }}</td>
          </tr>
        </tbody>
      </table>
    </template>

    <!-- bpe -->
    <template v-if="mode === 'bpe' && round && !finished">
      <div class="segs">
        <div v-for="sg in bpeShown" :key="sg.word" class="seg">
          <span v-for="(t, k) in sg.toks" :key="k" class="tok" :class="{ fresh: revealed && t === bpeTop.replace('\u0000', '') }">{{ t }}</span>
          <small>× {{ sg.count }}</small>
        </div>
      </div>
      <p class="status">
        {{ letterTotal }} letters → <strong>{{ tokenTotal(bpeShown) }}</strong> tokens{{ revealed ? ` after merging ${pairLabel(bpeTop)}` : '' }}.
        Each word's count says how often it appears in the corpus.
      </p>
      <table v-if="revealed" class="tbl">
        <thead>
          <tr><th>pair</th><th>times it appears</th></tr>
        </thead>
        <tbody>
          <tr v-for="[pair, n] in pairCounts(bpeBefore).slice(0, 5)" :key="pair" :class="{ hi: pair === bpeTop }">
            <td>{{ pairLabel(pair) }}</td>
            <td>{{ n }}</td>
          </tr>
        </tbody>
      </table>
    </template>

    <!-- attention -->
    <template v-if="mode === 'attention' && round && !finished">
      <p class="status">
        Query from <strong>“{{ round.query }}”</strong>: q = ({{ round.qv?.join(', ') }}). Each word offers a key k and a value v.
        Score = q·k ÷ √{{ spec.d ?? 2 }}<template v-if="round.scale && round.scale !== 1">, then × {{ round.scale }}</template>; weights = softmax of the scores.
      </p>
      <table class="tbl">
        <thead>
          <tr><th>word</th><th>key k</th><th>value v</th><th v-if="revealed">score</th><th v-if="revealed">weight</th></tr>
        </thead>
        <tbody>
          <tr v-for="t in attRows" :key="t.label" :class="{ hi: revealed && t.w === Math.max(...attRows.map((x) => x.w)) }">
            <td>{{ t.label }}</td>
            <td>({{ t.k.join(', ') }})</td>
            <td>({{ t.v.join(', ') }})</td>
            <td v-if="revealed">{{ t.s.toFixed(2) }}</td>
            <td v-if="revealed">
              <span class="wbar" :style="{ width: Math.max(2, t.w * 90) + 'px' }" /> {{ t.w.toFixed(2) }}
            </td>
          </tr>
        </tbody>
      </table>
      <p v-if="revealed" class="status">
        Output for “{{ round.query }}” = Σ weight × value = <strong>({{ attOut.map((x) => x.toFixed(2)).join(', ') }})</strong>.
      </p>
    </template>

    <!-- params -->
    <template v-if="mode === 'params' && round && !finished">
      <table class="tbl">
        <thead>
          <tr>
            <th />
            <th v-for="c in round.configs" :key="c.name">{{ c.name }}</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>layers · width d · vocab{{ round.configs?.some((c) => c.context) ? ' · context' : '' }}</td>
            <td v-for="c in round.configs" :key="c.name">
              {{ c.layers }} · {{ c.d.toLocaleString('en-US') }} · {{ c.vocab.toLocaleString('en-US') }}{{ c.context ? ' · ' + c.context.toLocaleString('en-US') : '' }}
            </td>
          </tr>
          <template v-if="revealed">
            <tr v-for="r in paramRows" :key="r.label" :class="{ hi: r.label === 'total' }">
              <td>{{ r.label }}</td>
              <td v-for="(v, k) in r.vals" :key="k">{{ v }}</td>
            </tr>
          </template>
        </tbody>
      </table>
    </template>

    <!-- bigram -->
    <template v-if="mode === 'bigram' && round && !finished">
      <div class="corpus">
        <div v-for="sent in spec.sentences" :key="sent">{{ sent }}</div>
      </div>
      <p v-if="round.given" class="status">After <strong>“{{ round.given }}”</strong>, which word comes next, and how likely is each?</p>
      <p v-if="round.chain" class="status">How likely is the whole sequence <strong>“{{ round.chain }}”</strong>, one word at a time?</p>
      <table v-if="revealed && round.given" class="tbl">
        <thead>
          <tr><th>next word</th><th>count</th><th>probability</th></tr>
        </thead>
        <tbody>
          <tr v-for="(x, k) in nextRow(round.given)" :key="x.t" :class="{ hi: k === 0 }">
            <td>{{ x.t }}</td>
            <td>{{ x.n }} / {{ x.tot }}</td>
            <td><span class="wbar" :style="{ width: Math.max(2, x.p * 90) + 'px' }" /> {{ pct(x.p) }}</td>
          </tr>
        </tbody>
      </table>
      <table v-if="revealed && round.chain" class="tbl">
        <thead>
          <tr><th>step</th><th>count</th><th>p</th><th>running product</th></tr>
        </thead>
        <tbody>
          <tr v-for="(x, k) in chainSteps" :key="k" :class="{ bad: x.p === 0 }">
            <td>{{ x.a }} → {{ x.b }}</td>
            <td>{{ x.n }} / {{ x.tot }}</td>
            <td>{{ pct(x.p) }}</td>
            <td>{{ pct(x.run) }}</td>
          </tr>
        </tbody>
      </table>
    </template>

    <!-- sample -->
    <template v-if="mode === 'sample' && round && !finished">
      <p v-if="spec.context" class="status">Context: <strong>“{{ spec.context }} …”</strong> The model's raw scores (logits) for the next token:</p>
      <table class="tbl">
        <thead>
          <tr>
            <th>token</th>
            <th>logit</th>
            <template v-if="revealed"><th v-for="c in sampleCols" :key="c.head">{{ c.head }}</th></template>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(x, t) in spec.logits" :key="t">
            <td>{{ t }}</td>
            <td>{{ x }}</td>
            <template v-if="revealed">
              <td v-for="c in sampleCols" :key="c.head">
                <span class="wbar" :style="{ width: ((c.p.get(String(t)) ?? 0) > 0 ? Math.max(2, (c.p.get(String(t)) ?? 0) * 70) : 0) + 'px' }" /> {{ pct(c.p.get(String(t)) ?? 0) }}
              </td>
            </template>
          </tr>
        </tbody>
      </table>
    </template>

    <!-- window -->
    <template v-if="mode === 'window' && round && !finished">
      <template v-if="round.parts">
        <p class="status">
          Context window: <strong>{{ round.limit?.toLocaleString('en-US') }}</strong> tokens. This request needs
          <strong>{{ windowTotal.toLocaleString('en-US') }}</strong>. Pinned parts are never cut; the rest are cut oldest first.
        </p>
        <table class="tbl">
          <thead>
            <tr><th>part (oldest first)</th><th>tokens</th><th v-if="revealed">kept</th></tr>
          </thead>
          <tbody>
            <tr v-for="x in windowParts" :key="x.label" :class="{ bad: revealed && x.kept < x.tokens }">
              <td>{{ x.label }}{{ x.pin ? ' 📌' : '' }}</td>
              <td>{{ x.tokens.toLocaleString('en-US') }}</td>
              <td v-if="revealed">{{ x.kept === x.tokens ? 'all' : x.kept === 0 ? 'none' : x.kept.toLocaleString('en-US') + ' (the end)' }}</td>
            </tr>
          </tbody>
        </table>
      </template>
      <template v-if="round.kv">
        <p class="status">
          KV cache: for every token, every layer stores a key and a value of width d. Per token = 2 × {{ round.kv.layers }} layers ×
          {{ round.kv.d.toLocaleString('en-US') }} × {{ round.kv.bytes }} bytes{{ round.kv.share ? ` × ${round.kv.share}` : '' }}.
        </p>
        <table v-if="revealed" class="tbl">
          <thead>
            <tr><th>conversation length</th><th>per token</th><th>KV cache</th></tr>
          </thead>
          <tbody>
            <tr v-for="x in kvRows" :key="x.n">
              <td>{{ x.n.toLocaleString('en-US') }} tokens</td>
              <td>{{ fmtBytes(x.per) }}</td>
              <td>{{ fmtBytes(x.bytes) }}</td>
            </tr>
          </tbody>
        </table>
      </template>
    </template>

    <!-- lora -->
    <template v-if="mode === 'lora' && round && !finished">
      <table class="tbl">
        <thead>
          <tr>
            <th />
            <th v-for="c in round.configs" :key="c.name">{{ c.name }}</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>method</td>
            <td v-for="c in round.configs" :key="c.name">
              {{ c.r ? `LoRA, rank ${c.r}, ${c.mats ?? 2} matrices per layer` : 'full fine-tune' }}{{ c.bits && c.bits < 16 ? `, ${c.bits}-bit base` : '' }}
            </td>
          </tr>
          <template v-if="revealed">
            <tr v-for="r in loraRows" :key="r.label" :class="{ hi: r.label.startsWith('training') }">
              <td>{{ r.label }}</td>
              <td v-for="(v, k) in r.vals" :key="k">{{ v }}</td>
            </tr>
          </template>
        </tbody>
      </table>
    </template>

    <!-- text -->
    <template v-if="mode === 'text' && round && !finished">
      <pre class="snippet">{{ round.show }}</pre>
      <template v-if="revealed && round.better">
        <p class="status"><strong>A better version:</strong></p>
        <pre class="snippet better">{{ round.better }}</pre>
      </template>
    </template>

    <!-- retrieve -->
    <template v-if="mode === 'retrieve' && round && !finished">
      <p class="status">
        Question: <strong>“{{ round.query }}”</strong>. The retriever returns the <strong>{{ round.k }}</strong> chunks whose embeddings are closest
        (cosine) to the question's; only those reach the model.
      </p>
      <table v-if="!revealed" class="tbl">
        <thead>
          <tr><th>chunks in the knowledge base</th></tr>
        </thead>
        <tbody>
          <tr v-for="c in spec.chunks" :key="c.label"><td>{{ c.label }}</td></tr>
        </tbody>
      </table>
      <template v-else>
        <table class="tbl">
          <thead>
            <tr><th>rank</th><th>chunk</th><th>cosine</th><th>retrieved</th><th>answers it?</th></tr>
          </thead>
          <tbody>
            <tr v-for="c in retrieved" :key="c.label" :class="{ hi: c.got && c.rel, bad: c.rel && !c.got }">
              <td>{{ c.rank }}</td>
              <td>{{ c.label }}</td>
              <td>{{ c.s.toFixed(2) }}</td>
              <td>{{ c.got ? '✓' : '' }}</td>
              <td>{{ c.rel ? 'yes' : '' }}</td>
            </tr>
          </tbody>
        </table>
        <p class="status">
          Recall@{{ retrievalStats.k }}: <strong>{{ retrievalStats.hits }} of {{ retrievalStats.rel }}</strong> relevant chunks retrieved ·
          precision: <strong>{{ retrievalStats.hits }} of {{ retrievalStats.k }}</strong> retrieved chunks relevant.
        </p>
      </template>
    </template>

    <!-- reliability -->
    <template v-if="mode === 'reliability' && round && !finished">
      <table class="tbl">
        <thead>
          <tr>
            <th>setup</th><th>one step works</th><th>steps</th><th>retries</th>
            <th v-if="revealed">step succeeds</th><th v-if="revealed">whole task succeeds</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="x in relRows" :key="x.label">
            <td>{{ x.label }}</td>
            <td>{{ pct(x.p ?? 1) }}</td>
            <td>{{ x.n }}</td>
            <td>{{ x.retries ? `${x.retries}${x.detect !== undefined && x.detect < 1 ? `, catches ${pct(x.detect)} of failures` : ''}` : '–' }}</td>
            <td v-if="revealed">{{ (x.step * 100).toFixed(2) }}%</td>
            <td v-if="revealed"><span class="wbar" :style="{ width: Math.max(2, x.task * 90) + 'px' }" /> <strong>{{ (x.task * 100).toFixed(1) }}%</strong></td>
          </tr>
        </tbody>
      </table>
    </template>

    <!-- evalci -->
    <template v-if="mode === 'evalci' && round && !finished">
      <table class="tbl">
        <thead>
          <tr><th /><th>passed</th><th>rate</th><th v-if="revealed">95% interval</th><th v-if="revealed" class="cicol">0% ─ 100%</th></tr>
        </thead>
        <tbody>
          <tr v-for="x in ciRows" :key="x.label">
            <td>{{ x.label }}</td>
            <td>{{ x.pass }} / {{ x.n }}</td>
            <td>{{ pct(x.rate) }}</td>
            <td v-if="revealed">{{ pct(x.lo) }} – {{ pct(x.hi) }}</td>
            <td v-if="revealed" class="cicol">
              <svg viewBox="0 0 100 10" class="ci">
                <line x1="0" y1="5" x2="100" y2="5" class="ciaxis" />
                <line v-if="round.ref !== undefined" :x1="round.ref * 100" y1="0" :x2="round.ref * 100" y2="10" class="ciref" />
                <line :x1="x.lo * 100" y1="5" :x2="x.hi * 100" y2="5" class="ciband" />
                <circle :cx="x.rate * 100" cy="5" r="2" class="cidot" />
              </svg>
            </td>
          </tr>
        </tbody>
      </table>
      <p v-if="revealed && pValue !== null" class="status">
        Chance of a gap at least this big if the two were really equally good (two-proportion test): <strong>p ≈ {{ pValue < 0.001 ? '< 0.001' : pValue.toFixed(pValue < 0.01 ? 3 : 2) }}</strong>.
      </p>
      <p v-if="revealed && round.ref !== undefined" class="status">
        The dashed line marks {{ pct(round.ref) }}: it is <strong>{{ ciRows.every((x) => x.lo > (round.ref ?? 0) || x.hi < (round.ref ?? 0)) ? 'outside' : 'inside' }}</strong> the interval.
      </p>
    </template>

    <!-- cost -->
    <template v-if="mode === 'cost' && round && !finished">
      <table class="tbl">
        <thead>
          <tr>
            <th>setup</th><th>requests / day</th><th>tokens in → out</th><th>$ per M in / out</th>
            <template v-if="revealed">
              <th>input $ / request</th><th>output $ / request</th><th>per month</th>
              <th v-if="costRows.some((c) => c.latency !== null)">time to answer</th>
            </template>
          </tr>
        </thead>
        <tbody>
          <tr v-for="c in costRows" :key="c.label">
            <td>{{ c.label }}{{ c.share !== undefined ? ` (${Math.round(c.share * 100)}% of traffic)` : '' }}</td>
            <td>{{ c.requests.toLocaleString('en-US') }}</td>
            <td>{{ c.tin.toLocaleString('en-US') }}{{ c.cached ? ` (${c.cached.toLocaleString('en-US')} cached)` : '' }} → {{ c.tout.toLocaleString('en-US') }}</td>
            <td>{{ c.pin }} / {{ c.pout }}{{ c.cached ? ` · cached ${c.pcache}` : '' }}</td>
            <template v-if="revealed">
              <td>{{ money(c.inCost) }}</td>
              <td>{{ money(c.outCost) }}</td>
              <td><strong>{{ money(c.month) }}</strong></td>
              <td v-if="costRows.some((x) => x.latency !== null)">{{ c.latency !== null ? `${c.latency.toFixed(1)} s` : '' }}</td>
            </template>
          </tr>
          <tr v-if="revealed && blend !== null" class="hi">
            <td>blended</td><td /><td /><td /><td /><td />
            <td><strong>{{ money(blend) }}</strong></td>
          </tr>
        </tbody>
      </table>
    </template>

    <!-- abstain -->
    <template v-if="mode === 'abstain' && round && !finished">
      <table class="tbl">
        <thead>
          <tr><th>model's confidence</th><th>questions</th><th v-if="revealed">actually right</th><th v-if="revealed && abstainOne">answered?</th></tr>
        </thead>
        <tbody>
          <tr v-for="b in spec.bins" :key="b.conf" :class="{ bad: revealed && abstainOne && b.conf < (round.threshold ?? 0) }">
            <td>{{ pct(b.conf) }}</td>
            <td>{{ b.n }}</td>
            <td v-if="revealed">{{ b.correct }} ({{ pct(b.correct / b.n) }})</td>
            <td v-if="revealed && abstainOne">{{ b.conf >= (round.threshold ?? 0) ? 'answers' : '“not sure”' }}</td>
          </tr>
        </tbody>
      </table>
      <p v-if="revealed && abstainOne" class="status">
        Answering when confidence ≥ {{ pct(round.threshold ?? 0) }}: <strong>{{ abstainOne.n }}</strong> answered
        ({{ pct(abstainOne.correct / abstainOne.n) }} right), <strong>{{ abstainOne.wrong }}</strong> wrong answers,
        {{ abstainOne.skipped }} “not sure”.
      </p>
      <table v-if="revealed && abstainTable.length" class="tbl">
        <thead>
          <tr><th>answer if confidence ≥</th><th>answered</th><th>right</th><th>wrong</th><th>score (+1 right, {{ round.penalty ? '−' + round.penalty : '0' }} wrong, 0 skip)</th></tr>
        </thead>
        <tbody>
          <tr v-for="x in abstainTable" :key="x.t" :class="{ hi: x.score === bestScore }">
            <td>{{ x.t === 0 ? 'always answer' : pct(x.t) }}</td>
            <td>{{ x.n }}</td>
            <td>{{ x.correct }}</td>
            <td>{{ x.wrong }}</td>
            <td>{{ x.score }}</td>
          </tr>
        </tbody>
      </table>
    </template>

    <!-- psi -->
    <template v-if="mode === 'psi' && round && !finished">
      <table class="tbl">
        <thead>
          <tr><th /><th>launch month</th><th>this week</th></tr>
        </thead>
        <tbody>
          <tr v-for="(l, k) in round.labels" :key="l">
            <td>{{ l }}</td>
            <td><span class="wbar base" :style="{ width: Math.max(2, (round.baseline?.[k] ?? 0) * 120) + 'px' }" /> {{ pct(round.baseline?.[k] ?? 0) }}</td>
            <td><span class="wbar" :style="{ width: Math.max(2, (round.current?.[k] ?? 0) * 120) + 'px' }" /> {{ pct(round.current?.[k] ?? 0) }}</td>
          </tr>
        </tbody>
      </table>
      <p v-if="revealed" class="status">
        PSI = Σ (this week − launch) × ln(this week ÷ launch) = <strong>{{ psiValue.toFixed(psiValue < 0.01 ? 4 : 2) }}</strong>: {{ psiBand }}.
      </p>
    </template>

    <!-- calc -->
    <template v-if="mode === 'calc' && round && !finished">
      <pre v-if="round.show" class="snippet">{{ round.show }}</pre>
      <table v-if="calcLines.length" class="tbl">
        <tbody>
          <tr v-for="(l, k) in calcLines" :key="k" :class="{ hi: revealed && k === calcLines.length - 1 }">
            <td>{{ l.label }}</td>
            <td v-if="l.given || revealed" class="mono">{{ l.f.replace(/\*\*/g, '^').replace(/\*/g, '×').replace(/Math\./g, '') }}</td>
            <td v-else />
            <td><strong v-if="l.given || revealed">{{ sig(l.v, l.digits) }}{{ l.unit ? ' ' + l.unit : '' }}</strong><span v-else>?</span></td>
          </tr>
        </tbody>
      </table>
      <template v-if="sampleStats">
        <svg viewBox="0 0 100 14" class="plot strip" role="img" aria-label="Request latencies">
          <line x1="2" y1="9" x2="98" y2="9" class="ciaxis" />
          <circle v-for="(x, k) in sampleStats.xs" :key="k" :cx="2 + (96 * x) / sampleStats.max" :cy="9 - (k % 3) * 2" r="1.1" class="cidot" />
          <text x="2" y="13.8" class="lbl">0 ms</text>
          <text x="98" y="13.8" class="lbl end">{{ sampleStats.max }} ms</text>
        </svg>
        <p class="status">{{ sampleStats.xs.length }} requests, sorted: {{ sampleStats.xs.join(', ') }} ms.</p>
        <table v-if="revealed" class="tbl">
          <thead>
            <tr><th>mean</th><th>p50 (median)</th><th>p95</th><th>p99</th></tr>
          </thead>
          <tbody>
            <tr>
              <td>{{ sampleStats.mean.toFixed(0) }} ms</td>
              <td>{{ sampleStats.p50 }} ms</td>
              <td>{{ sampleStats.p95 }} ms</td>
              <td>{{ sampleStats.p99 }} ms</td>
            </tr>
          </tbody>
        </table>
      </template>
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
.guess {
  stroke: var(--vp-c-brand-1);
  stroke-width: 0.6;
  stroke-dasharray: 1 0.8;
}
.edge {
  stroke: var(--vp-c-text-3);
  stroke-width: 0.4;
}
.opnode {
  fill: var(--vp-c-brand-soft);
  stroke: var(--vp-c-brand-1);
  stroke-width: 0.4;
}
.innode {
  fill: var(--vp-c-bg);
  stroke: var(--vp-c-text-2);
  stroke-width: 0.4;
}
.lbl.grad {
  fill: var(--vp-c-warning-1);
  font-weight: 700;
}
.fitcurve {
  fill: none;
  stroke: var(--vp-c-brand-1);
  stroke-width: 0.5;
}
.trainpt {
  fill: var(--vp-c-text-1);
}
.validpt {
  fill: var(--vp-c-bg);
  stroke: var(--vp-c-warning-1);
  stroke-width: 0.45;
}
.wbar.base {
  background: var(--vp-c-text-3);
}
.snippet {
  margin: 0.5rem 0;
  padding: 0.6rem 0.8rem;
  border-radius: 8px;
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg);
  font-family: var(--vp-font-family-mono);
  font-size: 0.8rem;
  line-height: 1.5;
  white-space: pre-wrap;
}
.snippet.better {
  border-color: var(--vp-c-success-1);
}
.cicol {
  width: 140px;
}
.ci {
  width: 130px;
  height: 12px;
  display: block;
}
.ciaxis {
  stroke: var(--vp-c-divider);
  stroke-width: 1;
}
.ciband {
  stroke: var(--vp-c-brand-1);
  stroke-width: 3;
  stroke-linecap: round;
}
.cidot {
  fill: var(--vp-c-text-1);
}
.ciref {
  stroke: var(--vp-c-danger-1);
  stroke-width: 0.8;
  stroke-dasharray: 1.5 1;
}
.corpus {
  margin: 0.5rem 0;
  padding: 0.5rem 0.75rem;
  border-radius: 8px;
  background: var(--vp-c-bg);
  font-family: var(--vp-font-family-mono);
  font-size: 0.85rem;
}
.tbl tr.bad td {
  color: var(--vp-c-danger-1);
}
.segs {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem 1rem;
  margin: 0.5rem 0;
}
.seg {
  display: flex;
  align-items: center;
  gap: 2px;
  font-family: var(--vp-font-family-mono);
}
.seg small {
  margin-left: 0.3rem;
  color: var(--vp-c-text-3);
}
.tok {
  padding: 0.05rem 0.3rem;
  border-radius: 5px;
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg);
}
.tok.fresh {
  border-color: var(--vp-c-success-1);
  background: var(--vp-c-success-soft);
  font-weight: 700;
}
.wbar {
  display: inline-block;
  height: 0.6rem;
  border-radius: 3px;
  background: var(--vp-c-brand-1);
  vertical-align: middle;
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
