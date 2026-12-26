<script setup lang="ts">
// Flashcard session. On a topic page it drills that page's `cards:` (frontmatter)
// and schedules them; with `all` it shows every card that is due, across all pages.
import { ref, computed, onMounted } from 'vue'
import { useData, withBase } from 'vitepress'
import { data as topics } from '../topics.data'
import { load, save, next, intervalFor, whenLabel, prettyDate, today, dateIn, type Deck, type Grade } from './srs'

const props = defineProps<{ all?: boolean }>()
const { frontmatter, page } = useData()

interface Card {
  id: string
  q: string
  a: string
  from: string
  url: string
}

const pageUrl = computed(() => '/' + page.value.relativePath.replace(/(index)?\.md$/, ''))
const pageCards = computed<Card[]>(() =>
  (frontmatter.value.cards ?? []).map((c: { q: string; a: string }, i: number) => ({
    id: `${pageUrl.value}#${i}`,
    q: c.q,
    a: c.a,
    from: frontmatter.value.title,
    url: pageUrl.value
  }))
)
const allCards = computed<Card[]>(() =>
  topics.flatMap((t) => t.cards.map((c, i) => ({ id: `${t.url}#${i}`, q: c.q, a: c.a, from: t.title, url: t.url })))
)

const deck = ref<Deck>({})
const ready = ref(false)
onMounted(() => {
  deck.value = load()
  ready.value = true
})

const inDeck = computed(() => allCards.value.filter((c) => deck.value[c.id]))
const due = computed(() => inDeck.value.filter((c) => deck.value[c.id].due <= today()))
const pageScheduled = computed(() => pageCards.value.filter((c) => deck.value[c.id]))
const nextDue = (cards: Card[]) =>
  cards.map((c) => deck.value[c.id]?.due).filter(Boolean).sort()[0] as string | undefined

// session
const queue = ref<Card[]>([])
const running = ref(false)
const finished = ref(false)
const shown = ref(false)
const attempt = ref('')
const results = ref({ good: 0, hard: 0, again: 0 })
const current = computed(() => queue.value[0])

function start() {
  const cards = props.all ? due.value : pageCards.value
  queue.value = [...cards].sort(() => Math.random() - 0.5) // shuffled: mixing beats order
  lapsed.clear()
  results.value = { good: 0, hard: 0, again: 0 }
  running.value = true
  finished.value = false
  shown.value = false
  attempt.value = ''
}

const lapsed = new Set<string>() // forgotten earlier in this session

function rate(g: Grade) {
  const c = current.value
  // A card forgotten today comes back tomorrow, even if the retry in this session went well.
  const state = lapsed.has(c.id) ? { box: 1, due: dateIn(1) } : next(deck.value[c.id], g)
  if (g === 'again') lapsed.add(c.id)
  deck.value = { ...deck.value, [c.id]: state }
  save(deck.value)
  results.value[g]++
  queue.value.shift()
  if (g === 'again') queue.value.push(c) // see it again before the session ends
  shown.value = false
  attempt.value = ''
  if (!queue.value.length) {
    running.value = false
    finished.value = true
  }
}
const label = (g: Grade) => whenLabel(intervalFor(deck.value[current.value?.id], g).days)
</script>

