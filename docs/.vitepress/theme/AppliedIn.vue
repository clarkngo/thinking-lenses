<script setup lang="ts">
import { computed } from 'vue'
import { withBase } from 'vitepress'
import { data as topics } from '../topics.data'

const props = defineProps<{ lens: string }>()
const pages = computed(() => topics.filter((t) => t.lenses.includes(props.lens)))
</script>

<template>
  <div class="applied-in">
    <h2 id="applied-in">Applied in</h2>
    <ul v-if="pages.length">
      <li v-for="p in pages" :key="p.url">
        <a :href="withBase(p.url)">{{ p.title }}</a>
        <span class="area">{{ p.area }}</span>
      </li>
    </ul>
    <p v-else class="empty">No topic pages use this lens yet.</p>
  </div>
</template>

<style scoped>
.area {
  margin-left: 0.5rem;
  font-size: 0.8em;
  color: var(--vp-c-text-3);
}
.empty {
  color: var(--vp-c-text-3);
}
</style>
