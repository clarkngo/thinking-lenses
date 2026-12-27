<script setup lang="ts">
// Play a graph algorithm by hand: you pick the next node, the game checks the rule.
// Data lives in frontmatter: graphs.<id> = { mode, start?, nodes: {A: [x, y]}, edges: [[A, B, w?]], intro?, done? }
// Modes: bfs (layer by layer), dfs (deepest first), topo (only nodes with no unfinished prerequisites),
// dijkstra (smallest tentative distance), unionfind (does each new edge merge two groups?).
import { ref, computed, watch } from 'vue'
import { useData } from 'vitepress'

type Mode = 'bfs' | 'dfs' | 'topo' | 'dijkstra' | 'unionfind'
interface G {
  mode: Mode
  start?: string
  nodes: Record<string, [number, number]>
  edges: [string, string, number?][]
  intro?: string
  done?: string
}

const props = defineProps<{ id: string }>()
const { frontmatter } = useData()
const g = computed<G | undefined>(() => frontmatter.value.graphs?.[props.id])
const mode = computed(() => g.value?.mode ?? 'bfs')
const directed = computed(() => mode.value === 'topo')
const weighted = computed(() => mode.value === 'dijkstra')
const names = computed(() => Object.keys(g.value?.nodes ?? {}))

const adj = computed(() => {
  const a: Record<string, { to: string; w: number }[]> = {}
  for (const n of names.value) a[n] = []
  for (const [u, v, w = 1] of g.value?.edges ?? []) {
    a[u].push({ to: v, w })
    if (!directed.value) a[v].push({ to: u, w })
  }
  for (const n of names.value) a[n].sort((x, y) => x.to.localeCompare(y.to))
  return a
})

// BFS distances from start: used to check layer order and to know what is reachable
const hops = computed(() => {
  const d: Record<string, number> = {}
  const s = g.value?.start
  if (!s) return d
  d[s] = 0
  const q = [s]
  while (q.length) {
    const u = q.shift()!
    for (const { to } of adj.value[u]) if (!(to in d)) (d[to] = d[u] + 1), q.push(to)
  }
  return d
})

// ---- game state ----
const order = ref<string[]>([]) // nodes visited / done / finalized, in order
const parent = ref<Record<string, string>>({}) // tree edges for bfs/dfs/dijkstra
const stack = ref<string[]>([]) // dfs path
const dist = ref<Record<string, number>>({}) // dijkstra tentative distances
const ufParent = ref<Record<string, string>>({})
const step = ref(0) // unionfind: which edge
const edgeFate = ref<Record<number, 'merge' | 'cycle'>>({})
const mistakes = ref(0)
const streak = ref(0)
const msg = ref<{ text: string; ok: boolean } | null>(null)
const finished = ref(false)
const stuck = ref<string[]>([])

function reset() {
  order.value = []
  parent.value = {}
  stack.value = []
  dist.value = {}
  ufParent.value = Object.fromEntries(names.value.map((n) => [n, n]))
  step.value = 0
  edgeFate.value = {}
  mistakes.value = 0
  streak.value = 0
  msg.value = null
  finished.value = false
  stuck.value = []
  const s = g.value?.start
  if (s && mode.value !== 'topo' && mode.value !== 'unionfind') {
    order.value = [s]
    if (mode.value === 'dfs') stack.value = [s]
    if (mode.value === 'dijkstra') {
      dist.value = { [s]: 0 }
      relax(s)
    }
  }
  checkDone()
}

const seen = (n: string) => order.value.includes(n)

// remaining prerequisites per node (topo)
const waitingOn = (n: string) =>
  (g.value?.edges ?? []).filter(([u, v]) => v === n && !seen(u)).map(([u]) => u)

function dfsTop(): string | undefined {
  // backtrack past nodes with nothing left to explore
  while (stack.value.length) {
    const top = stack.value[stack.value.length - 1]
    if (adj.value[top].some(({ to }) => !seen(to))) return top
    stack.value.pop()
  }
}

