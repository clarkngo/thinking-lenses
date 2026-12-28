---
title: DSA in Real Systems
summary: Real systems are DSA under a different bottleneck. Find what's slow (disk, network, memory), then pick the structure that minimises it.
order: 603
stage: 6
lenses: [bottlenecks, pattern-recognition, second-order]

checkpoints:
  pre1:
    kind: pretest
    q: "A database table has a billion rows on disk. Roughly how many disk pages does an index lookup read?"
    options: ["About 3–4", "About 30", "About a million"]
    answer: 0
    explain: "A B-tree node holds hundreds of keys, so the tree is only 3–4 levels deep for a billion rows. A binary tree would be 30 levels: 30 disk reads."
  pre2:
    kind: pretest
    q: "An LRU cache must look up a key in O(1) AND evict the least recently used key in O(1). Which pair of structures does it?"
    options: ["A hash map plus a doubly linked list", "A heap plus a list", "A sorted array"]
    answer: 0
    explain: "The hash map finds the node; the linked list keeps usage order, so moving a node to the front and dropping the tail are both O(1)."
  pre3:
    kind: pretest
    q: "An API allows 100 requests per minute per user. Which structure fits a precise limiter?"
    options: ["A queue of recent request times per user", "A trie of user names", "A max-heap of users"]
    answer: 0
    explain: "Drop times older than a minute from the front, count what's left. That's the sliding window log you'll run in the game."
  reflect:
    q: "In the game, why did the limiter only ever look at the front of the log?"
    options:
      - "Times arrive in order, so the oldest entry is always at the front: if it's still inside the window, everything behind it is too"
      - "Because a queue can't be searched"
      - "To save typing"
    answer: 0
    explain: "Sorted by arrival, so expiry only ever happens at the front. Each timestamp is added once and removed once: amortized O(1) per request."
  latency:
    q: "One random read from memory takes about 100 ns; one from an SSD about 100 µs. How many memory reads fit in one SSD read?"
    options: ["About 1,000", "About 10", "About 1 million"]
    answer: 0
    explain: "100 µs ÷ 100 ns = 1,000. On disk, the number of reads is the bottleneck, not the comparisons inside a page."
  btree:
    kind: predict
    q: "A B-tree has 500 keys per node. How many levels does it need for 1 billion keys? (500⁴ = 6.25 × 10¹⁰)"
    accept: ["4"]
    explain: "500³ = 1.25 × 10⁸ is too few, 500⁴ is enough: 4 levels, and the top one or two usually sit in memory, so 2–3 disk reads."
  hashidx:
    q: "Why do most database indexes use B-trees rather than hash tables?"
    options:
      - "B-trees keep keys sorted, so they also answer ranges, ORDER BY and prefix queries"
      - "Hash tables don't work on disk"
      - "B-trees are always faster for single lookups"
    answer: 0
    explain: "For one exact key a hash index can win; for 'created_at between X and Y' only a sorted structure helps. Same trade-off as dict vs sorted list."
  map:
    q: "A job scheduler must always run the job with the earliest due time next, while jobs keep being added. Which structure?"
    options: ["A min-heap keyed by due time", "A hash map", "A stack"]
    answer: 0
    explain: "Push in O(log n), pop the earliest in O(log n). Python's sched and asyncio timer handles use heapq for exactly this."
  memory:
    q: "1 million users, a limit of 100 per minute, 8 bytes per timestamp. Worst case, how much memory does the sliding log need?"
    options: ["About 800 MB", "About 8 MB", "About 8 KB"]
    answer: 0
    explain: "10⁶ × 100 × 8 bytes = 8 × 10⁸ bytes. Precise, but costly: that's the second-order effect of keeping every timestamp."
  fixed:
    q: "A fixed-window counter (reset the count every minute on the minute) needs one number per user. What does it get wrong?"
    options:
      - "A user can send 100 at 0:59 and 100 at 1:00: 200 in two seconds"
      - "It rejects too many requests"
      - "It needs more memory than the log"
    answer: 0
    explain: "Bursts at the boundary. A token bucket (two numbers: tokens and last refill time) avoids most of that with constant memory, at the price of allowing bursts up to the bucket size."
  d1:
    kind: drill
    q: "A build tool compiles each module after everything it imports."
    options: ["Heap", "Hash map + doubly linked list", "B-tree (sorted index)", "Topological sort"]
    answer: 3
    explain: "Modules and imports form a DAG; a topological order is a valid build order, and a cycle is a build error."
  d2:
    kind: drill
    q: "Keep the 10,000 most recently viewed images in memory and drop the oldest-used when full."
    options: ["Heap", "Hash map + doubly linked list", "B-tree (sorted index)", "Topological sort"]
    answer: 1
    explain: "LRU cache: O(1) lookup, O(1) move-to-front, O(1) evict. In Python, OrderedDict or functools.lru_cache."
  d3:
    kind: drill
    q: "Speed up SELECT … WHERE created_at BETWEEN '2026-01-01' AND '2026-01-31'."
    options: ["Heap", "Hash map + doubly linked list", "B-tree (sorted index)", "Topological sort"]
    answer: 2
    explain: "A range query needs sorted keys: find the start in a few page reads, then walk the leaves in order."
  d4:
    kind: drill
    q: "Show the 10 most-viewed videos of the last hour, from a stream of millions of views."
    options: ["Heap", "Hash map + doubly linked list", "B-tree (sorted index)", "Topological sort"]
    answer: 0
    explain: "Count views in a hash map, then keep the top 10 with a size-10 min-heap: O(n log 10)."
  d5:
    kind: drill
    q: "A search box suggests completions after each letter typed."
    options: ["Trie", "Union-find", "Queue", "Stack"]
    answer: 0
    explain: "Walk the typed prefix, then list the words below that node (usually precomputed top suggestions per node)."

