---
title: Latency & Throughput
summary: Latency is how long one request takes; throughput is how many finish per second. Averages hide the slow tail, fan-out multiplies it, and the slowest stage caps throughput.
lenses: [bottlenecks, stocks-and-flows, second-order]
order: 102
stage: 1

checkpoints:
  pre1:
    kind: pretest
    q: "20 requests: 18 take about 50 ms, two take 900 ms and 1,500 ms. Which number best describes a typical request?"
    options: ["The median (p50), about 56 ms", "The mean, about 171 ms", "The maximum, 1,500 ms"]
    answer: 0
    explain: "Two slow requests triple the mean. The median says what's typical; p95 and p99 say how bad the slow tail is."
  pre2:
    kind: pretest
    q: "A page calls 100 backend services in parallel. Each is slow (over 1 s) for 1% of calls. How often is the page slow?"
    options: ["About 63% of the time", "About 1% of the time", "About 10% of the time"]
    answer: 0
    explain: "The page waits for the slowest call: 1 − 0.99¹⁰⁰ ≈ 63%. Dean and Barroso, 'The Tail at Scale' (2013)."
  pre3:
    kind: pretest
    q: "A pipeline has three stages handling 5,000, 1,200 and 8,000 requests per second. Its throughput?"
    options: ["1,200 per second", "4,733 per second (the average)", "14,200 per second (the sum)"]
    answer: 0
    explain: "The slowest stage is the bottleneck. Speeding up the others changes nothing."
  reflect:
    q: "What did the five rounds have in common?"
    options:
      - "The number that mattered was never the average: it was the tail, the slowest call, the slowest stage or the count of round trips"
      - "More servers fixed everything"
      - "Latency and throughput are the same thing"
    answer: 0
    explain: "Systems are judged by their worst common case. Look for the maximum, the bottleneck and the sequential steps."
  defs:
    q: "Latency vs throughput?"
    options:
      - "Latency: time for one request. Throughput: requests completed per second. A system can have high throughput and poor latency"
      - "The same thing in different units"
      - "Throughput is the inverse of latency"
    answer: 0
    explain: "A cargo ship has huge throughput and terrible latency; a motorbike courier the reverse."
  numbers:
    q: "Roughly how do these compare: reading main memory, an SSD read, a round trip within a data centre, a round trip across a continent?"
    options:
      - "~100 ns · ~100 µs · ~0.5 ms · ~100+ ms: each roughly 1,000× or more apart"
      - "All about 1 ms"
      - "Memory is slower than the network"
    answer: 0
    explain: "Popularised as 'Latency numbers every programmer should know' (Jeff Dean). The exact values change; the gaps between them don't much."
  little:
    kind: predict
    q: "A service handles 2,000 requests a second and each takes 0.25 s. How many are in progress at once, on average? (Little's law: L = λ × W)"
    accept: ["500"]
    explain: "2,000 × 0.25 = 500. If you have 200 worker threads, requests queue, and latency climbs."
  littleuse:
    q: "Little's law says in-flight work = arrival rate × time in system. What does it let you do?"
    options:
      - "Size thread pools, connection pools and memory from rate and latency, or work out latency from the queue length"
      - "Nothing practical"
      - "Predict the p99"
    answer: 0
    explain: "John Little proved it in 1961; it holds for any stable system, whatever the arrival pattern. It's the stocks-and-flows lens in one line."
  hedge:
    q: "How do large systems cut tail latency from fan-out?"
    options:
      - "Hedged requests (send a second copy after the p95 time and use whichever returns first), fewer fan-out calls, and timeouts"
      - "Use the mean instead"
      - "Add more fan-out"
    answer: 0
    explain: "A hedge after p95 adds only ~5% more load but cuts the long tail sharply (Dean and Barroso)."
  chatty:
    q: "A mobile app makes 6 sequential API calls to a server 150 ms away. What's the cheapest big win?"
    options: ["Batch them into one call: 900 ms → 150 ms", "A faster database", "More servers"]
    answer: 0
    explain: "Distance sets a floor no server can beat. Cut round trips: batch, parallelise, or move closer (a CDN or regional servers)."
  d1:
    kind: drill
    q: "Your dashboard shows average latency 80 ms, but users complain it's slow."
    options: ["Look at p95/p99: the tail", "Average is fine; ignore them", "Add CPU", "Lower the timeout"]
    answer: 0
    explain: "Averages hide the slow tail that users notice."
  d2:
    kind: drill
    q: "You double the speed of a stage that isn't the bottleneck. Throughput…"
    options: ["Doesn't change", "Doubles", "Halves", "Rises a bit"]
    answer: 0
    explain: "Only the bottleneck stage sets throughput (Theory of Constraints)."
  d3:
    kind: drill
    q: "5,000 requests/s, 40 ms each. Connections in use at once?"
    accept: ["200"]
    explain: "Little's law: 5,000 × 0.04 = 200."
  d4:
    kind: drill
    q: "A search page fans out to 1,000 index shards. Each has a 0.1% chance of a slow reply. Chance the page is slow?"
    options: ["About 63%", "About 0.1%", "About 10%"]
    answer: 0
    explain: "1 − 0.999¹⁰⁰⁰ ≈ 63%. Same shape as 100 × 1%."
  d5:
    kind: drill
    q: "Users in Sydney see 300 ms more latency than users in Virginia, whatever you optimise."
    options: ["Distance: serve them from a nearby region or CDN", "Slow database", "Too few threads", "Garbage collection"]
    answer: 0
    explain: "Light in fibre covers about 200 km per ms; a Sydney–Virginia round trip is ~200 ms before any work."

