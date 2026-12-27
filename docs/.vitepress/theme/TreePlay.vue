<script setup lang="ts">
// Tap the nodes of a tree in the order an algorithm visits them.
// Data lives in frontmatter: trees.<id> = { mode, tree, intro?, done? }
// tree: { v: label, val?: return value, c?: [child | null, ...] }  (null keeps a binary tree's left/right shape)
// Modes: pre, in, post, level, returns (post-order on a call tree, revealing each call's return value).
import { ref, computed, watch } from 'vue'
import { useData } from 'vitepress'

type Mode = 'pre' | 'in' | 'post' | 'level' | 'returns'
interface TNode {
  v: string | number
  val?: string | number
  c?: (TNode | null)[]
}
interface Flat {
  id: number
  label: string
  val?: string
  depth: number
  parent: number | null
  kids: number[]
  x: number
}

const props = defineProps<{ id: string }>()
const { frontmatter } = useData()
const spec = computed<{ mode: Mode; tree: TNode; intro?: string; done?: string } | undefined>(
  () => frontmatter.value.trees?.[props.id]
)
const mode = computed(() => spec.value?.mode ?? 'pre')

// flatten (ids in pre-order) and lay out: x by in-order position, y by depth
const nodes = computed<Flat[]>(() => {
  const out: Flat[] = []
  let slot = 0
  function walk(n: TNode, depth: number, parent: number | null): number {
    const id = out.length
    const f: Flat = { id, label: String(n.v), val: n.val === undefined ? undefined : String(n.val), depth, parent, kids: [], x: 0 }
    out.push(f)
    const c = n.c ?? []
    // in-order slot: first child (left) to the left, the rest to the right; null keeps the gap's side
    if (c[0]) f.kids.push(walk(c[0], depth + 1, id))
    f.x = slot++
    for (const child of c.slice(1)) if (child) f.kids.push(walk(child, depth + 1, id))
    return id
  }
  if (spec.value) walk(spec.value.tree, 0, null)
  return out
})

const expected = computed<number[]>(() => {
  const ns = nodes.value
  if (!ns.length) return []
  const seq: number[] = []
  const m = mode.value
  if (m === 'level') {
    const q = [0]
    while (q.length) {
      const u = q.shift()!
      seq.push(u)
      q.push(...ns[u].kids)
    }
    return seq
  }
  function go(u: number) {
    const n = ns[u]
    if (m === 'pre') seq.push(u)
    if (m === 'in') {
      // left side = children laid out to the left of u
      for (const k of n.kids.filter((k) => ns[k].x < n.x)) go(k)
      seq.push(u)
      for (const k of n.kids.filter((k) => ns[k].x > n.x)) go(k)
      return
    }
    for (const k of n.kids) go(k)
    if (m === 'post' || m === 'returns') seq.push(u)
  }
  go(0)
  return seq
})

const done = ref<number[]>([])
const mistakes = ref(0)
const streak = ref(0)
const msg = ref<{ text: string; ok: boolean } | null>(null)
const finished = computed(() => done.value.length > 0 && done.value.length === nodes.value.length)
function reset() {
  done.value = []
  mistakes.value = 0
  streak.value = 0
  msg.value = null
}
watch(spec, reset, { immediate: true })

const next = computed(() => expected.value[done.value.length])
const isDone = (u: number) => done.value.includes(u)
const name = (u: number) => nodes.value[u].label
const subtree = (u: number): number[] => [u, ...nodes.value[u].kids.flatMap(subtree)]

function why(u: number): string {
  const ns = nodes.value
  const n = ns[u]
  const m = mode.value
  const kidsLeft = n.kids.filter((k) => !isDone(k))
  if ((m === 'post' || m === 'returns') && kidsLeft.length)
    return m === 'returns'
      ? `${n.label} can't return yet: it is still waiting for ${kidsLeft.map(name).join(' and ')}.`
      : `Post-order handles children first: ${n.label} still has ${kidsLeft.map(name).join(', ')} below it.`
  if (m === 'pre' && n.parent !== null && !isDone(n.parent))
    return `Pre-order visits a node before its children: ${ns[n.parent].label} comes before ${n.label}.`
  if (m === 'in') {
    const left = n.kids.filter((k) => ns[k].x < n.x).flatMap(subtree).filter((k) => !isDone(k))
    if (left.length) return `In-order finishes the whole left side first: ${left.map(name).join(', ')} ${left.length === 1 ? 'comes' : 'come'} before ${n.label}.`
  }
  if (m === 'level') {
    const shallower = ns.filter((x) => x.depth < n.depth && !isDone(x.id))
    if (shallower.length) return `Level-order finishes each depth before the next: ${shallower.map((x) => x.label).join(', ')} first.`
    return `Same depth, but level-order goes left to right.`
  }
  const nx = ns[next.value]
  return `Not yet. Finish everything under the earlier branch first: ${nx.label} comes next.`
}

