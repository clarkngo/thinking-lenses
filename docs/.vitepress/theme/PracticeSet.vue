<script setup lang="ts">
// LeetCode practice set. On a stop it lists that page's `practice:` problems (frontmatter)
// with a timer and an attempt log; with `all` it lists every problem due for a re-solve.
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useData, withBase } from 'vitepress'
import { data as topics } from '../topics.data'
import { prettyDate, today } from './srs'
import {
  loadLog,
  saveLog,
  record,
  idOf,
  lcUrl,
  isDue,
  RESULT_LABEL,
  RETRY_DAYS,
  ALONE_DAYS,
  type PracticeLog,
  type Problem,
  type Result
} from './practice'

const props = defineProps<{ all?: boolean }>()
const { frontmatter } = useData()

type Row = Problem & { from?: string; url?: string }

const log = ref<PracticeLog>({})
const ready = ref(false)
const now = ref(Date.now())
let tick: ReturnType<typeof setInterval> | undefined
// On the Review page, keep today's list fixed so a problem stays visible after you log it.
const dueAtLoad = ref<Set<string>>(new Set())
onMounted(() => {
  log.value = loadLog()
  dueAtLoad.value = new Set(Object.keys(log.value).filter((id) => isDue(log.value[id])))
  ready.value = true
  tick = setInterval(() => (now.value = Date.now()), 1000)
})
onUnmounted(() => clearInterval(tick))

const everyProblem = computed<Row[]>(() =>
  topics.flatMap((t) => t.practice.map((p) => ({ ...p, from: t.title, url: t.url })))
)
const rows = computed<Row[]>(() =>
  props.all ? everyProblem.value.filter((p) => dueAtLoad.value.has(idOf(p))) : frontmatter.value.practice ?? []
)
const tried = computed(() => everyProblem.value.filter((p) => log.value[idOf(p)]))
const nextResolve = computed(
  () => tried.value.map((p) => log.value[idOf(p)].due).filter((d): d is string => !!d && d > today()).sort()[0]
)
const stillDue = computed(() => rows.value.filter((p) => isDue(log.value[idOf(p)])).length)
const aloneCount = computed(() => rows.value.filter((p) => log.value[idOf(p)]?.log.some((a) => a.result === 'alone')).length)

// timer: one problem at a time
const TARGET = 25 * 60
const timing = ref<{ id: string; start: number } | null>(null)
const elapsed = computed(() => (timing.value ? Math.floor((now.value - timing.value.start) / 1000) : 0))
const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
function startTimer(p: Row) {
  timing.value = { id: idOf(p), start: Date.now() }
  now.value = Date.now()
}

// logging
const logging = ref<string | null>(null)
const minutes = ref<number | ''>('')
function openLog(p: Row) {
  logging.value = idOf(p)
  minutes.value = timing.value?.id === idOf(p) ? Math.max(1, Math.ceil(elapsed.value / 60)) : ''
}
const justLogged = ref<Record<string, string>>({})
function logAttempt(p: Row, r: Result) {
  const id = idOf(p)
  const state = record(log.value[id], r, minutes.value || undefined)
  log.value = { ...log.value, [id]: state }
  saveLog(log.value)
  if (timing.value?.id === id) timing.value = null
  logging.value = null
  justLogged.value = {
    ...justLogged.value,
    [id]:
      state.box === 2
        ? 'Mastered: solved alone twice in a row.'
        : r === 'alone'
          ? `Nice. Re-solve it from scratch in ${ALONE_DAYS} days to make it stick.`
          : `Logged. It comes back in ${RETRY_DAYS} days: re-solve it from a blank editor, without peeking.`
  }
}

