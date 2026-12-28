---
title: Consistent Hashing
summary: Spread keys over servers so that adding or losing one server moves only that server's share, not nearly everything.
lenses: [second-order, first-principles, bottlenecks]
order: 302
stage: 3

checkpoints:
  pre1:
    kind: pretest
    q: "A cache spreads keys with server = hash(key) % 10. You add an 11th server. What fraction of keys now map to a different server?"
    options: ["About 91%", "About 9%", "About 50%"]
    answer: 0
    explain: "A key keeps its server only if hash % 10 equals hash % 11, which happens for about 1 key in 11. The other 10 in 11 move."
  pre2:
    kind: pretest
    q: "Why does it matter if most cache keys move to a different server?"
    options: ["Each moved key is a cache miss, so the database suddenly takes almost all the load", "It doesn't: the data is still there", "Only because it uses more memory"]
    answer: 0
    explain: "The new owner has never seen the key. A 91% miss rate at once is a self-inflicted outage."
  pre3:
    kind: pretest
    q: "Ideally, adding an 11th server to 10 should move about how much of the data?"
    options: ["About 1/11: just the new server's fair share", "None", "All of it, to rebalance"]
    answer: 0
    explain: "The new server needs a fair share, about 9%, and nothing else needs to change. Consistent hashing gets close to that minimum."
  reflect:
    q: "In the game, why did adding D to the ring move so few keys?"
    options:
      - "Only keys in the arc just before D's position changed owner; every other key's next server clockwise stayed the same"
      - "D was added at a lucky spot"
      - "The ring moved the keys more slowly"
    answer: 0
    explain: "A key's owner depends only on the nearest server clockwise. A new server can only take over keys from the one server whose arc it splits."
  modmath:
    q: "With % N, why does almost everything move when N changes?"
    options:
      - "The owner depends on N itself, so changing N changes the answer for nearly every key"
      - "Because hash functions are random"
      - "It doesn't: only new keys move"
    answer: 0
    explain: "hash % N is a function of N. Consistent hashing makes the owner depend only on positions on a fixed circle, which N doesn't change."
  fraction:
    kind: predict
    q: "With % N, going from N to N + 1 servers keeps a key in place only about 1 time in N + 1. Going from 3 to 4 servers, what fraction of keys moves? (as a fraction or percentage)"
    accept: ["3/4", "75%", "0.75", "75"]
    explain: "1 − 1/4 = 3/4. The game's 12 keys moved 10 times instead of 9: small samples wobble."
  lookup:
    q: "With S server positions on the ring, how does a lookup find a key's server quickly?"
    options:
      - "Keep the positions sorted and binary search for the first one ≥ the key's hash, wrapping to the start: O(log S)"
      - "Check every server: O(S)"
      - "Use hash % S"
    answer: 0
    explain: "A sorted array plus bisect, straight from the binary search stop. With 1,000 servers × 100 virtual nodes, that's about 17 comparisons."
  hot:
    q: "One key, a celebrity's profile, gets 30% of all reads. Does consistent hashing help?"
    options:
      - "No: one key always lives on one server; replicate or cache that key in more places"
      - "Yes: it spreads the key over many servers"
      - "Yes, with more virtual nodes"
    answer: 0
    explain: "Hashing spreads keys, not the load on a single key. Hot keys need replication, request coalescing or a local cache in front."
  vnodes:
    q: "Why give each server many points on the ring (virtual nodes)?"
    options:
      - "Many small arcs even out each server's share, and a failed server's keys spread across many survivors"
      - "To make lookups faster"
      - "To store more copies of each key"
    answer: 0
    explain: "With one point each, arcs are uneven and a failure hands everything to one neighbour (C got 9 of 12 in the game). With many points the shares average out."
  weights:
    q: "One server has twice the memory of the others. How do you give it twice the keys?"
    options: ["Give it twice as many virtual nodes", "Hash its keys twice", "Put it first on the ring"]
    answer: 0
    explain: "Share of the ring ≈ share of the points. Weighting is just a number of points per server."
  d1:
    kind: drill
    q: "A nightly batch job writes data into exactly 16 shards, and the shard count never changes."
    options: ["hash % N is fine", "Consistent hashing", "Consistent hashing with virtual nodes", "Neither: replicate the hot key"]
    answer: 0
    explain: "If N never changes, % N's only weakness never shows up, and it's simpler."
  d2:
    kind: drill
    q: "A cache fleet autoscales from 20 to 30 servers every morning and back every night."
    options: ["hash % N is fine", "Consistent hashing", "Consistent hashing with virtual nodes", "Neither: replicate the hot key"]
    answer: 2
    explain: "N changes constantly, and each change should move only the changed servers' share, spread evenly."
  d3:
    kind: drill
    q: "When a node dies, its entire load lands on its one neighbour, which then falls over too."
    options: ["hash % N is fine", "Consistent hashing", "Consistent hashing with virtual nodes", "Neither: replicate the hot key"]
    answer: 2
    explain: "A cascading failure from single points on the ring. Many points per node spread the orphaned keys over all survivors."
  d4:
    kind: drill
    q: "One product page gets 40% of all traffic during a sale, and its cache server melts."
    options: ["hash % N is fine", "Consistent hashing", "Consistent hashing with virtual nodes", "Neither: replicate the hot key"]
    answer: 3
    explain: "One key, one owner, whatever the scheme. Copy it to several servers or cache it closer to the clients."
  d5:
    kind: drill
    q: "Three equal servers, rarely changed, but you need to add a fourth without a storm of cache misses."
    options: ["hash % N is fine", "Consistent hashing", "Consistent hashing with virtual nodes", "Neither: replicate the hot key"]
    answer: 1
    explain: "The ring keeps 3 of 4 keys in place, against 1 in 4 with % N. (Virtual nodes would also even out the shares.)"