function relax(u: string) {
  for (const { to, w } of adj.value[u]) {
    if (seen(to)) continue
    const nd = dist.value[u] + w
    if (!(to in dist.value) || nd < dist.value[to]) {
      dist.value = { ...dist.value, [to]: nd }
      parent.value = { ...parent.value, [to]: u }
    }
  }
}

const valid = computed<string[]>(() => {
  if (finished.value) return []
  const left = names.value.filter((n) => !seen(n))
  switch (mode.value) {
    case 'bfs': {
      const reach = left.filter((n) => n in hops.value)
      const m = Math.min(...reach.map((n) => hops.value[n]))
      return reach.filter((n) => hops.value[n] === m)
    }
    case 'dfs': {
      const top = [...stack.value].reverse().find((t) => adj.value[t].some(({ to }) => !seen(to)))
      return top ? adj.value[top].filter(({ to }) => !seen(to)).map(({ to }) => to) : []
    }
    case 'topo':
      return left.filter((n) => !waitingOn(n).length)
    case 'dijkstra': {
      const known = left.filter((n) => n in dist.value)
      const m = Math.min(...known.map((n) => dist.value[n]))
      return known.filter((n) => dist.value[n] === m)
    }
    default:
      return []
  }
})

function checkDone() {
  if (mode.value === 'unionfind') {
    finished.value = step.value >= (g.value?.edges.length ?? 0)
    return
  }
  if (!valid.value.length) {
    finished.value = true
    if (mode.value === 'topo') stuck.value = names.value.filter((n) => !seen(n))
    if (stuck.value.length) msg.value = null
  }
}

function wrong(text: string) {
  mistakes.value++
  streak.value++
  msg.value = { text, ok: false }
}

function pick(n: string) {
  if (finished.value || mode.value === 'unionfind') return
  if (seen(n)) {
    msg.value = { text: `${n} is already ${mode.value === 'dijkstra' ? 'settled' : mode.value === 'topo' ? 'done' : 'visited'}.`, ok: false }
    return
  }
  if (!valid.value.includes(n)) {
    const s = g.value?.start
    switch (mode.value) {
      case 'bfs':
        if (!(n in hops.value)) return wrong(`No path leads from ${s} to ${n}. BFS from ${s} will never reach it.`)
        return wrong(
          `${n} is ${hops.value[n]} steps from ${s}, but nodes ${hops.value[valid.value[0]]} step${hops.value[valid.value[0]] > 1 ? 's' : ''} away are still waiting. BFS finishes a whole layer before starting the next.`
        )
      case 'dfs': {
        const top = valid.value.length ? [...stack.value].reverse().find((t) => adj.value[t].some(({ to }) => !seen(to))) : ''
        return wrong(`DFS keeps going deeper from the most recent node, ${top}. Pick one of its unvisited neighbours.`)
      }
      case 'topo':
        return wrong(`${n} still waits on ${waitingOn(n).join(', ')}. Only a node with no unfinished prerequisites can go next.`)
      case 'dijkstra':
        if (!(n in dist.value)) return wrong(`No route to ${n} is known yet. Settle the towns next to it first.`)
        return wrong(
          `${n}'s best known distance is ${dist.value[n]}, but ${valid.value.join(' / ')} is at ${dist.value[valid.value[0]]}. Only the smallest known distance is safe to settle.`
        )
    }
  }
  // correct move
  streak.value = 0
  const m = mode.value
  if (m === 'bfs') {
    const p = [...order.value].find((v) => adj.value[v].some(({ to }) => to === n) && hops.value[v] === hops.value[n] - 1)
    if (p) parent.value = { ...parent.value, [n]: p }
    msg.value = { text: `${n}: ${hops.value[n]} step${hops.value[n] > 1 ? 's' : ''} from ${g.value?.start}.`, ok: true }
  } else if (m === 'dfs') {
    const top = [...stack.value].reverse().find((t) => adj.value[t].some(({ to }) => to === n))!
    while (stack.value[stack.value.length - 1] !== top) stack.value.pop()
    parent.value = { ...parent.value, [n]: top }
    stack.value.push(n)
    msg.value = { text: `Deeper: ${stack.value.join(' → ')}`, ok: true }
  } else if (m === 'topo') {
    msg.value = { text: `${n} done. Everything that waited only on ${n} is now free.`, ok: true }
  } else if (m === 'dijkstra') {
    msg.value = { text: `${n} is settled at ${dist.value[n]}. Its neighbours' distances update.`, ok: true }
  }
  order.value = [...order.value, n]
  if (m === 'dfs') dfsTop()
  if (m === 'dijkstra') relax(n)
  checkDone()
}

