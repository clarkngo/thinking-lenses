<script setup lang="ts">
// Step-by-step games on a sequence: you make every decision the algorithm makes.
// Data lives in frontmatter: arrays.<id> = { mode, ..., intro?, done? }
//   shift:   { cap, items: ['A', ...], ops: [{ op: insert, v: 'X', at: 0 } | { op: append, v: 'Y' }] }
//   twosum:  { nums, target }          hash map: store what you've seen, look up the partner
//   pairs:   { nums (sorted), target }  two pointers from both ends
//   window:  { s }                     longest substring without a repeated character
//   stack:   { nums }                  days until a warmer day (monotonic stack)
//   reverse: { items: ['A', ...] }     reverse a linked list, one pointer line at a time
// A wrong choice is explained and not applied: try again.
import { ref, computed, watch } from 'vue'
import { useData } from 'vitepress'

type Mode = 'shift' | 'twosum' | 'pairs' | 'window' | 'stack' | 'reverse'
interface ShiftOp { op: 'insert' | 'append'; v: string; at?: number }
interface Spec {
  mode: Mode
  nums?: number[]
  target?: number
  s?: string
  items?: string[]
  cap?: number
  ops?: ShiftOp[]
  intro?: string
  done?: string
}
interface Choice { key: string; label: string; code?: boolean }

const props = defineProps<{ id: string }>()
const { frontmatter } = useData()
const spec = computed<Spec | undefined>(() => frontmatter.value.arrays?.[props.id])
const mode = computed(() => spec.value?.mode)
const nums = computed(() => spec.value?.nums ?? [])
const target = computed(() => spec.value?.target ?? 0)

const msg = ref<{ text: string; ok: boolean } | null>(null)
const mistakes = ref(0)
const steps = ref(0)
const finished = ref(false)
const result = ref('')

// ---- shift ----
const cells = ref<(string | null)[]>([])
const size = ref(0)
const opIndex = ref(0)
const pending = ref<{ v: string; at: number; next: number; moves: number } | null>(null)
const opLog = ref<{ text: string; moves: number }[]>([])

// ---- twosum ----
const seen = ref<[number, number][]>([]) // [value, index] in insertion order

// ---- pairs / window / twosum / stack share i, l, r ----
const i = ref(0)
const l = ref(0)
const r = ref(0)

// ---- window ----
const best = ref<[number, number]>([0, 0]) // [l, r) of the longest window
const adds = ref(0)
const drops = ref(0)

// ---- stack ----
const stack = ref<number[]>([])
const answer = ref<(number | null)[]>([])
const pushes = ref(0)
const pops = ref(0)

// ---- reverse ----
const nxtOf = ref<(number | null)[]>([])
const prev = ref<number | null>(null)
const cur = ref<number | null>(0)
const saved = ref<number | null | undefined>(undefined) // undefined = not saved for this node yet
const phase = ref(0) // 0 save, 1 flip, 2 step prev, 3 step cur

const say = (text: string, ok = true) => (msg.value = { text, ok })
const chain = (text: string) => {
  const before = msg.value
  return before && before.ok ? `${before.text} ${text}` : text
}

function reset() {
  const s = spec.value
  msg.value = null
  mistakes.value = 0
  steps.value = 0
  finished.value = false
  result.value = ''
  if (!s) return
  if (s.mode === 'shift') {
    cells.value = Array.from({ length: s.cap ?? 8 }, (_, k) => s.items?.[k] ?? null)
    size.value = s.items?.length ?? 0
    opIndex.value = 0
    pending.value = null
    opLog.value = []
    nextShiftOp()
  }
  if (s.mode === 'twosum') {
    seen.value = []
    i.value = 0
  }
  if (s.mode === 'pairs') {
    l.value = 0
    r.value = nums.value.length - 1
  }
  if (s.mode === 'window') {
    l.value = 0
    r.value = 0
    best.value = [0, 0]
    adds.value = 0
    drops.value = 0
  }
  if (s.mode === 'stack') {
    i.value = 0
    stack.value = []
    answer.value = nums.value.map(() => null)
    pushes.value = 0
    pops.value = 0
    autoPush()
  }
  if (s.mode === 'reverse') {
    const n = s.items?.length ?? 0
    nxtOf.value = Array.from({ length: n }, (_, k) => (k + 1 < n ? k + 1 : null))
    prev.value = null
    cur.value = n ? 0 : null
    saved.value = undefined
    phase.value = 0
  }
}

