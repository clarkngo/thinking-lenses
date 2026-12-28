---
title: Observability
summary: Observability is being able to answer new questions about a running system from what it emits. Metrics say something is wrong, traces say where, logs say why, and alerts should fire on what users feel.
lenses: [testing-not-guessing, feedback-loops, cause-effect]
order: 404
stage: 4

checkpoints:
  pre1:
    kind: pretest
    q: "A new service gets its first alert. What should it be based on?"
    options: ["What users feel: error rate or latency against the SLO", "CPU above 80%", "Every exception in the logs"]
    answer: 0
    explain: "High CPU with happy users isn't an emergency; errors users see are. Alert on symptoms, investigate causes."
  pre2:
    kind: pretest
    q: "A metric has labels endpoint (50 values), status (5) and user_id (1 million). How many time series?"
    options: ["250 million", "1 million and 55", "250"]
    answer: 0
    explain: "Labels multiply: 50 × 5 × 1,000,000. Unbounded labels like user ID belong in logs or traces, not metrics."
  pre3:
    kind: pretest
    q: "A checkout takes 800 ms and calls 5 services. What tool shows which call took the time?"
    options: ["A distributed trace", "A CPU graph", "The error log"]
    answer: 0
    explain: "A trace records each hop (a span) with its start and duration, linked by one trace ID."
  reflect:
    q: "What did each round have in common?"
    options:
      - "A measurement answered a question that guessing would have got wrong: how fast the budget burns, where the time goes, what it costs"
      - "More dashboards fixed it"
      - "Logs answered everything"
    answer: 0
    explain: "Observability is testing hypotheses about production with data."
  pillars:
    q: "Metrics, logs, traces: what is each best at?"
    options:
      - "Metrics: cheap aggregates for 'is something wrong?' and alerts. Traces: 'where in the request?' Logs: detailed events for 'why?'"
      - "All the same"
      - "Logs for alerts, metrics for debugging"
    answer: 0
    explain: "Use them together: an alert on a metric, a trace from an exemplar, logs filtered by that trace ID."
  golden:
    q: "Google's four golden signals?"
    options: ["Latency, traffic, errors, saturation", "CPU, RAM, disk, network", "Uptime, downtime, MTTR, MTBF"]
    answer: 0
    explain: "From Google's SRE book (2016). RED (rate, errors, duration; Tom Wilkie) for services and USE (utilisation, saturation, errors; Brendan Gregg) for resources are close cousins."
  burn:
    kind: predict
    q: "SLO 99.9%. In the last hour 0.3% of requests failed. What's the burn rate (error rate ÷ error budget rate)?"
    accept: ["3", "3x", "3×"]
    explain: "0.3% ÷ 0.1% = 3: at this pace the 30-day budget lasts 10 days."
  multiwindow:
    q: "Why alert on burn rate over two windows (e.g. 1 hour and 5 minutes) instead of 'error rate > 0.1%'?"
    options:
      - "It pages for fast, budget-threatening burns, ignores brief blips, and stops paging soon after a fix"
      - "It's cheaper"
      - "It finds root causes"
    answer: 0
    explain: "From the Google SRE Workbook (2018): page at 14.4× over 1 h (2% of a month's budget), confirmed by the 5-minute window."
  sampling:
    q: "10,000 requests a second, 1 KB of logs each: 864 GB a day. How do you cut it without losing what matters?"
    options:
      - "Keep every error and slow request; sample a small share of normal successes"
      - "Delete all logs"
      - "Log only on Mondays"
    answer: 0
    explain: "Tail-based sampling keeps the interesting cases and a representative slice of the rest."
  d1:
    kind: drill
    q: "Pager fires every night for 'CPU > 80%'; users are fine."
    options: ["Replace with an SLO burn-rate alert; keep CPU as a dashboard", "Raise to 90%", "Add CPU", "Ignore the pager"]
    answer: 0
    explain: "Alert on symptoms users feel."
  d2:
    kind: drill
    q: "The metrics bill exploded after adding a request_id label."
    options: ["Remove high-cardinality labels; put IDs in logs and traces", "Pay it", "Sample metrics", "Add more labels"]
    answer: 0
    explain: "Each unique label value is a new time series."
  d3:
    kind: drill
    q: "Burn rate 14.4 on a 30-day budget. Days until it's gone? (one decimal)"
    accept: ["2.1", "2", "2.08"]
    explain: "30 ÷ 14.4 ≈ 2.1 days."
  d4:
    kind: drill
    q: "Users report slowness; every service's average latency looks normal."
    options: ["Look at p99 and traces of slow requests", "Close the ticket", "Add servers", "Check CPU"]
    answer: 0
    explain: "Averages hide tails (Stage 1)."
  d5:
    kind: drill
    q: "An error in service D can't be linked to the user request that caused it."
    options: ["Propagate a trace ID through every call and include it in logs", "Log more", "Add metrics", "Use bigger disks"]
    answer: 0
    explain: "Context propagation (W3C traceparent, OpenTelemetry) connects the pieces."

