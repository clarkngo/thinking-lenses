<script setup lang="ts">
// N-Queens by hand: place one queen per row, top to bottom. When a row has no safe square left, back up.
import { ref, computed } from 'vue'

const props = withDefaults(defineProps<{ sizes?: number[] }>(), { sizes: () => [4, 5, 6] })
const n = ref(props.sizes[0])
const queens = ref<number[]>([]) // queens[r] = column
const tried = ref<Set<number>[]>([]) // columns already tried (and abandoned) per row
const placements = ref(0)
const backtracks = ref(0)
const mistakes = ref(0)
const msg = ref<{ text: string; ok: boolean } | null>(null)

const row = computed(() => queens.value.length)
const solved = computed(() => row.value === n.value)

function start(size = n.value) {
  n.value = size
  queens.value = []
  tried.value = Array.from({ length: size }, () => new Set<number>())
  placements.value = 0
  backtracks.value = 0
  mistakes.value = 0
  msg.value = null
}
start()

function attacker(r: number, c: number): number | undefined {
  return queens.value.findIndex((qc, qr) => qr < r && (qc === c || Math.abs(qc - c) === r - qr)) as number | undefined
}
const safe = (r: number, c: number) => attacker(r, c) === -1
const options = computed(() =>
  solved.value ? [] : Array.from({ length: n.value }, (_, c) => c).filter((c) => safe(row.value, c) && !tried.value[row.value].has(c))
)

function place(r: number, c: number) {
  if (solved.value) return
  if (r !== row.value) {
    msg.value = { text: `One row at a time: you are placing the queen for row ${row.value + 1}.`, ok: false }
    return
  }
  if (!safe(r, c)) {
    mistakes.value++
    const a = attacker(r, c)!
    msg.value = {
      text: `The queen in row ${a + 1} attacks this square (${queens.value[a] === c ? 'same column' : 'same diagonal'}). Pruned: no point exploring below it.`,
      ok: false
    }
    return
  }
  if (tried.value[r].has(c)) {
    msg.value = { text: `You already tried this square for row ${r + 1} and it led to a dead end.`, ok: false }
    return
  }
  queens.value = [...queens.value, c]
  placements.value++
  msg.value = solved.value
    ? { text: 'All queens placed. Solved.', ok: true }
    : options.value.length
      ? { text: `Row ${r + 1} done. Choose a square in row ${r + 2}.`, ok: true }
      : { text: `Row ${r + 2} has no safe untried square. Dead end: back up.`, ok: false }
}

function backUp() {
  if (!queens.value.length || solved.value) return
  if (options.value.length) {
    mistakes.value++
    msg.value = { text: `Row ${row.value + 1} still has a safe square to try. Backtracking only happens at a dead end.`, ok: false }
    return
  }
  tried.value[row.value].clear() // the rows below start fresh after the change above
  const r = queens.value.length - 1
  tried.value[r].add(queens.value[r]) // undo the choice, and remember not to repeat it
  queens.value = queens.value.slice(0, -1)
  backtracks.value++
  msg.value = options.value.length
    ? { text: `Undo: queen removed from row ${r + 1}. Try a different square in that row.`, ok: true }
    : { text: `Undo: queen removed from row ${r + 1}. That row has no other safe square either: back up again.`, ok: true }
}

const brute = computed(() => n.value ** n.value)
</script>

<template>
  <div class="qg">
    <div class="sizes">
      Board:
      <button v-for="s in sizes" :key="s" :class="{ on: s === n }" @click="start(s)">{{ s }}×{{ s }}</button>
    </div>
    <p class="how">
      Place {{ n }} queens so that none share a row, column or diagonal. Fill row 1 first, then row 2, and so on.
      Shaded squares are attacked. When a row has no safe square left, press <strong>Back up</strong>.
    </p>

    <div class="board" :style="{ gridTemplateColumns: `repeat(${n}, 1fr)` }">
      <template v-for="r in n" :key="r">
        <button
          v-for="c in n"
          :key="c"
          class="sq"
          :class="{
            shade: (r + c) % 2 === 0,
            queen: queens[r - 1] === c - 1,
            attacked: r - 1 >= row && !solved && !safe(r - 1, c - 1),
            tried: r - 1 === row && tried[r - 1]?.has(c - 1),
            active: r - 1 === row && !solved
          }"
          :aria-label="`row ${r} column ${c}`"
          @click="place(r - 1, c - 1)"
        >
          <span v-if="queens[r - 1] === c - 1">♛</span>
          <span v-else-if="r - 1 === row && tried[r - 1]?.has(c - 1)">×</span>
        </button>
      </template>
    </div>

    <div class="btns">
      <button class="primary" :disabled="!queens.length || solved" @click="backUp">Back up</button>
      <button @click="start()">Restart</button>
    </div>
    <p v-if="msg" class="msg" :class="{ ok: msg.ok }">{{ msg.text }}</p>
    <p class="status">Placements: {{ placements }} · Backtracks: {{ backtracks }}</p>

    <div v-if="solved" class="done">
      <p>
        <strong>Solved</strong> with {{ placements }} placements and {{ backtracks }} backtrack{{ backtracks === 1 ? '' : 's' }}.
        Trying every way to put one queen in each row would mean {{ n }}<sup>{{ n }}</sup> = {{ brute.toLocaleString() }} boards.
        Backtracking checked a tiny fraction, because it abandons a partial board the moment it breaks a rule.
      </p>
      <p v-if="n < sizes[sizes.length - 1]">Try the next board size: dead ends get deeper.</p>
    </div>
  </div>
</template>

<style scoped>
.qg {
  margin: 1rem 0;
  padding: 1rem;
  border-radius: 14px;
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg-soft);
}
.sizes {
  display: flex;
  gap: 0.4rem;
  align-items: center;
  font-size: 0.85rem;
  color: var(--vp-c-text-2);
}
.sizes button.on {
  background: var(--vp-c-brand-1);
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-white);
}
.how {
  font-size: 0.9rem;
  color: var(--vp-c-text-2);
  margin: 0.6rem 0;
}
.board {
  display: grid;
  max-width: 340px;
  margin: 0 auto;
  border: 2px solid var(--vp-c-text-2);
  border-radius: 4px;
  overflow: hidden;
}
.sq {
  aspect-ratio: 1;
  border: none;
  border-radius: 0;
  padding: 0;
  background: var(--vp-c-bg);
  font-size: 1.6rem;
  line-height: 1;
  color: var(--vp-c-brand-1);
  display: flex;
  align-items: center;
  justify-content: center;
}
.sq.shade {
  background: var(--vp-c-default-soft);
}
.sq.attacked {
  background: repeating-linear-gradient(45deg, var(--vp-c-danger-soft), var(--vp-c-danger-soft) 4px, transparent 4px, transparent 8px);
}
.sq.active:not(.attacked):not(.tried) {
  box-shadow: inset 0 0 0 2px var(--vp-c-success-2);
  cursor: pointer;
}
.sq.tried {
  color: var(--vp-c-text-3);
  font-size: 1.2rem;
}
.sq.queen {
  background: var(--vp-c-brand-soft);
}
.btns {
  display: flex;
  gap: 0.5rem;
  justify-content: center;
  margin-top: 0.75rem;
}
button {
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  padding: 0.35rem 0.8rem;
  font-weight: 600;
  background: var(--vp-c-bg);
}
button.primary {
  background: var(--vp-c-brand-1);
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-white);
}
button:disabled {
  opacity: 0.45;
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
  text-align: center;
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
</style>
