<script setup lang="ts">
// Rank code by how much work it does, once per input size.
// Data lives in frontmatter: ranks.<id> = { rounds: [10, 1000000], items: [{ label, code?, f }], intro?, done? }
// f is a JavaScript expression in n, e.g. "n * n" or "50 * n" or "Math.log2(n)".
import { ref, computed, watch } from 'vue'
import { useData } from 'vitepress'

interface Item { label: string; code?: string; f: string }
const props = defineProps<{ id: string }>()
const { frontmatter } = useData()
const spec = computed<{ rounds: number[]; items: Item[]; intro?: string; done?: string } | undefined>(
  () => frontmatter.value.ranks?.[props.id]
)

const round = ref(0)
const picked = ref<number[]>([])
const mistakes = ref(0)
const msg = ref<{ text: string; ok: boolean } | null>(null)
const history = ref<{ n: number; order: number[] }[]>([])

const fns = computed(() => (spec.value?.items ?? []).map((it) => new Function('n', `return ${it.f}`) as (n: number) => number))
const n = computed(() => spec.value?.rounds[round.value] ?? 0)
const cost = (i: number, at = n.value) => fns.value[i](at)
const finished = computed(() => !!spec.value && round.value >= spec.value.rounds.length)

function fmtNum(x: number): string {
  if (x >= 1e6) return Number(x.toPrecision(3)).toLocaleString('en-US')
  return Math.round(x * 10) / 10 === Math.round(x) ? Math.round(x).toLocaleString('en-US') : x.toFixed(1)
}
// steps for item i at size `at`, readable even when the number overflows
function fmt(i: number, at = n.value): string {
  const v = cost(i, at)
  if (isFinite(v) && v < 1e15) return fmtNum(v)
  const digits = Math.floor(logCost(i, at) * Math.log10(2)) + 1
  return `a ${digits.toLocaleString('en-US')}-digit number`
}
// 2^n overflows for big n: compare logs instead
const logCost = (i: number, at: number) => {
  const v = cost(i, at)
  if (isFinite(v)) return Math.log2(Math.max(v, 1e-9))
  const f = spec.value!.items[i].f.replace(/\s/g, '')
  if (f === '2**n' || f === 'Math.pow(2,n)') return at
  return Infinity
}

function reset() {
  round.value = 0
  picked.value = []
  mistakes.value = 0
  msg.value = null
  history.value = []
}
watch(spec, reset, { immediate: true })

const left = computed(() => (spec.value?.items ?? []).map((_, i) => i).filter((i) => !picked.value.includes(i)))
const smallestLeft = computed(() => Math.min(...left.value.map((i) => logCost(i, n.value))))

function pick(i: number) {
  if (finished.value || picked.value.includes(i)) return
  const items = spec.value!.items
  const mine = logCost(i, n.value)
  if (mine > smallestLeft.value + 1e-9) {
    mistakes.value++
    msg.value = {
      text: `Not yet. At n = ${n.value.toLocaleString('en-US')}, ${items[i].label} does ${fmt(i)} steps, more than another one still in the pool. Look again.`,
      ok: false
    }
    return
  }
  picked.value = [...picked.value, i]
  msg.value = { text: `Right: ${items[i].label} does ${fmt(i)} steps at n = ${n.value.toLocaleString('en-US')}.`, ok: true }
  if (!left.value.length) {
    history.value = [...history.value, { n: n.value, order: picked.value }]
    round.value++
    picked.value = []
    msg.value = finished.value
      ? null
      : { text: `Round done. Now the same code at n = ${n.value.toLocaleString('en-US')}. Does the order change?`, ok: true }
  }
}
</script>

<template>
  <div v-if="spec" class="rg">
    <p class="how">{{ spec.intro ?? 'Tap the code that does the least work first, then the next, and so on.' }}</p>

    <template v-if="!finished">
      <p class="round">
        Round {{ round + 1 }} of {{ spec.rounds.length }}: <strong>n = {{ n.toLocaleString('en-US') }}</strong>. Tap from
        <strong>fewest</strong> steps to <strong>most</strong>.
      </p>
      <div class="pool">
        <button v-for="i in left" :key="i" class="card" @click="pick(i)">
          <code v-if="spec.items[i].code">{{ spec.items[i].code }}</code>
          <span class="lbl">{{ spec.items[i].label }}</span>
        </button>
      </div>
      <ol v-if="picked.length" class="order">
        <li v-for="i in picked" :key="i">
          <span>{{ spec.items[i].label }}</span> <small>{{ fmt(i) }}</small>
        </li>
      </ol>
      <p v-if="msg" class="msg" :class="{ ok: msg.ok }">{{ msg.text }}</p>
    </template>

    <div v-if="history.length" class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>steps (rank)</th>
            <th v-for="h in history" :key="h.n">n = {{ h.n.toLocaleString('en-US') }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(it, i) in spec.items" :key="i">
            <td>{{ it.label }}</td>
            <td v-for="h in history" :key="h.n">{{ fmt(i, h.n) }} <small>(#{{ h.order.indexOf(i) + 1 }})</small></td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="finished" class="done">
      <p><strong>Done</strong> with {{ mistakes }} mistake{{ mistakes === 1 ? '' : 's' }}.</p>
      <p v-if="spec.done" class="insight">{{ spec.done }}</p>
    </div>
    <button class="reset" @click="reset">{{ finished ? 'Play again' : 'Restart' }}</button>
  </div>
</template>

<style scoped>
.rg {
  margin: 1rem 0;
  padding: 1rem;
  border-radius: 14px;
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg-soft);
}
.how,
.round {
  margin: 0 0 0.5rem;
  font-size: 0.9rem;
  color: var(--vp-c-text-2);
}
.round {
  color: var(--vp-c-text-1);
}
.pool {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(125px, 1fr));
  gap: 0.5rem;
}
.card {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.25rem;
  text-align: left;
  border: 1px solid var(--vp-c-brand-1);
  border-radius: 10px;
  padding: 0.5rem 0.7rem;
  background: var(--vp-c-bg);
}
.card code {
  font-size: 0.72rem;
  white-space: pre-wrap;
  background: none;
  padding: 0;
}
.lbl {
  font-weight: 700;
}
.order {
  margin: 0.6rem 0 0;
  font-size: 0.9rem;
}
.order small {
  color: var(--vp-c-text-2);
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
.table-wrap {
  overflow-x: auto;
  margin-top: 0.75rem;
}
table {
  margin: 0;
  font-size: 0.85rem;
}
td small {
  color: var(--vp-c-text-2);
}
td,
th {
  white-space: nowrap;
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