// ---- union-find ----
function find(x: string): string {
  while (ufParent.value[x] !== x) x = ufParent.value[x]
  return x
}
const groups = computed(() => new Set(names.value.map(find)).size)
const curEdge = computed(() => g.value?.edges[step.value])
function answer(guess: 'merge' | 'cycle') {
  const e = curEdge.value
  if (!e || finished.value) return
  const [a, b] = e
  const ra = find(a)
  const rb = find(b)
  const truth = ra === rb ? 'cycle' : 'merge'
  if (guess !== truth) {
    mistakes.value++
    msg.value = {
      text:
        truth === 'cycle'
          ? `${a} and ${b} are already in the same group (root ${ra}). This edge adds no new connection: it closes a loop.`
          : `${a} is in group ${ra} and ${b} is in group ${rb}: different groups. This edge joins them.`,
      ok: false
    }
  } else {
    msg.value = {
      text: truth === 'cycle' ? `Right: ${a} and ${b} were already connected. Redundant edge.` : `Right: two groups become one.`,
      ok: true
    }
  }
  if (truth === 'merge') ufParent.value = { ...ufParent.value, [rb]: ra }
  edgeFate.value = { ...edgeFate.value, [step.value]: truth }
  step.value++
  checkDone()
}

// start (and restart when the page's graph changes), now that everything above is defined
watch(g, reset, { immediate: true })

// ---- drawing ----
const R = 4.6
const height = computed(() => Math.max(...Object.values(g.value?.nodes ?? { a: [0, 40] }).map(([, y]) => y)) + 8)
const HUES = [265, 160, 25, 200, 330, 95, 50, 0]
const groupHue = computed(() => {
  const roots = [...new Set(names.value.map(find))]
  return (n: string) => HUES[roots.indexOf(find(n)) % HUES.length]
})
function line(u: string, v: string) {
  const [x1, y1] = g.value!.nodes[u]
  const [x2, y2] = g.value!.nodes[v]
  const len = Math.hypot(x2 - x1, y2 - y1) || 1
  const ux = (x2 - x1) / len
  const uy = (y2 - y1) / len
  const end = directed.value ? R + 1.4 : R
  return { x1: x1 + ux * R, y1: y1 + uy * R, x2: x2 - ux * end, y2: y2 - uy * end, mx: (x1 + x2) / 2, my: (y1 + y2) / 2 }
}
const isTree = (u: string, v: string) => parent.value[v] === u || parent.value[u] === v
function edgeClass(i: number, u: string, v: string) {
  if (mode.value === 'unionfind') {
    if (i === step.value && !finished.value) return 'current'
    return edgeFate.value[i] ?? 'pending'
  }
  if (mode.value === 'topo') return seen(u) ? 'used' : ''
  if (mode.value === 'dijkstra') return seen(u) && seen(v) && isTree(u, v) ? 'tree' : ''
  return isTree(u, v) && seen(u) && seen(v) ? 'tree' : ''
}
function nodeLabel(n: string): string | undefined {
  if (mode.value === 'bfs' && seen(n)) return String(hops.value[n])
  if (mode.value === 'dijkstra') return n in dist.value ? String(dist.value[n]) : '∞'
  if (mode.value === 'topo' && !seen(n)) return String(waitingOn(n).length)
}
const showValid = computed(() => streak.value >= 2)