template: |
  import math

  def percentile(latencies, p):             # nearest-rank
      xs = sorted(latencies)
      return xs[ [[math.ceil(p * len(xs)) - 1]] ]

  def p_any_slow(p_slow, fan_out):
      return 1 - [[(1 - p_slow) ** fan_out]]

  def in_flight(rate_per_s, seconds_each):  # Little's law
      return [[rate_per_s * seconds_each]]

  def pipeline_throughput(stage_rates):
      return [[min(stage_rates)]]

recall:
  - "Latency: time for one request. Throughput: requests finished per second."
  - "Report percentiles (p50, p95, p99), not the mean: a few slow requests inflate the mean and hide in it."
  - "Fan-out amplifies the tail: 1 − (1 − p)ⁿ; 100 calls at 1% slow → 63% of pages slow."
  - "Little's law: in-flight = arrival rate × time in system (2,000/s × 0.25 s = 500)."
  - "Throughput of a pipeline = its slowest stage; speeding up the others does nothing."
  - "Latency ladder: memory ~100 ns, SSD ~100 µs, data-centre round trip ~0.5 ms, cross-continent ~100+ ms."
  - "Sequential round trips add up: batch, parallelise or move closer."
  - "Tail fixes: hedged requests, timeouts, less fan-out."

cards:
  - q: "Latency vs throughput?"
    a: "Latency: time per request. Throughput: requests completed per second."
  - q: "Why percentiles instead of the mean?"
    a: "A few slow requests inflate the mean while the typical request is fast; p50 shows typical, p99 the tail."
  - q: "Fan-out tail formula?"
    a: "P(at least one slow) = 1 − (1 − p)ⁿ: 100 calls at 1% → 63%."
  - q: "Little's law?"
    a: "In-flight = arrival rate × time in system (L = λW)."
  - q: "Throughput of a multi-stage pipeline?"
    a: "The slowest stage's rate."
  - q: "Latency ladder?"
    a: "Memory ~100 ns · SSD ~100 µs · in-DC round trip ~0.5 ms · cross-continent ~100+ ms."
  - q: "6 sequential calls at 150 ms each?"
    a: "900 ms; batching into one call gives 150 ms."
  - q: "What is a hedged request?"
    a: "Send a duplicate after the p95 wait and use whichever reply comes first: little extra load, much shorter tail."