// ================= shift =================
function nextShiftOp() {
  const s = spec.value!
  while (!pending.value && opIndex.value < (s.ops?.length ?? 0)) {
    const op = s.ops![opIndex.value++]
    if (op.op === 'append') {
      cells.value[size.value] = op.v
      size.value++
      opLog.value.push({ text: `append(${op.v})`, moves: 0 })
      say(chain(`append(${op.v}): the slot after the last item was free, so it went straight in. 0 moves.`))
    } else {
      const at = op.at ?? 0
      if (at >= size.value) {
        cells.value[size.value] = op.v
        size.value++
        opLog.value.push({ text: `insert(${at}, ${op.v})`, moves: 0 })
      } else {
        pending.value = { v: op.v, at, next: size.value - 1, moves: 0 }
        say(
          chain(
            `insert(${at}, ${op.v}): slot ${at} is taken. Make room by moving items one slot to the right. Tap the item to move next.`
          )
        )
      }
    }
  }
  if (!pending.value && opIndex.value >= (s.ops?.length ?? 0)) {
    finished.value = true
    const total = opLog.value.reduce((a, b) => a + b.moves, 0)
    result.value = `${total} moves in total.`
  }
}
function tapCell(k: number) {
  const p = pending.value
  if (mode.value !== 'shift' || !p || finished.value) return
  const v = cells.value[k]
  if (k === p.next) {
    cells.value[k + 1] = v
    cells.value[k] = null
    p.moves++
    steps.value++
    p.next--
    if (p.next < p.at) {
      cells.value[p.at] = p.v
      size.value++
      opLog.value.push({ text: `insert(${p.at}, ${p.v})`, moves: p.moves })
      say(`${p.v} goes into slot ${p.at}. That insert cost ${p.moves} move${p.moves === 1 ? '' : 's'}.`)
      pending.value = null
      nextShiftOp()
    } else say(`${v} moved to slot ${k + 1}.`)
    return
  }
  mistakes.value++
  if (v === null) say('That slot is empty. Tap an item that still has to move.', false)
  else if (k < p.at) say(`${v} sits before slot ${p.at}, where the new item goes, so it doesn't move.`, false)
  else if (k > p.next) say(`${v} has already moved.`, false)
  else
    say(
      `Moving ${v} right now would overwrite ${cells.value[k + 1]}, which hasn't moved yet. Work from the end: the last item moves first.`,
      false
    )
}

// ================= choices for the button modes =================
const choices = computed<Choice[]>(() => {
  if (finished.value) return []
  const m = mode.value
  if (m === 'twosum') {
    const x = nums.value[i.value]
    return [
      { key: 'found', label: `Its partner was seen: return the pair` },
      { key: 'store', label: `Not seen: store ${x} → index ${i.value}` }
    ]
  }
  if (m === 'pairs')
    return [
      { key: 'l', label: 'Move l right' },
      { key: 'r', label: 'Move r left' },
      { key: 'found', label: 'Found it' }
    ]
  if (m === 'window') {
    const s = spec.value!.s!
    const c: Choice[] = [{ key: 'add', label: `Grow: add '${s[r.value]}'` }]
    if (l.value < r.value) c.push({ key: 'drop', label: `Shrink: drop '${s[l.value]}'` })
    return c
  }
  if (m === 'stack') {
    const top = stack.value[stack.value.length - 1]
    return [
      { key: 'pop', label: `Pop day ${top} (${nums.value[top]}°)` },
      { key: 'push', label: `Push day ${i.value} (${nums.value[i.value]}°)` }
    ]
  }
  if (m === 'reverse')
    return [
      { key: 'flip', label: 'cur.next = prev', code: true },
      { key: 'cur', label: 'cur = nxt', code: true },
      { key: 'save', label: 'nxt = cur.next', code: true },
      { key: 'ret', label: 'return prev', code: true },
      { key: 'prev', label: 'prev = cur', code: true }
    ]
  return []
})

