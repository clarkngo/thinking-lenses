---
title: Cascading Failures
summary: A cascading failure is one fault spreading through a system as each part's response overloads the next. It emerges from healthy components following sensible rules, and it's stopped by limits that fail fast and shed load.
lenses: [emergence, feedback-loops, leverage-points]
order: 403
stage: 4

checkpoints:
  pre1:
    kind: pretest
    q: "4 servers each run at 70% load. One dies and the load balancer spreads its traffic over the other 3. Their load?"
    options: ["About 93%", "70%", "About 75%"]
    answer: 0
    explain: "280% of one server's capacity over 3 servers = 93% each. One more failure and they're at 140%."
  pre2:
    kind: pretest
    q: "Service A has 200 worker threads. A dependency it calls goes from 50 ms to 2 s per call. At 1,000 requests a second, A needs how many threads?"
    options: ["2,000: more than it has, so A fails too", "200", "50"]
    answer: 0
    explain: "Little's law: 1,000/s × 2 s = 2,000 in flight. A slow dependency fills its callers' pools."
  pre3:
    kind: pretest
    q: "What does a circuit breaker do when a dependency keeps failing?"
    options: ["Stops calling it for a while and fails fast instead", "Calls it more often", "Restarts it"]
    answer: 0
    explain: "Failing in 1 ms instead of waiting 2 s frees threads and gives the dependency room to recover."
  reflect:
    q: "Which part of the system caused the outage?"
    options:
      - "None alone: each part followed a sensible rule (rebalance, wait, retry), and together they spread the overload"
      - "The first server that died"
      - "The load balancer"
    answer: 0
    explain: "An emergent failure. That's why the fixes are limits and rules, not repairing one part."
  modes:
    q: "Which of these spread failure between services?"
    options:
      - "Lost capacity moved onto survivors, thread pools filled by slow calls, and retry storms"
      - "Only hardware faults"
      - "Only bad deploys"
    answer: 0
    explain: "Each turns one part's problem into its neighbours' load."
  breaker:
    q: "A circuit breaker's three states?"
    options:
      - "Closed (calls pass), open (fail fast after too many failures), half-open (let a test call through to see if it recovered)"
      - "On, off, broken"
      - "Fast, slow, stopped"
    answer: 0
    explain: "Named and popularised by Michael Nygard in 'Release It!' (2007), along with bulkheads."
  bulkhead:
    q: "What is a bulkhead?"
    options:
      - "Separate resource pools per dependency, so one hanging dependency can only exhaust its own pool"
      - "A bigger thread pool"
      - "A firewall"
    answer: 0
    explain: "From ship design: watertight compartments keep one leak from sinking the ship."
  shed:
    kind: predict
    q: "Capacity is 1,000 requests a second and 1,500 arrive. What percentage should be shed (rejected fast) so the rest are served well? (whole number)"
    accept: ["33", "33%", "33.3"]
    explain: "Reject 500 of 1,500 = 33%. Trying to serve all 1,500 makes every request slow and most time out."
  goodput:
    q: "Why is load shedding better than serving everyone slowly?"
    options:
      - "Overloaded servers spend effort on requests that time out anyway; goodput (useful completions) collapses"
      - "It isn't"
      - "Rejected users don't matter"
    answer: 0
    explain: "Rejecting quickly keeps latency normal for the requests you accept. Prioritise: shed analytics before checkout."
  d1:
    kind: drill
    q: "The recommendations service hangs, and checkout pages start timing out."
    options: ["Bulkhead and timeout the recommendations call; degrade without it", "Scale checkout", "Retry recommendations", "Restart checkout"]
    answer: 0
    explain: "A non-critical dependency took down a critical path."
  d2:
    kind: drill
    q: "After one node fails, the others fail one by one within minutes."
    options: ["Too little headroom: survivors can't absorb the load; keep N+1 or N+2 capacity", "Bad luck", "A network partition", "A memory leak"]
    answer: 0
    explain: "70% × 4 / 3 = 93%, then 140%."
  d3:
    kind: drill
    q: "With a circuit breaker open, calls fail in 1 ms. At 1,000 requests/s, threads in use for that dependency?"
    accept: ["1"]
    explain: "1,000 × 0.001 s = 1, versus 2,000 while waiting on 2 s calls."
  d4:
    kind: drill
    q: "Every service in a chain sees latency rise at once during an incident."
    options: ["Find the deepest slow dependency; breakers and timeouts stop it spreading up", "All are broken", "Add servers everywhere", "Ignore"]
    answer: 0
    explain: "The symptom spreads upward; the cause is usually at the bottom."
  d5:
    kind: drill
    q: "Servers restart after an outage and immediately fall over again."
    options: ["Ramp traffic back gradually; cold caches and queued retries hit at once", "Restart them again", "Raise timeouts", "Disable health checks"]
    answer: 0
    explain: "Recovery needs controlled admission."