labs:
  lat:
    mode: calc
    intro: "Five measurements from one web service. Predict each, then see the working."
    done: "Each round's answer came from the extreme, not the middle: the slow tail, the slowest of many calls, the slowest stage, the work in flight, the count of round trips. Those are where latency and throughput are won or lost."
    rounds:
      - q: "20 requests were timed (shown above). Which is closest to the mean?"
        samples: [42, 45, 47, 48, 50, 51, 52, 53, 55, 56, 58, 60, 61, 63, 65, 70, 72, 80, 900, 1500]
        options: ["About 171 ms", "About 56 ms", "About 900 ms"]
        answer: 0
        explain: "The mean is 171 ms, three times the median of 56 ms, because of two slow requests. p95 is 900 ms: one user in twenty waits nearly a second."
      - q: "A page calls 100 services in parallel and waits for all. Each is slow 1% of the time. How often is the page slow?"
        lines:
          - { label: chance one call is slow, f: "0.01", name: p, given: true }
          - { label: calls per page, f: "100", name: n, given: true }
          - { label: chance all are fast, f: "(1 - p) ** n * 100", name: fast, unit: "%" }
          - { label: chance the page is slow, f: "100 - fast", unit: "%" }
        options: ["About 63%", "About 1%", "About 10%"]
        answer: 0
        explain: "Your p99 becomes the page's typical case. At 10 calls it would be 9.6%; at 100, 63%."
      - q: "2,000 requests a second, 0.25 s each. How many are in progress at any moment?"
        lines:
          - { label: arrivals per second, f: "2000", name: rate, given: true }
          - { label: seconds in the system, f: "0.25", name: w, given: true }
          - { label: "in flight (Little's law)", f: "rate * w" }
        options: ["500", "2,000", "8"]
        answer: 0
        explain: "L = λW = 500. With a pool of 200 workers, 300 requests wait, and waiting adds to W, which raises L further: the queueing spiral from Queues & Back-pressure."
      - q: "Request flow: API servers 5,000/s → database 1,200/s → cache writer 8,000/s. System throughput?"
        lines:
          - { label: API servers, f: "5000", name: a, unit: "/s", given: true }
          - { label: database, f: "1200", name: b, unit: "/s", given: true }
          - { label: cache writer, f: "8000", name: c, unit: "/s", given: true }
          - { label: system throughput, f: "Math.min(a, b, c)", unit: "/s" }
        options: ["1,200/s", "4,733/s", "14,200/s"]
        answer: 0
        explain: "The database is the bottleneck. Adding API servers would only queue more work in front of it."
      - q: "A mobile app makes 6 calls one after another to a server 150 ms away. If they're batched into one call?"
        lines:
          - { label: round-trip time, f: "150", name: rtt, unit: ms, given: true }
          - { label: sequential calls, f: "6", name: k, given: true }
          - { label: one after another, f: "rtt * k", unit: ms }
          - { label: batched into one, f: "rtt", unit: ms }
        options: ["900 ms → 150 ms", "900 ms → 450 ms", "150 ms → 25 ms"]
        answer: 0
        explain: "No server optimisation can beat the speed of light. Remove round trips first."
---

# Latency & Throughput

<span class="lens-tag">bottlenecks</span><span class="lens-tag">stocks-and-flows</span><span class="lens-tag">second-order</span>

*Stage 1 · Foundations · stop 2 of 4*

::: tip How this page works (about 20 minutes)
You will **guess** first, **read five measurements** before you see the rules, **fill in** four one-line tools, and finish by **writing down everything you remember**. Then 8 cards go into your [review deck](/review).
:::

## 0. Pretest

Answer before reading anything. Guessing wrong is fine: it makes the right answer stick harder when you meet it.

<Checkpoint id="pre1" />
<Checkpoint id="pre2" />
<Checkpoint id="pre3" />

## 1. Play: where does the time go?

<LabPlay id="lat" />

