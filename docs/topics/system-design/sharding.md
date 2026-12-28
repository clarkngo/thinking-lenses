---
title: Sharding
summary: Sharding splits one dataset across machines by a key, so each holds a slice of the data and the traffic. The shard key decides everything — even load or hot spots, cheap queries or scatter-gather.
lenses: [deconstructing-complexity, pareto, second-order]
order: 301
stage: 3

checkpoints:
  pre1:
    kind: pretest
    q: "You have 20 TB of data and 50,000 writes a second. Each machine holds 2 TB and handles 8,000 writes a second. How many shards?"
    options: ["10", "7", "17"]
    answer: 0
    explain: "Storage needs 10, writes need 7: take the larger. Size for whichever limit you hit first."
  pre2:
    kind: pretest
    q: "A messaging app shards messages by the date they were sent. What goes wrong?"
    options: ["Every write today lands on one shard: a hot spot", "Nothing", "Old messages are lost"]
    answer: 0
    explain: "A key that rises with time sends all new writes to the newest shard, however many shards you have."
  pre3:
    kind: pretest
    q: "Shards are chosen by hash(key) mod 10. You add an 11th shard. About what share of keys move?"
    options: ["About 91%", "About 9%", "None"]
    answer: 0
    explain: "Only keys with the same remainder mod 10 and mod 11 stay put: 10 in every 110. Consistent hashing moves about 1/11 instead."
  reflect:
    q: "What decided whether each design in the game worked?"
    options:
      - "The shard key: whether it spread load evenly and kept each common query on one shard"
      - "The number of machines"
      - "The database brand"
    answer: 0
    explain: "Pick the key from the access patterns, then count shards."
  why:
    q: "When do you shard instead of buying a bigger machine?"
    options:
      - "When one machine can't hold the data or absorb the writes, even after caching, indexes and read replicas"
      - "As soon as you have users"
      - "Never"
    answer: 0
    explain: "Sharding adds lasting complexity: cross-shard queries, rebalancing, distributed transactions. Use it last."
  schemes:
    q: "Hash vs range sharding?"
    options:
      - "Hash: spreads keys evenly but range queries hit every shard. Range: keeps nearby keys together (good for scans) but sequential keys create hot spots"
      - "Same thing"
      - "Range is always better"
    answer: 0
    explain: "A directory (a lookup table of key → shard) is the third option: flexible, but one more thing to keep available."
  keypick:
    q: "Messaging app: the main query is 'messages in conversation X, newest first'. Shard key?"
    options:
      - "conversation_id: each conversation's messages live on one shard"
      - "message_id: spreads evenly but every conversation read hits every shard"
      - "sent_date"
    answer: 0
    explain: "Shard by what you query by. The hot spot left is a giant group chat, which you may need to split further."
  hot:
    kind: predict
    q: "100 shards. One huge group chat produces 2% of all traffic and lives on one shard. That shard's load is about how many times an average shard's? (round to a whole number)"
    accept: ["3", "3x", "3×"]
    explain: "Average 1%; the hot shard gets 2% + its 1% share of the rest ≈ 2.98%: about 3×."
  scatter:
    q: "A query that doesn't include the shard key…"
    options:
      - "Must go to every shard (scatter-gather), so its latency is set by the slowest shard"
      - "Is just as fast"
      - "Fails"
    answer: 0
    explain: "With 10 shards at 1% slow each, about 10% of these queries are slow: the fan-out tail."
  d1:
    kind: drill
    q: "One shard runs at 90% CPU while the others idle at 20%."
    options: ["A hot key or skewed shard key: split it or change the key", "Add the same CPU to all", "Add a cache to the idle ones", "Nothing"]
    answer: 0
    explain: "Skew, not capacity."
  d2:
    kind: drill
    q: "A user-search query (by name) is slow on a table sharded by user_id."
    options: ["It scatter-gathers every shard: add a secondary index or search service", "Add shards", "Shard by date", "Drop the index"]
    answer: 0
    explain: "The query doesn't contain the shard key."
  d3:
    kind: drill
    q: "Sharded by hash mod N. Adding one machine moves almost all data."
    options: ["Use consistent hashing (or many virtual shards mapped to machines)", "Never add machines", "Use mod N+2", "Shard by date"]
    answer: 0
    explain: "Rebalancing cost is a property of the scheme."
  d4:
    kind: drill
    q: "A transfer must update two accounts that live on different shards."
    options: ["A cross-shard transaction (two-phase commit or a saga), or co-locate related data", "It just works", "Use a cache", "Shard by amount"]
    answer: 0
    explain: "The second-order cost of splitting data."
  d5:
    kind: drill
    q: "Logs keyed by timestamp, range-sharded. Writes all hit one shard."
    options: ["Prefix the key with a hash or bucket so writes spread", "Add more shards", "Use bigger machines", "Shard by date"]
    answer: 0
    explain: "Monotonic keys plus range sharding make a hot spot."

