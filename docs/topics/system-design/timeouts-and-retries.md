---
title: Timeouts & Retries
summary: A timeout bounds how long you wait; a retry turns a transient failure into a success. Together, untuned, they multiply load on a struggling service exactly when it can least take it.
lenses: [feedback-loops, second-order, delays]
order: 401
stage: 4

checkpoints:
  pre1:
    kind: pretest
    q: "Three services in a chain (A → B → C). Each layer retries a failed call up to 3 times (4 attempts). C is down. How many calls reach C per user request?"
    options: ["64", "12", "4"]
    answer: 0
    explain: "4 × 4 × 4 = 64. Retries at every layer multiply."
  pre2:
    kind: pretest
    q: "A call fails 10% of the time, independently. With 3 attempts, the chance all fail?"
    options: ["0.1%", "10%", "30%"]
    answer: 0
    explain: "0.1³ = 0.001. Retries are powerful against independent, transient failures, and useless against overload."
  pre3:
    kind: pretest
    q: "Why add random jitter to retry delays?"
    options: ["So thousands of clients don't retry at the same instant", "To make retries slower", "To confuse attackers"]
    answer: 0
    explain: "Synchronised retries arrive as waves that knock the service over again."
  reflect:
    q: "When did retries help, and when did they hurt?"
    options:
      - "Helped against rare independent failures; hurt when the failure was overload, because each retry added load"
      - "Always helped"
      - "Always hurt"
    answer: 0
    explain: "A retry is a bet that the next attempt sees a different situation."
  timeout:
    q: "What's wrong with no timeout (or a 60 s default) on a call to another service?"
    options:
      - "One slow dependency holds your threads and connections until you run out, and you fail too"
      - "Nothing; it's patient"
      - "Requests get faster"
    answer: 0
    explain: "Set timeouts from the dependency's measured latency (a bit above its p99), not a library default."
  budget:
    q: "A user request has a 2 s deadline. A → B is one hop. What should B's timeout be?"
    options:
      - "Less than A's remaining time: pass the deadline down so inner calls give up first"
      - "Longer than A's, to be safe"
      - "No timeout"
    answer: 0
    explain: "Deadline propagation (as in gRPC). Work that finishes after the caller gave up is wasted."
  backoff:
    kind: predict
    q: "Exponential backoff starting at 100 ms and doubling: the sum of the first 5 waits in ms?"
    accept: ["3100", "3,100"]
    explain: "100 + 200 + 400 + 800 + 1,600 = 3,100 ms."
  jitter:
    q: "'Full jitter' means…"
    options:
      - "Wait a random time between 0 and the backoff value"
      - "Wait exactly the backoff value"
      - "Retry immediately"
    answer: 0
    explain: "From Marc Brooker's 'Exponential Backoff and Jitter' (AWS Architecture Blog, 2015): spreads retries and finishes the work with less total load."
  whatretry:
    q: "Which failures should you retry?"
    options:
      - "Transient ones (timeouts, 503, connection reset) on idempotent operations; not 400s or 'card declined'"
      - "Everything"
      - "Nothing"
    answer: 0
    explain: "Retrying a non-idempotent operation (a payment) needs an idempotency key: the next stop."
  d1:
    kind: drill
    q: "During an outage, a dependency's traffic jumped from 10,000 to 40,000 requests/s."
    options: ["Retry storm: add a retry budget and backoff with jitter", "Organic growth", "A DDoS", "A cache stampede"]
    answer: 0
    explain: "Every caller retried 3 times."
  d2:
    kind: drill
    q: "Retries at the load balancer, the API gateway and the service client."
    options: ["Retry at one layer only (usually closest to the caller)", "Add retries at the database too", "Fine", "Remove timeouts"]
    answer: 0
    explain: "Multiplying layers multiply load."
  d3:
    kind: drill
    q: "Timeout 1 s, 3 attempts, waits of 0.1 s and 0.2 s between them. Worst-case total wait in seconds?"
    accept: ["3.3", "3.3 s"]
    explain: "3 × 1 + 0.1 + 0.2 = 3.3 s."
  d4:
    kind: drill
    q: "A request's threads are still waiting on a database 30 s after the user's browser gave up."
    options: ["Propagate deadlines and set shorter timeouts", "Add threads", "Retry more", "Raise the timeout"]
    answer: 0
    explain: "Work for a caller who left is pure waste."
  d5:
    kind: drill
    q: "All clients retry exactly 1 s after a failure; load comes in spikes every second."
    options: ["Add jitter to the backoff", "Retry immediately", "Retry after exactly 2 s", "Remove retries"]
    answer: 0
    explain: "Synchronised retries; randomise them."