## 2. Reflect

<Checkpoint id="reflect" />

## 3. Look through the lenses

### 3a. Bottlenecks: the slowest part sets the pace

Two different questions: how long does one request take (**latency**), and how many finish per second (**throughput**)?

<Checkpoint id="defs" />

For throughput, a chain of stages runs at the speed of its slowest one. For latency, the floor is set by physics:

```
main memory read              ~100 ns
SSD random read               ~100 µs        (1,000× memory)
round trip in a data centre   ~0.5 ms
round trip across a continent ~100–150 ms    (light in fibre: ~200 km per ms)
```

<Checkpoint id="numbers" />
<Checkpoint id="chatty" />

### 3b. Stocks and flows: Little's law

Requests in progress are a stock; arrivals and completions are flows. In any steady system:

```
in flight (L) = arrival rate (λ) × time in system (W)
```

<Checkpoint id="little" />
<Checkpoint id="littleuse" />

```python
import math

def percentile(latencies, p):             # nearest-rank
    xs = sorted(latencies)
    return xs[math.ceil(p * len(xs)) - 1]

def p_any_slow(p_slow, fan_out):
    return 1 - (1 - p_slow) ** fan_out

def in_flight(rate_per_s, seconds_each):  # Little's law
    return rate_per_s * seconds_each

def pipeline_throughput(stage_rates):
    return min(stage_rates)
```

Now write it yourself. Scroll the code above out of view first.

<FillTemplate />

### 3c. Second-order thinking: the tail grows with scale

A 1-in-100 slow reply is a rounding error for one call and the common case for a page that makes 100 calls. As systems split into more services, tail latency becomes everyone's latency.

<Checkpoint id="hedge" />

## 4. Memory hooks

::: info The story
**A group dinner where nobody eats until every dish arrives.** Ninety-nine dishes come fast; one is slow. With enough dishes, every dinner waits for a slow one.
:::

::: info The picture
**A row of pipes of different widths**: water flows only as fast as the narrowest one, however wide the others are.
:::

::: info The rhyme
**The mean will lie, the tail won't hide; the narrowest pipe sets the flow inside.**
:::

::: info The numbers
Mean **171** vs p50 **56** ms. 100 calls at 1% → **63%** slow. 2,000/s × 0.25 s = **500** in flight. Pipeline = **min** stage. 6 × 150 ms = **900 ms** → **150**.
:::

## 5. Spot it: latency or throughput?

<Checkpoint id="d1" />
<Checkpoint id="d2" />
<Checkpoint id="d3" />
<Checkpoint id="d4" />
<Checkpoint id="d5" />

**The tells:**

- "Average is fine but users complain" → look at percentiles.
- Many parallel calls per request → fan-out tail.
- "Adding servers didn't help" → you scaled something that isn't the bottleneck.
- Pools and queues sized by guess → Little's law.
- Far-away users slow whatever you do → round trips and distance.

## 6. Concept in one sentence

> **Latency is the time one request takes and throughput is how many finish per second, so measure latency in percentiles because fan-out turns rare slow replies into common slow pages, size concurrency with Little's law, and remember that the slowest stage caps throughput.**

## 7. Free recall

Write everything you remember about latency and throughput, then compare with the key points.

<FreeRecall />

## 8. Lock it in

<ReviewDeck />

## Experiment (≤ 24 hours)

1. Time 200 requests to a website or API you use: `curl -o /dev/null -s -w '%{time_total}\n' <url>` in a loop.
2. **Write your prediction first:** the mean, p50 and p99, and how many times bigger p99 is than p50.
3. Compute them with `percentile`. Then use `p_any_slow` to estimate how often a page that made 20 such calls would wait for one at least as slow as your p95.

---

[Road map](./) · Related: [Back-of-the-Envelope Estimates](./back-of-the-envelope) · [Queues & Back-pressure](./queues-and-backpressure) · lens page [Bottlenecks](/lenses/systems/bottlenecks)
