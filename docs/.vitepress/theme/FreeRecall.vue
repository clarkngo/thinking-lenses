<script setup lang="ts">
// "Write everything you remember", then compare with the key points (frontmatter `recall`).
// Your text is kept in this browser so you can compare it with next time's.
import { ref, computed, onMounted, watch } from 'vue'
import { useData } from 'vitepress'

const { frontmatter, page } = useData()
const points = computed<string[]>(() => frontmatter.value.recall ?? [])
const key = computed(() => `thinking-lenses:recall:${page.value.relativePath}`)

const text = ref('')
const compared = ref(false)
const ticks = ref<boolean[]>([])
onMounted(() => {
  text.value = localStorage.getItem(key.value) ?? ''
})
watch(text, (v) => localStorage.setItem(key.value, v))
const score = computed(() => ticks.value.filter(Boolean).length)
</script>

<template>
  <div class="recall">
    <textarea
      v-model="text"
      rows="7"
      placeholder="Scroll so this page is out of view, then write everything you remember: the idea, the template, the numbers, when to use it, when not to. Messy is fine."
    />
    <button v-if="!compared" class="primary" :disabled="text.trim().length < 20" @click="compared = true">
      Compare with the key points
    </button>
    <div v-else class="points">
      <p class="hint">Tick each point your notes covered, even roughly.</p>
      <label v-for="(p, i) in points" :key="i">
        <input v-model="ticks[i]" type="checkbox" />
        <span>{{ p }}</span>
      </label>
      <p class="score">
        {{ score }} / {{ points.length }}.
        <template v-if="score === points.length">Everything. Lock it in below.</template>
        <template v-else>The points you missed are what your review cards will drill.</template>
      </p>
    </div>
  </div>
</template>

<style scoped>
.recall {
  margin: 1rem 0;
}
textarea {
  width: 100%;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  padding: 0.75rem;
  font: inherit;
  background: var(--vp-c-bg-soft);
  margin-bottom: 0.5rem;
}
button {
  border-radius: 8px;
  padding: 0.45rem 1rem;
  font-weight: 600;
}
button.primary {
  background: var(--vp-c-brand-1);
  color: var(--vp-c-white);
}
button:disabled {
  opacity: 0.45;
}
.points label {
  display: flex;
  gap: 0.6rem;
  align-items: flex-start;
  padding: 0.35rem 0;
  cursor: pointer;
}
.points input {
  margin-top: 0.35rem;
}
.hint,
.score {
  color: var(--vp-c-text-2);
  font-size: 0.9rem;
}
.score {
  font-weight: 600;
}
</style>
