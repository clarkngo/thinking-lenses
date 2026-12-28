---
title: Design a News Feed
summary: A feed shows each user recent posts from everyone they follow. Push (fan-out on write) makes reads cheap and celebrity posts expensive; pull (fan-out on read) the reverse. Real systems push for most accounts and pull for the few huge ones.
lenses: [pareto, second-order, deconstructing-complexity]
order: 503
stage: 5

checkpoints:
  pre1:
    kind: pretest
    q: "Fan-out on write (push) means…"
    options: ["When someone posts, insert the post into every follower's feed", "Each user's feed is built when they open the app", "Posts are emailed"]
    answer: 0
    explain: "Reads become one lookup of a precomputed list. The work moves to posting time."
  pre2:
    kind: pretest
    q: "An account with 50 million followers posts. With push, at 100,000 feed inserts a second, how long until every follower has it?"
    options: ["About 8 minutes", "About 1 second", "About 8 hours"]
    answer: 0
    explain: "50,000,000 ÷ 100,000 = 500 s. And this account may post several times an hour."
  pre3:
    kind: pretest
    q: "What do large feeds actually do about celebrity accounts?"
    options: ["Push for normal accounts; pull celebrity posts at read time and merge them in", "Push everything", "Pull everything"]
    answer: 0
    explain: "A hybrid: a tiny share of accounts causes most of the fan-out cost, so treat them differently."
  reflect:
    q: "Why did neither pure approach work?"
    options:
      - "Push breaks on the few accounts with huge followings; pull makes every read do hundreds of lookups. A hybrid handles each where it's cheap"
      - "Both work fine"
      - "The database was too small"
    answer: 0
    explain: "Pareto: a small group of accounts drives most of the cost, so split them out."
  tradeoff:
    q: "Push vs pull in one line each?"
    options:
      - "Push: cheap reads, expensive writes for big accounts, wasted work for inactive followers. Pull: cheap writes, expensive reads"
      - "Push is always better"
      - "Pull is always better"
    answer: 0
    explain: "Reads usually far outnumber posts, which favours push for most accounts."
  requirements:
    q: "Which requirement most changes the design?"
    options:
      - "Ranked vs chronological, and how fresh it must be"
      - "The colour of the like button"
      - "The programming language"
    answer: 0
    explain: "Ranking adds a scoring stage over candidates; freshness decides how much can be precomputed."
  pushcost:
    kind: predict
    q: "10 million posts a day, 200 followers on average. Feed inserts per second with push? (round to the nearest thousand)"
    accept: ["23000", "23,000", "23148", "23,148"]
    explain: "10M × 200 ÷ 86,400 ≈ 23,000 inserts/s, spread across feed shards."
  inactive:
    q: "Half of a big account's followers haven't opened the app in a month. What does push waste?"
    options: ["Half the fan-out writes and feed storage: skip inactive users and build their feed on return", "Nothing", "Only bandwidth"]
    answer: 0
    explain: "Second-order: precomputing for people who never read."
  store:
    q: "What does a precomputed feed entry store?"
    options: ["Post IDs (and timestamps), not full posts: the posts are fetched (and cached) when shown", "Full post text and images", "Only the author's name"]
    answer: 0
    explain: "Edits and deletes then show up everywhere, and the feed stays small: 800 IDs × 8 bytes per user."
  d1:
    kind: drill
    q: "Feeds are slow for users who follow 2,000 accounts, under pull."
    options: ["Push for normal accounts so reads are one lookup", "Pull harder", "Cache the follow list only", "Shard by date"]
    answer: 0
    explain: "Pull costs grow with how many you follow."
  d2:
    kind: drill
    q: "When a pop star posts, feed write queues back up for minutes."
    options: ["Pull that account's posts at read time instead of pushing", "Add queue workers only", "Rate-limit the pop star", "Use bigger disks"]
    answer: 0
    explain: "The hybrid fix."
  d3:
    kind: drill
    q: "200 million users × 800 post IDs × 8 bytes. Feed storage in TB? (two decimals)"
    accept: ["1.28", "1.3"]
    explain: "200e6 × 800 × 8 = 1.28 TB: fits in a sharded in-memory store."
  d4:
    kind: drill
    q: "A deleted post still shows up in feeds."
    options: ["Store IDs in feeds and hydrate posts at read time (skip deleted ones)", "Store full posts", "Push a delete to 50M feeds", "Ignore"]
    answer: 0
    explain: "Indirection makes edits and deletes cheap."
  d5:
    kind: drill
    q: "Pull for everyone: 100M feed loads a day, 300 followed accounts each. Lookups per second (nearest thousand)?"
    accept: ["347000", "347,000", "347222", "347,222"]
    explain: "100M × 300 ÷ 86,400 ≈ 347,000."

template: |
  import heapq, itertools
  from collections import deque

  CELEBRITY = 1_000_000

  def on_post(author, post, followers, feeds):
      if len(followers) >= [[CELEBRITY]]:
          return                              # pulled at read time instead
      for f in followers:
          feeds[f].appendleft(post)           # post = (timestamp, post_id)

  def read_feed(user, feeds, celebrity_posts, limit=20):
      # every list is newest first
      merged = heapq.merge(feeds[user], *celebrity_posts, key=lambda p: p[0], reverse=[[True]])
      return [pid for _, pid in itertools.islice(merged, [[limit]])]