template: |
  import random, time

  def call_with_retries(fn, attempts=3, base=0.1, cap=2.0, timeout=1.0):
      for i in range(attempts):
          try:
              return fn(timeout=timeout)
          except TimeoutError:
              if i == [[attempts - 1]]:
                  raise
              delay = min(cap, [[base * 2 ** i]])
              time.sleep([[random.uniform(0, delay)]])      # full jitter

recall:
  - "A timeout bounds the wait; set it a little above the dependency's p99, never a 60 s default."
  - "Without timeouts a slow dependency holds your threads until you fail too."
  - "Propagate deadlines: inner calls get less time than the caller has left."
  - "Retries fix independent transient failures: 10% fail → 3 attempts → 0.1%."
  - "Retries at every layer multiply: 4 × 4 × 4 = 64 calls to the bottom."
  - "Exponential backoff (100, 200, 400 … ms) with full jitter (random 0 to backoff)."
  - "A retry budget (retries ≤ 10% of requests) stops retry storms: 40,000/s → 11,000/s."
  - "Retry only transient errors on idempotent operations."

cards:
  - q: "How to choose a timeout?"
    a: "A bit above the dependency's measured p99, and below the caller's remaining deadline."
  - q: "Retries across 3 layers of 4 attempts each?"
    a: "4³ = 64 calls to the bottom service."
  - q: "Success with 3 attempts at 10% independent failure?"
    a: "1 − 0.1³ = 99.9%."
  - q: "Exponential backoff with full jitter?"
    a: "Wait random(0, min(cap, base × 2^attempt))."
  - q: "What is a retry budget?"
    a: "A cap on retries as a share of requests (e.g. 10%), so outages don't multiply load."
  - q: "What is deadline propagation?"
    a: "Passing the remaining time down so inner calls give up before the caller does."
  - q: "Worst-case wait: 3 attempts, 1 s timeout, 0.1 + 0.2 s waits?"
    a: "3.3 s."
  - q: "What should not be retried?"
    a: "Client errors (4xx, declined) and non-idempotent operations without an idempotency key."

labs:
  retry:
    mode: calc
    intro: "A checkout calls inventory, which calls a warehouse API. The warehouse starts failing."
    done: "Retries are a reinforcing loop wired into your clients: more failures make more retries, which make more load, which make more failures. Bounding waits, retrying at one layer, spacing retries with jitter and capping them with a budget turn it back into a balancing one."
    rounds:
      - q: "Each failure is independent with a 10% chance. Up to 3 attempts. Chance the call still fails?"
        lines:
          - { label: chance one attempt fails, f: "0.1", name: p, given: true }
          - { label: attempts, f: "3", name: k, given: true }
          - { label: all attempts fail, f: "p ** k * 100", name: f, unit: "%" }
          - { label: success, f: "100 - f", unit: "%" }
        options: ["0.1% fail (99.9% succeed)", "10% fail", "30% fail"]
        answer: 0
        explain: "That's the case for retries. It assumes failures are independent: true for a dropped packet, false for an overloaded server."
      - q: "Timeout 2 s per attempt, 3 attempts, waits of 0.1 s and 0.2 s between them. Worst-case wait for the caller?"
        lines:
          - { label: timeout per attempt, f: "2", name: t, unit: s, given: true }
          - { label: attempts, f: "3", name: k, given: true }
          - { label: waits between, f: "0.1 + 0.2", name: w, unit: s, given: true }
          - { label: worst case, f: "k * t + w", unit: s }
        options: ["6.3 s", "2 s", "2.3 s"]
        answer: 0
        explain: "If the user's deadline is 3 s, this policy guarantees wasted work. Shorter timeouts or fewer attempts must fit inside the deadline."
      - q: "Checkout, inventory and the warehouse client each make up to 4 attempts. The warehouse is down. Calls it receives per user request?"
        lines:
          - { label: attempts per layer, f: "4", name: a, given: true }
          - { label: layers that retry, f: "3", name: n, given: true }
          - { label: calls to the warehouse, f: "a ** n" }
        options: ["64", "12", "4"]
        answer: 0
        explain: "A struggling service gets 64× its normal traffic. Retry at one layer."
      - q: "Exponential backoff from 100 ms, doubling. Total wait across the first 5 retries?"
        lines:
          - { label: base, f: "100", name: b, unit: ms, given: true }
          - { label: "waits 100, 200, 400, 800, 1600", f: "b * (1 + 2 + 4 + 8 + 16)", unit: ms }
        options: ["3,100 ms", "500 ms", "1,600 ms"]
        answer: 0
        explain: "Backoff gives the service room to recover. With full jitter each wait is random(0, that value), so clients spread out instead of arriving together."
      - q: "10,000 requests a second, all failing. Each client retries 3 times. With a retry budget capping retries at 10% of requests?"
        lines:
          - { label: requests per second, f: "10000", name: r, given: true }
          - { label: without a budget (1 + 3 retries), f: "r * 4", unit: "/s" }
          - { label: with a 10% budget, f: "r * 1.1", unit: "/s" }
        options: ["40,000/s → 11,000/s", "10,000/s → 1,000/s", "No difference"]
        answer: 0
        explain: "The budget keeps retries for the occasional blip and stops them from quadrupling load during an outage."