template: |
  from bisect import bisect_left

  class Ring:
      def __init__(self, points):            # [(position, server), ...]
          self.points = [[sorted(points)]]
          self.positions = [p for p, _ in self.points]

      def owner(self, key_hash):
          i = [[bisect_left(self.positions, key_hash)]]
          if i == [[len(self.points)||len(self.positions)]]:   # past the last point: wrap around
              i = 0
          return self.points[i][1]

recall:
  - "server = hash % N moves about N/(N + 1) of all keys when N changes: 91% going from 10 to 11."
  - "In a cache, a moved key is a miss: a big remap sends nearly all traffic to the database at once."
  - "Consistent hashing puts servers and keys on a circle; a key belongs to the next server clockwise."
  - "Adding a server moves only the keys in the arc it takes over; removing one moves only its keys, to the next server."
  - "Lookup: sorted positions + binary search, wrapping to the start: O(log S)."
  - "Virtual nodes (many points per server) even out shares and spread a failed server's keys across all survivors."
  - "More points = bigger share: weight servers by their number of virtual nodes."
  - "It can't fix a hot key: one key has one owner. Replicate or cache hot keys instead."

cards:
  - q: "What fraction of keys moves when hash % N goes from N to N + 1?"
    a: "About N/(N + 1): 75% from 3 to 4, 91% from 10 to 11."
  - q: "Why is a big remap dangerous for a cache?"
    a: "Every moved key is a miss on its new server, so the database suddenly takes most of the traffic."
  - q: "How does consistent hashing assign keys?"
    a: "Servers and keys are hashed onto a circle; each key belongs to the first server clockwise from it."
  - q: "What moves when a server joins or leaves the ring?"
    a: "Joining: only the keys in the arc it takes over. Leaving: only its own keys, to the next server clockwise."
  - q: "How is a ring lookup done fast?"
    a: "Binary search (bisect) in the sorted list of positions, wrapping to index 0 past the end: O(log S)."
  - q: "What are virtual nodes for?"
    a: "Each server gets many points: shares even out, a failure spreads over all survivors, and bigger servers can get more points."
  - q: "Can consistent hashing fix a hot key?"
    a: "No. One key has one owner. Replicate it, coalesce requests, or cache it closer to clients."
  - q: "When is plain hash % N fine?"
    a: "When the number of servers never changes (fixed shards)."

