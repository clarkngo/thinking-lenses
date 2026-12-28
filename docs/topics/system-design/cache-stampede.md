---
title: Cache Stampede (Thundering Herd)
summary: Why a cache can take your database down the moment it expires, and the fixes that break the loop instead of only moving the numbers.
lenses: [cause-effect, feedback-loops, emergence, second-order]
order: 202
stage: 2

checkpoints:
  pre1:
    kind: pretest
    q: "A homepage query takes 2 s and is cached for 5 minutes. Traffic is 5,000 requests a second. When the entry expires, how many requests might run the query?"
    options: ["About 10,000", "1", "About 5"]
    answer: 0
    explain: "Every request in the 2-second gap misses: 5,000 × 2 = 10,000 copies of the same query."
  pre2:
    kind: pretest
    q: "Which fix stops a single hot key's stampede?"
    options: ["Let one request refill it while the others wait or get the stale value", "A longer TTL", "A bigger database"]
    answer: 0
    explain: "A longer TTL makes stampedes rarer, not smaller. Single-flight makes them 1 query."
  pre3:
    kind: pretest
    q: "Every key in a cache was set at deploy time with the same 5-minute TTL. What happens at minute 5?"
    options: ["They all expire together and refill at once", "Nothing special", "Only the hottest key expires"]
    answer: 0
    explain: "A shared TTL synchronises expiries. Random jitter spreads them out."
  reflect:
    q: "Nothing broke and every request did the sensible thing. Then why did the database fall over?"
    options:
      - "Thousands of requests acted at the same moment, and an overloaded database made the gap longer, which let more requests in"
      - "One bad request"
      - "The cache crashed"
    answer: 0
    explain: "A problem between the parts: synchronisation plus a reinforcing loop."
  chain:
    q: "Put the chain in order."
    options:
      - "TTL expires → every request in the refill gap misses → each runs the slow query → the DB saturates"
      - "DB saturates → TTL expires → misses"
      - "Misses → TTL expires → DB saturates"
    answer: 0
    explain: "The gap between 'entry gone' and 'entry back' lasts as long as the slow query, and everyone inside it does the expensive work."
  loop:
    q: "Why doesn't it recover by itself?"
    options:
      - "Overload makes the query slower, which keeps the cache empty longer, which sends more requests to the DB: a reinforcing loop"
      - "It always recovers in 2 s"
      - "Because the TTL is too long"
    answer: 0
    explain: "If queries start timing out, the refill may never finish."
  misses:
    kind: predict
    q: "The overloaded database now takes 20 s per query instead of 2. At 5,000 requests a second, how many misses pile up before the refill finishes?"
    accept: ["100000", "100,000"]
    explain: "5,000 × 20 = 100,000: ten times the first wave, from the same trigger."
  fixes:
    q: "Which fixes change a rule rather than a number?"
    options:
      - "Single-flight, serve-stale-while-revalidating, TTL jitter and early refresh"
      - "Longer TTL and a bigger database"
      - "More cache memory"
    answer: 0
    explain: "Longer TTLs and bigger databases only move the threshold. The others break the loop or the synchronisation."
  lockto:
    q: "With single-flight, the request holding the refill lock crashes. What do you need?"
    options: ["A timeout on the lock so another request can take over", "Nothing", "A longer TTL"]
    answer: 0
    explain: "Second-order: the fix adds a new failure mode, a stuck lock blocking everyone."
  d1:
    kind: drill
    q: "Database CPU spikes to 100% every 5 minutes exactly, then falls."
    options: ["A stampede on a hot key's expiry: single-flight or early refresh", "A slow disk", "A memory leak", "Too few indexes"]
    answer: 0
    explain: "Regular spikes on the TTL period are the signature."
  d2:
    kind: drill
    q: "After every deploy, the cache is flushed and the database struggles for minutes."
    options: ["Stampede on a cold cache: warm it or ramp traffic", "Increase TTL", "Use LRU", "Add CPUs to the cache"]
    answer: 0
    explain: "Every key misses at once."
  d3:
    kind: drill
    q: "1,000 keys expire in the same second. With ±30 s of jitter, about how many refills per second?"
    accept: ["17", "16.7", "16", "about 17"]
    explain: "1,000 spread across 60 s ≈ 17 per second."
  d4:
    kind: drill
    q: "Showing a 2-second-old version of 'top products' is fine. Best fix?"
    options: ["Serve stale while one request revalidates", "Block until fresh", "Disable the cache", "Shorter TTL"]
    answer: 0
    explain: "Users never see the miss and the database sees one query."
  d5:
    kind: drill
    q: "You double the database's size to survive the spike."
    options: ["Pays all day for a 2-second problem; fix the stampede instead", "The right fix", "Makes the loop worse", "Removes the need for a cache"]
    answer: 0
    explain: "A parameter change, not a rule change."