function status(p: Row) {
  const s = log.value[idOf(p)]
  if (!s) return { text: 'Not tried', cls: '' }
  if (s.box === 2) return { text: 'Mastered ✓', cls: 'mastered' }
  if (isDue(s)) return { text: 'Re-solve today', cls: 'due' }
  return { text: `Re-solve ${prettyDate(s.due!)}`, cls: 'later' }
}
const shortDate = (iso: string) => new Date(iso + 'T12:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
</script>

<template>
  <div class="practice">
    <p v-if="!ready" class="muted">Loading your practice log…</p>

    <template v-else>
      <template v-if="all">
        <p v-if="stillDue" class="big">{{ stillDue }} problem{{ stillDue > 1 ? 's' : '' }} to re-solve today</p>
        <p v-else-if="rows.length" class="big">All re-solves done for today. ✓</p>
        <p v-if="!stillDue && tried.length" class="muted">
          <template v-if="!rows.length">No re-solves due. </template><template v-if="nextResolve">Next re-solve: <strong>{{ prettyDate(nextResolve) }}</strong>.</template>
        </p>
        <p v-if="!tried.length" class="muted">No problems logged yet. Each stop ends with a practice set; log your attempts there.</p>
        <p v-if="stillDue" class="muted">Start from a blank editor. Don't open your old submission.</p>
      </template>
      <p v-else class="muted">
        {{ aloneCount }} / {{ rows.length }} solved alone.
      </p>

      <div v-for="p in rows" :key="p.lc" class="problem">
        <div class="head">
          <a :href="lcUrl(p)" target="_blank" rel="noreferrer" class="name">{{ p.lc }}. {{ p.title }}</a>
          <span class="level" :class="p.level.toLowerCase()">{{ p.level }}</span>
          <span class="status" :class="status(p).cls">{{ status(p).text }}</span>
        </div>
        <a v-if="all && p.url" class="from" :href="withBase(p.url)">from {{ p.from }}</a>

        <div class="actions">
          <button v-if="timing?.id !== idOf(p)" @click="startTimer(p)">Start 25-min timer</button>
          <span v-else class="timer" :class="{ over: elapsed >= TARGET }">
            ⏱ {{ clock(elapsed) }}
            <template v-if="elapsed >= TARGET"> · time's up: take a hint or read the solution</template>
          </span>
          <button class="primary" @click="logging === idOf(p) ? (logging = null) : openLog(p)">Log attempt</button>
        </div>

        <div v-if="logging === idOf(p)" class="log-panel">
          <label>
            Minutes
            <input v-model.number="minutes" type="number" inputmode="numeric" placeholder="optional" />
          </label>
          <div class="outcomes">
            <button class="alone" @click="logAttempt(p, 'alone')">Solved alone<small>all tests passed, no help</small></button>
            <button class="hint" @click="logAttempt(p, 'hint')">Needed a hint<small>incl. the hint below</small></button>
            <button class="solution" @click="logAttempt(p, 'solution')">Read the solution<small>or got stuck</small></button>
          </div>
        </div>
        <p v-if="justLogged[idOf(p)]" class="logged">{{ justLogged[idOf(p)] }}</p>

        <details>
          <summary>Hint: what is the yes/no question?</summary>
          <p>{{ p.hint }}</p>
        </details>
        <details>
          <summary>Check your approach (after you solve it)</summary>
          <pre>{{ p.sketch }}</pre>
        </details>

        <p v-if="log[idOf(p)]?.log.length" class="history">
          <span v-for="(a, i) in log[idOf(p)].log" :key="i">
            {{ shortDate(a.date) }} · {{ RESULT_LABEL[a.result] }}<template v-if="a.min"> · {{ a.min }} min</template>
          </span>
        </p>
      </div>
    </template>
  </div>
</template>

<style scoped>
.practice {
  margin: 1rem 0;
}
.big {
  font-size: 1.15rem;
  font-weight: 600;
  margin: 0 0 0.5rem;
}
.muted {
  color: var(--vp-c-text-2);
  margin: 0 0 0.75rem;
}
.problem {
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  padding: 0.9rem 1rem;
  margin-bottom: 0.75rem;
  background: var(--vp-c-bg-soft);
}
.head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
}
.name {
  font-weight: 600;
  margin-right: auto;
}
.level,
.status {
  font-size: 0.72rem;
  font-weight: 600;
  padding: 0.1rem 0.5rem;
  border-radius: 999px;
  background: var(--vp-c-default-soft);
  color: var(--vp-c-text-2);
}
.level.easy {
  color: var(--vp-c-success-1);
  background: var(--vp-c-success-soft);
}
.level.medium {
  color: var(--vp-c-warning-1);
  background: var(--vp-c-warning-soft);
}
.level.hard {
  color: var(--vp-c-danger-1);
  background: var(--vp-c-danger-soft);
}
.status.due {
  color: var(--vp-c-danger-1);
  background: var(--vp-c-danger-soft);
}
.status.mastered {
  color: var(--vp-c-success-1);
  background: var(--vp-c-success-soft);
}
.status.later {
  color: var(--vp-c-brand-1);
  background: var(--vp-c-brand-soft);
}
.from {
  display: block;
  font-size: 0.8rem;
  margin-top: 0.2rem;
}
.actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
  margin: 0.7rem 0 0.3rem;
}
.timer {
  font-family: var(--vp-font-family-mono);
  font-size: 0.85rem;
  color: var(--vp-c-text-2);
}
.timer.over {
  color: var(--vp-c-danger-1);
}
button {
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  padding: 0.35rem 0.85rem;
  font-weight: 600;
  font-size: 0.85rem;
  background: var(--vp-c-bg);
}
button.primary {
  background: var(--vp-c-brand-1);
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-white);
}
.log-panel {
  margin: 0.5rem 0;
  padding: 0.75rem;
  border-radius: 10px;
  background: var(--vp-c-bg);
  border: 1px solid var(--vp-c-divider);
}
.log-panel label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.85rem;
  color: var(--vp-c-text-2);
  margin-bottom: 0.6rem;
}
.log-panel input {
  width: 6rem;
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  padding: 0.25rem 0.5rem;
  background: var(--vp-c-bg-soft);
}
.outcomes {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 0.5rem;
}
.outcomes button {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}
.outcomes small {
  font-weight: 400;
  font-size: 0.7rem;
  color: var(--vp-c-text-2);
}
.alone {
  border-color: var(--vp-c-success-2);
}
.hint {
  border-color: var(--vp-c-warning-2);
}
.solution {
  border-color: var(--vp-c-danger-2);
}
.logged {
  font-size: 0.85rem;
  color: var(--vp-c-brand-1);
  margin: 0.4rem 0;
}
details {
  margin-top: 0.4rem;
  font-size: 0.88rem;
}
summary {
  cursor: pointer;
  color: var(--vp-c-text-2);
}
details p {
  margin: 0.4rem 0 0;
}
pre {
  margin: 0.4rem 0 0;
  padding: 0.6rem 0.75rem;
  border-radius: 8px;
  background: var(--vp-c-bg);
  font-size: 0.8rem;
  line-height: 1.5;
  overflow-x: auto;
  white-space: pre;
}
.history {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem 1rem;
  font-size: 0.75rem;
  color: var(--vp-c-text-3);
  margin: 0.5rem 0 0;
}
</style>