---

# Timeouts & Retries

<span class="lens-tag">feedback-loops</span><span class="lens-tag">second-order</span><span class="lens-tag">delays</span>

*Stage 4 · Reliability · stop 1 of 4*

::: tip How this page works (about 20 minutes)
You will **guess** first, **tune a retry policy against a failing dependency** before you see the rules, **fill in** retries with backoff and jitter, and finish by **writing down everything you remember**. Then 8 cards go into your [review deck](/review).
:::

## 0. Pretest

Answer before reading anything. Guessing wrong is fine: it makes the right answer stick harder when you meet it.

<Checkpoint id="pre1" />
<Checkpoint id="pre2" />
<Checkpoint id="pre3" />

## 1. Play: the warehouse is failing

<LabPlay id="retry" />

## 2. Reflect

<Checkpoint id="reflect" />

## 3. Look through the lenses

### 3a. Delays: bound every wait

Every network call can hang. A timeout turns "maybe forever" into a known worst case, and a deadline passed down the chain makes inner calls give up first.

```
user deadline 2.0 s
└─ checkout   timeout 1.8 s
   └─ inventory  timeout 1.5 s
      └─ warehouse  timeout 1.2 s
```

<Checkpoint id="timeout" />
<Checkpoint id="budget" />

### 3b. Feedback loops: retries amplify

```
service slows → callers time out → callers retry → more load
      ↑                                              │
      └──────────────────────────────────────────────┘
```

A retry policy is a reinforcing loop unless something bounds it: backoff (spread in time), jitter (spread across clients) and a retry budget (cap on extra load).

<Checkpoint id="backoff" />
<Checkpoint id="jitter" />

```python
import random, time

def call_with_retries(fn, attempts=3, base=0.1, cap=2.0, timeout=1.0):
    for i in range(attempts):
        try:
            return fn(timeout=timeout)
        except TimeoutError:
            if i == attempts - 1:
                raise
            delay = min(cap, base * 2 ** i)
            time.sleep(random.uniform(0, delay))      # full jitter
```

Now write it yourself. Scroll the code above out of view first.

<FillTemplate />

### 3c. Second-order thinking: what a retry assumes

A retry assumes the failure was transient and the operation is safe to repeat. If the failure is overload, retrying adds to it. If the operation charges a card, retrying may charge twice.

<Checkpoint id="whatretry" />

## 4. Memory hooks

::: info The story
**Calling a busy restaurant to book a table.** Redial instantly and so does everyone else, and the line stays jammed. Wait a random minute, and give up after three tries.
:::

::: info The picture
**A stack of three megaphones**, each repeating every shout four times: the person at the bottom hears 64.
:::

::: info The rhyme
**Time it out and back it off; jitter the wait, and cap the cough.**
:::

::: info The numbers
0.1³ = **0.1%** fail. 3 × 2 s + 0.3 = **6.3 s** worst case. 4³ = **64**. 100 + … + 1,600 = **3,100 ms**. Budget: 40,000 → **11,000**/s.
:::

## 5. Spot it: retry trouble

<Checkpoint id="d1" />
<Checkpoint id="d2" />
<Checkpoint id="d3" />
<Checkpoint id="d4" />
<Checkpoint id="d5" />

**The tells:**

- Dependency traffic multiplies during outages → retry storm; budget it.
- Retries configured at several layers → keep one.
- Work continues after the user gave up → propagate deadlines.
- Load arrives in synchronised waves → add jitter.
- Retrying writes that aren't idempotent → duplicates.

## 6. Concept in one sentence

> **Timeouts bound how long you wait and retries recover from transient failures, so set timeouts from measured latency inside the caller's deadline, retry at one layer with exponential backoff and jitter, and cap retries with a budget so they can't multiply an outage.**

## 7. Free recall

Write everything you remember about timeouts and retries, then compare with the key points.

<FreeRecall />

## 8. Lock it in

<ReviewDeck />

## Experiment (≤ 24 hours)

1. Write a fake service that fails when it gets more than 100 calls in a second.
2. Send it 90 calls a second from 90 clients, then make it fail for 2 seconds.
3. **Write your prediction first:** how long it takes to recover with immediate retries, with fixed 1 s retries and with `call_with_retries` above. Then run all three and count calls per second.

---

[Road map](./) · Related: [Idempotency](./idempotency) · [Queues & Back-pressure](./queues-and-backpressure) · [Latency & Throughput](./latency-and-throughput) · lens page [Feedback loops](/lenses/systems/feedback-loops)
