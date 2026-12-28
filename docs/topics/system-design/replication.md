---
title: Replication & Lag
summary: Replication keeps copies of data on several machines, for read capacity and for surviving failures. Copies updated asynchronously trail the primary, and that delay is what users notice.
lenses: [delays, cause-effect, second-order]
order: 303
stage: 3

checkpoints:
  pre1:
    kind: pretest
    q: "A user updates their profile photo (written to the primary) and reloads 0.5 s later. The page reads from a replica that's 2 s behind. What do they see?"
    options: ["Their old photo", "The new photo", "An error"]
    answer: 0
    explain: "The replica hasn't applied the write yet. From the user's side, their change vanished."
  pre2:
    kind: pretest
    q: "Adding read replicas lets you scale…"
    options: ["Reads, not writes: every replica still applies every write", "Reads and writes equally", "Only writes"]
    answer: 0
    explain: "Each replica replays the full write stream. Scaling writes needs sharding."
  pre3:
    kind: pretest
    q: "With asynchronous replication, the primary dies. What can be lost?"
    options: ["Writes acknowledged by the primary but not yet copied to the replica", "Nothing", "Everything"]
    answer: 0
    explain: "The lag at the moment of failure becomes lost data when the replica is promoted."
  reflect:
    q: "What one quantity explains most of the rounds?"
    options:
      - "Replication lag: the delay between a write on the primary and its arrival on a replica"
      - "The number of replicas"
      - "Disk speed"
    answer: 0
    explain: "Stale reads, lost writes on failover and slow synchronous commits are all about that delay."
  how:
    q: "How does leader-follower (primary-replica) replication work?"
    options:
      - "All writes go to the primary, which streams its change log to replicas; replicas serve reads"
      - "Any node takes writes and they vote"
      - "Replicas copy the disk once a day"
    answer: 0
    explain: "Multi-leader and leaderless (quorum) replication are the alternatives, with their own conflict problems."
  syncasync:
    q: "Synchronous vs asynchronous replication?"
    options:
      - "Sync: the commit waits for a replica to confirm (no loss, slower). Async: the primary confirms at once (fast, can lose the lag on failover)"
      - "Same speed and safety"
      - "Async is safer"
    answer: 0
    explain: "Many systems make one replica synchronous and the rest asynchronous ('semi-synchronous')."
  ryw:
    q: "How do you give users read-your-writes consistency?"
    options:
      - "Read their own data from the primary for a short window after they write (or until the replica has caught up to their write's position)"
      - "Turn off replicas"
      - "Ask them to wait"
    answer: 0
    explain: "Other users can still read the replica; only the writer needs to see the change at once."
  replicas:
    kind: predict
    q: "20,000 queries a second, 90% reads. Each replica handles 5,000 reads a second. How many replicas?"
    accept: ["4"]
    explain: "18,000 ÷ 5,000 = 3.6, so 4. Writes (2,000/s) still all go to the primary and to every replica."
  quorum:
    q: "Leaderless with N = 3 copies, writes wait for W = 2, reads ask R = 2. Why does a read see the latest write?"
    options:
      - "W + R > N: the 2 nodes read must overlap the 2 that took the write"
      - "Luck"
      - "Because N is odd"
    answer: 0
    explain: "The quorum condition used by Dynamo-style stores (Cassandra, Riak)."
  d1:
    kind: drill
    q: "Users post a comment and it isn't there when the page reloads; a minute later it is."
    options: ["Replica lag: read-your-writes from the primary after a write", "A cache stampede", "A missing index", "Disk failure"]
    answer: 0
    explain: "The writer read a replica that hadn't caught up."
  d2:
    kind: drill
    q: "The primary is at 95% CPU from writes. You add 3 replicas."
    options: ["Won't help: replicas take reads, not writes; shard instead", "Fixes it", "Halves the load", "Makes writes faster"]
    answer: 0
    explain: "Replication scales reads."
  d3:
    kind: drill
    q: "Async replication, 2,000 writes/s, 0.5 s of lag when the primary dies. Writes at risk?"
    accept: ["1000", "1,000"]
    explain: "2,000 × 0.5 = 1,000."
  d4:
    kind: drill
    q: "Refreshing a page shows a new reply, then not, then again."
    options: ["Reads go to replicas with different lag: pin the user to one replica (monotonic reads)", "A bug in the UI", "Too many indexes", "Clock skew"]
    answer: 0
    explain: "Each refresh hit a different replica."
  d5:
    kind: drill
    q: "A payment ledger can't lose a single acknowledged write if the primary dies."
    options: ["Synchronous replication to at least one replica", "Async with more replicas", "A bigger primary", "A cache"]
    answer: 0
    explain: "Accept the extra commit latency for zero loss."