template: |
  import time

  class Breaker:
      def __init__(self, threshold=5, cooldown=30):
          self.failures, self.opened_at = 0, None
          self.threshold, self.cooldown = threshold, cooldown

      def call(self, fn):
          if self.opened_at and time.time() - self.opened_at < [[self.cooldown]]:
              raise RuntimeError('open: failing fast')
          try:
              result = fn()
          except Exception:
              self.failures += 1
              if [[self.failures >= self.threshold]]:
                  self.opened_at = [[time.time()]]
              raise
          self.failures, self.opened_at = [[0, None]]
          return result

recall:
  - "A cascading failure is one fault spreading as each part's reaction overloads the next."
  - "Lost capacity moves onto survivors: 4 × 70% over 3 = 93%, then 140%."
  - "Slow dependencies fill callers' pools: 1,000/s × 2 s = 2,000 threads needed (Little's law)."
  - "Retry storms multiply load on the part that's already failing."
  - "Circuit breaker: closed → open (fail fast) → half-open (test call)."
  - "Bulkheads: separate pools per dependency, so one hang can't take everything."
  - "Load shedding: reject the excess quickly (500 of 1,500 = 33%) to keep goodput."
  - "Keep headroom (N+1), and ramp traffic back gradually after recovery."

cards:
  - q: "What is a cascading failure?"
    a: "A fault that spreads as each component's reaction overloads its neighbours."
  - q: "Load on 3 survivors of 4 servers at 70%?"
    a: "93%; a second failure gives 140%."
  - q: "How does a slow dependency take down its caller?"
    a: "Calls hold threads longer: rate × latency exceeds the pool (1,000/s × 2 s = 2,000)."
  - q: "Circuit breaker states?"
    a: "Closed, open (fail fast), half-open (trial call)."
  - q: "What is a bulkhead?"
    a: "Separate resource pools per dependency to contain failures."
  - q: "What is load shedding?"
    a: "Rejecting excess requests quickly so accepted ones are served well."
  - q: "Why is it an emergent failure?"
    a: "Each part follows a sensible rule; the cascade exists only in their interaction."
  - q: "Why ramp traffic after recovery?"
    a: "Cold caches, queued requests and retries all arrive at once and knock it over again."