template: |
  def burn_rate(errors, requests, slo):
      error_rate = [[errors / requests]]
      return error_rate / [[(1 - slo)]]

  def days_until_budget_gone(rate, window_days=30):
      return [[window_days / rate]]

  def should_page(burn_1h, burn_5m, threshold=14.4):   # multiwindow alert
      return burn_1h > threshold [[and]] burn_5m > threshold

recall:
  - "Observability: answering new questions about production from what it emits."
  - "Metrics show that something is wrong, traces show where, logs show why."
  - "Four golden signals: latency, traffic, errors, saturation (RED and USE are cousins)."
  - "Alert on symptoms users feel (SLO burn), not causes like CPU."
  - "Burn rate = error rate ÷ (1 − SLO): 0.3% on 99.9% = 3×; at 14.4× a month's budget lasts about 2 days."
  - "Multiwindow burn alerts (1 h and 5 min) page fast for real burns and ignore blips."
  - "Metric labels multiply series: keep user and request IDs out of metrics."
  - "Sample logs and traces: keep all errors and slow requests, a slice of the rest; propagate trace IDs."

cards:
  - q: "Metrics vs traces vs logs?"
    a: "Metrics: is something wrong (cheap, alertable). Traces: where in the request. Logs: why, in detail."
  - q: "Four golden signals?"
    a: "Latency, traffic, errors, saturation."
  - q: "What should a first alert be on?"
    a: "User-facing symptoms: SLO error rate or latency burn."
  - q: "Burn rate formula?"
    a: "Error rate ÷ (1 − SLO)."
  - q: "Days until budget is gone at burn rate b?"
    a: "Window ÷ b: 30 ÷ 14.4 ≈ 2.1 days."
  - q: "Why avoid user_id as a metric label?"
    a: "Cardinality: each value is a new time series (50 × 5 × 1M = 250M)."
  - q: "How to cut log volume safely?"
    a: "Keep all errors and slow requests; sample normal ones."
  - q: "What connects logs across services?"
    a: "A propagated trace ID (e.g. W3C traceparent)."

labs:
  obs:
    mode: calc
    intro: "You're on call for a checkout service with a 99.9% success SLO over 30 days. Answer each question from data."
    done: "Each answer came from a measurement, and several contradicted the obvious guess: a 0.3% error rate is a 3× burn, the slow service wasn't the one called first, and one innocent label made 250 million series."
    rounds:
      - q: "In the last 5 minutes, 120 of 40,000 requests failed. How fast is the error budget burning?"
        lines:
          - { label: failed, f: "120", name: e, given: true }
          - { label: requests, f: "40000", name: n, given: true }
          - { label: SLO, f: "0.999", name: slo, given: true }
          - { label: error rate, f: "e / n * 100", name: er, unit: "%" }
          - { label: burn rate, f: "(e / n) / (1 - slo)", unit: "×" }
        options: ["3×", "0.3×", "120×"]
        answer: 0
        explain: "Three times faster than the budget allows: the month's budget would last 10 days. Worth a ticket, not yet a page."
      - q: "A bad deploy pushes the burn rate to 14.4×. How long until the 30-day budget is gone, and how much does one hour use?"
        lines:
          - { label: burn rate, f: "14.4", name: b, given: true }
          - { label: window, f: "30", name: d, unit: days, given: true }
          - { label: budget gone in, f: "d / b", unit: days }
          - { label: used by one hour, f: "b / (d * 24) * 100", unit: "%" }
        options: ["About 2 days; 2% per hour", "14 days; 0.1% per hour", "1 hour; 100%"]
        answer: 0
        explain: "That's why the SRE Workbook pages at 14.4× over 1 h: 2% of a month gone in an hour is worth waking someone."
      - q: "Checkout takes 820 ms. Where is the time going?"
        show: |
          trace 4bf92f…                         0 ms ─────────────────── 820 ms
          checkout                              ████████████████████████  820 ms
            auth                                █                          12 ms
            cart                                 ██                        35 ms
            pricing                                ██████████████████     610 ms
              tax-api                               █████████████████     590 ms
            payment                                                  ███  120 ms
        options: ["tax-api, called by pricing", "payment", "auth"]
        answer: 0
        explain: "Pricing looks slow, but its time is almost all spent waiting on tax-api. A trace shows the nesting that per-service dashboards hide."
      - q: "A developer adds a user_id label to the request counter. Time series created?"
        lines:
          - { label: endpoints, f: "50", name: a, given: true }
          - { label: status codes, f: "5", name: b, given: true }
          - { label: users, f: "1e6", name: c, given: true }
          - { label: without user_id, f: "a * b" }
          - { label: with user_id, f: "a * b * c" }
        options: ["250 million", "1 million", "255"]
        answer: 0
        explain: "Metrics systems store and index every series. Per-user questions belong in logs or traces, which handle high cardinality."
      - q: "10,000 requests a second, 1 KB of logs per request. Volume per day, and with 1% sampling of successes (errors are 0.1% and all kept)?"
        lines:
          - { label: requests per second, f: "10000", name: r, given: true }
          - { label: bytes per request, f: "1000", name: b, given: true }
          - { label: per day, f: "r * b * 86400 / 1e9", name: full, unit: GB }
          - { label: sampled, f: "full * (0.999 * 0.01 + 0.001)", unit: GB }
        options: ["864 GB → about 9.5 GB", "86 GB → 1 GB", "8.6 TB → 864 GB"]
        answer: 0
        explain: "90× less, and every error is still there to investigate."