<template>
  <div class="deck">
    <template v-if="!ready">
      <p class="muted">Loading your deck…</p>
    </template>

    <!-- idle -->
    <template v-else-if="!running && !finished">
      <template v-if="all">
        <p v-if="due.length" class="big">{{ due.length }} card{{ due.length > 1 ? 's' : '' }} due today</p>
        <p v-else-if="inDeck.length" class="big">Nothing due. Next review: {{ prettyDate(nextDue(inDeck)!) }}.</p>
        <p v-else class="muted">
          Your deck is empty. Finish the <strong>Lock it in</strong> section at the end of a stop to add its cards.
        </p>
        <p v-if="inDeck.length" class="muted">{{ inDeck.length }} cards in your deck.</p>
        <button v-if="due.length" class="primary" @click="start">Start review</button>
      </template>
      <template v-else>
        <p v-if="pageScheduled.length" class="muted">
          These {{ pageCards.length }} cards are in your deck. Next review: <strong>{{ prettyDate(nextDue(pageScheduled)!) }}</strong>.
        </p>
        <p v-else class="muted">
          {{ pageCards.length }} cards. Answer each from memory <em>before</em> revealing it, then rate yourself honestly. That
          schedules the card: easy ones come back later, hard ones sooner.
        </p>
        <button class="primary" @click="start">{{ pageScheduled.length ? 'Practise these cards again' : `Lock in ${pageCards.length} cards` }}</button>
      </template>
    </template>

    <!-- card -->
    <template v-else-if="running && current">
      <div class="meta">
        <span>{{ queue.length }} left</span>
        <a v-if="all" :href="withBase(current.url)">{{ current.from }}</a>
      </div>
      <div class="card">
        <p class="q">{{ current.q }}</p>
        <textarea
          v-if="!shown"
          v-model="attempt"
          rows="3"
          placeholder="Answer from memory: type it, or say it out loud"
        />
        <template v-else>
          <p v-if="attempt" class="attempt"><span>You wrote</span>{{ attempt }}</p>
          <div class="a">{{ current.a }}</div>
        </template>
      </div>
      <button v-if="!shown" class="primary" @click="shown = true">Show answer</button>
      <div v-else class="rate">
        <button class="again" @click="rate('again')">Forgot<small>{{ label('again') }}</small></button>
        <button class="hard" @click="rate('hard')">Shaky<small>{{ label('hard') }}</small></button>
        <button class="good" @click="rate('good')">Got it<small>{{ label('good') }}</small></button>
      </div>
    </template>

    <!-- done -->
    <template v-else-if="finished">
      <p class="big">Done. ✓</p>
      <p class="muted">
        Got it {{ results.good }} · Shaky {{ results.hard }} · Forgot {{ results.again }}.
        <template v-if="nextDue(all ? inDeck : pageScheduled)">
          Next review: <strong>{{ prettyDate(nextDue(all ? inDeck : pageScheduled)!) }}</strong>.
        </template>
      </p>
      <p v-if="!all" class="muted">
        When cards are due, they wait for you on the <a :href="withBase('/review')">Review</a> page, mixed with cards from other stops.
      </p>
      <button @click="finished = false">Close</button>
    </template>
  </div>
</template>

<style scoped>
.deck {
  margin: 1rem 0;
  padding: 1.25rem;
  border-radius: 14px;
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg-soft);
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
.meta {
  display: flex;
  justify-content: space-between;
  font-size: 0.8rem;
  color: var(--vp-c-text-3);
  margin-bottom: 0.5rem;
}
.card {
  background: var(--vp-c-bg);
  border-radius: 10px;
  padding: 1rem;
  margin-bottom: 0.75rem;
  border: 1px solid var(--vp-c-divider);
}
.q {
  font-weight: 600;
  margin: 0 0 0.75rem;
}
textarea {
  width: 100%;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  padding: 0.5rem;
  font: inherit;
  background: var(--vp-c-bg-soft);
}
.attempt {
  font-size: 0.85rem;
  color: var(--vp-c-text-2);
  white-space: pre-wrap;
  margin: 0 0 0.5rem;
}
.attempt span {
  display: block;
  font-size: 0.7rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--vp-c-text-3);
}
.a {
  white-space: pre-wrap;
  font-family: var(--vp-font-family-mono);
  font-size: 0.85rem;
  line-height: 1.6;
  padding: 0.75rem;
  border-radius: 8px;
  background: var(--vp-c-brand-soft);
}
button {
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  padding: 0.45rem 1rem;
  font-weight: 600;
  background: var(--vp-c-bg);
}
button.primary {
  background: var(--vp-c-brand-1);
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-white);
}
.rate {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 0.5rem;
}
.rate button {
  display: flex;
  flex-direction: column;
  align-items: center;
}
.rate small {
  font-weight: 400;
  font-size: 0.72rem;
  color: var(--vp-c-text-2);
}
.again {
  border-color: var(--vp-c-danger-2);
}
.hard {
  border-color: var(--vp-c-warning-2);
}
.good {
  border-color: var(--vp-c-success-2);
}
</style>