labs:
  ring:
    mode: ring
    keys: [3, 14, 22, 29, 37, 41, 52, 58, 66, 71, 83, 95]
    intro: "Twelve cache keys, each with a hash from 0 to 99, spread over servers A, B and C (colours show the owner). Each round changes the servers: predict how many keys end up on a different server, then see."
    done: "With % N, one new server moved 10 of 12 keys: in a cache, 10 of 12 misses. On the ring, a join or a failure only touched the keys next to the change. Virtual nodes then made sure the keys a failure orphaned spread out instead of crushing one neighbour."
    rounds:
      - q: "Keys are assigned with key % 3. Server D is added, so it becomes key % 4. How many of the 12 keys change server?"
        scheme: mod
        before: [A, B, C]
        after: [A, B, C, D]
        options: ["About 3: D's fair quarter", "About 6: half", "About 9 or more: most of them"]
        answer: 2
        explain: "10 of 12 moved. A key stays only if key % 3 equals key % 4, about 1 in 4. 4 of those moves gave D its share; the other 6 just shuffled keys between A, B and C for nothing."
      - q: "Now a ring: A at 10, B at 45, C at 75, and each key goes to the next server clockwise. D joins at 60. How many keys change server?"
        scheme: ring
        before: [[A, 10], [B, 45], [C, 75]]
        after: [[A, 10], [B, 45], [C, 75], [D, 60]]
        options: ["Only the keys between 45 and 60, which C used to own: about 2", "About half", "Most of them"]
        answer: 0
        explain: "Keys 52 and 58 move from C to D. Every other key's next server clockwise is unchanged."
      - q: "Server B (at 45) crashes. Where do its 5 keys go?"
        scheme: ring
        before: [[A, 10], [B, 45], [C, 75]]
        after: [[A, 10], [C, 75]]
        options: ["All to C, the next server clockwise; nothing else moves", "Split evenly between A and C", "Every key is reassigned"]
        answer: 0
        explain: "Only B's keys move, which is good. But they all land on C, which now holds 9 of 12 keys: a second-order problem that can take C down next."
      - q: "Now each server sits at 3 points on the ring (virtual nodes). B crashes again. Where do its keys go?"
        scheme: ring
        before: [[A, 5], [B, 15], [C, 27], [A, 38], [B, 48], [A, 57], [C, 66], [B, 77], [C, 88]]
        after: [[A, 5], [C, 27], [A, 38], [A, 57], [C, 66], [C, 88]]
        options: ["All to one server", "Spread over both A and C", "Every key is reassigned"]
        answer: 1
        explain: "B's points were followed by different servers, so its 3 keys split between A and C, leaving 6 and 6. Real systems use 100 or more points per server for an even spread."
---

# Consistent Hashing

<span class="lens-tag">second-order</span><span class="lens-tag">first-principles</span><span class="lens-tag">bottlenecks</span>

*Stage 3 · Scaling Data · stop 2 of 4*

::: tip How this page works (about 20 minutes)
You will **guess** first, **add and remove servers** before you see the idea explained, **fill in** a ring lookup, and finish by **writing down everything you remember**. Then 8 cards go into your [review deck](/review).
:::

## 0. Pretest

Answer before reading anything. Guessing wrong is fine: it makes the right answer stick harder when you meet it.

<Checkpoint id="pre1" />
<Checkpoint id="pre2" />
<Checkpoint id="pre3" />

## 1. Play: add a server, lose a server

<LabPlay id="ring" />

## 2. Reflect

<Checkpoint id="reflect" />

## 3. Look through the lenses

### 3a. Second-order thinking: the scale-up that causes an outage

`hash(key) % N` spreads keys evenly, which is all you check on day one. The second-order effect appears on the day you change N: almost every key gets a new owner. In a cache fleet, every moved key is a miss, so adding servers to handle more load sends nearly all of that load to the database at once, the same failure as a [cache stampede](./cache-stampede).

<Checkpoint id="modmath" />
<Checkpoint id="fraction" />

### 3b. First principles: make the owner independent of N