const STATUS: Record<Mode, string> = {
  bfs: 'Visited',
  dfs: 'Visited',
  topo: 'Order',
  dijkstra: 'Settled',
  unionfind: ''
}
const HOW: Record<Mode, string> = {
  bfs: 'Tap the nodes in the order BFS visits them. The number above a node is its distance in steps.',
  dfs: 'Tap the nodes in the order DFS visits them. When a node has nothing new left, DFS backs up on its own.',
  topo: 'Tap tasks in an order that respects every arrow. The number on a node is how many prerequisites it still waits on.',
  dijkstra: 'Tap the node to settle next. Numbers above nodes are the best distances known so far.',
  unionfind: 'Edges arrive one at a time. For each one, decide: does it join two separate groups, or are its ends already connected?'
}
</script>

<template>
  <div v-if="g" class="gp">
    <p class="how">{{ g.intro ?? HOW[mode] }}</p>

    <svg :viewBox="`0 0 100 ${height}`" role="img" :aria-label="`Graph for ${mode}`">
      <defs>
        <marker :id="`arrow-${id}`" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
          <path d="M 0 0 L 10 5 L 0 10 z" class="arrowhead" />
        </marker>
      </defs>
      <g v-for="(e, i) in g.edges" :key="'e' + i" :class="['edge', edgeClass(i, e[0], e[1])]">
        <line
          v-bind="line(e[0], e[1])"
          :marker-end="directed ? `url(#arrow-${id})` : undefined"
        />
        <template v-if="weighted">
          <rect :x="line(e[0], e[1]).mx - 2.6" :y="line(e[0], e[1]).my - 2.4" width="5.2" height="4.6" rx="1" class="wbg" />
          <text :x="line(e[0], e[1]).mx" :y="line(e[0], e[1]).my + 1.2" class="w">{{ e[2] }}</text>
        </template>
      </g>
      <g
        v-for="n in names"
        :key="n"
        class="node"
        :class="{
          seen: seen(n),
          start: n === g.start,
          hint: showValid && valid.includes(n),
          top: mode === 'dfs' && stack[stack.length - 1] === n && !finished,
          stuck: stuck.includes(n),
          clickable: mode !== 'unionfind',
          grouped: mode === 'unionfind'
        }"
        :style="mode === 'unionfind' ? { '--h': groupHue(n) } : undefined"
        @click="pick(n)"
      >
        <circle :cx="g.nodes[n][0]" :cy="g.nodes[n][1]" :r="R" />
        <text :x="g.nodes[n][0]" :y="g.nodes[n][1] + 1.3" class="name">{{ n }}</text>
        <text v-if="nodeLabel(n)" :x="g.nodes[n][0]" :y="g.nodes[n][1] - R - 1.3" class="badge">{{ nodeLabel(n) }}</text>
      </g>
    </svg>

    <div v-if="mode === 'unionfind'" class="uf">
      <p v-if="curEdge && !finished" class="edge-q">
        Edge {{ step + 1 }} of {{ g.edges.length }}: <strong>{{ curEdge[0] }} – {{ curEdge[1] }}</strong> · groups now: {{ groups }}
      </p>
      <div v-if="!finished" class="btns">
        <button @click="answer('merge')">Joins two groups</button>
        <button @click="answer('cycle')">Already connected</button>
      </div>
    </div>

    <p v-if="msg" class="msg" :class="{ ok: msg.ok }">{{ msg.text }}</p>

    <p v-if="mode !== 'unionfind'" class="status">
      {{ STATUS[mode] }}: <strong>{{ order.join(' → ') || '—' }}</strong>
      <template v-if="mode === 'dfs' && stack.length && !finished"> · Path now: {{ stack.join(' → ') }}</template>
    </p>

    <div v-if="finished" class="done">
      <p v-if="stuck.length">
        <strong>Stuck.</strong> {{ stuck.join(', ') }} are all still waiting, and none of them can go next. Somewhere among them is
        a cycle, so no valid order exists. That is how topological sort detects a cycle: it runs out of nodes with zero
        prerequisites before every node is placed.
      </p>
      <p v-else-if="mode === 'unionfind'">
        <strong>Done: {{ groups }} group{{ groups > 1 ? 's' : '' }}</strong> with {{ mistakes }} mistake{{ mistakes === 1 ? '' : 's' }}.
      </p>
      <p v-else>
        <strong>Done</strong> with {{ mistakes }} mistake{{ mistakes === 1 ? '' : 's' }}.
        <template v-if="mode === 'bfs' && names.some((n) => !(n in hops))">
          {{ names.filter((n) => !(n in hops)).join(', ') }} never got visited: no path leads there from {{ g.start }}.
        </template>
      </p>
      <p v-if="g.done" class="insight">{{ g.done }}</p>
    </div>
    <button class="reset" @click="reset">{{ finished ? 'Play again' : 'Restart' }}</button>
  </div>
