<script setup lang="ts">
// Be a min-heap: decide every swap as items sift up (push) and down (pop).
// Data lives in frontmatter: heaps.<id> = { ops: [5, 3, 8, 'pop', ...], intro?, done? }
import { ref, computed, watch } from 'vue'
import { useData } from 'vitepress'

const props = defineProps<{ id: string }>()
const { frontmatter } = useData()
const spec = computed<{ ops: (number | 'pop')[]; intro?: string; done?: string } | undefined>(
  () => frontmatter.value.heaps?.[props.id]
)

const arr = ref<number[]>([])
const opIndex = ref(0)
const cur = ref<number | null>(null) // index of the item being moved
const dir = ref<'up' | 'down' | null>(null)
const popped = ref<number[]>([])
const mistakes = ref(0)
const swaps = ref(0)
const msg = ref<{ text: string; ok: boolean } | null>(null)

const parent = (i: number) => Math.floor((i - 1) / 2)
const kids = (i: number) => [2 * i + 1, 2 * i + 2].filter((k) => k < arr.value.length)
const finished = computed(() => !!spec.value && opIndex.value >= spec.value.ops.length && cur.value === null)

function reset() {
  arr.value = []
  opIndex.value = 0
  cur.value = null
  dir.value = null
  popped.value = []
  mistakes.value = 0
  swaps.value = 0
  msg.value = null
  advance()
}

// start the next operation; skip steps that need no decision
function advance() {
  while (cur.value === null && spec.value && opIndex.value < spec.value.ops.length) {
    const op = spec.value.ops[opIndex.value++]
    if (op === 'pop') {
      const top = arr.value[0]
      popped.value = [...popped.value, top]
      const last = arr.value.pop()!
      if (arr.value.length) {
        arr.value[0] = last
        cur.value = 0
        dir.value = 'down'
        msg.value = { text: `pop() returns ${top}, the smallest. The last item, ${last}, moves to the root and must sift down.`, ok: true }
      } else msg.value = { text: `pop() returns ${top}.`, ok: true }
    } else {
      arr.value.push(op)
      cur.value = arr.value.length - 1
      dir.value = 'up'
      msg.value = { text: `push(${op}): it goes in the next free spot, at the bottom.`, ok: true }
    }
    settleIfNothingToDecide()
  }
}
function settleIfNothingToDecide() {
  const i = cur.value
  if (i === null) return
  if ((dir.value === 'up' && i === 0) || (dir.value === 'down' && !kids(i).length)) {
    cur.value = null
    dir.value = null
  }
}
watch(spec, reset, { immediate: true })

// the right move at this step
const correct = computed<string>(() => {
  const i = cur.value
  if (i === null) return ''
  if (dir.value === 'up') return arr.value[i] < arr.value[parent(i)] ? 'parent' : 'stay'
  const ks = kids(i)
  const small = ks.reduce((a, b) => (arr.value[b] < arr.value[a] ? b : a))
  if (arr.value[small] >= arr.value[i]) return 'stay'
  return small === 2 * i + 1 ? 'left' : 'right'
})
const choices = computed(() => {
  const i = cur.value
  if (i === null) return []
  if (dir.value === 'up') return [{ key: 'parent', label: `Swap with parent ${arr.value[parent(i)]}` }, { key: 'stay', label: 'It stays' }]
  const ks = kids(i)
  const c = [{ key: 'left', label: `Swap with left child ${arr.value[ks[0]]}` }]
  if (ks[1] !== undefined) c.push({ key: 'right', label: `Swap with right child ${arr.value[ks[1]]}` })
  c.push({ key: 'stay', label: 'It stays' })
  return c
})

function explain(): string {
  const i = cur.value!
  const v = arr.value[i]
  if (dir.value === 'up') {
    const p = arr.value[parent(i)]
    return v < p ? `${v} < its parent ${p}, so they swap: a parent must be the smaller one.` : `${v} ≥ its parent ${p}: the heap rule holds, so it stays.`
  }
  const ks = kids(i)
  const small = ks.reduce((a, b) => (arr.value[b] < arr.value[a] ? b : a))
  return arr.value[small] < v
    ? `Swap with the smaller child, ${arr.value[small]}. Swapping with the bigger one would put it above a smaller value.`
    : `${v} is already ≤ both children, so it stays.`
}