labs:
  cascade:
    mode: calc
    intro: "A checkout system: 4 API servers behind a load balancer, calling a pricing service. Something small goes wrong."
    done: "Every component did something reasonable: the load balancer rebalanced, threads waited, clients retried. The outage lived in the connections between them, and the fixes were rules at those connections: fail fast, contain, shed."
    rounds:
      - q: "4 servers at 70% each. One dies. Load on the other 3?"
        lines:
          - { label: servers, f: "4", name: n, given: true }
          - { label: load each, f: "0.7", name: u, given: true }
          - { label: total load (in servers' worth), f: "n * u", name: total }
          - { label: on each survivor, f: "total / (n - 1) * 100", unit: "%" }
        options: ["About 93%", "70%", "About 75%"]
        answer: 0
        explain: "At 93% utilisation queues grow fast (Stage 1). Latency rises, and so does everything that waits on it."
      - q: "A second server dies. Load on the last 2?"
        lines:
          - { label: total load, f: "4 * 0.7", name: total, given: true }
          - { label: on each of 2, f: "total / 2 * 100", unit: "%" }
        options: ["140%: they fall over too", "93%", "70%"]
        answer: 0
        explain: "The cascade: each failure makes the next more likely. N+1 headroom means 4 servers should run at ≤ 75% to survive one loss."
      - q: "Pricing slows from 50 ms to 2 s per call. Checkout gets 1,000 requests a second and has 200 threads. Threads needed?"
        lines:
          - { label: requests per second, f: "1000", name: r, given: true }
          - { label: normal call time, f: "0.05", unit: s, given: true }
          - { label: slow call time, f: "2", name: w, unit: s, given: true }
          - { label: "threads needed (Little's law)", f: "r * w" }
        options: ["2,000: the pool of 200 is exhausted", "50", "200"]
        answer: 0
        explain: "Normally only 50 threads are busy. Now checkout can't serve anything, including pages that don't need pricing."
      - q: "Add a circuit breaker: after repeated failures it opens and calls fail in 1 ms. Threads busy on pricing?"
        lines:
          - { label: requests per second, f: "1000", name: r, given: true }
          - { label: fail-fast time, f: "0.001", name: w, unit: s, given: true }
          - { label: threads busy, f: "r * w" }
        options: ["1", "2,000", "200"]
        answer: 0
        explain: "Checkout stays up, shows prices from a cache or says 'pricing unavailable', and pricing gets breathing room."
      - q: "During recovery 1,500 requests a second arrive; capacity is 1,000. How much should be shed?"
        lines:
          - { label: arriving, f: "1500", name: a, unit: "/s", given: true }
          - { label: capacity, f: "1000", name: c, unit: "/s", given: true }
          - { label: shed, f: "(a - c) / a * 100", unit: "%" }
        options: ["About 33%", "0%: try to serve them all", "50%"]
        answer: 0
        explain: "Serving all 1,500 slowly means most time out and are retried. Rejecting 500 fast keeps the other 1,000 fast."
---

# Cascading Failures

<span class="lens-tag">emergence</span><span class="lens-tag">feedback-loops</span><span class="lens-tag">leverage-points</span>

*Stage 4 · Reliability · stop 3 of 4*

::: tip How this page works (about 20 minutes)
You will **guess** first, **watch one fault spread through a checkout system** before you see the rules, **fill in** a circuit breaker, and finish by **writing down everything you remember**. Then 8 cards go into your [review deck](/review).
:::

## 0. Pretest

Answer before reading anything. Guessing wrong is fine: it makes the right answer stick harder when you meet it.

<Checkpoint id="pre1" />
<Checkpoint id="pre2" />
<Checkpoint id="pre3" />

## 1. Play: one server dies

<LabPlay id="cascade" />

## 2. Reflect

<Checkpoint id="reflect" />

## 3. Look through the lenses

### 3a. Emergence: no part is broken

Each component followed a sensible local rule. The outage came from how those rules combine:

```
rule                              local effect          system effect
rebalance traffic off dead nodes  survivors take more   survivors overload, die
wait for a slow dependency        threads held longer   caller runs out of threads
retry failed calls                more attempts         failing part gets more load
```

<Checkpoint id="modes" />

### 3b. Feedback loops: each failure feeds the next

```
part fails → load moves to neighbours → neighbours slow or fail → more load moves
     ↑                                                                 │
     └─────────────────────────────────────────────────────────────────┘
```

<Checkpoint id="goodput" />
<Checkpoint id="shed" />

### 3c. Leverage points: rules at the boundaries

The fixes don't repair a component; they change the rules where components meet (Michael Nygard, *Release It!*):

- **Timeouts** bound how long a caller waits.
- **Circuit breakers** stop calling a failing dependency and fail fast.
- **Bulkheads** give each dependency its own pool.
- **Load shedding** rejects excess quickly.
- **Headroom** (N+1) means losing one node doesn't overload the rest.

<Checkpoint id="breaker" />
<Checkpoint id="bulkhead" />

```python
import time

class Breaker:
    def __init__(self, threshold=5, cooldown=30):
        self.failures, self.opened_at = 0, None
        self.threshold, self.cooldown = threshold, cooldown

    def call(self, fn):
        if self.opened_at and time.time() - self.opened_at < self.cooldown:
            raise RuntimeError('open: failing fast')
        try:
            result = fn()
        except Exception:
            self.failures += 1
            if self.failures >= self.threshold:
                self.opened_at = time.time()
            raise
        self.failures, self.opened_at = 0, None
        return result
```

After the cooldown the next call goes through as a trial (half-open): success closes the breaker, failure opens it again.

Now write it yourself. Scroll the code above out of view first.

<FillTemplate />

## 4. Memory hooks

::: info The story
**A motorway lane closes.** Drivers move to the other lanes (sensible), those jam, side roads fill, and soon the whole city is stuck, with no driver doing anything wrong.
:::

::: info The picture
**A row of dominoes with gaps cut in it**: breakers and bulkheads are the gaps.
:::

::: info The rhyme
**Fail fast, wall off, shed the rest; headroom keeps the cascade at rest.**
:::

::: info The numbers
4 × 70% / 3 = **93%**, then **140%**. 1,000/s × 2 s = **2,000** threads (pool of 200). Breaker: **1**. Shed **33%** of 1,500.
:::

## 5. Spot it: how is it spreading?

<Checkpoint id="d1" />
<Checkpoint id="d2" />
<Checkpoint id="d3" />
<Checkpoint id="d4" />
<Checkpoint id="d5" />

**The tells:**

- Nodes failing one after another → no headroom.
- A non-critical dependency breaks a critical page → bulkhead, timeout, degrade.
- Thread or connection pools at 100% → slow dependency; breaker.
- Latency up everywhere at once → find the deepest slow part.
- Falls over right after recovery → ramp traffic back.

## 6. Concept in one sentence

> **A cascading failure emerges when each part's sensible reaction (rebalance, wait, retry) overloads the next, so stop it with rules at the boundaries: timeouts, circuit breakers, bulkheads, load shedding and enough headroom to lose a node.**

## 7. Free recall

Write everything you remember about cascading failures, then compare with the key points.

<FreeRecall />

## 8. Lock it in

<ReviewDeck />

## Experiment (≤ 24 hours)

1. Write a caller with a `ThreadPoolExecutor(max_workers=20)` that serves 100 requests a second, each calling a fake dependency.
2. **Write your prediction first:** what happens to the caller when the dependency goes from 50 ms to 2 s, with and without `Breaker` wrapped around the call.
3. Run both for 10 seconds and count requests completed and requests rejected.

---

[Road map](./) · Related: [Timeouts & Retries](./timeouts-and-retries) · [Queues & Back-pressure](./queues-and-backpressure) · [Availability & SLOs](./availability) · lens page [Emergence](/lenses/systems/emergence)