template: |
  import hashlib, math

  def shard_for(key, n_shards):
      h = int(hashlib.md5(key.encode()).hexdigest(), 16)
      return [[h % n_shards]]

  def shards_needed(data_tb, tb_per_node, writes_per_s, writes_per_node):
      by_storage = math.ceil(data_tb / tb_per_node)
      by_writes = [[math.ceil(writes_per_s / writes_per_node)]]
      return [[max(by_storage, by_writes)]]

recall:
  - "Sharding splits data across machines by a shard key; each shard holds a slice of data and traffic."
  - "Size shards by the first limit you hit: 20 TB / 2 TB = 10, 50k / 8k writes = 7 → 10."
  - "Hash sharding spreads evenly; range sharding keeps nearby keys together but hot-spots on rising keys."
  - "Shard by what you query by (conversation_id for chat), so common queries hit one shard."
  - "Queries without the shard key scatter to every shard and inherit the fan-out tail."
  - "Skew: one key with 2% of traffic on 100 shards makes its shard about 3× average."
  - "hash mod N moves ~91% of keys going 10 → 11; consistent hashing moves ~1/11."
  - "Cross-shard transactions and joins are the lasting cost: shard last."

cards:
  - q: "What is sharding?"
    a: "Splitting one dataset across machines by a key, so each holds a slice."
  - q: "How many shards?"
    a: "The larger of data ÷ per-node storage and writes ÷ per-node writes."
  - q: "Hash vs range sharding?"
    a: "Hash: even, but range queries hit all shards. Range: scans are local, but rising keys hot-spot."
  - q: "How to choose a shard key?"
    a: "From the main query: keep each common query on one shard, and spread load evenly."
  - q: "What is scatter-gather?"
    a: "A query without the shard key sent to every shard; as slow as the slowest."
  - q: "Keys that move with hash mod N when N goes 10 → 11?"
    a: "About 91%; consistent hashing moves about 9%."
  - q: "What is a hot spot?"
    a: "A shard overloaded by a popular key or a skewed key choice."
  - q: "Lasting costs of sharding?"
    a: "Cross-shard queries, joins and transactions, plus rebalancing."