template: |
  from collections import deque

  class RateLimiter:
      def __init__(self, limit, window):
          self.limit, self.window = limit, window
          self.log = deque()              # times of allowed requests

      def allow(self, t):
          while self.log and self.log[0] <= [[t - self.window]]:
              self.log.[[popleft()]]      # expired
          if len(self.log) < [[self.limit]]:
              self.log.[[append(t)]]
              return True
          return False

recall:
  - "Start from the bottleneck: memory ~100 ns, SSD ~100 µs, network round trip ~0.5 ms within a data centre. Count the slow operations, not comparisons."
  - "Database index: a B-tree with hundreds of keys per node, so a billion rows take 3–4 levels. Sorted, so it serves ranges too."
  - "Hash index: one exact key fast, no ranges. Same trade-off as dict vs sorted list."
  - "LRU cache: hash map + doubly linked list, O(1) get, put and evict (OrderedDict, lru_cache)."
  - "Rate limiter: sliding log = a queue of times (precise, memory grows with the limit); fixed window = one counter (boundary bursts); token bucket = two numbers (allows bursts up to its size)."
  - "Schedulers and timers: a min-heap keyed by due time. Top-k: hash map counts plus a size-k heap."
  - "Build order and package installs: topological sort; a cycle is an error. Autocomplete: a trie."
  - "Every choice has a second-order cost: memory per user, burst behaviour, write cost of keeping an index sorted."

cards:
  - q: "Why is a database index a B-tree, not a binary search tree?"
    a: "Disk reads are the bottleneck. A node holding hundreds of keys makes the tree 3–4 levels deep for a billion rows, instead of about 30."
  - q: "B-tree index vs hash index?"
    a: "Hash: one exact key, fast. B-tree: exact keys plus ranges, ORDER BY and prefixes, because keys stay sorted."
  - q: "LRU cache: which structures, and why both?"
    a: "A hash map finds the node in O(1); a doubly linked list keeps usage order so move-to-front and evict-the-tail are O(1)."
  - q: "Sliding-log rate limiter in one line?"
    a: "Keep a queue of allowed request times; drop times older than the window from the front; allow if fewer than the limit remain."
  - q: "Fixed window vs sliding log vs token bucket?"
    a: "Fixed window: 1 counter, but up to 2× the limit at the boundary. Sliding log: precise, memory ∝ limit. Token bucket: 2 numbers, smooth, allows bursts up to the bucket size."
  - q: "Which structure runs timers and job schedulers?"
    a: "A min-heap keyed by due time: add O(log n), next due O(log n)."
  - q: "Memory vs SSD vs network: rough latencies?"
    a: "Memory ~100 ns, SSD random read ~100 µs (1,000× slower), network round trip in one data centre ~0.5 ms."
  - q: "First question to ask when choosing a structure for a real system?"
    a: "Where's the bottleneck: CPU, memory, disk reads or network round trips? Then minimise that, not the comparison count."