function choose(key: string) {
  const i = cur.value
  if (i === null) return
  const right = correct.value
  const text = explain()
  if (key !== right) mistakes.value++
  msg.value = { text: (key === right ? 'Right. ' : 'Not quite. ') + text, ok: key === right }
  if (right === 'stay') {
    cur.value = null
    dir.value = null
  } else {
    const j = right === 'parent' ? parent(i) : right === 'left' ? 2 * i + 1 : 2 * i + 2
    const a = [...arr.value]
    ;[a[i], a[j]] = [a[j], a[i]]
    arr.value = a
    swaps.value++
    cur.value = j
    settleIfNothingToDecide()
  }
  if (cur.value === null) {
    const fb = msg.value!
    advance()
    if (msg.value !== fb) msg.value = { text: `${fb.text} Next: ${msg.value!.text}`, ok: fb.ok }
  }
}

// drawing: complete binary tree from the array
const W = 100
const ROW = 13
const depthOf = (i: number) => Math.floor(Math.log2(i + 1))
const pos = (i: number) => {
  const d = depthOf(i)
  const k = i - (2 ** d - 1)
  return { x: ((k + 0.5) / 2 ** d) * W, y: d * ROW + 7 }
}
const height = computed(() => (depthOf(Math.max(0, arr.value.length - 1)) + 1) * ROW + 2)
const nextOp = computed(() => spec.value?.ops.slice(opIndex.value) ?? [])
</script>

<template>
  <div v-if="spec" class="hp">
    <p class="how">
      {{ spec.intro ?? 'You are a min-heap: every parent must be ≤ its children. Decide each swap.' }}
    </p>
    <svg :viewBox="`0 0 ${W} ${height}`" role="img" aria-label="Min-heap">
      <template v-for="(v, i) in arr" :key="'e' + i">
        <line v-if="i > 0" :x1="pos(parent(i)).x" :y1="pos(parent(i)).y" :x2="pos(i).x" :y2="pos(i).y" class="edge" />
      </template>
      <g v-for="(v, i) in arr" :key="i" class="node" :class="{ cur: i === cur }">
        <circle :cx="pos(i).x" :cy="pos(i).y" r="4.4" />
        <text :x="pos(i).x" :y="pos(i).y + 1.3" class="name">{{ v }}</text>
      </g>
    </svg>

    <div class="array">
      <span v-for="(v, i) in arr" :key="i" :class="{ cur: i === cur }"><small>{{ i }}</small>{{ v }}</span>
      <em v-if="!arr.length">empty</em>
    </div>

    <p v-if="msg" class="msg" :class="{ ok: msg.ok }">{{ msg.text }}</p>
    <div v-if="choices.length" class="btns">
      <button v-for="c in choices" :key="c.key" @click="choose(c.key)">{{ c.label }}</button>
    </div>

    <p class="status">
      Popped: <strong>{{ popped.join(', ') || '—' }}</strong>
      <template v-if="nextOp.length"> · Still to do: {{ nextOp.map((o) => (o === 'pop' ? 'pop' : `push ${o}`)).join(', ') }}</template>
    </p>

    <div v-if="finished" class="done">
      <p><strong>Done</strong>: {{ swaps }} swaps, {{ mistakes }} mistake{{ mistakes === 1 ? '' : 's' }}.</p>
      <p v-if="spec.done" class="insight">{{ spec.done }}</p>
    </div>
    <button class="reset" @click="reset">{{ finished ? 'Play again' : 'Restart' }}</button>
  </div>
</template>

<style scoped>
.hp {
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
  max-width: 480px;
  display: block;
  margin: 0 auto;
}
.edge {
  stroke: var(--vp-c-text-3);
  stroke-width: 0.5;
}
.node circle {
  fill: var(--vp-c-bg);
  stroke: var(--vp-c-text-2);
  stroke-width: 0.6;
}
.node.cur circle {
  fill: var(--vp-c-warning-soft);
  stroke: var(--vp-c-warning-1);
  stroke-width: 1.2;
}
.name {
  font-size: 3.6px;
  font-weight: 700;
  text-anchor: middle;
  fill: var(--vp-c-text-1);
}
.array {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem;
  justify-content: center;
  margin: 0.5rem 0;
  font-family: var(--vp-font-family-mono);
  font-size: 0.85rem;
}
.array span {
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  min-width: 2rem;
  padding: 0.15rem 0.3rem;
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  background: var(--vp-c-bg);
}
.array span.cur {
  border-color: var(--vp-c-warning-1);
  background: var(--vp-c-warning-soft);
}
.array small {
  font-size: 0.65rem;
  color: var(--vp-c-text-3);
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
button {
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  padding: 0.4rem 0.9rem;
  font-weight: 600;
  background: var(--vp-c-bg);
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
