---
title: Caching
summary: A cache keeps a copy of hot data closer and faster than its source. A few items get most of the reads, so a small cache absorbs most of the load, and the hard part is keeping copies fresh.
lenses: [pareto, stocks-and-flows, second-order]
order: 201
stage: 2

checkpoints:
  pre1:
    kind: pretest
    q: "A database gets 10,000 reads a second. What cache hit rate cuts that to 1,000?"
    options: ["90%", "10%", "99%"]
    answer: 0
    explain: "Only misses reach the database: 10,000 × (1 − 0.9) = 1,000."
  pre2:
    kind: pretest
    q: "A shop has 1 million products and popularity follows a typical long tail. Caching the top 1% (10,000 products) serves roughly what share of reads?"
    options: ["About two thirds", "About 1%", "About 10%"]
    answer: 0
    explain: "Under a Zipf distribution the top 1% of 1M items gets about 68% of requests. That's why small caches work."
  pre3:
    kind: pretest
    q: "A product's price changes in the database. What's the simplest safe thing to do to its cache entry?"
    options: ["Delete it, so the next read reloads it", "Leave it until the TTL expires", "Update the cache first, then the database"]
    answer: 0
    explain: "Delete-on-write with cache-aside. Updating the cache first can leave it holding a value the database never committed."
  reflect:
    q: "Which round shows why caches pay off so well?"
    options:
      - "The long-tail round: a cache 1% of the size of the data catches about two thirds of the reads"
      - "The memory round: caches are cheap"
      - "The latency round: caches are always 20× faster"
    answer: 0
    explain: "Skewed access is the whole reason caching works. With uniform access, a 1% cache would catch 1% of reads."
  hitrate:
    q: "Going from a 95% to a 99% hit rate…"
    options:
      - "Cuts database load 5× (5% misses → 1% misses)"
      - "Barely matters: it's only 4 points"
      - "Doubles database load"
    answer: 0
    explain: "Think in miss rate, not hit rate. Each halving of misses halves the load on the source."
  patterns:
    q: "Cache-aside vs write-through?"
    options:
      - "Cache-aside: the app reads the cache, loads from the DB on a miss and fills the cache. Write-through: every write goes to the cache and the DB together, so reads stay warm"
      - "They are the same"
      - "Write-through never touches the database"
    answer: 0
    explain: "Write-back (write to cache, flush to DB later) is faster for writes but can lose data if the cache dies."
  evict:
    q: "The cache is full and a new item arrives. What does LRU evict?"
    options: ["The item read least recently", "A random item", "The biggest item"]
    answer: 0
    explain: "Least recently used. It keeps the working set if recent reads predict future ones, which they usually do."
  mem:
    kind: predict
    q: "Cache the 10,000 hottest products at 5 KB each. How many MB?"
    accept: ["50", "50 MB", "50mb"]
    explain: "10,000 × 5 KB = 50 MB: a rounding error in one server's RAM."
  stale:
    q: "TTL is 5 minutes and you delete on write. When can a user still see an old price?"
    options:
      - "If the delete fails or races with a concurrent read that refills the old value: the TTL caps how long that lasts"
      - "Never"
      - "Always for 5 minutes"
    answer: 0
    explain: "The TTL is the safety net for missed invalidations. Pick it from how stale the data may be, not from performance."
  layers:
    q: "Where can a cache live?"
    options:
      - "Browser, CDN edge, in-process memory, a shared cache like Redis, and the database's own buffer pool"
      - "Only in Redis"
      - "Only in the browser"
    answer: 0
    explain: "Each layer closer to the user saves more time and is harder to invalidate."
  d1:
    kind: drill
    q: "Hit rate is 50% and the database is still overloaded. Most keys are read once."
    options: ["Caching won't help much: access isn't skewed; fix the query or scale the DB", "Make the cache bigger", "Lower the TTL", "Add a CDN"]
    answer: 0
    explain: "No reuse, no benefit."
  d2:
    kind: drill
    q: "Users report seeing their old profile photo for minutes after changing it."
    options: ["Invalidate (delete) the cache entry on write", "Raise the TTL", "Add more cache memory", "Use LRU"]
    answer: 0
    explain: "A staleness problem, not a capacity one."
  d3:
    kind: drill
    q: "Reads 20,000/s, hit rate 98%. Database reads per second?"
    accept: ["400"]
    explain: "20,000 × 0.02 = 400."
  d4:
    kind: drill
    q: "Bank balances shown on a transfer confirmation page."
    options: ["Read from the database, not a cache", "Cache for 5 minutes", "Cache at the CDN", "Cache in the browser"]
    answer: 0
    explain: "Some reads must be fresh. Cache what tolerates staleness."
  d5:
    kind: drill
    q: "Redis restarts and the database is overwhelmed for 10 minutes."
    options: ["A cold cache: warm it gradually or keep a replica of the cache", "Lower the TTL", "Raise the TTL", "Use write-back"]
    answer: 0
    explain: "If the source can't handle load without the cache, the cache is now part of your availability."

