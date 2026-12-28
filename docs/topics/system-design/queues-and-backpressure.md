---
title: Queues & Back-pressure
summary: Why latency explodes long before a server hits 100%, and why a bounded queue that says "not now" keeps a system alive.
lenses: [stocks-and-flows, feedback-loops, bottlenecks]
order: 103
stage: 1

checkpoints:
  pre1:
    kind: pretest
    q: "A server is busy 90% of the time. Compared with 50% busy, how much longer does an average request take?"
    options: ["About 5× longer", "About 1.8× longer (90 ÷ 50)", "The same: there's still spare capacity"]
    answer: 0
    explain: "With random arrivals, time in the system grows like 1 ÷ (1 − utilisation): 2× the work time at 50%, 10× at 90%. That's 5× worse."
  pre2:
    kind: pretest
    q: "Requests arrive at 11 a second and the server handles 10. A big enough queue…"
    options: ["…only delays the failure: the backlog grows by 1 every second", "…solves it", "…makes the server faster"]
    answer: 0
    explain: "A queue absorbs bursts, not sustained overload. Inflow above outflow means the stock grows without limit."
  pre3:
    kind: pretest
    q: "An overloaded service starts returning 'try again later' instantly to some requests. Is that good?"
    options: ["Yes: fast rejection keeps the accepted requests fast", "No: every request should be accepted", "Only if the client is not paying"]
    answer: 0
    explain: "That's back-pressure (or load shedding). The alternative is accepting everything and timing out on everything."
  reflect:
    q: "In the game, what changed between 90% busy and 110% busy?"
    options:
      - "At 90% the queue drains between bursts; at 110% it can never drain, so it grows forever"
      - "Nothing important: both just had longer waits"
      - "The server slowed down at 110%"
    answer: 0
    explain: "Below 100% the queue is a stock that rises and falls. Above 100% the inflow permanently beats the outflow."
  stock:
    q: "In stocks-and-flows terms, what is the queue?"
    options: ["A stock: arrivals flow in, completions flow out", "A flow", "A delay with no stock"]
    answer: 0
    explain: "The stock changes by (inflow − outflow) every second. Its level, divided by the outflow, is how long a newcomer waits."
  little:
    kind: predict
    q: "Little's law: requests inside = arrival rate × time each spends inside. A service gets 200 requests a second, and each spends 0.05 s inside. How many are inside on average?"
    accept: ["10"]
    explain: "200 × 0.05 = 10. Little's law (John Little, 1961) holds for any stable system, whatever the arrival pattern."
  curve:
    q: "Work takes 0.1 s per request. With random arrivals, what's the average time in the system at 99% busy?"
    options: ["About 10 s (100× the work)", "About 0.11 s", "About 1 s"]
    answer: 0
    explain: "0.1 ÷ (1 − 0.99) = 10 s. The curve is a hockey stick: flat until about 70%, then nearly vertical."
  headroom:
    q: "Why do teams plan capacity so that busy servers sit around 60–70%, not 95%?"
    options:
      - "Near 100% a small traffic rise causes a huge latency rise"
      - "Servers wear out faster at 95%"
      - "Monitoring stops working at 95%"
    answer: 0
    explain: "From 70% to 80% busy, latency goes from 3.3× to 5× the work time. From 90% to 95%, from 10× to 20×. The last few percent cost the most."
  retry:
    q: "Clients retry immediately whenever a request fails. During an overload, what loop does that create?"
    options:
      - "Reinforcing: failures cause retries, retries add load, more load causes more failures"
      - "Balancing: retries smooth the load"
      - "No loop: retries are independent"
    answer: 0
    explain: "A retry storm. The fix breaks the loop: exponential backoff with random jitter, retry budgets, and circuit breakers."
  shed:
    q: "During overload, where is the best place to reject a request?"
    options: ["As early as possible, before any work is spent on it", "After processing, if the client has already timed out", "Never reject; just queue it"]
    answer: 0
    explain: "Work spent on a request the client has given up on is pure waste, and it steals capacity from requests that could still succeed."
  d1:
    kind: drill
    q: "Traffic has doubled for good after a launch. CPU is at 100% and the queue grows all day."
    options: ["Add capacity (or make each request cheaper)", "Bound the queue and reject early", "Backoff with jitter on retries", "Nothing: the queue will absorb it"]
    answer: 0
    explain: "Sustained inflow above outflow: only more outflow fixes it. Shedding keeps you alive meanwhile."
  d2:
    kind: drill
    q: "Average load is 40%, with a 10-second burst at 3× normal once an hour."
    options: ["Add capacity (or make each request cheaper)", "Bound the queue and reject early", "Backoff with jitter on retries", "Nothing: the queue will absorb it"]
    answer: 3
    explain: "The burst runs at 120% for 10 s: a backlog of about 2 s of work that drains in seconds. This is exactly what queues are for."
  d3:
    kind: drill
    q: "After a 2-minute outage, every client retries at the same moment, again and again, and the service keeps falling over."
    options: ["Add capacity (or make each request cheaper)", "Bound the queue and reject early", "Backoff with jitter on retries", "Nothing: the queue will absorb it"]
    answer: 2
    explain: "A synchronised retry storm. Backoff spreads retries out over time; jitter stops clients moving in lockstep."
  d4:
    kind: drill
    q: "During peaks, requests wait 30 s in the queue; clients time out after 10 s, but the server still processes them all."
    options: ["Add capacity (or make each request cheaper)", "Bound the queue and reject early", "Backoff with jitter on retries", "Nothing: the queue will absorb it"]
    answer: 1
    explain: "Two-thirds of the work is for clients who left. A bounded queue (or dropping requests older than the client timeout) frees that capacity."
  d5:
    kind: drill
    q: "Little's law: a queue holds 300 jobs on average and workers finish 50 jobs a second. Average wait in seconds?"
    accept: ["6", "6 s", "6s"]
    explain: "W = L ÷ λ = 300 ÷ 50 = 6 s."