recall:
  - "Push (fan-out on write): insert each post into every follower's feed; reads are one lookup."
  - "Pull (fan-out on read): gather and merge followed accounts' posts at read time."
  - "Push cost: 10M posts × 200 followers ≈ 23,000 inserts/s; one 50M-follower post takes ~8 min."
  - "Pull cost: 100M loads × 300 followed ≈ 347,000 lookups/s."
  - "Hybrid: push for most accounts, pull the few celebrities and merge (1 + ~5 reads instead of 300)."
  - "Feeds store post IDs, not posts: ~800 × 8 B × 200M users ≈ 1.28 TB."
  - "Skip fan-out to inactive users; rebuild when they return."
  - "Ranking adds candidate generation and scoring on top of the merged list."

cards:
  - q: "Fan-out on write vs on read?"
    a: "Write (push): precompute each follower's feed at post time. Read (pull): assemble at read time."
  - q: "Problem with push?"
    a: "Accounts with millions of followers: one post = millions of inserts (50M at 100k/s ≈ 8 min)."
  - q: "Problem with pull?"
    a: "Every read merges posts from hundreds of accounts (~347k lookups/s at scale)."
  - q: "The hybrid feed design?"
    a: "Push for normal accounts; pull celebrities' posts at read time and merge."
  - q: "What does a feed store?"
    a: "Post IDs and timestamps; posts are fetched and cached at read time."
  - q: "Push insert rate for 10M posts/day, 200 followers?"
    a: "About 23,000 per second."
  - q: "Why skip inactive followers?"
    a: "Fan-out to people who never read is wasted writes and storage."
  - q: "Feed storage for 200M users × 800 IDs × 8 B?"
    a: "About 1.28 TB."

labs:
  feed:
    mode: calc
    intro: "A social app: 200 million users, 10 million posts a day, 200 followers on average, 100 million feed loads a day. Some accounts have 50 million followers."
    done: "Push failed on a tiny number of huge accounts, pull failed on every read. Splitting the accounts the Pareto way, pushing for the many and pulling for the few, kept both costs small."
    rounds:
      - q: "Push every post to every follower's feed. Inserts per second?"
        lines:
          - { label: posts per day, f: "10e6", name: p, given: true }
          - { label: followers each (average), f: "200", name: f, given: true }
          - { label: feed inserts per second, f: "p * f / 86400" }
        options: ["About 23,000/s", "About 116/s", "About 2 million/s"]
        answer: 0
        explain: "Manageable when spread across shards of a feed store, and reads become a single list lookup."
      - q: "An account with 50 million followers posts. Feed writers handle 100,000 inserts a second. How long until all followers have it?"
        lines:
          - { label: followers, f: "50e6", name: f, given: true }
          - { label: inserts per second, f: "1e5", name: r, given: true }
          - { label: time to fan out, f: "f / r", name: t, unit: s }
          - { label: in minutes, f: "t / 60", unit: min }
        options: ["About 8 minutes", "About 1 second", "About 8 hours"]
        answer: 0
        explain: "Meanwhile every other post queues behind it. Average followers hide this tail: the Pareto shape again."
      - q: "Switch to pull for everyone: each feed load reads the latest posts of the 300 accounts the user follows. Lookups per second?"
        lines:
          - { label: feed loads per day, f: "100e6", name: l, given: true }
          - { label: accounts followed, f: "300", name: k, given: true }
          - { label: lookups per second, f: "l * k / 86400" }
        options: ["About 347,000/s", "About 1,157/s", "About 23,000/s"]
        answer: 0
        explain: "Fifteen times the push write rate, and on the latency-critical read path."
      - q: "Hybrid: push for accounts under 1M followers, pull for the rest. A user follows 300 accounts, 5 of them celebrities. Reads per feed load?"
        lines:
          - { label: precomputed feed, f: "1", name: a, given: true }
          - { label: celebrities followed, f: "5", name: c, given: true }
          - { label: pull for everyone, f: "300", given: true }
          - { label: hybrid reads per load, f: "a + c" }
        options: ["6 instead of 300", "300", "1"]
        answer: 0
        explain: "And the celebrity's posts are the hottest keys in the system, so they're always cached."
      - q: "Keep the latest 800 post IDs (8 bytes each) per user. Feed storage for 200 million users?"
        lines:
          - { label: users, f: "200e6", name: u, given: true }
          - { label: IDs per feed, f: "800", name: n, given: true }
          - { label: bytes per ID, f: "8", name: b, given: true }
          - { label: storage, f: "u * n * b / 1e12", unit: TB }
        options: ["About 1.3 TB", "About 1.3 PB", "About 1.3 GB"]
        answer: 0
        explain: "Small enough to keep in a sharded in-memory store. Full posts live elsewhere and are fetched by ID."
---

# Design a News Feed

