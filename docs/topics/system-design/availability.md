---
title: Availability & SLOs
summary: Availability is the share of time (or requests) that work. Dependencies in series multiply their downtime, redundancy in parallel divides it, and an error budget turns a target into a rule for how fast to ship.
lenses: [deconstructing-complexity, leverage-points, feedback-loops]
order: 104
stage: 1

checkpoints:
  pre1:
    kind: pretest
    q: "A service promises 99.9% availability. How much downtime is that per 30-day month?"
    options: ["About 43 minutes", "About 4 minutes", "About 7 hours"]
    answer: 0
    explain: "0.1% of 43,200 minutes = 43.2 minutes. Each extra nine divides it by 10: 99.99% is 4.3 minutes."
  pre2:
    kind: pretest
    q: "A request passes through three services, each 99.9% available. The whole path is…"
    options: ["Less available: about 99.7%", "99.9%", "More available: 99.9999%"]
    answer: 0
    explain: "All three must work: 0.999³ ≈ 0.997. Downtime roughly adds up across dependencies in series."
  pre3:
    kind: pretest
    q: "Two independent replicas, each 99% available, either can serve. Together?"
    options: ["99.99%", "99%", "98%"]
    answer: 0
    explain: "Down only if both are down: 0.01 × 0.01 = 0.0001. That 'independent' is doing a lot of work, as the page explains."
  reflect:
    q: "Which change in the game bought the most availability?"
    options:
      - "Recovering 10× faster, more than halving how often failures happen"
      - "Adding a third service in series"
      - "Raising the SLO"
    answer: 0
    explain: "Availability = MTBF ÷ (MTBF + MTTR). When recovery is short compared with the time between failures, cutting recovery time moves the needle most, and it's usually easier."
  nines:
    q: "Which row of the nines table is right?"
    options:
      - "99% ≈ 3.7 days/yr · 99.9% ≈ 8.8 h/yr · 99.99% ≈ 53 min/yr · 99.999% ≈ 5 min/yr"
      - "99% ≈ 1 h/yr · 99.9% ≈ 1 min/yr"
      - "All about a day per year"
    answer: 0
    explain: "Each nine is 10× less downtime, and usually much more than 10× the cost."
  sli:
    q: "SLI, SLO, SLA?"
    options:
      - "SLI: what you measure (e.g. share of requests under 300 ms and not 5xx). SLO: your internal target for it (99.9% over 30 days). SLA: a contract with penalties, set looser than the SLO"
      - "Three names for the same thing"
      - "SLA is internal, SLO is the contract"
    answer: 0
    explain: "Terms as used in Google's Site Reliability Engineering book (Beyer et al., 2016). Measure what users feel: successful, fast-enough requests."
  budget:
    kind: predict
    q: "SLO 99.9% of requests succeed over 30 days; 50 million requests a month. How many failed requests does the error budget allow?"
    accept: ["50000", "50,000"]
    explain: "0.1% × 50,000,000 = 50,000. Spend them on releases and experiments; when they're gone, slow down."
  policy:
    q: "What does an error-budget policy do?"
    options:
      - "Ties release speed to reliability: with budget left, ship freely; when it's spent, freeze risky changes and work on reliability"
      - "Fines engineers for outages"
      - "Sets the SLA"
    answer: 0
    explain: "A balancing feedback loop between shipping and stability, with a number both sides agreed on beforehand."
  correlated:
    q: "Two replicas in the same rack, deployed by the same pipeline. Why might they fail together far more often than 0.01 × 0.01?"
    options:
      - "Shared causes (power, network, a bad config or deploy) break the independence the formula assumes"
      - "They won't"
      - "Replicas never fail"
    answer: 0
    explain: "Spread replicas across zones and regions, and roll out changes gradually so one bad deploy can't hit both."
  degrade:
    q: "The recommendations service is down. What should the product page do?"
    options:
      - "Show the page without recommendations: degrade gracefully instead of failing the whole request"
      - "Return a 500 error"
      - "Retry until it comes back"
    answer: 0
    explain: "Take non-critical dependencies off the critical path, and the series maths stops applying to them."
  d1:
    kind: drill
    q: "Your API depends on 5 internal services, each 99.95%. Best case for the API?"
    options: ["About 99.75%", "99.95%", "99.99%"]
    answer: 0
    explain: "0.9995⁵ ≈ 0.9975: about 22 hours of downtime a year."
  d2:
    kind: drill
    q: "Your SLA promises customers 99.95%, and your internal SLO is 99.9%."
    options: ["Backwards: the SLO should be stricter than the SLA", "Fine", "SLA should be 100%", "Remove the SLO"]
    answer: 0
    explain: "The internal target needs a margin before you owe penalties."
  d3:
    kind: drill
    q: "Outages are rare but each takes 4 hours, mostly finding the cause."
    options: ["Cut MTTR: alerting, dashboards, runbooks, fast rollback", "Add more features", "Raise the SLO", "Add servers"]
    answer: 0
    explain: "Detection and diagnosis are usually most of recovery time."
  d4:
    kind: drill
    q: "The error budget for the month is used up on day 12."
    options: ["Freeze risky releases and fix reliability, per the policy", "Ship faster to catch up", "Ignore it", "Lower the SLI"]
    answer: 0
    explain: "That's what the budget is for: an agreed rule, not a debate during an incident."
  d5:
    kind: drill
    q: "One database, 99.5% available, behind 3 stateless app servers. Where's the leverage?"
    options: ["The database: a single point of failure in series", "A fourth app server", "Faster app servers", "A CDN"]
    answer: 0
    explain: "Parallel app servers are already near 100%; the database caps the system at 99.5%."