function tap(u: number) {
  if (finished.value || isDone(u)) return
  if (u !== next.value) {
    mistakes.value++
    streak.value++
    msg.value = { text: why(u), ok: false }
    return
  }
  streak.value = 0
  done.value = [...done.value, u]
  const n = nodes.value[u]
  msg.value =
    mode.value === 'returns' && n.val !== undefined
      ? { text: `${n.label} returns ${n.val}.`, ok: true }
      : { text: `${n.label} ✓`, ok: true }
}

// drawing
const COL = 13
const ROW = 15
const width = computed(() => Math.max(100, (Math.max(0, ...nodes.value.map((n) => n.x)) + 1) * COL))
const height = computed(() => (Math.max(0, ...nodes.value.map((n) => n.depth)) + 1) * ROW + 4)
const offset = computed(() => (width.value - (Math.max(0, ...nodes.value.map((n) => n.x)) + 1) * COL) / 2)
const px = (n: Flat) => offset.value + n.x * COL + COL / 2
const py = (n: Flat) => n.depth * ROW + ROW / 2 + 2
const boxW = (n: Flat) => Math.max(8, n.label.length * 2.3 + 3)

const HOW: Record<Mode, string> = {
  pre: 'Tap the nodes in pre-order: a node, then everything in its left subtree, then its right subtree.',
  in: 'Tap the nodes in in-order: everything in the left subtree, then the node, then the right subtree.',
  post: 'Tap the nodes in post-order: both subtrees first, then the node.',
  level: 'Tap the nodes in level-order: depth 0, then depth 1, then depth 2, each left to right.',
  returns: 'Each box is one call. Tap the calls in the order they return. A call can only return after every call it made has returned.'
}
const order = computed(() =>
  done.value.map((u) => (mode.value === 'returns' && nodes.value[u].val !== undefined ? `${name(u)}=${nodes.value[u].val}` : name(u)))
)
</script>

<template>
  <div v-if="spec" class="tp">
    <p class="how">{{ spec.intro ?? HOW[mode] }}</p>
    <svg :viewBox="`0 0 ${width} ${height}`" role="img" :aria-label="`Tree for ${mode}-order`">
      <template v-for="n in nodes" :key="'l' + n.id">
        <line
          v-if="n.parent !== null"
          :x1="px(nodes[n.parent])"
          :y1="py(nodes[n.parent])"
          :x2="px(n)"
          :y2="py(n)"
          class="edge"
          :class="{ lit: isDone(n.id) && isDone(n.parent) }"
        />
      </template>
      <g
        v-for="n in nodes"
        :key="n.id"
        class="node"
        :class="{ visited: isDone(n.id), hint: streak >= 2 && n.id === next }"
        @click="tap(n.id)"
      >
        <rect :x="px(n) - boxW(n) / 2" :y="py(n) - 4" :width="boxW(n)" height="8" rx="4" />
        <text :x="px(n)" :y="py(n) + 1.2" class="name">{{ n.label }}</text>
        <text v-if="mode === 'returns' && isDone(n.id) && n.val !== undefined" :x="px(n)" :y="py(n) + 7.6" class="val">
          → {{ n.val }}
        </text>
      </g>
    </svg>

    <p v-if="msg" class="msg" :class="{ ok: msg.ok }">{{ msg.text }}</p>
    <p class="status">Order: <strong>{{ order.join(' → ') || '—' }}</strong></p>

    <div v-if="finished" class="done">
      <p><strong>Done</strong> with {{ mistakes }} mistake{{ mistakes === 1 ? '' : 's' }}.</p>
      <p v-if="spec.done" class="insight">{{ spec.done }}</p>
    </div>
    <button class="reset" @click="reset">{{ finished ? 'Play again' : 'Restart' }}</button>
  </div>
</template>

<style scoped>
.tp {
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
  max-width: 560px;
  display: block;
  margin: 0 auto;
  user-select: none;
}
.edge {
  stroke: var(--vp-c-text-3);
  stroke-width: 0.5;
}
.edge.lit {
  stroke: var(--vp-c-brand-1);
  stroke-width: 0.9;
}
.node {
  cursor: pointer;
}
.node rect {
  fill: var(--vp-c-bg);
  stroke: var(--vp-c-text-2);
  stroke-width: 0.5;
}
.node.visited rect {
  fill: var(--vp-c-brand-1);
  stroke: var(--vp-c-brand-1);
}
.node.visited .name {
  fill: var(--vp-c-white);
}
.node.hint rect {
  stroke: var(--vp-c-success-1);
  stroke-width: 1;
  stroke-dasharray: 1.4 0.8;
}
.name {
  font-size: 3.4px;
  font-weight: 700;
  text-anchor: middle;
  fill: var(--vp-c-text-1);
  pointer-events: none;
}
.val {
  font-size: 3px;
  font-weight: 700;
  text-anchor: middle;
  fill: var(--vp-c-brand-1);
  pointer-events: none;
  paint-order: stroke;
  stroke: var(--vp-c-bg-soft);
  stroke-width: 1px;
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
button {
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  padding: 0.4rem 0.9rem;
  font-weight: 600;
  background: var(--vp-c-bg);
  margin-top: 0.75rem;
}
</style>