template: |
  import queue

  LIMIT = 100
  jobs = queue.Queue(maxsize=[[LIMIT]])

  def accept(request):
      try:
          jobs.[[put_nowait(request)]]     # never block the caller
          return 202                        # accepted
      except queue.[[Full]]:
          return [[503||429]]                         # back-pressure: try later

recall:
  - "A queue is a stock: it grows by (arrival rate − service rate) every second."
  - "Utilisation ρ = arrival rate ÷ service rate. Above 100%, the queue grows forever: queues absorb bursts, not overload."
  - "With random arrivals, time in the system ≈ work time ÷ (1 − ρ): 2× at 50%, 10× at 90%, 100× at 99%."
  - "Plan headroom (often 60–70% busy at peak): the last few percent of utilisation cost the most latency."
  - "Little's law: items inside = arrival rate × time inside (L = λW), for any stable system."
  - "Back-pressure: a bounded queue that rejects fast (HTTP 429/503) or slows the producer, so accepted work stays fast."
  - "Reject early, before spending work; drop requests whose client has already timed out."
  - "Immediate retries form a reinforcing loop (retry storm); exponential backoff with jitter breaks it."

cards:
  - q: "Utilisation and the queueing hockey stick?"
    a: "ρ = arrivals ÷ capacity. Time in system ≈ work ÷ (1 − ρ): 2× at 50%, 10× at 90%, 100× at 99%."
  - q: "What happens when arrival rate exceeds service rate?"
    a: "The backlog grows by the difference every second, forever. A bigger queue only delays the failure."
  - q: "Little's law?"
    a: "L = λW: average items inside = arrival rate × average time inside. 200/s × 0.05 s = 10."
  - q: "What is back-pressure?"
    a: "Pushing overload back to the sender: a bounded queue that rejects fast (429/503) or blocks the producer, keeping accepted work fast."
  - q: "Why reject early?"
    a: "Work spent on requests that will time out anyway is wasted and steals capacity from those that could succeed."
  - q: "What is a retry storm, and the fix?"
    a: "Failures trigger retries that add load and cause more failures (reinforcing loop). Fix: exponential backoff with jitter, retry budgets, circuit breakers."
  - q: "Why run servers at 60–70% at peak rather than 95%?"
    a: "Latency grows like 1 ÷ (1 − ρ): going from 90% to 95% doubles the wait. Headroom absorbs bursts."
  - q: "When is a queue the right fix?"
    a: "For short bursts above capacity when average load is below it. Not for sustained overload."