template: |
  def series(*avail):            # every part must work
      out = 1.0
      for a in avail:
          out *= [[a]]
      return out

  def parallel(*avail):          # any one is enough; failures independent
      down = 1.0
      for a in avail:
          down *= [[1 - a]]
      return [[1 - down]]

  def from_mtbf(mtbf_h, mttr_h):
      return [[mtbf_h / (mtbf_h + mttr_h)]]

recall:
  - "Availability = share of time or requests that succeed; each nine is 10× less downtime (99.9% ≈ 43 min/month, 8.8 h/yr)."
  - "In series, availabilities multiply: three 99.9% → 99.7%."
  - "In parallel (independent), unavailabilities multiply: two 99% → 99.99%."
  - "Shared causes (same rack, same deploy) break independence: spread across zones, roll out gradually."
  - "SLI is what you measure, SLO the internal target, SLA the contract (looser than the SLO)."
  - "Error budget = (1 − SLO) × requests: 99.9% of 50M → 50,000 failures to spend."
  - "Availability = MTBF ÷ (MTBF + MTTR): faster recovery is often the biggest, cheapest lever."
  - "Degrade gracefully: take non-critical dependencies off the critical path."

cards:
  - q: "99.9% downtime per month and per year?"
    a: "About 43 minutes per 30 days; 8.8 hours per year."
  - q: "Availability of components in series?"
    a: "Multiply: three 99.9% → 99.7%."
  - q: "Availability of independent replicas in parallel?"
    a: "1 − product of unavailabilities: two 99% → 99.99%."
  - q: "SLI vs SLO vs SLA?"
    a: "SLI: the measurement. SLO: internal target. SLA: contract with penalties, looser than the SLO."
  - q: "What is an error budget?"
    a: "(1 − SLO) × traffic: the failures you can spend before releases slow down."
  - q: "Availability from MTBF and MTTR?"
    a: "MTBF ÷ (MTBF + MTTR)."
  - q: "Why do replicas fail together?"
    a: "Shared causes: power, network, config, deploys. Spread them and roll out gradually."
  - q: "What is graceful degradation?"
    a: "Serving a reduced response when a non-critical dependency fails, instead of failing the request."

