---
title: Cache Stampede (Thundering Herd)
summary: Why a cache can take your database down the moment it expires.
lenses: [cause-effect, feedback-loops, emergence, second-order]
order: 202
stage: 2
---

# Cache Stampede (Thundering Herd)

<span class="lens-tag">cause-effect</span><span class="lens-tag">feedback-loops</span><span class="lens-tag">emergence</span><span class="lens-tag">second-order</span>

*Stage 2 · Scaling Reads · stop 2 of 4*

## 1. The scenario

Your homepage shows "top 50 products". The query takes 2 seconds, so you cache the result for 5 minutes. Traffic is 5,000 requests/second, and the database is relaxed: it sees one query every 5 minutes.

At 10:05:00 the cache entry expires. By 10:05:02 the database is at 100% CPU, the homepage is timing out, and the cache is *still* empty.

## 2. Reflect: what just happened?

Nothing broke. Every component did exactly what it was told. That is the clue that this is a problem *between* the parts.

## 3. Look through the lenses

### Cause & effect: trace the chain

```
TTL expires                                        (trigger)
→ every request in the next 2 s sees a cache miss   (5,000 × 2 = ~10,000 misses)
→ each miss runs the 2-second query itself
→ 10,000 copies of the query compete for the DB     (symptom: DB at 100%)
```

The cache did not fail. The gap between *"entry is gone"* and *"entry is back"* lasts as long as the slow query, and every request that lands in that gap does the expensive work.

### Feedback loops: why it does not recover on its own

```
DB overloaded → query takes longer than 2 s → cache stays empty longer
      ↑                                                    ↓
      └──────────── more requests miss and hit the DB ←────┘
```

This is a **reinforcing loop**. The longer the refill takes, the more misses there are, which makes the refill take even longer. If queries start timing out, the cache may *never* get refilled.

### Emergence: no single culprit

No request is doing anything wrong: each one sees a miss and does the sensible thing. The stampede exists only because thousands of them act **at the same moment**. Synchronisation is the real cause, and a shared TTL is what synchronises them.

### Second-order: check the obvious fixes

| Fix | First-order effect | Second-order effect |
|---|---|---|
| Longer TTL | Fewer expiries | Same stampede, just less often; staler data |
| Bigger database | Absorbs the spike | Pays all day for a 2-second problem |
| **Lock / single-flight** (one request refills, others wait or get stale data) | Only 1 query hits the DB | Need a timeout on the lock, or a crashed holder blocks everyone |
| **Serve stale while revalidating** | Users never see the miss | Users see slightly old data for one refill |
| **TTL jitter** (5 min ± 30 s) | Keys stop expiring together | Fixes stampedes across many keys, not a single hot key |
| **Early refresh** (refill before expiry) | The gap never opens | Some extra background queries |

The strong fixes break the loop (single-flight, stale-while-revalidate) or break the synchronisation (jitter). The weak fixes only change numbers. In [leverage point](../../lenses/systems/leverage-points) terms: change a rule, not a parameter.

## 4. Concept in one sentence

> **A cache stampede is a reinforcing loop that starts when many clients see the same miss at the same moment and all try to refill it.**

## 5. Experiment (≤ 24 hours)

Simulate it in ~30 lines in your language of choice:

1. A fake "database" function that sleeps 200 ms and counts how many times it was called.
2. A dict-based cache with a 1-second TTL.
3. 200 concurrent workers reading the same key in a loop for 5 seconds.

Record the database call count. Then add single-flight (one lock per key) and run it again. **Prediction to write down before you run it:** how many DB calls with and without the lock?

## Related lenses

- [Delays](../../lenses/systems/delays): the refill time is the delay that opens the gap.
- [Stocks & Flows](../../lenses/systems/stocks-and-flows): waiting requests pile up while the refill is in progress.

---

[Road map](./)