template: |
  def get_product(pid):
      item = [[cache.get(pid)]]
      if item is not None:
          return item
      item = [[db.query(pid)]]
      cache.set(pid, item, ttl=300)
      return item

  def update_price(pid, price):
      db.update(pid, price)
      [[cache.delete(pid)]]

  def db_load(reads_per_s, hit_rate):
      return [[reads_per_s * (1 - hit_rate)]]

recall:
  - "A cache keeps a copy of hot data somewhere faster; only misses reach the source."
  - "Database load = reads × miss rate: 95% → 99% hits cuts it 5×."
  - "Skew makes caches work: the top 1% of a Zipf catalogue gets about two thirds of reads."
  - "Average latency = hit rate × hit time + miss rate × miss time (95% × 1 ms + 5% × 21 ms = 2 ms)."
  - "Cache-aside: read cache, on miss load and fill; on write update the DB then delete the entry."
  - "Write-through keeps the cache warm on writes; write-back is fast but can lose data."
  - "LRU evicts the least recently used; the TTL caps staleness when an invalidation is missed."
  - "A cold or failed cache sends full load to the source: the cache is part of availability."

cards:
  - q: "Database load behind a cache?"
    a: "Reads × miss rate."
  - q: "Why does a small cache catch most reads?"
    a: "Access is skewed (Zipf/Pareto): top 1% of 1M items ≈ 68% of reads."
  - q: "Average latency with a cache?"
    a: "hit rate × hit time + miss rate × (lookup + source time)."
  - q: "Cache-aside read and write?"
    a: "Read: cache, else DB then fill. Write: update DB, then delete the cache entry."
  - q: "Write-through vs write-back?"
    a: "Write-through writes cache and DB together; write-back writes cache now, DB later (faster, riskier)."
  - q: "What does LRU evict?"
    a: "The least recently used item."
  - q: "What is the TTL for, if you invalidate on write?"
    a: "A cap on staleness when an invalidation is missed or races."
  - q: "Danger of a cold cache?"
    a: "Full read load hits the source at once; warm it gradually."

labs:
  cache:
    mode: calc
    intro: "A shop's product API serves 10,000 reads a second from a database. Add a cache, round by round."
    done: "The cache worked because a few products get most reads, and its value was set by the miss rate, not the hit rate. Everything left to worry about is freshness: what happens when the database changes."
    rounds:
      - q: "To cut database reads from 10,000/s to 1,000/s, what hit rate do you need?"
        lines:
          - { label: reads per second, f: "10000", name: reads, given: true }
          - { label: hit rate, f: "0.9", name: h }
          - { label: reach the database, f: "reads * (1 - h)", unit: "/s" }
        options: ["90%", "10%", "99%"]
        answer: 0
        explain: "Only misses reach the database. 90% hits leaves 10% of 10,000 = 1,000."
      - q: "Tuning lifts the hit rate from 95% to 99%. Database load falls by…"
        lines:
          - { label: reads per second, f: "10000", name: reads, given: true }
          - { label: at 95% hits, f: "reads * 0.05", name: a, unit: "/s" }
          - { label: at 99% hits, f: "reads * 0.01", name: b, unit: "/s" }
          - { label: reduction, f: "a / b", unit: "×" }
        options: ["5×", "4%", "2×"]
        answer: 0
        explain: "500/s → 100/s. The last few points of hit rate are the most valuable ones."
      - q: "A cache hit takes 1 ms; a miss checks the cache (1 ms) then the database (20 ms). Average latency at 95% hits?"
        lines:
          - { label: hit rate, f: "0.95", name: h, given: true }
          - { label: hit time, f: "1", name: th, unit: ms, given: true }
          - { label: miss time, f: "1 + 20", name: tm, unit: ms, given: true }
          - { label: average, f: "h * th + (1 - h) * tm", unit: ms }
        options: ["About 2 ms", "About 11 ms", "About 20 ms"]
        answer: 0
        explain: "0.95 + 1.05 = 2 ms. But the 5% that miss still take 21 ms: the p99 is set by misses."
      - q: "1 million products, popularity follows a Zipf curve. Caching only the top 10,000 serves what share of reads?"
        lines:
          - { label: products, f: "1e6", name: n, given: true }
          - { label: cached (top), f: "1e4", name: k, given: true }
          - { label: "share of reads (Zipf: H(k) / H(n))", f: "(Math.log(k) + 0.5772) / (Math.log(n) + 0.5772) * 100", unit: "%" }
        options: ["About 68%", "About 1%", "About 99%"]
        answer: 0
        explain: "H(n) ≈ ln n + 0.577 is the harmonic number. 1% of the items, two thirds of the reads: the Pareto shape."
      - q: "Each of those 10,000 products is 5 KB in the cache. Memory needed?"
        lines:
          - { label: items, f: "1e4", name: k, given: true }
          - { label: bytes each, f: "5e3", name: b, given: true }
          - { label: memory, f: "k * b / 1e6", unit: MB }
        options: ["50 MB", "5 GB", "500 KB"]
        answer: 0
        explain: "50 MB fits in any server's RAM. Cache size is rarely the hard part; invalidation is."
