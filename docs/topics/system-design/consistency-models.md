---
title: Consistency Models
summary: A consistency model is the promise a system makes about what reads can return after writes. Strong consistency is simple to reason about and costs latency and availability; eventual consistency is fast and needs the product to tolerate stale or conflicting data.
lenses: [framing-the-problem, second-order, cause-effect]
order: 304
stage: 3

checkpoints:
  pre1:
    kind: pretest
    q: "Two ATMs each withdraw $80 from a $100 account at the same moment, and each checks the balance on a different, lagging copy. Under eventual consistency…"
    options: ["Both can succeed, leaving the account at −$60", "One always fails", "The bank loses nothing"]
    answer: 0
    explain: "Each copy saw $100. Money needs a single, agreed order of operations."
  pre2:
    kind: pretest
    q: "A post's like count shows 1,203 to one user and 1,205 to another for a few seconds. Is that a problem?"
    options: ["No: eventual consistency is fine here", "Yes: it needs strong consistency", "Yes: it's data loss"]
    answer: 0
    explain: "Nobody is harmed by a briefly different count, and serving it fast and always is worth more."
  pre3:
    kind: pretest
    q: "The network between two data centres breaks. Each can still serve its own users. A system that must stay consistent must…"
    options: ["Refuse some reads or writes until the link is back", "Keep accepting writes on both sides", "Delete one side's data"]
    answer: 0
    explain: "The CAP theorem: during a partition, choose consistency or availability."
  reflect:
    q: "What decided strong vs eventual in each round?"
    options:
      - "What goes wrong for the user or the business if a read is stale or two writes conflict"
      - "Which database is fastest"
      - "The number of servers"
    answer: 0
    explain: "Frame it as a product question first: what harm does staleness do here?"
  ladder:
    q: "Which is the strongest guarantee?"
    options:
      - "Linearizable: every read sees the latest completed write, as if there were one copy"
      - "Eventual: copies converge if writes stop"
      - "Read-your-writes"
    answer: 0
    explain: "In between sit causal consistency, read-your-writes and monotonic reads, each a promise about a particular kind of staleness."
  cap:
    q: "What does CAP actually say?"
    options:
      - "When the network partitions, a replicated system must give up either consistency (refuse requests) or availability (serve possibly stale or conflicting data)"
      - "Pick any two of three, always"
      - "Partitions never happen"
    answer: 0
    explain: "Brewer's conjecture (2000), proved by Gilbert and Lynch (2002). PACELC (Abadi) adds: else, choose latency or consistency."
  pacelc:
    q: "No partition. Why might a system still choose eventual consistency?"
    options:
      - "Latency: strong consistency across regions waits for cross-region agreement on every write"
      - "It never would"
      - "To save disk space"
    answer: 0
    explain: "The 'else' half of PACELC is the one you pay every day."
  cost:
    kind: predict
    q: "A local write takes 5 ms. A strongly consistent write must reach agreement across regions with a 100 ms round trip. Its latency in ms, roughly?"
    accept: ["105", "about 105", "~105"]
    explain: "5 + 100 = 105 ms, about 20× slower, on every write."
  cas:
    q: "How can a withdrawal avoid the double-spend without a global lock?"
    options:
      - "Compare-and-set: write the new balance only if the version you read is still current; otherwise reread and retry"
      - "Retry until it works"
      - "Write to both copies"
    answer: 0
    explain: "Optimistic concurrency control: the conflict is detected at write time on one authoritative copy."
  d1:
    kind: drill
    q: "Seats on a flight: two people must not get seat 14C."
    options: ["Strong consistency for the booking", "Eventual is fine", "Cache it", "No consistency needed"]
    answer: 0
    explain: "A conflict is a real-world harm."
  d2:
    kind: drill
    q: "A profile photo shows the old version for a few seconds to other users."
    options: ["Eventual is fine (with read-your-writes for the owner)", "Needs linearizability", "Needs two-phase commit", "Disable replicas"]
    answer: 0
    explain: "Only the owner notices, and read-your-writes covers them."
  d3:
    kind: drill
    q: "A reply appears before the comment it answers."
    options: ["Causal consistency is missing: deliver causes before effects", "Linearizability is missing", "Too many indexes", "Network partition"]
    answer: 0
    explain: "Causal consistency keeps related events in order without global ordering."
  d4:
    kind: drill
    q: "A shopping cart must accept adds during a network split, and merge later."
    options: ["Availability over consistency (AP), merging carts on heal", "Refuse adds", "Strong consistency", "Single region only"]
    answer: 0
    explain: "Amazon's Dynamo paper (2007) made this choice for carts."
  d5:
    kind: drill
    q: "A cross-region strongly consistent write takes 105 ms; the local one 5 ms. Slowdown factor?"
    accept: ["21", "21x", "21×", "about 21"]
    explain: "105 / 5 = 21."

