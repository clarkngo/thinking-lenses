<script setup lang="ts">
// Code with blanks to fill from memory. Frontmatter `template`, blanks written as [[answer||alternative]].
import { ref, computed } from 'vue'
import { useData } from 'vitepress'

const props = defineProps<{ field?: string }>()
const { frontmatter } = useData()

type Seg = { text: string } | { blank: number; answers: string[] }
const segs = computed<Seg[]>(() => {
  const src: string = frontmatter.value[props.field ?? 'template'] ?? ''
  const out: Seg[] = []
  let n = 0
  let last = 0
  for (const m of src.matchAll(/\[\[(.+?)\]\]/g)) {
    out.push({ text: src.slice(last, m.index) })
    out.push({ blank: n++, answers: m[1].split('||') })
    last = m.index! + m[0].length
  }
  out.push({ text: src.slice(last) })
  return out
})
const blanks = computed(() => segs.value.filter((s): s is { blank: number; answers: string[] } => 'blank' in s))

const values = ref<string[]>([])
const checked = ref(false)
const revealed = ref(false)
const squash = (s: string) => (s ?? '').replace(/\s+/g, '')
const isRight = (b: { blank: number; answers: string[] }) => b.answers.map(squash).includes(squash(values.value[b.blank]))
const score = computed(() => blanks.value.filter(isRight).length)

function reveal() {
  blanks.value.forEach((b) => (values.value[b.blank] = b.answers[0]))
  revealed.value = true
  checked.value = true
}
function reset() {
  values.value = []
  checked.value = false
  revealed.value = false
}
</script>

<template>
  <div class="fill">
    <pre><code><template v-for="(s, i) in segs" :key="i"><template v-if="'text' in s">{{ s.text }}</template><input
      v-else
      v-model="values[s.blank]"
      :class="checked && (isRight(s) ? 'right' : 'wrong')"
      :style="{ width: Math.max(...s.answers.map((a) => a.length)) + 2 + 'ch' }"
      spellcheck="false"
      autocapitalize="off"
      autocomplete="off"
      @input="checked = false"
    /></template></code></pre>
    <div class="bar">
      <button class="primary" @click="checked = true">Check</button>
      <button @click="reveal">Show answers</button>
      <button @click="reset">Clear</button>
      <span v-if="checked && !revealed" class="score">
        {{ score }} / {{ blanks.length }}{{ score === blanks.length ? ' · from memory. That is the one that counts.' : '' }}
      </span>
    </div>
  </div>
</template>

<style scoped>
.fill pre {
  margin: 0;
  padding: 1rem;
  border-radius: 10px;
  background: var(--vp-code-block-bg);
  overflow-x: auto;
  font-family: var(--vp-font-family-mono);
  font-size: 0.88rem;
  line-height: 1.9;
}
.fill code {
  background: none;
  padding: 0;
  font-size: inherit;
}
input {
  font: inherit;
  padding: 0 0.3rem;
  border: none;
  border-bottom: 2px dashed var(--vp-c-brand-1);
  background: var(--vp-c-brand-soft);
  border-radius: 4px 4px 0 0;
  color: var(--vp-c-text-1);
}
input.right {
  border-bottom: 2px solid var(--vp-c-success-1);
  background: var(--vp-c-success-soft);
}
input.wrong {
  border-bottom: 2px solid var(--vp-c-danger-1);
  background: var(--vp-c-danger-soft);
}
.bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
  margin-top: 0.6rem;
}
button {
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  padding: 0.35rem 0.8rem;
  font-size: 0.85rem;
  background: var(--vp-c-bg);
}
button.primary {
  background: var(--vp-c-brand-1);
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-white);
}
.score {
  font-size: 0.85rem;
  color: var(--vp-c-text-2);
}
</style>