practice:
  - lc: 933
    title: Number of Recent Calls
    slug: number-of-recent-calls
    level: Easy
    hint: "The game's rate limiter without a limit: a deque of times; drop from the front anything older than t − 3000; return the length."
    sketch: |
      class RecentCounter:
          def __init__(self):
              self.q = deque()

          def ping(self, t):
              self.q.append(t)
              while self.q[0] < t - 3000:
                  self.q.popleft()
              return len(self.q)
  - lc: 706
    title: Design HashMap
    slug: design-hashmap
    level: Easy
    hint: "An array of buckets, each a list of [key, value] pairs. key % size picks the bucket: that's how dict works underneath (Python uses open addressing, but the idea is the same)."
    sketch: |
      class MyHashMap:
          def __init__(self):
              self.size = 1009
              self.buckets = [[] for _ in range(self.size)]

          def put(self, key, value):
              b = self.buckets[key % self.size]
              for pair in b:
                  if pair[0] == key:
                      pair[1] = value
                      return
              b.append([key, value])

          def get(self, key):
              for k, v in self.buckets[key % self.size]:
                  if k == key:
                      return v
              return -1

          def remove(self, key):
              b = self.buckets[key % self.size]
              self.buckets[key % self.size] = [p for p in b if p[0] != key]
  - lc: 981
    title: Time Based Key-Value Store
    slug: time-based-key-value-store
    level: Medium
    hint: "Timestamps arrive in increasing order, so each key's history is already sorted: append on set, binary-search on get. Versioned storage in miniature."
    sketch: |
      class TimeMap:
          def __init__(self):
              self.times = defaultdict(list)
              self.vals = defaultdict(list)

          def set(self, key, value, timestamp):
              self.times[key].append(timestamp)
              self.vals[key].append(value)

          def get(self, key, timestamp):
              i = bisect_right(self.times[key], timestamp)
              return self.vals[key][i - 1] if i else ""
  - lc: 1146
    title: Snapshot Array
    slug: snapshot-array
    level: Medium
    hint: "Don't copy the array per snapshot. Store, per index, a list of (snap_id, value) changes; get is a binary search. Copy-on-write, as in databases and file systems."
    sketch: |
      class SnapshotArray:
          def __init__(self, length):
              self.hist = [[(-1, 0)] for _ in range(length)]
              self.snap_id = 0

          def set(self, index, val):
              h = self.hist[index]
              if h[-1][0] == self.snap_id:
                  h[-1] = (self.snap_id, val)
              else:
                  h.append((self.snap_id, val))

          def snap(self):
              self.snap_id += 1
              return self.snap_id - 1

          def get(self, index, snap_id):
              h = self.hist[index]
              i = bisect_right(h, (snap_id, float('inf')))
              return h[i - 1][1]
  - lc: 355
    title: Design Twitter
    slug: design-twitter
    level: Medium
    hint: "A news feed is a k-way merge: each followee's tweets are already in time order, so a heap of each list's newest tweet gives the 10 newest overall."
    sketch: |
      class Twitter:
          def __init__(self):
              self.clock = 0
              self.tweets = defaultdict(list)     # user -> [(time, id)]
              self.follows = defaultdict(set)

          def postTweet(self, userId, tweetId):
              self.clock += 1
              self.tweets[userId].append((self.clock, tweetId))

          def getNewsFeed(self, userId):
              heap = []
              for u in self.follows[userId] | {userId}:
                  if self.tweets[u]:
                      i = len(self.tweets[u]) - 1
                      t, tid = self.tweets[u][i]
                      heap.append((-t, tid, u, i))
              heapify(heap)
              feed = []
              while heap and len(feed) < 10:
                  _, tid, u, i = heappop(heap)
                  feed.append(tid)
                  if i:
                      t, nid = self.tweets[u][i - 1]
                      heappush(heap, (-t, nid, u, i - 1))
              return feed

          def follow(self, followerId, followeeId):
              if followerId != followeeId:
                  self.follows[followerId].add(followeeId)

          def unfollow(self, followerId, followeeId):
              self.follows[followerId].discard(followeeId)
  - lc: 460
    title: LFU Cache
    slug: lfu-cache
    level: Hard
    hint: "Evict the least frequently used, ties broken by least recent. Keep one OrderedDict per frequency, plus the current minimum frequency: every operation is O(1)."
    sketch: |
      class LFUCache:
          def __init__(self, capacity):
              self.cap = capacity
              self.val, self.freq = {}, {}
              self.groups = defaultdict(OrderedDict)   # freq -> keys, oldest first
              self.min_f = 0

          def _touch(self, key):
              f = self.freq[key]
              del self.groups[f][key]
              if not self.groups[f]:
                  del self.groups[f]
                  if self.min_f == f:
                      self.min_f = f + 1
              self.freq[key] = f + 1
              self.groups[f + 1][key] = None

          def get(self, key):
              if key not in self.val:
                  return -1
              self._touch(key)
              return self.val[key]

          def put(self, key, value):
              if self.cap == 0:
                  return
              if key in self.val:
                  self.val[key] = value
                  self._touch(key)
                  return
              if len(self.val) == self.cap:
                  old, _ = self.groups[self.min_f].popitem(last=False)
                  if not self.groups[self.min_f]:
                      del self.groups[self.min_f]
                  del self.val[old], self.freq[old]
              self.val[key], self.freq[key] = value, 1
              self.groups[1][key] = None
              self.min_f = 1