---

# Observability

<span class="lens-tag">testing-not-guessing</span><span class="lens-tag">feedback-loops</span><span class="lens-tag">cause-effect</span>

*Stage 4 · Reliability · stop 4 of 4*

::: tip How this page works (about 20 minutes)
You will **guess** first, **work an on-call shift from data** before you see the rules, **fill in** a burn-rate alert, and finish by **writing down everything you remember**. Then 8 cards go into your [review deck](/review).
:::

## 0. Pretest

Answer before reading anything. Guessing wrong is fine: it makes the right answer stick harder when you meet it.

<Checkpoint id="pre1" />
<Checkpoint id="pre2" />
<Checkpoint id="pre3" />

## 1. Play: on call

<LabPlay id="obs" />

## 2. Reflect

<Checkpoint id="reflect" />

## 3. Look through the lenses

### 3a. Testing, not guessing: three kinds of evidence

```
metrics   numbers over time, cheap, aggregated    "error rate jumped at 14:02"
traces    one request's path through services     "the time is in tax-api"
logs      detailed events with context            "tax-api: TLS handshake timeout to vendor"
```

<Checkpoint id="pillars" />
<Checkpoint id="golden" />

### 3b. Feedback loops: alerts close the loop

An alert is the feedback loop between production and the people who fix it. Too noisy and people learn to ignore it; too quiet and users find problems first. Tie it to the SLO:

```
burn rate = error rate ÷ (1 − SLO)
  1×    budget lasts exactly the window
  3×    lasts 10 of 30 days          → ticket
  14.4× 2% of the month per hour     → page (if the 5-minute window agrees)
```

<Checkpoint id="burn" />
<Checkpoint id="multiwindow" />

```python
def burn_rate(errors, requests, slo):
    error_rate = errors / requests
    return error_rate / (1 - slo)

def days_until_budget_gone(rate, window_days=30):
    return window_days / rate

def should_page(burn_1h, burn_5m, threshold=14.4):   # multiwindow alert
    return burn_1h > threshold and burn_5m > threshold
```

Now write it yourself. Scroll the code above out of view first.

<FillTemplate />

### 3c. Cause and effect: from symptom to cause

Alert on the symptom (users failing), then follow the chain: which endpoint (metrics), which hop (trace), what happened there (logs, filtered by trace ID). That only works if each piece carries the trace ID, and if you can afford to keep it.

<Checkpoint id="sampling" />

## 4. Memory hooks

::: info The story
**A doctor's visit.** Temperature and pulse (metrics) say you're ill; a scan (trace) shows where; the lab report (logs) says what. Nobody does a full scan every hour, and nobody is woken for 'pulse slightly up'.
:::

::: info The picture
**A car dashboard**: one warning light for what matters to the driver, and the detailed diagnostics in the workshop.
:::

::: info The rhyme
**Metrics say when, traces say where, logs say why; page on the burn that users can't deny.**
:::

::: info The numbers
0.3% on 99.9% = **3×**. 14.4× → budget gone in **2.1 days**, **2%** per hour. 50 × 5 × 1M = **250M** series. **864 GB** of logs → **9.5 GB**.
:::

## 5. Spot it: which signal?

<Checkpoint id="d1" />
<Checkpoint id="d2" />
<Checkpoint id="d3" />
<Checkpoint id="d4" />
<Checkpoint id="d5" />

**The tells:**

- Alerts on causes (CPU, memory) that don't match user pain → burn-rate alerts.
- "Which service is slow?" → a trace.
- Metrics cost exploding → a high-cardinality label.
- Errors you can't connect to requests → propagate trace IDs.
- Logs too expensive → sample successes, keep errors.

## 6. Concept in one sentence

> **Observability means production emits enough to answer new questions, so use metrics to see that something is wrong, traces to see where and logs to see why, and page on SLO burn rate, which is what users feel.**

## 7. Free recall

Write everything you remember about observability, then compare with the key points.

<FreeRecall />

## 8. Lock it in

<ReviewDeck />

## Experiment (≤ 24 hours)

1. Take a service of yours (or a small Flask app) and count requests and errors per minute, by endpoint.
2. **Write your prediction first:** its error rate over a day, and which endpoint has the slowest p99.
3. Measure both and compute the burn rate against a 99.9% SLO with `burn_rate`. Would `should_page` have woken you at any point?

## Stage 4 complete

That's the end of **Reliability**: bound waits and retry carefully, make retries safe, stop failures spreading, and see what's happening. Do the Stage 4 mastery check on the [road map](./#stage-4) before moving on.

---

[Road map](./) · Related: [Availability & SLOs](./availability) · [Latency & Throughput](./latency-and-throughput) · [Cascading Failures](./cascading-failures) · lens page [Testing, not guessing](/lenses/analytical/testing-not-guessing)