labs:
  shard:
    mode: calc
    intro: "A messaging app has outgrown one database. Split it."
    done: "Counting shards was the easy part. Every hard round came back to the key: rising keys and huge conversations make hot spots, queries without the key fan out, and the wrong scheme makes growing expensive."
    rounds:
      - q: "20 TB of data, 50,000 writes a second. Each node holds 2 TB and handles 8,000 writes a second. Shards needed?"
        lines:
          - { label: data, f: "20", name: d, unit: TB, given: true }
          - { label: per node, f: "2", name: dn, unit: TB, given: true }
          - { label: writes, f: "50000", name: w, unit: "/s", given: true }
          - { label: per node, f: "8000", name: wn, unit: "/s", given: true }
          - { label: for storage, f: "Math.ceil(d / dn)", name: a }
          - { label: for writes, f: "Math.ceil(w / wn)", name: b }
          - { label: shards, f: "Math.max(a, b)" }
        options: ["10", "7", "17"]
        answer: 0
        explain: "Storage is the binding limit here. Add headroom for growth, since resharding later is costly."
      - q: "30 shards, sharded by the day a message was sent. Today's write load on the busiest shard?"
        lines:
          - { label: writes per second, f: "50000", name: w, given: true }
          - { label: shards, f: "30", name: n, given: true }
          - { label: if hashed evenly, f: "w / n", unit: "/s per shard" }
          - { label: by date (all on today's shard), f: "w", unit: "/s on one shard" }
        options: ["50,000/s on one shard", "1,667/s each", "25,000/s"]
        answer: 0
        explain: "29 shards idle while one melts. Range sharding on a rising key is a classic hot spot."
      - q: "Shard by conversation_id across 100 shards. One giant group chat has 2% of all traffic. Its shard's load vs average?"
        lines:
          - { label: shards, f: "100", name: n, given: true }
          - { label: hot chat's share, f: "0.02", name: s, given: true }
          - { label: average shard, f: "1 / n * 100", name: avg, unit: "%" }
          - { label: hot shard, f: "(s + (1 - s) / n) * 100", name: hot, unit: "%" }
          - { label: ratio, f: "hot / avg", unit: "×" }
        options: ["About 3×", "About 1×", "About 100×"]
        answer: 0
        explain: "Pareto again: a few keys carry most traffic. Very large chats may need their own shard or splitting by (chat, time bucket)."
      - q: "Search by sender name has no shard key, so it queries all 10 shards. Each is slow 1% of the time. How often is the search slow?"
        lines:
          - { label: chance one shard is slow, f: "0.01", name: p, given: true }
          - { label: shards queried, f: "10", name: n, given: true }
          - { label: search is slow, f: "(1 - (1 - p) ** n) * 100", unit: "%" }
        options: ["About 10%", "1%", "About 63%"]
        answer: 0
        explain: "Scatter-gather inherits the fan-out tail. A separate search index keyed by name avoids it."
      - q: "Shards chosen by hash mod 10. You add an 11th. What share of keys must move?"
        lines:
          - { label: stay put (same remainder mod 10 and mod 11), f: "10 / 110 * 100", name: stay, unit: "%" }
          - { label: with consistent hashing, f: "1 / 11 * 100", unit: "%" }
          - { label: move with mod N, f: "100 - stay", unit: "%" }
        options: ["About 91%", "About 9%", "About 50%"]
        answer: 0
        explain: "Almost everything moves under mod N. That's the problem consistent hashing (the next stop) solves."
---

# Sharding

<span class="lens-tag">deconstructing-complexity</span><span class="lens-tag">pareto</span><span class="lens-tag">second-order</span>

*Stage 3 · Scaling Data · stop 1 of 4*

::: tip How this page works (about 20 minutes)
You will **guess** first, **split a messaging app's database** before you see the rules, **fill in** a shard picker, and finish by **writing down everything you remember**. Then 8 cards go into your [review deck](/review).
:::

## 0. Pretest

Answer before reading anything. Guessing wrong is fine: it makes the right answer stick harder when you meet it.

<Checkpoint id="pre1" />
<Checkpoint id="pre2" />
<Checkpoint id="pre3" />

## 1. Play: split the messages table

<LabPlay id="shard" />

## 2. Reflect

<Checkpoint id="reflect" />

## 3. Look through the lenses

### 3a. Deconstructing complexity: one table, many slices

Sharding (horizontal partitioning) gives each machine a slice of the rows. A router maps every key to its shard.

```
           ┌─ shard 0: conversations whose hash % 4 == 0
key ─ hash ┼─ shard 1: … == 1
           ├─ shard 2: … == 2
           └─ shard 3: … == 3
```

<Checkpoint id="why" />
<Checkpoint id="schemes" />

```python
import hashlib, math

def shard_for(key, n_shards):
    h = int(hashlib.md5(key.encode()).hexdigest(), 16)
    return h % n_shards

def shards_needed(data_tb, tb_per_node, writes_per_s, writes_per_node):
    by_storage = math.ceil(data_tb / tb_per_node)
    by_writes = math.ceil(writes_per_s / writes_per_node)
    return max(by_storage, by_writes)
```

Now write it yourself. Scroll the code above out of view first.

<FillTemplate />

### 3b. Pareto: traffic isn't even

Even with a perfect hash, a few keys (celebrity accounts, huge group chats) carry outsized traffic, and a shard holding one of them runs hot.

<Checkpoint id="keypick" />
<Checkpoint id="hot" />

### 3c. Second-order thinking: what splitting breaks

Everything that used to be one query on one machine now depends on the key:

```
query includes shard key   → one shard           fast, independent
query lacks shard key      → every shard         scatter-gather, fan-out tail
update spans two shards    → coordination        two-phase commit or a saga
add a machine              → keys move           mod N: ~all · consistent hashing: ~1/N
```

<Checkpoint id="scatter" />

## 4. Memory hooks

::: info The story
**A post office sorts letters into bins by postcode.** Delivery is fast because each carrier takes one bin, until one postcode is a stadium on match day.
:::

::: info The picture
**A pizza cut into slices**, with all the toppings piled on one slice.
:::

::: info The rhyme
**Split by what you look things up by; hash it wide or one slice will fry.**
:::

::: info The numbers
max(**10**, 7) = **10** shards. By date: **50,000/s** on one. 2% chat on 100 shards: **3×**. Scatter to 10: **9.6%** slow. mod 10 → 11: **91%** move.
:::

## 5. Spot it: shard-key trouble

<Checkpoint id="d1" />
<Checkpoint id="d2" />
<Checkpoint id="d3" />
<Checkpoint id="d4" />
<Checkpoint id="d5" />

**The tells:**

- One shard hot, others idle → skewed key.
- Timestamps or auto-increment IDs with range sharding → write hot spot.
- Slow queries that lack the key → scatter-gather; add an index elsewhere.
- Adding nodes moves everything → mod N; use consistent hashing.
- Updates across two entities on different shards → co-locate or use a saga.

## 6. Concept in one sentence

> **Sharding splits a dataset across machines by a key, so choose the key from your main query to keep it on one shard and spread load evenly, and expect hot keys, scatter-gather and rebalancing as the cost.**

## 7. Free recall

Write everything you remember about sharding, then compare with the key points.

<FreeRecall />

## 8. Lock it in

<ReviewDeck />

## Experiment (≤ 24 hours)

1. Generate 100,000 keys: 99,000 random user IDs and 1,000 copies of one "celebrity" ID.
2. **Write your prediction first:** with `shard_for` over 10 shards, the share of keys on the fullest and emptiest shard.
3. Count them. Then change `n_shards` to 11 and count how many keys changed shard.

---

[Road map](./) · Related: [Consistent Hashing](./consistent-hashing) · [Database Indexes](./database-indexes) · [Latency & Throughput](./latency-and-throughput) · lens page [Deconstructing complexity](/lenses/analytical/deconstructing-complexity)