template: |
  import time
  LAG_S = 2.0
  last_write = {}                  # user_id -> time of their last write

  def write(user_id, data):
      primary.write(data)
      last_write[user_id] = [[time.time()]]

  def pick_db(user_id):
      if time.time() - last_write.get(user_id, 0) < [[LAG_S]]:
          return [[primary]]
      return replica

  def quorum_overlaps(n, w, r):
      return [[w + r > n]]

recall:
  - "Replication keeps copies on several machines, for read capacity and surviving failures."
  - "Leader-follower: writes to the primary, which streams changes; replicas serve reads."
  - "Replicas scale reads, not writes: each applies every write."
  - "Async replicas lag; a user reading a replica 2 s behind doesn't see their own change."
  - "Read-your-writes: send a user's reads to the primary briefly after they write."
  - "Async failover loses the lag: 2,000 writes/s × 0.5 s = 1,000 writes."
  - "Sync replication loses nothing but adds the replica round trip to every commit (70 ms cross-region)."
  - "Quorums: W + R > N means reads overlap the latest write."

cards:
  - q: "What do read replicas scale?"
    a: "Reads only; every replica still applies all writes."
  - q: "What is replication lag?"
    a: "The delay between a write on the primary and its arrival on a replica."
  - q: "Read-your-writes fix?"
    a: "Route the writer's reads to the primary for a short window (or until the replica catches up)."
  - q: "What does async failover lose?"
    a: "Writes within the lag: rate × lag (2,000/s × 0.5 s = 1,000)."
  - q: "Sync vs async replication?"
    a: "Sync waits for a replica (no loss, slower commits); async confirms at once (fast, can lose data)."
  - q: "Quorum condition?"
    a: "W + R > N."
  - q: "Monotonic reads?"
    a: "A user never sees older data after newer: pin them to one replica."
  - q: "Cost of synchronous replication across regions?"
    a: "Each commit waits a cross-region round trip (~70 ms)."

labs:
  lag:
    mode: calc
    intro: "A social app with one primary database and async read replicas. Follow the writes."
    done: "Every surprise came from the delay between the copies: users missing their own writes, failovers losing the tail of the log, and synchronous commits paying a round trip to remove that risk."
    rounds:
      - q: "A user changes their photo and reloads 0.5 s later from a replica 2 s behind. Do they see the new photo?"
        lines:
          - { label: replica lag, f: "2", name: lag, unit: s, given: true }
          - { label: reload after, f: "0.5", name: t, unit: s, given: true }
          - { label: still stale for, f: "lag - t", unit: s }
        options: ["No: the replica is still 1.5 s from having it", "Yes", "Only on mobile"]
        answer: 0
        explain: "The fix is read-your-writes: send this user's reads to the primary for a few seconds after a write."
      - q: "20,000 queries a second, 90% reads. A replica serves 5,000 reads a second. Replicas needed, and the write load on each?"
        lines:
          - { label: queries per second, f: "20000", name: q, given: true }
          - { label: share that are reads, f: "0.9", name: r, given: true }
          - { label: per replica, f: "5000", name: c, unit: "reads/s", given: true }
          - { label: replicas, f: "Math.ceil(q * r / c)" }
          - { label: writes each replica still applies, f: "q * (1 - r)", unit: "/s" }
        options: ["4 replicas, each still applying 2,000 writes/s", "4 replicas, 500 writes/s each", "18 replicas"]
        answer: 0
        explain: "Reads split across replicas; writes don't. When writes are the bottleneck, replicas don't help."
      - q: "The primary crashes. Writes were 2,000 a second and the replica was 0.5 s behind. What's lost when it's promoted?"
        lines:
          - { label: writes per second, f: "2000", name: w, given: true }
          - { label: lag at the crash, f: "0.5", name: lag, unit: s, given: true }
          - { label: acknowledged writes lost, f: "w * lag" }
        options: ["About 1,000 writes", "None", "All writes since midnight"]
        answer: 0
        explain: "Users were told 'saved'. For likes that may be acceptable; for payments it isn't."
      - q: "Make one replica synchronous, in another region 70 ms away. Commit time if the local write takes 5 ms?"
        lines:
          - { label: local commit, f: "5", name: a, unit: ms, given: true }
          - { label: round trip to the replica, f: "70", name: rtt, unit: ms, given: true }
          - { label: synchronous commit, f: "a + rtt", unit: ms }
        options: ["About 75 ms", "5 ms", "About 140 ms"]
        answer: 0
        explain: "Zero loss costs 15× slower commits. A synchronous replica in the same region (1–2 ms) is the usual compromise."
      - q: "A leaderless store keeps N = 3 copies. Writes wait for W = 2, reads ask R = 2. Is every read guaranteed to include the latest write?"
        lines:
          - { label: copies, f: "3", name: n, given: true }
          - { label: write acks, f: "2", name: w, given: true }
          - { label: read replies, f: "2", name: r, given: true }
          - { label: "overlap (W + R − N)", f: "w + r - n", unit: node }
        options: ["Yes: at least one node is in both sets", "No", "Only if N is even"]
        answer: 0
        explain: "With W = 1 and R = 1 the overlap is −1: reads can miss writes, which is faster and eventually consistent."