template: |
  import random, threading
  locks = {}

  def get(key):
      value = cache.get(key)
      if value is not None:
          return value
      lock = locks.setdefault(key, threading.Lock())
      with [[lock]]:
          value = [[cache.get(key)]]          # someone may have refilled it
          if value is None:
              value = load_from_db(key)
              cache.set(key, value, ttl=300 + [[random.uniform(-30, 30)]])
      return value

recall:
  - "A stampede: a hot entry expires and every request in the refill gap runs the slow query (5,000/s × 2 s = 10,000)."
  - "It's a reinforcing loop: overload slows the query, which lengthens the gap, which adds misses."
  - "It's emergent: each request is sensible; the harm comes from acting at the same moment."
  - "A shared TTL synchronises expiries; jitter (5 min ± 30 s) spreads them."
  - "Single-flight: one request refills, the rest wait or get stale data; the lock needs a timeout."
  - "Serve stale while revalidating: users never see the miss."
  - "Early refresh: refill before expiry so the gap never opens."
  - "Longer TTLs and bigger databases change numbers, not the loop."

cards:
  - q: "What is a cache stampede?"
    a: "Many requests miss the same expired entry at once and all run the slow refill."
  - q: "Size of the first wave?"
    a: "Request rate × refill time: 5,000/s × 2 s = 10,000 queries."
  - q: "Why doesn't a stampede recover by itself?"
    a: "Reinforcing loop: overload slows the refill, so more requests miss."
  - q: "What is single-flight?"
    a: "One request per key refills it; others wait or get stale data."
  - q: "What does TTL jitter fix?"
    a: "Many keys expiring at the same moment (not a single hot key)."
  - q: "What is stale-while-revalidate?"
    a: "Serve the old value while one background request refreshes it."
  - q: "New risk single-flight adds?"
    a: "A crashed lock holder blocks everyone: give the lock a timeout."
  - q: "Why are a longer TTL or bigger DB weak fixes?"
    a: "They change parameters; the stampede still happens, just less often or with more headroom."

labs:
  herd:
    mode: calc
    intro: "A homepage shows 'top 50 products'. The query takes 2 seconds, the result is cached for 5 minutes, and traffic is 5,000 requests a second. At 10:05:00 the entry expires."
    done: "The trigger was harmless; the damage came from everyone acting at once and the loop that made the gap longer. The strong fixes change who does the work (one request) or when (jittered, early), not how big the database is."
    rounds:
      - q: "How many requests run the 2-second query before the cache is refilled?"
        lines:
          - { label: requests per second, f: "5000", name: r, given: true }
          - { label: refill time, f: "2", name: t, unit: s, given: true }
          - { label: misses in the gap, f: "r * t" }
        options: ["About 10,000", "1", "5,000"]
        answer: 0
        explain: "Each miss runs the query itself, so 10,000 copies compete for the database."
      - q: "With 10,000 copies running, the query now takes 20 s. How many misses pile up?"
        lines:
          - { label: requests per second, f: "5000", name: r, given: true }
          - { label: refill time under load, f: "20", name: t, unit: s, given: true }
          - { label: misses in the gap, f: "r * t" }
        options: ["100,000", "10,000", "20"]
        answer: 0
        explain: "The reinforcing loop: a longer gap lets in more requests, which make the gap longer still."
      - q: "Add single-flight: one request per key refills, the others wait. Database queries?"
        lines:
          - { label: requests in the gap, f: "5000 * 2", given: true }
          - { label: queries that reach the database, f: "1" }
        options: ["1", "10,000", "100"]
        answer: 0
        explain: "The loop never starts. The other 9,999 wait about 2 s, or get the stale value if you also serve stale."
      - q: "1,000 keys were all set at deploy with TTL 300 s. Add ±30 s of random jitter. Refills per second at minute 5?"
        lines:
          - { label: keys, f: "1000", name: k, given: true }
          - { label: "without jitter: refills in 1 s", f: "k", name: a, given: true }
          - { label: jitter window, f: "60", name: w, unit: s, given: true }
          - { label: with jitter, f: "k / w", unit: "/s" }
        options: ["About 17", "1,000", "About 300"]
        answer: 0
        explain: "Jitter breaks the synchronisation across keys. It doesn't help one hot key, which needs single-flight."
      - q: "Serve stale while one request revalidates. During the 2-second refill, how many users wait?"
        lines:
          - { label: requests during refill, f: "5000 * 2", given: true }
          - { label: served the old value at once, f: "5000 * 2" }
          - { label: users who wait, f: "0" }
        options: ["None", "10,000", "Half"]
        answer: 0
        explain: "They see data a couple of seconds old, which is fine for 'top products' and wrong for a bank balance."
---

# Cache Stampede (Thundering Herd)

<span class="lens-tag">cause-effect</span><span class="lens-tag">feedback-loops</span><span class="lens-tag">emergence</span><span class="lens-tag">second-order</span>