</template>

<style scoped>
.gp {
  margin: 1rem 0;
  padding: 1rem;
  border-radius: 14px;
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg-soft);
}
.how {
  margin: 0 0 0.5rem;
  font-size: 0.9rem;
  color: var(--vp-c-text-2);
}
svg {
  width: 100%;
  max-width: 520px;
  display: block;
  margin: 0 auto;
  user-select: none;
}
.edge line {
  stroke: var(--vp-c-text-3);
  stroke-width: 0.6;
}
.arrowhead {
  fill: var(--vp-c-text-3);
}
.edge.tree line,
.edge.merge line {
  stroke: var(--vp-c-brand-1);
  stroke-width: 1.2;
}
.edge.used line {
  stroke: var(--vp-c-text-3);
  stroke-dasharray: 1.2 1;
  opacity: 0.6;
}
.edge.current line {
  stroke: var(--vp-c-warning-1);
  stroke-width: 1.4;
}
.edge.pending line {
  opacity: 0.35;
}
.edge.cycle line {
  stroke: var(--vp-c-danger-1);
  stroke-dasharray: 1.5 1;
}
.wbg {
  fill: var(--vp-c-bg-soft);
}
.w {
  font-size: 3.3px;
  text-anchor: middle;
  fill: var(--vp-c-text-2);
  font-weight: 600;
}
.node circle {
  fill: var(--vp-c-bg);
  stroke: var(--vp-c-text-2);
  stroke-width: 0.6;
}
.node.clickable {
  cursor: pointer;
}
.node.start circle {
  stroke: var(--vp-c-brand-1);
  stroke-width: 1;
}
.node.seen circle {
  fill: var(--vp-c-brand-1);
  stroke: var(--vp-c-brand-1);
}
.node.seen .name {
  fill: var(--vp-c-white);
}
.node.top circle {
  stroke: var(--vp-c-warning-1);
  stroke-width: 1.2;
}
.node.hint circle {
  stroke: var(--vp-c-success-1);
  stroke-width: 1.2;
  stroke-dasharray: 1.4 0.8;
}
.node.stuck circle {
  fill: var(--vp-c-danger-soft);
  stroke: var(--vp-c-danger-1);
}
.node.grouped circle {
  fill: hsl(var(--h) 70% 55% / 0.25);
  stroke: hsl(var(--h) 60% 45%);
  stroke-width: 1;
}
.name {
  font-size: 3.6px;
  font-weight: 700;
  text-anchor: middle;
  fill: var(--vp-c-text-1);
  pointer-events: none;
}
.badge {
  font-size: 3.2px;
  font-weight: 700;
  paint-order: stroke;
  stroke: var(--vp-c-bg-soft);
  stroke-width: 1.2px;
  stroke-linejoin: round;
  text-anchor: middle;
  fill: var(--vp-c-brand-1);
  pointer-events: none;
}
.uf .edge-q {
  margin: 0.5rem 0;
}
.btns {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}
button {
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  padding: 0.4rem 0.9rem;
  font-weight: 600;
  background: var(--vp-c-bg);
}
.btns button {
  border-color: var(--vp-c-brand-1);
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
.status {
  font-size: 0.85rem;
  color: var(--vp-c-text-2);
  margin: 0.6rem 0 0;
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