Consistent hashing (Karger et al., 1997) puts both servers and keys on a circle of hash values:

```
            0
       A(10) ●
    95 ·         · 14
  83 ·             · 22      a key belongs to the first
 C(75) ●             · 29    server clockwise from it
  71 ·             · 37
    66 ·         ● B(45)
       58 · 52 ·
```

A key's owner depends only on the nearest server position clockwise, so a new server only takes keys from the arc it splits, and a removed server only hands its own keys to the next one.

<Checkpoint id="lookup" />

```python
from bisect import bisect_left

class Ring:
    def __init__(self, points):            # [(position, server), ...]
        self.points = sorted(points)
        self.positions = [p for p, _ in self.points]

    def owner(self, key_hash):
        i = bisect_left(self.positions, key_hash)
        if i == len(self.points):   # past the last point: wrap around
            i = 0
        return self.points[i][1]
```

That's the [binary search](/topics/dsa/binary-search) stop, applied to a circle. Now write it yourself. Scroll the code above out of view first.

<FillTemplate />

### 3c. Bottlenecks: uneven arcs and hot keys

With one point per server, arcs come out uneven and a failure dumps a whole arc on one neighbour. Two different bottlenecks remain, with different fixes:

| Problem | Cause | Fix |
|---|---|---|
| one server holds far more keys | few, uneven arcs | virtual nodes: 100+ points per server |
| a failure overloads one neighbour | its arc goes to one successor | virtual nodes spread it over all survivors |
| one key gets a huge share of traffic | a hot key has one owner | replicate or cache that key |

<Checkpoint id="vnodes" />
<Checkpoint id="weights" />
<Checkpoint id="hot" />

Amazon's Dynamo paper (DeCandia et al., 2007) popularised virtual nodes, and Cassandra and many caching clients use the same idea. Rendezvous hashing is an alternative with the same goal: each key picks the server with the highest hash of (key, server).

## 4. Memory hooks

::: info The story
**Seats around a round table.** Each guest's food comes from the nearest waiter to their left. A new waiter sits down and serves only the few guests beside them; nobody else's waiter changes.
:::

::: info The picture
**A clock face** with coloured squares (servers) and dots (keys). Each dot looks clockwise to the next square.
:::

::: info The rhyme
**Mod N moves the many; the ring moves the few.**
:::

::: info The numbers
% N moves **N/(N + 1)**: **75%** for 3 → 4, **91%** for 10 → 11. The ring moves about **1/(N + 1)**. Lookup **O(log S)**.
:::

## 5. Spot it: which scheme?

<Checkpoint id="d1" />
<Checkpoint id="d2" />
<Checkpoint id="d3" />
<Checkpoint id="d4" />
<Checkpoint id="d5" />

**The tells:**

- The number of servers changes (autoscaling, failures) → consistent hashing, not % N.
- Uneven shares, cascading failures, or servers of different sizes → virtual nodes.
- One key hotter than whole servers → no hashing scheme helps: replicate it.
- A fixed number of shards that never changes → % N is simpler and fine.

## 6. Concept in one sentence

> **Consistent hashing places servers and keys on a circle so each key goes to the next server clockwise, which means a server joining or leaving moves only its own share of keys, and virtual nodes keep those shares even.**

## 7. Free recall

Write everything you remember about consistent hashing, then compare with the key points.

<FreeRecall />

## 8. Lock it in

<ReviewDeck />

## Experiment (≤ 24 hours)

1. Hash 100,000 keys (`int(hashlib.md5(k.encode()).hexdigest(), 16)`) onto 10 servers with % N, and onto a ring of 10 servers.
2. **Write your prediction first:** what percentage of keys moves when an 11th server is added, for each scheme? And how uneven are the ring's shares with 1 point per server compared with 100?
3. Use the `Ring` class above to check. Report the biggest server's share in each setup.

---

[Road map](./) · Related: [Cache Stampede](./cache-stampede) · [Queues & Back-pressure](./queues-and-backpressure) · [Hash Maps](/topics/dsa/hash-maps) · [Binary Search](/topics/dsa/binary-search)