*Stage 2 · Scaling Reads · stop 2 of 4*

::: tip How this page works (about 20 minutes)
You will **guess** first, **watch a cache expire under load** before you see the rules, **fill in** a stampede-proof cache read, and finish by **writing down everything you remember**. Then 8 cards go into your [review deck](/review).
:::

## 0. Pretest

Answer before reading anything. Guessing wrong is fine: it makes the right answer stick harder when you meet it.

<Checkpoint id="pre1" />
<Checkpoint id="pre2" />
<Checkpoint id="pre3" />

## 1. Play: 10:05:00

<LabPlay id="herd" />

## 2. Reflect

<Checkpoint id="reflect" />

## 3. Look through the lenses

### 3a. Cause and effect: trace the chain

```
TTL expires                                        (trigger)
→ every request in the next 2 s sees a cache miss   (5,000 × 2 = ~10,000 misses)
→ each miss runs the 2-second query itself
→ 10,000 copies of the query compete for the DB     (symptom: DB at 100%)
```

<Checkpoint id="chain" />

### 3b. Feedback loops and emergence: why it gets worse

```
DB overloaded → query takes longer than 2 s → cache stays empty longer
      ↑                                                    ↓
      └──────────── more requests miss and hit the DB ←────┘
```

This is a **reinforcing loop**. And no request did anything wrong: the stampede exists only because thousands acted at the same moment. A shared TTL is what synchronises them.

<Checkpoint id="loop" />
<Checkpoint id="misses" />

### 3c. Second-order thinking: check the obvious fixes

| Fix | First-order effect | Second-order effect |
|---|---|---|
| Longer TTL | Fewer expiries | Same stampede, less often; staler data |
| Bigger database | Absorbs the spike | Pays all day for a 2-second problem |
| **Single-flight** (one request refills) | 1 query hits the DB | The lock needs a timeout, or a crashed holder blocks everyone |
| **Serve stale while revalidating** | Users never see the miss | Users see slightly old data for one refill |
| **TTL jitter** (5 min ± 30 s) | Keys stop expiring together | Fixes many keys, not a single hot key |
| **Early refresh** | The gap never opens | Some extra background queries |

In [leverage point](/lenses/systems/leverage-points) terms: change a rule, not a parameter.

<Checkpoint id="fixes" />
<Checkpoint id="lockto" />

```python
import random, threading
locks = {}

def get(key):
    value = cache.get(key)
    if value is not None:
        return value
    lock = locks.setdefault(key, threading.Lock())
    with lock:
        value = cache.get(key)          # someone may have refilled it
        if value is None:
            value = load_from_db(key)
            cache.set(key, value, ttl=300 + random.uniform(-30, 30))
    return value
```

Now write it yourself. Scroll the code above out of view first.

<FillTemplate />

## 4. Memory hooks

::: info The story
**A shop opens its doors at 9:00 sharp** and the whole queue rushes the one cashier, who slows down, so the queue grows. Hand out one ticket to fetch the stock (single-flight), or open the doors at random times (jitter).
:::

::: info The picture
**A herd of buffalo all spooked at the same instant**, running at one narrow gate.
:::

::: info The rhyme
**One expiry, ten thousand knocks; let one refill and the rest wait at the locks.**
:::

::: info The numbers
5,000/s × 2 s = **10,000** misses. At 20 s: **100,000**. Single-flight: **1** query. 1,000 keys ± 30 s: **17**/s.
:::

## 5. Spot it: stampede or something else?

<Checkpoint id="d1" />
<Checkpoint id="d2" />
<Checkpoint id="d3" />
<Checkpoint id="d4" />
<Checkpoint id="d5" />

**The tells:**

- Spikes on the TTL period → a hot key expiring.
- Spikes after deploys or cache restarts → cold cache.
- Many keys with the same TTL set at once → add jitter.
- The fix proposed is "bigger" or "longer" → a parameter, not a rule.

## 6. Concept in one sentence

> **A cache stampede is a reinforcing loop that starts when many clients see the same miss at the same moment and all try to refill it, so the fix is to let one request refill (or serve stale) and to stop expiries lining up.**

## 7. Free recall

Write everything you remember about cache stampedes, then compare with the key points.

<FreeRecall />

## 8. Lock it in

<ReviewDeck />

## Experiment (≤ 24 hours)

Simulate it in about 30 lines:

1. A fake "database" function that sleeps 200 ms and counts how many times it was called.
2. A dict-based cache with a 1-second TTL.
3. 200 threads reading the same key in a loop for 5 seconds.

**Write your prediction first:** how many database calls with and without the lock? Then run both versions using `get` above.

---

[Road map](./) · Related: [Caching](./caching) · [Queues & Back-pressure](./queues-and-backpressure) · [Consistent Hashing](./consistent-hashing) · lens page [Feedback loops](/lenses/systems/feedback-loops)
