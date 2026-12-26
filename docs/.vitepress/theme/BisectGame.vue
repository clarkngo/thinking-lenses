<script setup lang="ts">
// Find the first broken commit among 1,000. Each test costs 10 minutes.
import { ref, computed, onMounted } from 'vue'

const N = 1000
const bad = ref(0)
const lo = ref(1) // smallest commit that could still be the first broken one
const hi = ref(N) // commit N is known to be broken
const tests = ref<{ c: number; broken: boolean }[]>([])
const input = ref<number | null>(null)
const note = ref('')
const done = computed(() => lo.value === hi.value)
const left = computed(() => hi.value - lo.value + 1)
const mid = computed(() => Math.floor((lo.value + hi.value) / 2))
const hours = (n: number) => {
  const m = n * 10
  return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${m % 60 ? (m % 60) + ' min' : ''}`.trim()
}

function reset() {
  bad.value = 1 + Math.floor(Math.random() * N)
  lo.value = 1
  hi.value = N
  tests.value = []
  input.value = null
  note.value = ''
}
onMounted(reset)

function test(c: number) {
  if (done.value) return
  c = Math.round(c)
  if (!(c >= lo.value && c < hi.value)) {
    note.value =
      c >= hi.value && c <= N
        ? `Commit ${c} is already known to be broken. Pick a suspect.`
        : c < lo.value && c >= 1
          ? `Commit ${c} is already known to be fine. Pick a suspect.`
          : `Pick a commit between ${lo.value} and ${hi.value - 1}.`
    return
  }
  note.value = ''
  const broken = c >= bad.value
  tests.value.push({ c, broken })
  if (broken) hi.value = c
  else lo.value = c + 1
}
function clickBar(e: MouseEvent) {
  const r = (e.currentTarget as HTMLElement).getBoundingClientRect()
  test(1 + Math.floor(((e.clientX - r.left) / r.width) * N))
}
const pct = (c: number) => ((c - 1) / N) * 100 + '%'
</script>

<template>
  <div class="game">
    <div class="head">
      <div><strong>{{ left }}</strong> suspect{{ left > 1 ? 's' : '' }}</div>
      <div><strong>{{ tests.length }}</strong> test{{ tests.length === 1 ? '' : 's' }} · {{ hours(tests.length) }}</div>
    </div>

    <div class="bar" role="button" aria-label="Commit timeline: click a commit to test it" @click="clickBar">
      <div class="known-good" :style="{ width: pct(lo) }" />
      <div class="suspects" :style="{ left: pct(lo), width: (left / N) * 100 + '%' }" />
      <div class="known-bad" :style="{ left: pct(hi + 1), right: 0 }" />
      <div
        v-for="(t, i) in tests"
        :key="i"
        class="tick"
        :class="t.broken ? 'b' : 'g'"
        :style="{ left: pct(t.c) }"
        :title="`#${t.c}: ${t.broken ? 'broken' : 'fine'}`"
      />
    </div>
    <div class="axis"><span>#1 · after Monday's release</span><span>#1000 · today</span></div>

    <template v-if="!done">
      <form class="controls" @submit.prevent="input && test(input)">
        <label>Test commit #<input v-model.number="input" type="number" inputmode="numeric" /></label>
        <button type="submit">Run tests</button>
        <span class="or">or click the timeline</span>
      </form>
      <p v-if="note" class="note">{{ note }}</p>
      <p v-else-if="tests.length" class="note">
        Last: #{{ tests[tests.length - 1].c }} is
        <strong :class="tests[tests.length - 1].broken ? 'tb' : 'tg'">{{ tests[tests.length - 1].broken ? 'broken' : 'fine' }}</strong>.
        Suspects now #{{ lo }} to #{{ hi }}.
        <template v-if="tests.length >= 3">
          <button class="hint" @click="test(mid)">Test the middle (#{{ mid }})</button>
        </template>
      </p>
      <p v-else class="note">Some commit between #1 and #1000 broke the tests. Every commit after it is broken too. Find it.</p>
    </template>

    <div v-else class="result">
      <p>
        <strong>Commit #{{ bad }}</strong> broke it. You needed <strong>{{ tests.length }} tests</strong> ({{ hours(tests.length) }}).
      </p>
      <ul>
        <li>Testing every commit from #1: <strong>{{ bad }} tests</strong> ({{ hours(bad) }}).</li>
        <li>Always testing the middle: <strong>at most 10 tests</strong> (1 h 40 min).</li>
      </ul>
      <button @click="reset">Play again, with a new broken commit</button>
    </div>
  </div>
</template>

<style scoped>
.game {
  margin: 1rem 0;
  padding: 1.1rem;
  border-radius: 14px;
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg-soft);
}
.head {
  display: flex;
  justify-content: space-between;
  font-size: 0.9rem;
  margin-bottom: 0.6rem;
}
.bar {
  position: relative;
  height: 46px;
  border-radius: 8px;
  overflow: hidden;
  cursor: crosshair;
  background: var(--vp-c-default-soft);
}
.known-good,
.suspects,
.known-bad {
  position: absolute;
  top: 0;
  bottom: 0;
}
.known-good {
  left: 0;
  background: var(--vp-c-success-soft);
}
.known-bad {
  background: var(--vp-c-danger-soft);
}
.suspects {
  background: repeating-linear-gradient(90deg, var(--vp-c-brand-soft) 0 3px, transparent 3px 6px);
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: -2px;
  border-radius: 6px;
  transition: all 0.35s;
}
.tick {
  position: absolute;
  top: 0;
  bottom: 0;
  width: 2px;
}
.tick.g {
  background: var(--vp-c-success-1);
}
.tick.b {
  background: var(--vp-c-danger-1);
}
.axis {
  display: flex;
  justify-content: space-between;
  font-size: 0.72rem;
  color: var(--vp-c-text-3);
  margin: 0.25rem 0 0.75rem;
}
.controls {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
}
.controls input {
  width: 5.5rem;
  margin-left: 0.25rem;
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  padding: 0.3rem 0.5rem;
  background: var(--vp-c-bg);
}
button {
  border: 1px solid var(--vp-c-brand-1);
  border-radius: 8px;
  padding: 0.35rem 0.8rem;
  font-weight: 600;
  font-size: 0.85rem;
  color: var(--vp-c-brand-1);
  background: var(--vp-c-bg);
}
.or {
  font-size: 0.8rem;
  color: var(--vp-c-text-3);
}
.note {
  margin: 0.6rem 0 0;
  font-size: 0.9rem;
  color: var(--vp-c-text-2);
}
.hint {
  margin-left: 0.4rem;
}
.tb {
  color: var(--vp-c-danger-1);
}
.tg {
  color: var(--vp-c-success-1);
}
.result p {
  margin: 0 0 0.4rem;
}
.result ul {
  margin: 0 0 0.75rem;
}
</style>
