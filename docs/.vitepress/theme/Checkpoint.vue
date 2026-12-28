<script setup lang="ts">
// A question you must commit to before you see the answer.
// Data lives in the page's frontmatter: checkpoints.<id> = { kind, q, options + answer | accept, explain }
import { ref, computed } from 'vue'
import { useData } from 'vitepress'
import { optionOrder } from './shuffle'

const props = defineProps<{ id: string }>()
const { frontmatter } = useData()

interface Cp {
  kind?: 'pretest' | 'predict' | 'check' | 'drill'
  q: string
  options?: string[]
  answer?: number
  accept?: (string | number)[]
  explain?: string
}
const c = computed<Cp | undefined>(() => frontmatter.value.checkpoints?.[props.id])
const kind = computed(() => c.value?.kind ?? 'check')
// options as shown (shuffled by question), and the right answer's index in that order
const order = computed(() => optionOrder(c.value?.q ?? props.id, c.value?.options?.length ?? 0))
const shown = computed(() => order.value.map((j) => c.value!.options![j]))
const answerShown = computed(() => order.value.indexOf(c.value?.answer ?? 0))

const picked = ref<number | null>(null)
const typed = ref('')
const revealed = ref(false)

const LABELS = {
  pretest: 'Pretest · guess before you read',
  predict: 'Predict · commit to a number',
  check: 'Check yourself',
  drill: 'Which tool?'
}
const norm = (s: unknown) => String(s).toLowerCase().replace(/[\s,~]|about/g, '')
const correct = computed(() => {
  if (!c.value) return false
  if (c.value.options) return picked.value === answerShown.value
  return (c.value.accept ?? []).map(norm).includes(norm(typed.value))
})
const verdict = computed(() => {
  if (correct.value) return 'Right.'
  return kind.value === 'pretest' ? 'Not quite, and that is useful: a wrong guess makes the real answer stick harder.' : 'Not quite.'
})

function pick(i: number) {
  if (revealed.value) return
  picked.value = i
  revealed.value = true
}
function submit() {
  if (typed.value.trim()) revealed.value = true
}
</script>

<template>
  <div v-if="c" class="cp" :class="[kind, revealed && (correct ? 'ok' : 'miss')]">
    <div class="kind">{{ LABELS[kind] }}</div>
    <p class="q">{{ c.q }}</p>

    <div v-if="c.options" class="opts">
      <button
        v-for="(o, i) in shown"
        :key="i"
        :class="{ right: revealed && i === answerShown, wrong: revealed && picked === i && i !== answerShown }"
        :disabled="revealed"
        @click="pick(i)"
      >
        {{ o }}
      </button>
    </div>
    <form v-else class="typed" @submit.prevent="submit">
      <input v-model="typed" :disabled="revealed" placeholder="Your answer" />
      <button type="submit" :disabled="revealed || !typed.trim()">Check</button>
    </form>

    <div v-if="revealed" class="explain">
      <strong>{{ verdict }}</strong>
      <template v-if="!c.options && !correct"> The answer is {{ c.accept?.[0] }}.</template>
      {{ c.explain }}
    </div>
  </div>
</template>

<style scoped>
.cp {
  margin: 1.25rem 0;
  padding: 1rem 1.1rem;
  border-radius: 12px;
  border: 1px solid var(--vp-c-divider);
  border-left: 4px solid var(--vp-c-brand-1);
  background: var(--vp-c-bg-soft);
}
.cp.pretest {
  border-left-color: var(--vp-c-warning-1);
}
.cp.drill {
  border-left-color: var(--vp-c-tip-1);
}
.kind {
  font-size: 0.7rem;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  font-weight: 700;
  color: var(--vp-c-text-3);
}
.q {
  margin: 0.3rem 0 0.75rem;
  font-weight: 600;
}
.opts {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}
.opts button,
.typed button {
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  padding: 0.4rem 0.8rem;
  background: var(--vp-c-bg);
  text-align: left;
  font-size: 0.9rem;
}
.opts button:not(:disabled):hover {
  border-color: var(--vp-c-brand-1);
}
.opts button.right {
  border-color: var(--vp-c-success-1);
  background: var(--vp-c-success-soft);
}
.opts button.wrong {
  border-color: var(--vp-c-danger-1);
  background: var(--vp-c-danger-soft);
}
.typed {
  display: flex;
  gap: 0.5rem;
}
.typed input {
  flex: 1;
  max-width: 16rem;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  padding: 0.4rem 0.6rem;
  background: var(--vp-c-bg);
}
.explain {
  margin-top: 0.75rem;
  font-size: 0.92rem;
  line-height: 1.6;
}
.ok .explain strong {
  color: var(--vp-c-success-1);
}
.miss .explain strong {
  color: var(--vp-c-warning-1);
}
</style>