const name = (k: number | null | undefined) => (k === null || k === undefined ? 'None' : spec.value!.items![k])

function choose(key: string) {
  const m = mode.value
  if (m === 'twosum') return chooseTwoSum(key)
  if (m === 'pairs') return choosePairs(key)
  if (m === 'window') return chooseWindow(key)
  if (m === 'stack') return chooseStack(key)
  if (m === 'reverse') return chooseReverse(key)
}
const wrong = (text: string) => {
  mistakes.value++
  say(`Not quite. ${text}`, false)
}

// ================= twosum =================
function chooseTwoSum(key: string) {
  const x = nums.value[i.value]
  const need = target.value - x
  const hit = seen.value.find(([v]) => v === need)
  if (key === 'found' && !hit) return wrong(`You need ${target.value} − ${x} = ${need}, and ${need} isn't in seen.`)
  if (key === 'store' && hit)
    return wrong(`You need ${target.value} − ${x} = ${need}, and ${need} is in seen at index ${hit[1]}. Look before you store.`)
  steps.value++
  if (hit) {
    finished.value = true
    const n = nums.value.length
    result.value = `${need} + ${x} = ${target.value}: indexes ${hit[1]} and ${i.value}, found with ${steps.value} lookups. Checking every pair could take ${(n * (n - 1)) / 2}.`
    say(`Right. ${need} was stored at index ${hit[1]}. One lookup, no second loop.`)
    return
  }
  seen.value = [...seen.value, [x, i.value]]
  say(`Right. ${x} needs ${need}, which hasn't appeared yet. Store ${x}, so a later number that needs ${x} finds it.`)
  i.value++
  if (i.value >= nums.value.length) {
    finished.value = true
    result.value = 'No pair adds up to the target.'
  }
}

// ================= pairs =================
const sum = computed(() => nums.value[l.value] + nums.value[r.value])
function choosePairs(key: string) {
  const a = nums.value[l.value]
  const b = nums.value[r.value]
  const s = sum.value
  const t = target.value
  const right = s === t ? 'found' : s < t ? 'l' : 'r'
  if (key !== right) {
    if (right === 'found') return wrong(`${a} + ${b} = ${s}, exactly the target.`)
    if (key === 'found') return wrong(`${a} + ${b} = ${s}, not ${t}.`)
    if (key === 'l') return wrong(`${a} + ${b} = ${s} is too big. Moving l right picks a bigger number and makes it bigger still.`)
    return wrong(`${a} + ${b} = ${s} is too small. Moving r left picks a smaller number and makes it smaller still.`)
  }
  steps.value++
  if (right === 'found') {
    finished.value = true
    const n = nums.value.length
    result.value = `${a} + ${b} = ${t} after ${steps.value} steps. There are ${(n * (n - 1)) / 2} pairs.`
    say(`Right: ${a} + ${b} = ${t}.`)
    return
  }
  if (right === 'l') {
    say(`Right. ${a} + ${b} = ${s}, too small. ${b} is the biggest partner ${a} has left, so every pair with ${a} is too small: drop ${a}.`)
    l.value++
  } else {
    say(`Right. ${a} + ${b} = ${s}, too big. ${a} is the smallest partner ${b} has left, so every pair with ${b} is too big: drop ${b}.`)
    r.value--
  }
  if (l.value >= r.value) {
    finished.value = true
    result.value = `No pair adds up to ${t}, proven in ${steps.value} steps.`
  }
}