<span class="lens-tag">pareto</span><span class="lens-tag">second-order</span><span class="lens-tag">deconstructing-complexity</span>

*Stage 5 · Putting It Together · stop 3 of 3*

::: tip How this page works (about 25 minutes)
You will **guess** first, **cost out push, pull and a hybrid** before you see the design, **fill in** a hybrid feed, and finish by **writing down everything you remember**. Then 8 cards go into your [review deck](/review).
:::

## 0. Pretest

Answer before reading anything. Guessing wrong is fine: it makes the right answer stick harder when you meet it.

<Checkpoint id="pre1" />
<Checkpoint id="pre2" />
<Checkpoint id="pre3" />

## 1. Play: push, pull, or both?

<LabPlay id="feed" />

## 2. Reflect

<Checkpoint id="reflect" />

## 3. Look through the lenses

### 3a. Deconstructing complexity: the parts of a feed

```
post service ─► posts store (id → content)             write path
             └► fan-out workers ─► feed store (user → [post ids])

feed service ─► feed store + celebrity posts ─► merge ─► (rank) ─► hydrate posts ─► client
                                                                    (cache by post id)
```

<Checkpoint id="requirements" />
<Checkpoint id="store" />

### 3b. Pareto: a few accounts cause most of the fan-out

```
                    push (fan-out on write)          pull (fan-out on read)
post by a normal    200 inserts                      1 write
post by a celebrity 50,000,000 inserts               1 write
read a feed         1 lookup                         300 lookups + merge
```

Followers are wildly skewed, so split by account size: push for the many, pull for the few.

<Checkpoint id="tradeoff" />
<Checkpoint id="pushcost" />

```python
import heapq, itertools
from collections import deque

CELEBRITY = 1_000_000

def on_post(author, post, followers, feeds):
    if len(followers) >= CELEBRITY:
        return                              # pulled at read time instead
    for f in followers:
        feeds[f].appendleft(post)           # post = (timestamp, post_id)

def read_feed(user, feeds, celebrity_posts, limit=20):
    # every list is newest first
    merged = heapq.merge(feeds[user], *celebrity_posts, key=lambda p: p[0], reverse=True)
    return [pid for _, pid in itertools.islice(merged, limit)]
```

Now write it yourself. Scroll the code above out of view first.

<FillTemplate />

### 3c. Second-order thinking: what precomputing commits you to

Push does work before anyone asks. That's wasted for inactive followers, stale when posts are edited or deleted (unless feeds hold only IDs), and slow when one account's fan-out clogs the queue.

<Checkpoint id="inactive" />

## 4. Memory hooks

::: info The story
**A newspaper delivery round.** Delivering to every subscriber's door (push) is great until one columnist has 50 million readers. For them, the paper sits at the newsstand and readers pick it up (pull).
:::

::: info The picture
**A sorting office with one huge sack**: everyone's mail goes in pigeonholes, but the celebrity's goes on one shelf everyone visits.
:::

::: info The rhyme
**Push for the many, pull for the few; store the IDs and merge them through.**
:::

::: info The numbers
Push **23,000**/s. One 50M post: **8 min**. Pull: **347,000**/s. Hybrid: **6** reads, not 300. Storage **1.28 TB**.
:::

## 5. Spot it: push or pull?

<Checkpoint id="d1" />
<Checkpoint id="d2" />
<Checkpoint id="d3" />
<Checkpoint id="d4" />
<Checkpoint id="d5" />

**The tells:**

- Slow reads for users who follow many accounts → push.
- Write queues back up when one account posts → pull for that account.
- Stale or deleted posts in feeds → store IDs, hydrate at read time.
- Storage growing with inactive users → skip their fan-out.
- "Ranked feed" → candidates (merged list) then scoring.

## 6. Concept in one sentence

> **A news feed is either precomputed at post time (push) or assembled at read time (pull), and because follower counts are skewed the working design pushes for ordinary accounts, pulls for the few with huge followings, and stores post IDs that are merged and hydrated on read.**

## 7. Free recall

Write everything you remember about the news feed design, then compare with the key points.

<FreeRecall />

## 8. Lock it in

<ReviewDeck />

## Experiment (≤ 45 minutes)

1. Do a 45-minute mock design of a news feed, out loud: requirements, estimates, API, data model, push vs pull, scaling, failures. Name the lens at each step.
2. **Write your prediction first:** which question an interviewer would push on hardest.
3. Then run `on_post` and `read_feed` on a fake graph of 10,000 users where follower counts follow `random.paretovariate(1.2)`, and count the inserts done by push alone vs the hybrid.

## Stage 5 complete

That's the end of the road: estimate, find the bottleneck, scale reads and data, survive failure, and put it together under a clock. Do the Stage 5 mastery check on the [road map](./#stage-5), then try a design you haven't seen (a chat app, a rate limiter, a ride-hailing dispatcher) with the same steps.

---

[Road map](./) · Related: [Design a URL Shortener](./url-shortener) · [Event-Driven Architecture](./event-driven-architecture) · [Caching](./caching) · [Sharding](./sharding) · lens page [Pareto](/lenses/analytical/pareto)
