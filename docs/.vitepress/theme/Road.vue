<script setup lang="ts">
import { computed, ref, onMounted } from 'vue'
import { withBase } from 'vitepress'
import { data as topics } from '../topics.data'
import { road as dsa } from '../dsa-road'
import { road as ai } from '../ai-road'
import { road as systemDesign } from '../system-design-road'
import { loadLog, idOf, solvedAlone, type PracticeLog } from './practice'

const SYSTEMS = new Set(['feedback-loops', 'stocks-and-flows', 'delays', 'bottlenecks', 'leverage-points', 'emergence'])
const lensUrl = (id: string) => withBase(`/lenses/${SYSTEMS.has(id) ? 'systems' : 'analytical'}/${id}`)

// One road per area; each stop lights up when docs/topics/<area>/<slug>.md exists.
const props = withDefaults(defineProps<{ area?: string }>(), { area: 'dsa' })
const ROADS = { dsa, ai, 'system-design': systemDesign }
const road = computed(() => ROADS[props.area as keyof typeof ROADS] ?? dsa)
const written = computed(() => new Set(topics.filter((t) => t.area === props.area).map((t) => t.url.split('/').pop())))
const stages = computed(() =>
  road.value.map((s) => {
    const stops = s.stops.map((stop) => ({ ...stop, live: written.value.has(stop.slug) }))
    return { ...s, stops, done: stops.filter((x) => x.live).length, slugs: s.stops.map((x) => x.slug) }
  })
)
// LeetCode practice per stage, read from this browser's practice log
const log = ref<PracticeLog>({})
onMounted(() => (log.value = loadLog()))
const practice = (slugs: string[]) => {
  const probs = topics.filter((t) => t.area === props.area && slugs.includes(t.url.split('/').pop()!)).flatMap((t) => t.practice)
  return { total: probs.length, alone: probs.filter((p) => solvedAlone(log.value[idOf(p)])).length }
}
const total = computed(() => road.value.reduce((n, s) => n + s.stops.length, 0))
const doneTotal = computed(() => stages.value.reduce((n, s) => n + s.done, 0))
</script>

<template>
  <div class="road">
    <div class="progress">
      <div class="bar"><div class="fill" :style="{ width: (doneTotal / total) * 100 + '%' }" /></div>
      <span>{{ doneTotal }} / {{ total }} stops written</span>
    </div>

    <section v-for="s in stages" :key="s.n" class="stage" :class="{ complete: s.done === s.stops.length }">
      <div class="marker">{{ s.n }}</div>
      <div class="body">
        <h2 :id="'stage-' + s.n">Stage {{ s.n }}: {{ s.title }}</h2>
        <p class="goal">{{ s.goal }}</p>

        <div class="stops">
          <component
            :is="stop.live ? 'a' : 'div'"
            v-for="stop in s.stops"
            :key="stop.slug"
            class="stop"
            :class="{ live: stop.live }"
            :href="stop.live ? withBase(`/topics/${area}/${stop.slug}`) : undefined"
          >
            <span class="stop-title">{{ stop.title }}</span>
            <span class="lens-tag">{{ stop.lens }}</span>
            <span v-if="!stop.live" class="soon">not written yet</span>
          </component>
        </div>

        <p v-if="practice(s.slugs).total" class="lc">
          LeetCode: <strong>{{ practice(s.slugs).alone }} / {{ practice(s.slugs).total }}</strong> solved alone
        </p>

        <details class="check">
          <summary>Mastery check</summary>
          <ol>
            <li v-for="(c, i) in s.check" :key="i">{{ c }}</li>
          </ol>
          <p v-if="area === 'dsa'" class="drill">
            Drill the tells for this stage on
            <a href="https://clarkngo.github.io/tells/" target="_blank" rel="noreferrer">Tells</a>.
          </p>
        </details>
      </div>
    </section>
  </div>
</template>

<style scoped>
.progress {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin: 1rem 0 2rem;
  font-size: 0.85rem;
  color: var(--vp-c-text-2);
}
.bar {
  flex: 1;
  height: 8px;
  border-radius: 999px;
  background: var(--vp-c-default-soft);
  overflow: hidden;
}
.fill {
  height: 100%;
  background: var(--vp-c-brand-1);
  transition: width 0.4s;
}

.stage {
  position: relative;
  display: grid;
  grid-template-columns: 2.5rem 1fr;
  gap: 1rem;
  padding-bottom: 1.5rem;
}
/* the road: a line joining the stage markers */
.stage:not(:last-child)::before {
  content: '';
  position: absolute;
  left: calc(1.25rem - 1px);
  top: 2.5rem;
  bottom: 0;
  width: 2px;
  background: var(--vp-c-divider);
}
.marker {
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 50%;
  display: grid;
  place-items: center;
  font-weight: 700;
  border: 2px solid var(--vp-c-brand-1);
  color: var(--vp-c-brand-1);
  background: var(--vp-c-bg);
}
.complete .marker {
  background: var(--vp-c-brand-1);
  color: var(--vp-c-white);
}
.body h2 {
  margin: 0.35rem 0 0.25rem;
  padding: 0;
  border: 0;
  font-size: 1.15rem;
}
.goal {
  margin: 0 0 0.75rem;
  color: var(--vp-c-text-2);
}

.stops {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(170px, 1fr));
  gap: 0.6rem;
}
.stop {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.3rem;
  padding: 0.7rem 0.8rem;
  border-radius: 10px;
  border: 1px dashed var(--vp-c-divider);
  color: var(--vp-c-text-3);
  text-decoration: none !important;
}
.stop.live {
  border: 1px solid var(--vp-c-brand-1);
  background: var(--vp-c-brand-soft);
  color: var(--vp-c-text-1);
  transition: transform 0.15s;
}
.stop.live:hover {
  transform: translateY(-2px);
}
.stop-title {
  font-weight: 600;
}
.stop:not(.live) .lens-tag {
  opacity: 0.55;
}
.lc {
  font-size: 0.85rem;
  color: var(--vp-c-text-2);
  margin: 0.75rem 0 0;
}
.soon {
  font-size: 0.72rem;
}

.check {
  margin-top: 0.75rem;
  font-size: 0.9rem;
}
.check summary {
  cursor: pointer;
  font-weight: 600;
  color: var(--vp-c-brand-1);
}
.check ol {
  margin: 0.5rem 0;
}
.drill {
  margin: 0;
  color: var(--vp-c-text-2);
}
</style>