---

# Replication & Lag

<span class="lens-tag">delays</span><span class="lens-tag">cause-effect</span><span class="lens-tag">second-order</span>

*Stage 3 · Scaling Data · stop 3 of 4*

::: tip How this page works (about 20 minutes)
You will **guess** first, **follow writes through primary and replicas** before you see the rules, **fill in** read-your-writes routing, and finish by **writing down everything you remember**. Then 8 cards go into your [review deck](/review).
:::

## 0. Pretest

Answer before reading anything. Guessing wrong is fine: it makes the right answer stick harder when you meet it.

<Checkpoint id="pre1" />
<Checkpoint id="pre2" />
<Checkpoint id="pre3" />

## 1. Play: where did my photo go?

<LabPlay id="lag" />

## 2. Reflect

<Checkpoint id="reflect" />

## 3. Look through the lenses

### 3a. Delays: the copies trail the primary

```
write ──► primary ──(change log, async)──► replica A   (0.2 s behind)
                   └──────────────────────► replica B   (2 s behind)
reads ──────────────────────────────────► A or B
```

<Checkpoint id="how" />
<Checkpoint id="replicas" />

### 3b. Cause and effect: what the lag causes

Trace each user-visible bug back to the delay:

```
write, then read a lagging replica     → "my change vanished"       read-your-writes
two reads hit replicas with different lag → "it appeared, then vanished" monotonic reads
primary dies with unreplicated writes  → lost acknowledged writes   synchronous replica
```

<Checkpoint id="ryw" />

```python
import time
LAG_S = 2.0
last_write = {}                  # user_id -> time of their last write

def write(user_id, data):
    primary.write(data)
    last_write[user_id] = time.time()

def pick_db(user_id):
    if time.time() - last_write.get(user_id, 0) < LAG_S:
        return primary
    return replica

def quorum_overlaps(n, w, r):
    return w + r > n
```

Now write it yourself. Scroll the code above out of view first.

<FillTemplate />

### 3c. Second-order thinking: removing lag has a price

Synchronous replication removes data loss by putting the replica's round trip into every commit. Quorums trade it differently: higher W and R give fresher reads and slower requests.

<Checkpoint id="syncasync" />
<Checkpoint id="quorum" />

## 4. Memory hooks

::: info The story
**A teacher writes on the front whiteboard, and a student copies it to the back board for the back rows.** The back rows read a slightly old version, and if the front board is wiped before the student copies the last line, it's gone.
:::

::: info The picture
**Echoes in a canyon**: the copies say the same thing, a moment late.
:::

::: info The rhyme
**Write to the top, copies trail behind; read your own from the top, or your change is hard to find.**
:::

::: info The numbers
Lag **2 s**, reload **0.5 s** → stale. 18,000 reads → **4** replicas, each still **2,000** writes/s. 2,000/s × 0.5 s = **1,000** lost. Sync cross-region: **75 ms**. 2 + 2 > 3.
:::

## 5. Spot it: what's the lag doing?

<Checkpoint id="d1" />
<Checkpoint id="d2" />
<Checkpoint id="d3" />
<Checkpoint id="d4" />
<Checkpoint id="d5" />

**The tells:**

- "My change disappeared, then came back" → replica lag; read-your-writes.
- Flickering results across refreshes → monotonic reads.
- Write-bound primary → replicas won't help; shard.
- "Can we lose any writes on failover?" → sync vs async.
- Leaderless store reads stale data → check W + R > N.

## 6. Concept in one sentence

> **Replication copies data from a primary to replicas to scale reads and survive failures, but asynchronous copies lag, so route a writer's reads to the primary, size replicas for reads only, and pay a synchronous round trip where no acknowledged write may be lost.**

## 7. Free recall

Write everything you remember about replication, then compare with the key points.

<FreeRecall />

## 8. Lock it in

<ReviewDeck />

## Experiment (≤ 24 hours)

1. If you have Postgres with a replica (or a managed one), run `SELECT now() - pg_last_xact_replay_timestamp();` on the replica during a busy period.
2. **Write your prediction first:** the typical lag in milliseconds, and how high it gets during a bulk import.
3. Measure both. Without a replica, simulate it: a dict "replica" updated by a thread that sleeps 2 s per change, and count how many reads within 2 s of a write return the old value.

---

[Road map](./) · Related: [Sharding](./sharding) · [Availability & SLOs](./availability) · [Consistent Hashing](./consistent-hashing) · lens page [Delays](/lenses/systems/delays)