labs:
  avail:
    mode: calc
    intro: "Five availability questions about one checkout service. Predict each, then see the working."
    done: "Chains of dependencies lose nines, independent redundancy adds them, and fast recovery beats rare failure. The error budget turns all of it into one agreed number that decides how fast you ship."
    rounds:
      - q: "The checkout service targets 99.9%. Downtime allowed per 30-day month?"
        lines:
          - { label: target, f: "0.999", name: a, given: true }
          - { label: minutes in 30 days, f: "30 * 24 * 60", name: m, given: true }
          - { label: allowed downtime per month, f: "(1 - a) * m", unit: min }
          - { label: allowed downtime per year, f: "(1 - a) * 365 * 24", unit: hours }
        options: ["About 43 minutes", "About 4 minutes", "About 7 hours"]
        answer: 0
        explain: "43.2 minutes a month, 8.8 hours a year. One slow rollback can use most of a month's allowance."
      - q: "Checkout calls payments and inventory; all three must work, each 99.9%. The path's availability?"
        lines:
          - { label: each service, f: "0.999", name: a, given: true }
          - { label: services in series, f: "3", name: n, given: true }
          - { label: path availability, f: "a ** n * 100", name: path, unit: "%" }
          - { label: downtime per year, f: "(1 - path / 100) * 8760", unit: hours }
        options: ["About 99.7%", "99.9%", "About 99.97%"]
        answer: 0
        explain: "0.999³ = 99.7%: about 26 hours a year, triple any one service's. Every dependency in series costs nines."
      - q: "Inventory runs as two independent replicas, each 99%. Either can serve. Together?"
        lines:
          - { label: each replica, f: "0.99", name: a, given: true }
          - { label: both down at once, f: "(1 - a) ** 2", name: down }
          - { label: available, f: "(1 - down) * 100", unit: "%", digits: 4 }
        options: ["99.99%", "99%", "98%"]
        answer: 0
        explain: "Two cheap replicas beat one expensive one, if they fail independently. Same rack or same deploy, and they don't."
      - q: "SLO 99.9% of requests, 10 million requests a month. A bad deploy failed 4,000 requests. How much of the month's error budget is gone?"
        lines:
          - { label: requests per month, f: "10e6", name: n, given: true }
          - { label: SLO, f: "0.999", name: slo, given: true }
          - { label: error budget, f: "(1 - slo) * n", name: budget, unit: failed requests }
          - { label: used by the deploy, f: "4000 / budget * 100", unit: "%" }
        options: ["40%", "4%", "All of it"]
        answer: 0
        explain: "The budget is 10,000 failed requests; one deploy took 40% of it. Two more like it and the policy says: freeze risky releases."
      - q: "Checkout fails about once a month (every 720 hours) and takes 1 hour to recover. Which helps more: failing half as often, or recovering in 6 minutes?"
        lines:
          - { label: now, f: "720 / (720 + 1) * 100", unit: "%", digits: 5 }
          - { label: fails half as often, f: "1440 / (1440 + 1) * 100", unit: "%", digits: 5 }
          - { label: recovers 10× faster, f: "720 / (720 + 0.1) * 100", unit: "%", digits: 5 }
        options: ["Recovering in 6 minutes", "Failing half as often", "The same"]
        answer: 0
        explain: "99.86% → 99.93% by halving failures, → 99.986% by recovering 10× faster. Fast detection and one-click rollback are the leverage point."
---

# Availability & SLOs

<span class="lens-tag">deconstructing-complexity</span><span class="lens-tag">leverage-points</span><span class="lens-tag">feedback-loops</span>

*Stage 1 · Foundations · stop 4 of 4*

::: tip How this page works (about 20 minutes)
You will **guess** first, **work out a checkout service's availability** before you see the rules, **fill in** three formulas, and finish by **writing down everything you remember**. Then 8 cards go into your [review deck](/review).
:::

## 0. Pretest

Answer before reading anything. Guessing wrong is fine: it makes the right answer stick harder when you meet it.

<Checkpoint id="pre1" />
<Checkpoint id="pre2" />
<Checkpoint id="pre3" />

## 1. Play: how many nines?

<LabPlay id="avail" />

## 2. Reflect

<Checkpoint id="reflect" />

## 3. Look through the lenses

### 3a. Deconstructing complexity: series and parallel

Draw the request's path and break it into parts that must all work (series) and parts where any one is enough (parallel):