template: |
  def withdraw(db, account, amount):
      while True:
          balance, version = db.read(account)
          if [[balance < amount]]:
              return False
          if db.compare_and_set(account, [[version]], [[balance - amount]]):
              return True        # nobody changed it in between
          # someone else wrote first: read again and retry

recall:
  - "A consistency model is the promise about what reads may return after writes."
  - "Linearizable (strong): reads see the latest write, as if one copy. Eventual: copies converge if writes stop."
  - "In between: causal, read-your-writes, monotonic reads."
  - "Frame it by harm: money, seats and stock need strong; likes, views and feeds tolerate eventual."
  - "CAP: during a partition, give up consistency or availability."
  - "PACELC: otherwise, give up latency or consistency (cross-region agreement ~100 ms per write)."
  - "Compare-and-set (optimistic concurrency) stops lost updates on one authoritative copy."
  - "AP systems must merge conflicts when the partition heals (e.g. union of shopping carts)."

cards:
  - q: "Linearizable vs eventual consistency?"
    a: "Linearizable: reads see the latest write. Eventual: copies converge if writes stop."
  - q: "What does CAP say?"
    a: "During a network partition, choose consistency (refuse some requests) or availability (serve possibly stale data)."
  - q: "What does PACELC add?"
    a: "Else (no partition), choose latency or consistency."
  - q: "How to decide strong vs eventual?"
    a: "Ask what harm a stale read or a conflict causes: money and bookings need strong."
  - q: "What is causal consistency?"
    a: "Effects are never seen before their causes (a reply after its comment)."
  - q: "What is compare-and-set?"
    a: "Write only if the version you read is still current; otherwise retry."
  - q: "Cost of strong consistency across regions?"
    a: "A cross-region agreement round trip on every write (~100 ms)."
  - q: "What must AP systems do after a partition?"
    a: "Merge conflicting writes (e.g. union carts, last-writer-wins, CRDTs)."

labs:
  cons:
    mode: calc
    intro: "One app, five features, replicated across two regions. Decide what each feature needs."
    done: "None of these were database questions first. Each was a product question (what does a stale or conflicting read cost here?), and the answer picked the consistency model and the latency you pay for it."
    rounds:
      - q: "Two ATMs each read $100 from a different copy and withdraw $80. Under eventual consistency, the final balance?"
        lines:
          - { label: starting balance ($), f: "100", name: b, given: true }
          - { label: withdrawal at ATM 1 ($), f: "80", name: x, given: true }
          - { label: withdrawal at ATM 2 ($), f: "80", name: y, given: true }
          - { label: final balance ($), f: "b - x - y" }
        options: ["−$60: money that didn't exist was paid out", "$20", "$100"]
        answer: 0
        explain: "Money needs strong consistency, or compare-and-set on one authoritative copy."
      - q: "A like counter is replicated with eventual consistency. Users briefly see different totals."
        show: |
          user A (EU replica):   ♥ 1,203
          user B (US replica):   ♥ 1,205
          two seconds later:     ♥ 1,205 everywhere
        options: ["Fine: eventual consistency suits it", "Needs strong consistency", "Data loss"]
        answer: 0
        explain: "No harm, and serving fast from the nearest region is worth more than an exact count."
      - q: "The link between regions breaks for 3 minutes. The shopping cart must keep accepting items. What are you choosing?"
        show: |
          EU region   ✕──── network partition ────✕   US region
          cart: [book]                                 cart: [book]
          user adds [lamp] in EU                       same user's phone adds [mug] in US
        options:
          - "Availability (AP): accept both, then merge to [book, lamp, mug] when it heals"
          - "Consistency (CP): refuse both adds"
          - "Nothing: partitions can't happen"
        answer: 0
        explain: "CAP in action. The Dynamo paper chose availability for carts and merged them; a deleted item could reappear, which was judged acceptable."
      - q: "Comments and replies are replicated separately. Which guarantee is missing?"
        show: |
          replica X shows:
            Bea: "Congrats!! 🎉"           (reply to Ali)
          replica X a second later:
            Ali: "I got the job!"
            Bea: "Congrats!! 🎉"
        options: ["Causal consistency: a reply must never appear before what it answers", "Linearizability", "Availability"]
        answer: 0
        explain: "Causal ordering is much cheaper than global ordering and fixes this class of bug."
      - q: "Make account balances linearizable across regions. Local commit 5 ms, cross-region agreement adds a 100 ms round trip."
        lines:
          - { label: local commit, f: "5", name: a, unit: ms, given: true }
          - { label: cross-region round trip, f: "100", name: rtt, unit: ms, given: true }
          - { label: strongly consistent write, f: "a + rtt", name: s, unit: ms }
          - { label: slowdown, f: "s / a", unit: "×" }
        options: ["About 105 ms, 21× slower", "5 ms", "About 10 ms"]
        answer: 0
        explain: "PACELC's 'else': even without failures, strong consistency costs latency. Pay it only where conflicts do harm."