labs:
  queue:
    mode: queue
    mu: 10
    intro: "One server, 0.1 s of work per request on average (10 a second). Requests arrive at random. Each round changes the arrival rate: predict what happens, then watch 60 seconds of it."
    done: "Utilisation, not traffic, drives waiting: 50% busy doubled the work time, 90% made it 10×, 110% made it infinite. The bounded queue didn't add capacity; it chose which requests to fail so the rest stayed fast."
    rounds:
      - q: "5 requests a second: the server is busy half the time. Average time a request spends in the system, waiting plus being served?"
        lambda: 5
        options: ["About 0.1 s: there's spare capacity, so nobody waits", "About 0.2 s", "About 1 s", "It grows without limit"]
        answer: 1
        explain: "1 ÷ (10 − 5) = 0.2 s: double the work time. Random arrivals sometimes bunch up, so even at 50% busy, requests often find someone ahead of them."
      - q: "9 requests a second: busy 90% of the time. Average time in the system?"
        lambda: 9
        options: ["About 0.12 s: a bit more than before", "About 0.2 s", "About 1 s", "It grows without limit"]
        answer: 2
        explain: "1 ÷ (10 − 9) = 1 s: ten times the work. Traffic rose 80%; latency rose 400%."
      - q: "11 requests a second: more than the server can handle. What does the next minute look like?"
        lambda: 11
        options: ["Waits settle at a few seconds", "The backlog grows by about 1 request every second, without end", "The server catches up once the queue is long enough"]
        answer: 1
        explain: "Inflow 11, outflow 10: the stock rises by 1 per second on average, though random arrivals make the climb bumpy. No average wait exists: the longer it runs, the longer everyone waits."
      - q: "Still 11 a second, but at most 20 requests may be in the system; the rest get an instant 'try later'. Now?"
        lambda: 11
        cap: 20
        options: ["Waits level off around 1–2 s, and about 1 in 10 requests is rejected", "Waits still grow without end", "Nothing is rejected: the cap only limits memory"]
        answer: 0
        explain: "The server can finish 10 of every 11, so at least 1 in 11 must be turned away; the cap makes that explicit and keeps the line short. Theory: about 10.5% rejected, 1.35 s wait."
---

# Queues & Back-pressure

<span class="lens-tag">stocks-and-flows</span><span class="lens-tag">feedback-loops</span><span class="lens-tag">bottlenecks</span>

*Stage 1 · Foundations · stop 3 of 4*

::: tip How this page works (about 20 minutes)
You will **guess** first, **watch a server under four traffic levels** before you see any formulas, **fill in** a bounded queue, and finish by **writing down everything you remember**. Then 8 cards go into your [review deck](/review).
:::

## 0. Pretest

Answer before reading anything. Guessing wrong is fine: it makes the right answer stick harder when you meet it.

<Checkpoint id="pre1" />
<Checkpoint id="pre2" />
<Checkpoint id="pre3" />

## 1. Play: load the server

<LabPlay id="queue" />

## 2. Reflect

<Checkpoint id="reflect" />

## 3. Look through the lenses

### 3a. Stocks and flows: the queue is a bathtub

```
arrivals (λ per s) ──▶ [ queue: the stock ] ──▶ completions (μ per s)
```

The level changes by λ − μ every second. If λ < μ on average, the tub drains between bursts. If λ > μ, no tub is big enough. **Utilisation** ρ = λ ÷ μ is the one number that decides which world you're in.

<Checkpoint id="stock" />

The level and the wait are tied together by **Little's law**: the number inside equals the arrival rate times the time each spends inside.