// ================= window =================
const wstr = computed(() => spec.value?.s ?? '')
const inWindow = (ch: string) => wstr.value.slice(l.value, r.value).includes(ch)
function chooseWindow(key: string) {
  const s = wstr.value
  const ch = s[r.value]
  const right = inWindow(ch) ? 'drop' : 'add'
  if (key !== right) {
    if (right === 'drop') return wrong(`'${ch}' is already in the window. Adding it would repeat it, so shrink from the left first.`)
    return wrong(`'${ch}' isn't in the window, so adding it keeps the window valid. Shrinking now throws away a longer answer.`)
  }
  steps.value++
  if (right === 'drop') {
    drops.value++
    say(`Right. '${s[l.value]}' leaves on the left.${s[l.value] === ch ? ` That was the other '${ch}', so the window can grow again.` : ` There's still a '${ch}' inside.`}`)
    l.value++
    return
  }
  adds.value++
  r.value++
  const len = r.value - l.value
  const record = len > best.value[1] - best.value[0]
  if (record) best.value = [l.value, r.value]
  say(`Right. '${ch}' joins. Window "${s.slice(l.value, r.value)}", length ${len}${record ? ': a new best.' : '.'}`)
  if (r.value >= s.length) {
    finished.value = true
    result.value = `Longest: "${s.slice(...best.value)}", length ${best.value[1] - best.value[0]}. ${adds.value} adds + ${drops.value} drops = ${adds.value + drops.value} moves for ${s.length} characters.`
  }
}

// ================= stack =================
function autoPush() {
  // nothing to pop: today goes straight onto the stack
  while (!finished.value && i.value < nums.value.length && !stack.value.length) {
    stack.value = [i.value]
    pushes.value++
    say(chain(`The stack is empty, so day ${i.value} (${nums.value[i.value]}°) is pushed and waits.`))
    i.value++
  }
  if (i.value >= nums.value.length && !finished.value) finishStack()
}
function finishStack() {
  finished.value = true
  answer.value = answer.value.map((a) => a ?? 0)
  const n = nums.value.length
  result.value = `${pushes.value} pushes and ${pops.value} pops for ${n} days. Days still on the stack never got warmer: their answer is 0.`
}
function chooseStack(key: string) {
  const t = nums.value[i.value]
  const top = stack.value[stack.value.length - 1]
  const right = nums.value[top] < t ? 'pop' : 'push'
  if (key !== right) {
    if (right === 'pop') return wrong(`Day ${top} (${nums.value[top]}°) is colder than today (${t}°), so today is the warmer day it was waiting for. Pop it first.`)
    return wrong(`Day ${top} was ${nums.value[top]}°, not colder than today's ${t}°. Today doesn't answer it: push today on top.`)
  }
  steps.value++
  if (right === 'pop') {
    stack.value = stack.value.slice(0, -1)
    pops.value++
    const a = [...answer.value]
    a[top] = i.value - top
    answer.value = a
    say(`Right. Day ${top} waited ${i.value - top} day${i.value - top === 1 ? '' : 's'} for a warmer one.`)
    if (!stack.value.length) {
      stack.value = [i.value]
      pushes.value++
      say(chain(`Nothing left to pop, so day ${i.value} is pushed.`))
      i.value++
      autoPush()
    }
    return
  }
  stack.value = [...stack.value, i.value]
  pushes.value++
  say(`Right. Day ${i.value} (${t}°) goes on top. The stack still falls from bottom to top.`)
  i.value++
  if (i.value >= nums.value.length) finishStack()
  else autoPush()
}

// ================= reverse =================
const order = ['save', 'flip', 'prev', 'cur']
function chooseReverse(key: string) {
  const c = cur.value
  if (c === null) {
    if (key !== 'ret') return wrong('cur is None: every node is flipped. Return prev, the new head.')
    steps.value++
    finished.value = true
    result.value = `New head: ${name(prev.value)}. ${spec.value!.items!.length} nodes, 4 lines each.`
    say('Right. prev points at the old tail, which is the new head.')
    return
  }
  const right = order[phase.value]
  if (key !== right) {
    if (key === 'ret') return wrong(`cur is ${name(c)}, not None: there are still nodes to flip.`)
    if (right === 'save' && key === 'flip')
      return wrong(`cur.next is the only pointer to ${name(nxtOf.value[c]) === 'None' ? 'what comes next' : name(nxtOf.value[c])}. Overwrite it first and the rest of the list is lost. Save it in nxt first.`)
    if (right === 'save') return wrong(`nxt still belongs to the previous node. Save ${name(c)}'s next before anything else.`)
    if (key === 'save') return wrong(`nxt is already saved for ${name(c)}.`)
    if (right === 'flip' && key === 'prev') return wrong(`If prev moves to ${name(c)} first, cur.next = prev would point ${name(c)} at itself.`)
    if (right === 'flip' && key === 'cur') return wrong(`${name(c)} hasn't been flipped yet. Moving on now leaves it pointing forward.`)
    if (right === 'prev' && key === 'cur') return wrong(`If cur moves to ${name(saved.value)} first, prev can no longer reach ${name(c)}. Step prev first.`)
    if (right === 'prev' && key === 'flip') return wrong(`${name(c)} is already flipped.`)
    if (right === 'cur' && key === 'prev') return wrong(`prev already points at ${name(c)}.`)
    return wrong(`${name(c)} is already flipped.`)
  }
  steps.value++
  if (key === 'save') {
    saved.value = nxtOf.value[c]
    say(`Right. nxt = ${name(saved.value)}: the rest of the list is safe.`)
  } else if (key === 'flip') {
    const a = [...nxtOf.value]
    a[c] = prev.value
    nxtOf.value = a
    say(`Right. ${name(c)} now points back to ${name(prev.value)}.`)
  } else if (key === 'prev') {
    prev.value = c
    say(`Right. prev = ${name(c)}.`)
  } else {
    cur.value = saved.value ?? null
    saved.value = undefined
    say(cur.value === null ? 'Right. cur = None: the loop ends.' : `Right. cur = ${name(cur.value)}. Same four lines again.`)
  }
  phase.value = (phase.value + 1) % 4
}

watch(spec, reset, { immediate: true })

// ---- reverse drawing ----
const NW = 24
const revWidth = computed(() => (spec.value?.items?.length ?? 0) * NW + 4)
const nx = (k: number) => 2 + k * NW + NW / 2
const labelsAt = (k: number) => {
  const out: string[] = []
  if (prev.value === k) out.push('prev')
  if (cur.value === k) out.push('cur')
  if (saved.value === k) out.push('nxt')
  return out
}
const noneLabels = computed(() => {
  const out: string[] = []
  if (prev.value === null) out.push('prev')
  if (cur.value === null) out.push('cur')
  if (saved.value === null) out.push('nxt')
  return out
})
</script>

<template>
  <div v-if="spec" class="ap">
    <p class="how">{{ spec.intro }}</p>

    <!-- shift -->
    <template v-if="mode === 'shift'">
      <div class="row">
        <button
          v-for="(v, k) in cells"
          :key="k"
          class="cell"
          :class="{ empty: v === null, next: pending && k === pending.next, target: pending && k === pending.at }"
          @click="tapCell(k)"
        >
          <small>{{ k }}</small>{{ v ?? '·' }}
        </button>
      </div>
      <p v-if="opLog.length" class="status">
        <span v-for="(o, k) in opLog" :key="k">{{ k ? ' · ' : '' }}{{ o.text }}: {{ o.moves }} move{{ o.moves === 1 ? '' : 's' }}</span>
      </p>
    </template>

    <!-- twosum -->
    <template v-if="mode === 'twosum'">
      <p class="status">Target: <strong>{{ target }}</strong></p>
      <div class="row">
        <span v-for="(v, k) in nums" :key="k" class="cell" :class="{ cur: k === i && !finished, past: k < i }"><small>{{ k }}</small>{{ v }}</span>
      </div>
      <p class="status">
        seen = {<template v-for="([v, k], j) in seen" :key="j">{{ j ? ', ' : '' }}{{ v }}: {{ k }}</template>}
      </p>
      <p v-if="!finished" class="status">x = nums[{{ i }}] = <strong>{{ nums[i] }}</strong>. Is its partner in seen?</p>
    </template>

    <!-- pairs -->
    <template v-if="mode === 'pairs'">
      <p class="status">Target: <strong>{{ target }}</strong></p>
      <div class="row">
        <span v-for="(v, k) in nums" :key="k" class="cell" :class="{ out: k < l || k > r, cur: (k === l || k === r) && !finished }">
          <small>{{ k === l && k === r ? 'l r' : k === l ? 'l' : k === r ? 'r' : k }}</small>{{ v }}
        </span>
      </div>
      <p v-if="!finished" class="status">{{ nums[l] }} + {{ nums[r] }} = <strong>{{ sum }}</strong></p>
    </template>

    <!-- window -->
    <template v-if="mode === 'window'">
      <div class="row">
        <span
          v-for="(ch, k) in wstr"
          :key="k"
          class="cell"
          :class="{ win: k >= l && k < r, cur: k === r && !finished, best: finished && k >= best[0] && k < best[1] }"
        >
          <small>{{ k }}</small>{{ ch }}
        </span>
      </div>
      <p class="status">
        Window: "<strong>{{ wstr.slice(l, r) }}</strong>" · best so far: {{ best[1] - best[0] }}
        <template v-if="!finished"> · next character: '{{ wstr[r] }}'</template>
      </p>
    </template>

    <!-- stack -->
    <template v-if="mode === 'stack'">
      <div class="row">
        <span v-for="(v, k) in nums" :key="k" class="cell" :class="{ cur: k === i && !finished, waiting: stack.includes(k) }">
          <small>{{ k }}</small>{{ v }}<em>{{ answer[k] ?? '?' }}</em>
        </span>
      </div>
      <div class="stackbox">
        <span class="lbl">stack (top on the right):</span>
        <span v-for="k in stack" :key="k" class="chip">day {{ k }}: {{ nums[k] }}°</span>
        <em v-if="!stack.length">empty</em>
      </div>
      <p v-if="!finished" class="status">Today: day {{ i }}, <strong>{{ nums[i] }}°</strong>. Small numbers are day numbers; the bottom row is each day's answer.</p>
    </template>

    <!-- reverse -->
    <template v-if="mode === 'reverse'">
      <svg :viewBox="`0 0 ${revWidth} 34`" role="img" aria-label="Linked list">
        <template v-for="(t, k) in nxtOf" :key="'a' + k">
          <template v-if="t !== null && t > k">
            <line :x1="nx(k) + 6" y1="9" :x2="nx(t) - 7" y2="9" class="arrow" />
            <polygon :points="`${nx(t) - 6},9 ${nx(t) - 8},7.8 ${nx(t) - 8},10.2`" class="head" />
          </template>
          <template v-else-if="t !== null">
            <path :d="`M ${nx(k) - 3} 13 Q ${(nx(k) + nx(t)) / 2} 21 ${nx(t) + 3} 13.6`" class="arrow" fill="none" />
            <polygon :points="`${nx(t) + 3},13 ${nx(t) + 2.2},15.4 ${nx(t) + 4.6},15`" class="head" />
          </template>
          <text v-else :x="nx(k) + 9" y="10.2" class="none">∅</text>
        </template>
        <g v-for="(it, k) in spec.items" :key="k" class="lnode" :class="{ cur: cur === k }">
          <rect :x="nx(k) - 6" y="5" width="12" height="8" rx="1.5" />
          <text :x="nx(k)" y="10.3" class="name">{{ it }}</text>
          <text :x="nx(k)" y="28" class="ptr">{{ labelsAt(k).join(' ') }}</text>
        </g>
      </svg>
      <p class="status">
        <template v-if="noneLabels.length">{{ noneLabels.join(', ') }} = None · </template>
        <template v-if="saved === undefined && cur !== null">nxt not saved for {{ name(cur) }} yet</template>
      </p>
    </template>

    <p v-if="msg" class="msg" :class="{ ok: msg.ok }">{{ msg.text }}</p>
    <div v-if="choices.length" class="btns">
      <button v-for="c in choices" :key="c.key" :class="{ code: c.code }" @click="choose(c.key)">{{ c.label }}</button>
    </div>

    <div v-if="finished" class="done">
      <p><strong>Done.</strong> {{ result }} Mistakes: {{ mistakes }}.</p>
      <p v-if="spec.done" class="insight">{{ spec.done }}</p>
    </div>
    <button class="reset" @click="reset">{{ finished ? 'Play again' : 'Restart' }}</button>
  </div>
</template>

<style scoped>
.ap {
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
  padding: 0.15rem 0.15rem;
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  background: var(--vp-c-bg);
  font-weight: 700;
  font-size: 0.88rem;
}
button.cell {
  cursor: pointer;
}
.cell small {
  font-size: 0.65rem;
  font-weight: 400;
  color: var(--vp-c-text-3);
}
.cell em {
  font-style: normal;
  font-size: 0.75rem;
  color: var(--vp-c-brand-1);
}
.cell.empty {
  color: var(--vp-c-text-3);
  border-style: dashed;
}
.cell.target {
  border-color: var(--vp-c-brand-1);
}
.cell.cur,
.cell.next {
  border-color: var(--vp-c-warning-1);
  background: var(--vp-c-warning-soft);
}
.cell.past,
.cell.out {
  opacity: 0.4;
}
.cell.win {
  background: var(--vp-c-brand-soft);
  border-color: var(--vp-c-brand-1);
}
.cell.best {
  background: var(--vp-c-success-soft);
  border-color: var(--vp-c-success-1);
}
.cell.waiting {
  border-color: var(--vp-c-brand-1);
  border-width: 2px;
}
.stackbox {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.3rem;
  font-size: 0.85rem;
}
.stackbox .lbl {
  color: var(--vp-c-text-2);
}
.chip {
  padding: 0.1rem 0.45rem;
  border-radius: 6px;
  border: 1px solid var(--vp-c-brand-1);
  background: var(--vp-c-bg);
  font-family: var(--vp-font-family-mono);
}
svg {
  width: 100%;
  max-width: 520px;
  display: block;
  margin: 0 auto;
}
.lnode rect {
  fill: var(--vp-c-bg);
  stroke: var(--vp-c-text-2);
  stroke-width: 0.5;
}
.lnode.cur rect {
  fill: var(--vp-c-warning-soft);
  stroke: var(--vp-c-warning-1);
  stroke-width: 0.9;
}
.name {
  font-size: 4px;
  font-weight: 700;
  text-anchor: middle;
  fill: var(--vp-c-text-1);
}
.ptr {
  font-size: 3.2px;
  text-anchor: middle;
  fill: var(--vp-c-brand-1);
  font-family: var(--vp-font-family-mono);
}
.none {
  font-size: 3.6px;
  fill: var(--vp-c-text-2);
}
.arrow {
  stroke: var(--vp-c-text-2);
  stroke-width: 0.5;
}
.head {
  fill: var(--vp-c-text-2);
}
.status {
  font-size: 0.85rem;
  color: var(--vp-c-text-2);
  margin: 0.4rem 0 0;
  text-align: center;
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
.btns button.code {
  font-family: var(--vp-font-family-mono);
  font-weight: 500;
  font-size: 0.85rem;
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