plays:
  limiter:
    mode: limiter
    window: 10
    limit: 3
    times: [0, 1, 2, 5, 9, 10, 11, 12, 14, 21]
    intro: "You are the rate limiter in front of an API: at most 3 requests per 10 seconds per user. You keep a log of the times you allowed. For each request, first drop any logged times that have left the window, then allow it or reject it."
    done: "That's a sliding window log, the same queue as LeetCode 933. Each timestamp went into the log once and out once, so a request costs O(1) amortized. The price is memory: one timestamp per allowed request, up to the limit, for every user."
---

# DSA in Real Systems

<span class="lens-tag">bottlenecks</span><span class="lens-tag">pattern-recognition</span><span class="lens-tag">second-order</span>

*Stage 6 · Mastery · stop 3 of 3*

::: tip How this page works (about 25 minutes)
You will **guess** first, **run a rate limiter by hand** before you see any rules, **fill in** its code, and finish by **writing down everything you remember**. Then 8 cards go into your review deck, and six LeetCode design problems follow.
:::

## 0. Pretest

Answer before reading anything. Guessing wrong is fine: it makes the right answer stick harder when you meet it.

<Checkpoint id="pre1" />
<Checkpoint id="pre2" />
<Checkpoint id="pre3" />

## 1. Play: be the rate limiter

<ChoicePlay id="limiter" />

## 2. Reflect

<Checkpoint id="reflect" />

## 3. Look through the lenses

### 3a. Bottlenecks: count the slow thing

On LeetCode, every step costs about the same. In a real system some steps are a thousand times slower than others, and the structure is chosen to do as few of those as possible. Rough numbers worth knowing:

```
read from memory (random)          ~100 ns
read 4 KB from an SSD (random)     ~100 µs      1,000× memory
network round trip, same region    ~500 µs
read from a spinning disk (seek)   ~10 ms       100,000× memory
```

<Checkpoint id="latency" />

That's why a database index isn't a binary search tree. A binary tree over a billion keys is about 30 levels deep: 30 disk reads per lookup. A **B-tree** packs hundreds of keys into each node, one disk page, so the same billion keys fit in 3–4 levels:

```
binary tree:   log₂(10⁹)    ≈ 30 levels  → ~30 page reads
B-tree (500):  log₅₀₀(10⁹)  ≈ 3.3        → 4 levels, top ones cached
```

Inside a page it still does binary search; the trick is changing which operation you count.

<Checkpoint id="btree" />
<Checkpoint id="hashidx" />

### 3b. Pattern recognition: the structures you already know

Most system components are a road stop in disguise:

| Component | Structure | Road stop |
|---|---|---|
| database index | B-tree (sorted), or hash index | [Binary Search](./binary-search), [Hash Maps](./hash-maps) |
| LRU cache | hash map + doubly linked list | [Linked Lists](./linked-lists) |
| rate limiter | queue of times, or counters | [Sliding Window](./sliding-window) |
| timers, job schedulers | min-heap by due time | [Heaps](./heaps) |
| top-k trending | hash map counts + size-k heap | [Heaps](./heaps) |
| build order, package installs | topological sort | [Topological Sort](./topological-sort) |
| network routing (OSPF) | Dijkstra | [Shortest Paths](./shortest-paths) |
| autocomplete | trie | [Tries](./tries) |
| dynamic arrays, hash table resizing | amortized doubling | [Amortized Analysis](./amortized-analysis) |

