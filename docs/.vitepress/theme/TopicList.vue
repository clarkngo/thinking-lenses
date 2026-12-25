<script setup lang="ts">
import { computed } from 'vue'
import { withBase } from 'vitepress'
import { data as topics } from '../topics.data'

const props = defineProps<{ area: string }>()
const pages = computed(() => topics.filter((t) => t.area === props.area))
</script>

<template>
  <ul v-if="pages.length" class="topic-list">
    <li v-for="p in pages" :key="p.url">
      <a :href="withBase(p.url)">{{ p.title }}</a>
      <span v-if="p.summary"> — {{ p.summary }}</span>
      <div class="lenses">
        <span v-for="l in p.lenses" :key="l" class="lens-tag">{{ l }}</span>
      </div>
    </li>
  </ul>
  <p v-else class="empty">No pages yet. Ask for one: “apply second-order thinking to …”.</p>
</template>

<style scoped>
.topic-list li {
  margin-bottom: 0.75rem;
}
.lenses {
  margin-top: 0.25rem;
}
.empty {
  color: var(--vp-c-text-3);
}
</style>