```
L = λ × W        9 per s × 1 s = 9 requests inside (the game's 90% round)
```

<Checkpoint id="little" />

### 3b. Bottlenecks: the hockey stick

Random arrivals bunch up. With one server and random arrivals and work times (the M/M/1 model), the average time in the system is:

```
W = work time ÷ (1 − ρ)

ρ     50%   70%   80%   90%   95%   99%
W     2×    3.3×  5×    10×   20×   100×   the work time
```

The bottleneck isn't visible as "100% CPU". Latency is already ruined at 95%.

<Checkpoint id="curve" />
<Checkpoint id="headroom" />

### 3c. Feedback loops: say no early, and stop the retry storm

An unbounded queue under overload feeds a vicious loop: waits grow, clients time out, the server still finishes their abandoned requests, and capacity for live requests shrinks. **Back-pressure** pushes the overload back to its source instead: a bounded queue that rejects immediately (HTTP 429 or 503), or a producer that's made to wait (TCP flow control does this for every connection).

```python
import queue

LIMIT = 100
jobs = queue.Queue(maxsize=LIMIT)

def accept(request):
    try:
        jobs.put_nowait(request)     # never block the caller
        return 202                        # accepted
    except queue.Full:
        return 503                         # back-pressure: try later
```

Now write it yourself. Scroll the code above out of view first.

<FillTemplate />

<Checkpoint id="shed" />

Rejection creates the next loop. If every rejected client retries at once, the rejections themselves generate load:

```
overload → failures → immediate retries → more load → more failures   (reinforcing)
```

<Checkpoint id="retry" />

This is the same shape as a [cache stampede](./cache-stampede): many clients reacting to the same event at the same moment.

## 4. Memory hooks

::: info The story
**A supermarket at 5 pm.** One more customer a minute barely matters at 2 pm, but at 5 pm the line explodes. Opening a second till (capacity) helps; a sign saying "baskets only, this till" (back-pressure) keeps one line moving.
:::

::: info The picture
**A hockey stick:** latency flat along the bottom until about 70% busy, then shooting up towards 100%.
:::

::: info The rhyme
**Queues soak up bursts, not overload; past a hundred percent, the line just grows.**
:::

::: info The numbers
**1 ÷ (1 − ρ)**: 2× at 50%, 10× at 90%, 100× at 99%. **L = λW**. Plan for **60–70%** at peak.
:::

## 5. Spot it: what does this system need?

<Checkpoint id="d1" />
<Checkpoint id="d2" />
<Checkpoint id="d3" />
<Checkpoint id="d4" />
<Checkpoint id="d5" />

**The tells:**

- Latency climbing much faster than traffic → you're on the steep part of the hockey stick.
- Queue length that only goes up → arrivals beat capacity: add capacity or shed load.
- Work done for clients who already gave up → bound the queue, reject early.
- Load spikes right after failures → retries need backoff and jitter.

## 6. Concept in one sentence

> **A queue is a stock that absorbs bursts only while arrivals stay below capacity, waiting time grows like 1 ÷ (1 − utilisation), so systems keep headroom and push overload back to its source instead of queuing it.**

## 7. Free recall

Write everything you remember about queues and back-pressure, then compare with the key points.

<FreeRecall />

## 8. Lock it in

<ReviewDeck />

## Experiment (≤ 24 hours)

1. Write a 20-line simulation: random arrivals with `random.expovariate(rate)`, one server with `random.expovariate(10)` per job, and record each job's time in the system.
2. **Write your prediction first:** the average time in the system at 70%, 80%, 90% and 95% busy.
3. Run 100,000 jobs per level and compare with 0.1 ÷ (1 − ρ). Then replace the random work time with a constant 0.1 s: how much does removing variability help?

---

[Road map](./) · Related: [Latency & Throughput](./latency-and-throughput) · [Availability & SLOs](./availability) · [Cache Stampede](./cache-stampede) · [Consistent Hashing](./consistent-hashing) · [DSA in Real Systems](/topics/dsa/dsa-in-real-systems) (rate limiting)