---

# Caching

<span class="lens-tag">pareto</span><span class="lens-tag">stocks-and-flows</span><span class="lens-tag">second-order</span>

*Stage 2 · Scaling Reads · stop 1 of 4*

::: tip How this page works (about 20 minutes)
You will **guess** first, **add a cache to a busy API** before you see the rules, **fill in** cache-aside code, and finish by **writing down everything you remember**. Then 8 cards go into your [review deck](/review).
:::

## 0. Pretest

Answer before reading anything. Guessing wrong is fine: it makes the right answer stick harder when you meet it.

<Checkpoint id="pre1" />
<Checkpoint id="pre2" />
<Checkpoint id="pre3" />

## 1. Play: cache a product API

<LabPlay id="cache" />

## 2. Reflect

<Checkpoint id="reflect" />

## 3. Look through the lenses

### 3a. Pareto: a few keys get most of the reads

Real access is skewed: a few products, users or pages take most requests. Under a Zipf distribution (named after the linguist George Zipf), the k-th most popular item gets traffic proportional to 1/k, and the top 1% of a million items collects about 68% of reads.

```
uniform access     cache 1% of items  →  ~1% hits      (caching is pointless)
Zipf access        cache 1% of items  →  ~68% hits     (caching is cheap and huge)
```

Measure in **miss rate**: the source sees reads × miss rate.

<Checkpoint id="hitrate" />
<Checkpoint id="mem" />

### 3b. Stocks and flows: what's in the cache

The cache is a stock: misses fill it, evictions and expiries drain it. When it's full, a policy decides what leaves.

<Checkpoint id="evict" />
<Checkpoint id="layers" />

```python
def get_product(pid):
    item = cache.get(pid)
    if item is not None:
        return item
    item = db.query(pid)
    cache.set(pid, item, ttl=300)
    return item

def update_price(pid, price):
    db.update(pid, price)
    cache.delete(pid)

def db_load(reads_per_s, hit_rate):
    return reads_per_s * (1 - hit_rate)
```

Now write it yourself. Scroll the code above out of view first.

<FillTemplate />

### 3c. Second-order thinking: two copies can disagree

A cache is a second copy of the truth, and every write now has to change both. The patterns differ in which copy is right when something fails:

```
cache-aside     read: cache → miss → DB → fill      write: DB, then delete entry
write-through   write: cache + DB together           reads stay warm
write-back      write: cache now, DB later           fastest writes, data at risk
```

<Checkpoint id="patterns" />
<Checkpoint id="stale" />

## 4. Memory hooks

::: info The story
**A librarian keeps the 50 most-borrowed books on the front desk.** Two thirds of requests never need a trip to the stacks. When a new edition arrives, the desk copy has to go, or readers get the old one.
:::

::: info The picture
**A small bucket under a big tap**: catches most of the drips because they all fall in the same place.
:::

::: info The rhyme
**Count the misses, not the hits; the hot few keys are where it fits; delete on write or the copy splits.**
:::

::: info The numbers
90% hits → **1,000** of 10,000. 95% → 99% = **5×** less load. Average **2 ms**. Top 1% ≈ **68%** of reads. 10,000 × 5 KB = **50 MB**.
:::

## 5. Spot it: will a cache help?

<Checkpoint id="d1" />
<Checkpoint id="d2" />
<Checkpoint id="d3" />
<Checkpoint id="d4" />
<Checkpoint id="d5" />

**The tells:**

- Same keys read over and over → cache them.
- Low hit rate with no reuse → caching won't help.
- Old values after an update → invalidation.
- Must-be-fresh data (money, permissions) → read the source.
- Source can't survive without the cache → plan for a cold cache.

## 6. Concept in one sentence

> **A cache serves repeated reads from a faster copy, so because access is skewed a small cache absorbs most of the load, the source sees only the miss rate, and the real work is invalidating copies when the data changes.**

## 7. Free recall

Write everything you remember about caching, then compare with the key points.

<FreeRecall />

## 8. Lock it in

<ReviewDeck />

## Experiment (≤ 24 hours)

1. Wrap a slow function of yours (an API call or a query) with `functools.lru_cache(maxsize=100)`.
2. Generate 10,000 calls whose keys follow a long tail: `random.choices(range(10_000), weights=[1/k for k in range(1, 10_001)], k=10_000)`.
3. **Write your prediction first:** the hit rate with `maxsize=100` (1% of keys). Then check it with `cache_info()`, and again with uniform random keys.

---

[Road map](./) · Related: [Cache Stampede](./cache-stampede) · [CDNs & Edge Caching](./cdns) · [Hash Maps](/topics/dsa/hash-maps) · lens page [Pareto](/lenses/analytical/pareto)