```
series     A → B → C           all must work      A × B × C                 0.999³ = 0.997
parallel   A ∥ A′              any one is enough  1 − (1 − A)(1 − A′)       1 − 0.01² = 0.9999

availability   per year down    per 30 days down
99%            3.65 days        7.2 hours
99.9%          8.8 hours        43 minutes
99.99%         53 minutes       4.3 minutes
99.999%        5.3 minutes      26 seconds
```

<Checkpoint id="nines" />
<Checkpoint id="correlated" />

```python
def series(*avail):            # every part must work
    out = 1.0
    for a in avail:
        out *= a
    return out

def parallel(*avail):          # any one is enough; failures independent
    down = 1.0
    for a in avail:
        down *= 1 - a
    return 1 - down

def from_mtbf(mtbf_h, mttr_h):
    return mtbf_h / (mtbf_h + mttr_h)
```

Now write it yourself. Scroll the code above out of view first.

<FillTemplate />

### 3b. Leverage points: recover faster, depend less

Availability = MTBF ÷ (MTBF + MTTR): mean time between failures over the whole cycle including mean time to recover. Two levers stand out:

- **Recovery time**: alerting that fires in minutes, dashboards that point at the cause, rollback in one click. Often 10× improvable.
- **The critical path**: every dependency in series costs nines; make non-critical ones optional.

<Checkpoint id="degrade" />

### 3c. Feedback loops: the error budget

A target alone doesn't say what to do. An error budget does: (1 − SLO) of requests may fail, and how much of it is left decides how fast you release.

```
budget left → ship features, experiment
     ↑                          │
reliability work    ←   budget spent → freeze risky changes
```

<Checkpoint id="sli" />
<Checkpoint id="budget" />
<Checkpoint id="policy" />

## 4. Memory hooks

::: info The story
**Christmas lights wired in a chain.** One bulb fails and the whole string goes dark (series). Wire two strings side by side and the tree stays lit unless both fail, unless they share one plug (correlated failure).
:::

::: info The picture
**A row of nines being knocked off** each time a box is added in series, and **put back** by drawing a second box in parallel.
:::

::: info The rhyme
**Chains multiply the downtime in, twins divide it, if they don't share a pin; recover fast, and the nines will win.**
:::

::: info The numbers
99.9% = **43 min**/month, **8.8 h**/year. 0.999³ = **99.7%**. Two × 99% = **99.99%**. Budget 10M × 0.1% = **10,000**. 1 h → 6 min recovery: **99.86% → 99.986%**.
:::

## 5. Spot it: where are the nines lost?

<Checkpoint id="d1" />
<Checkpoint id="d2" />
<Checkpoint id="d3" />
<Checkpoint id="d4" />
<Checkpoint id="d5" />

**The tells:**

- Many required dependencies → series; count the nines lost.
- One component with no twin → single point of failure.
- Rare but long outages → MTTR is the lever.
- Arguments about whether to ship → use the error budget.

## 6. Concept in one sentence

> **Availability multiplies along dependencies that must all work and improves with independent redundancy, recovery time is usually the strongest lever, and an SLO with an error budget turns the target into an agreed rule for how fast to ship.**

## 7. Free recall

Write everything you remember about availability and SLOs, then compare with the key points.

<FreeRecall />

## 8. Lock it in

<ReviewDeck />

## Experiment (≤ 24 hours)

1. Draw the request path of an app you know (or one you work on): every service, database and third-party API a typical request needs.
2. **Write your prediction first:** its end-to-end availability if each part is 99.9%, and which single change would add the most.
3. Compute it with `series` and `parallel`. Then check a public status page for one of those dependencies: how much downtime did it have last quarter?

## Stage 1 complete

That is the end of **Foundations**: estimate the load, know where time goes, keep queues stable and count the nines. Do the Stage 1 mastery check on the [road map](./#stage-1) before moving on.

---

[Road map](./) · Related: [Back-of-the-Envelope Estimates](./back-of-the-envelope) · [Queues & Back-pressure](./queues-and-backpressure) · [Latency & Throughput](./latency-and-throughput) · lens page [Leverage points](/lenses/systems/leverage-points)