<Checkpoint id="map" />

### 3c. Second-order thinking: every structure has a bill

The rate limiter from the game is precise, but look at what it costs at scale, and what the alternatives trade away:

| Limiter | Memory per user | Weakness |
|---|---|---|
| sliding window log (the game) | up to *limit* timestamps | memory grows with the limit |
| fixed window counter | 1 number | up to 2× the limit around the window boundary |
| token bucket | 2 numbers | allows a burst up to the bucket size |

<Checkpoint id="memory" />
<Checkpoint id="fixed" />

The same question applies everywhere: an index speeds up reads but makes every write update it; a bigger cache hits more but takes memory from something else. Name the cost before you choose.

```python
from collections import deque

class RateLimiter:
    def __init__(self, limit, window):
        self.limit, self.window = limit, window
        self.log = deque()              # times of allowed requests

    def allow(self, t):
        while self.log and self.log[0] <= t - self.window:
            self.log.popleft()      # expired
        if len(self.log) < self.limit:
            self.log.append(t)
            return True
        return False
```

Now write it yourself. Scroll the code above out of view first.

<FillTemplate />

## 4. Memory hooks

::: info The story
**The library.** Books are on far-away shelves (disk). The card catalogue is a few drawers deep (B-tree). The returns cart by the desk holds what people used lately (LRU cache). The librarian lets each person borrow 3 books a week (rate limiter).
:::

::: info The picture
**A short, wide tree:** a B-tree, 4 levels tall, each node a whole page of keys, next to a tall thin binary tree 30 levels tall. Same keys, a tenth of the disk reads.
:::

::: info The rhyme
**Find the slow part first; then count only that.**
:::

::: info The numbers
Memory **100 ns**, SSD **100 µs**, network **0.5 ms**. B-tree: **4** levels for a billion rows. Sliding log for 1 million users at 100/min: **800 MB**.
:::

## 5. Spot it: which structure is inside?

<Checkpoint id="d1" />
<Checkpoint id="d2" />
<Checkpoint id="d3" />
<Checkpoint id="d4" />
<Checkpoint id="d5" />

**The tells:**

- "Look up by key, and also by range or in order" → sorted index (B-tree).
- "Keep the most recent N, evict the stale one" → hash map + linked list.
- "At most N per time window" → queue of times, or counters.
- "Always the next due / most urgent" → heap.
- "X must come before Y" → topological sort.

## 6. Concept in one sentence

> **Real systems use the same structures as LeetCode, chosen to minimise their real bottleneck (disk reads, round trips or memory) and paid for with a second-order cost you should name.**

## 7. Free recall

Write everything you remember about DSA in real systems, then compare with the key points.

<FreeRecall />

## 8. Lock it in

<ReviewDeck />

## 9. Practice on LeetCode

1. **Before you code, write:** which operation each method must make fast, and which structure gives it.
2. **25 minutes without help.** Then log the attempt honestly.
3. Problems you couldn't solve alone come back on the [Review](/review) page in 3 days.

<PracticeSet />

::: tip Python toolkit
`collections.OrderedDict` (`move_to_end`, `popitem(last=False)`) for LRU. `functools.lru_cache`. `bisect` for versioned lookups. `heapq.merge` for merging sorted streams.
:::

## Experiment (≤ 24 hours)

1. Create a SQLite table with 1 million rows (`id`, `created_at`, `amount`) using Python's built-in `sqlite3`.
2. **Write your prediction first:** how much faster is `SELECT sum(amount) WHERE created_at BETWEEN …` (one day out of a year) with an index on `created_at` than without?
3. Time it both ways, and run `EXPLAIN QUERY PLAN` to see SQLite switch from `SCAN` to `SEARCH … USING INDEX`. Then time 100,000 inserts with and without the index: what did the index cost?

## Stage 6 complete: the road is done

That is the end of **Mastery**, and of the road. Do the Stage 6 mastery check on the [road map](./#stage-6), including the 45-minute mock interview.

From here, mastery is upkeep: clear your [review deck](/review) daily, and keep re-solving the practice problems you logged as needing help until you can do them cold.

---

[← Reading the Constraints](./reading-constraints) · [Road map](./) · [Review deck](/review)