---

# Consistency Models

<span class="lens-tag">framing-the-problem</span><span class="lens-tag">second-order</span><span class="lens-tag">cause-effect</span>

*Stage 3 · Scaling Data · stop 4 of 4*

::: tip How this page works (about 20 minutes)
You will **guess** first, **choose consistency for five features** before you see the rules, **fill in** a safe withdrawal, and finish by **writing down everything you remember**. Then 8 cards go into your [review deck](/review).
:::

## 0. Pretest

Answer before reading anything. Guessing wrong is fine: it makes the right answer stick harder when you meet it.

<Checkpoint id="pre1" />
<Checkpoint id="pre2" />
<Checkpoint id="pre3" />

## 1. Play: strong or eventual?

<LabPlay id="cons" />

## 2. Reflect

<Checkpoint id="reflect" />

## 3. Look through the lenses

### 3a. Framing the problem: start from the harm

"Which consistency model?" is really "what goes wrong for a user if this read is stale, or two writes conflict?"

```
feature            stale read costs           conflict costs        choose
bank balance       wrong decisions            money created         strong (or CAS on one copy)
seat booking       double-booking             angry passengers      strong
like count         nothing                    nothing               eventual
profile photo      owner confused             nothing               eventual + read-your-writes
comment thread     reply before its comment   nothing               causal
```

<Checkpoint id="ladder" />

### 3b. Second-order thinking: what strong costs

Strong consistency means agreeing on one order of writes, which means waiting for other nodes, and refusing service when you can't reach them.

```
partition?  yes → Consistency or Availability    (CAP)
            no  → Latency or Consistency         (PACELC "else")
```

<Checkpoint id="cap" />
<Checkpoint id="pacelc" />
<Checkpoint id="cost" />

### 3c. Cause and effect: stopping lost updates

The ATM bug comes from read-then-write on stale data. Compare-and-set makes the write conditional on what you read:

```python
def withdraw(db, account, amount):
    while True:
        balance, version = db.read(account)
        if balance < amount:
            return False
        if db.compare_and_set(account, version, balance - amount):
            return True        # nobody changed it in between
        # someone else wrote first: read again and retry
```

<Checkpoint id="cas" />

Now write it yourself. Scroll the code above out of view first.

<FillTemplate />

## 4. Memory hooks

::: info The story
**A shared family calendar.** For "Grandma's birthday dinner" it doesn't matter if your phone shows it a minute late. For "who's taking the car at 8", two people must not both get a yes.
:::

::: info The picture
**A dial from "one copy" to "copies converge someday"**, with each feature pinned where its harm sits.
:::

::: info The rhyme
**Money and seats, one truth to keep; likes and views can lag and sleep.**
:::

::: info The numbers
$100 − 80 − 80 = **−$60**. Partition: **C or A**. Cross-region strong write **105 ms**, **21×** a local one.
:::

## 5. Spot it: which model?

<Checkpoint id="d1" />
<Checkpoint id="d2" />
<Checkpoint id="d3" />
<Checkpoint id="d4" />
<Checkpoint id="d5" />

**The tells:**

- Conflicts create money, seats or stock that don't exist → strong.
- Counts, feeds, views → eventual.
- "My own change vanished" → read-your-writes.
- Replies before comments → causal.
- Must stay up during a split → AP, plus a merge rule.

## 6. Concept in one sentence

> **A consistency model is the promise about what reads may return after writes, so pick it by asking what a stale read or conflict would cost the user, paying for strong consistency in latency (and availability during partitions) only where that harm is real.**

## 7. Free recall

Write everything you remember about consistency models, then compare with the key points.

<FreeRecall />

## 8. Lock it in

<ReviewDeck />

## Experiment (≤ 24 hours)

1. Write a fake store: a dict plus a `version` per key, with `read` and `compare_and_set`.
2. Start 10 threads, each withdrawing $10 from a $50 balance with a plain read-then-write (no CAS).
3. **Write your prediction first:** the final balance and how many withdrawals succeed, with and without `withdraw` above. Add `time.sleep(0.001)` between the read and the write to make races likely, then run both.

## Stage 3 complete

That's the end of **Scaling Data**: shard by the right key, move few keys when nodes change, live with replica lag, and choose consistency by the harm. Do the Stage 3 mastery check on the [road map](./#stage-3) before moving on.

---

[Road map](./) · Related: [Replication & Lag](./replication) · [Sharding](./sharding) · [Availability & SLOs](./availability) · lens page [Framing the problem](/lenses/analytical/framing-the-problem)
