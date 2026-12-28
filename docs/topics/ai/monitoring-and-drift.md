---
title: Monitoring & Drift
summary: After launch, the inputs change, the world changes and the model you call may change. Quality feedback arrives late, so watch fast signals that move first and feed what you find back into the test set.
lenses: [delays, feedback-loops, testing-not-guessing]
order: 503
stage: 5

checkpoints:
  pre1:
    kind: pretest
    q: "Your LLM feature passed every evaluation at launch. Six months later quality has dropped, and the code hasn't changed. How?"
    options: ["The inputs, the world or the model behind the API changed", "It can't happen without a code change", "The GPU wore out"]
    answer: 0
    explain: "New kinds of users and questions, changed facts and policies, and provider model updates all shift quality with zero code changes."
  pre2:
    kind: pretest
    q: "Which signal tells you about a problem soonest?"
    options: ["A shift in what users send (input mix, lengths, languages), visible the same day", "Quarterly customer satisfaction surveys", "Annual revenue"]
    answer: 0
    explain: "Inputs are measured instantly; outcomes (complaints, churn) arrive weeks later. Watch the fast signals so the slow ones aren't your first warning."
  pre3:
    kind: pretest
    q: "You call a model by its generic alias (say, 'latest'). What's the risk?"
    options: ["The provider updates it and your outputs change without warning", "None", "It costs more"]
    answer: 0
    explain: "Pin a model version, and rerun your test set before moving to a new one."
  reflect:
    q: "In round 4, why did the drift measure stay calm while complaints doubled?"
    options:
      - "The questions hadn't changed, but the right answers had: a policy changed, so concept drift doesn't show up in the inputs"
      - "The measure is broken"
      - "Complaints are random"
    answer: 0
    explain: "Input drift and concept drift need different monitors: input distributions for one, quality checks on outputs for the other."
  kinds:
    q: "Data drift vs concept drift?"
    options:
      - "Data drift: the inputs change (new topics, languages, lengths). Concept drift: the same input now has a different right answer"
      - "They're the same"
      - "Concept drift is when the model forgets"
    answer: 0
    explain: "A returns policy changing from 30 to 14 days is concept drift: 'Can I return after 20 days?' now has a new answer."
  psi:
    kind: predict
    q: "Two buckets go from 50% / 50% at launch to 60% / 40% now. PSI = (0.6 − 0.5) ln(0.6/0.5) + (0.4 − 0.5) ln(0.4/0.5). To 2 decimals?"
    accept: ["0.04", ".04"]
    explain: "0.1 × 0.182 + (−0.1) × (−0.223) = 0.018 + 0.022 = 0.04: stable. A 10-point swing between two buckets is a small shift."
  delays:
    q: "Human review of 100 sampled conversations happens monthly. A prompt change broke something on day 2. What's the problem?"
    options:
      - "Up to a month of broken answers before anyone looks; you need faster signals"
      - "No problem: monthly is enough"
      - "Human review is useless"
    answer: 0
    explain: "A delay in the feedback loop. Add daily automatic signals: format-check failures, 'not sure' rate, thumbs-down, an LLM judge on sampled traffic."
  log:
    q: "What should every LLM call log, at minimum?"
    options:
      - "Model and prompt versions, inputs and outputs (with personal data handled properly), latency, tokens/cost, and any user feedback"
      - "Only errors"
      - "Nothing, for privacy"
    answer: 0
    explain: "Without versions you can't tell which change caused a shift; without inputs and outputs you can't debug or build new test cases."
  loopback:
    q: "What should happen to a failure found in production?"
    options: ["It becomes a test case, so every future change is checked against it", "It's fixed once and forgotten", "It's ignored if rare"]
    answer: 0
    explain: "The reinforcing loop from the Evaluation stop: monitoring finds failures, the test set grows, and regressions get caught before release."
  collapse:
    q: "You fine-tune next month's model on this month's model outputs, unreviewed. What's the risk?"
    options:
      - "A loop that amplifies the model's own errors and narrows its outputs over generations"
      - "None: more data is better"
      - "Lower cost"
    answer: 0
    explain: "Shumailov et al. (2024) showed models trained recursively on generated data lose the tails of the original distribution ('model collapse'). Filter and mix in real data."
  d1:
    kind: drill
    q: "Average prompt length tripled after a new 'upload a file' button."
    options: ["Data drift: check quality and cost on long inputs", "Concept drift", "Provider update", "Nothing to do"]
    answer: 0
    explain: "New input shapes: rerun evals on long-document cases and recheck the cost."
  d2:
    kind: drill
    q: "Outputs changed style overnight; no deploy happened."
    options: ["The provider updated the model behind your alias", "Data drift", "Concept drift", "Tokenization"]
    answer: 0
    explain: "Pin versions, and test before upgrading."
  d3:
    kind: drill
    q: "Tax-rule questions are answered with last year's thresholds."
    options: ["Concept drift: update the sources and the test set", "Data drift", "Sampling", "Latency"]
    answer: 0
    explain: "The world changed; the inputs didn't."
  d4:
    kind: drill
    q: "Your drift alert fires every day for tiny changes and the team ignores it."
    options: ["Alert fatigue: set thresholds that mean action (e.g. PSI over 0.25)", "Add more alerts", "Remove monitoring", "Lower thresholds"]
    answer: 0
    explain: "An alert nobody acts on is worse than none: it trains people to ignore alerts."
  d5:
    kind: drill
    q: "The first sign of a broken feature was a spike in refunds three weeks later."
    options: ["Delayed feedback: add leading indicators", "Data drift", "Model collapse", "Tokenization"]
    answer: 0
    explain: "Watch signals that move first: format failures, abstain rate, thumbs-down, judged samples."

template: |
  import math

  def psi(baseline, current, eps=1e-6):
      total = 0.0
      for b, c in zip(baseline, current):
          b, c = max(b, eps), max(c, eps)
          total += [[(c - b) * math.log(c / b)]]
      return total

  def alert_level(value):
      if value < [[0.1]]:
          return "stable"
      return "investigate" if value < [[0.25]] else "act"

recall:
  - "Quality drifts after launch with no code change: inputs change, the world changes, and provider models update."
  - "Data drift: the inputs change. Concept drift: the right answer for the same input changes."
  - "PSI = Σ (current − baseline) × ln(current ÷ baseline); under 0.1 stable, 0.1–0.25 investigate, over 0.25 act."
  - "Input monitors can't see concept drift; you also need quality checks on outputs."
  - "Outcome feedback (complaints, churn) is delayed: watch leading indicators like format failures, abstain rate, thumbs-down and judged samples."
  - "Log model and prompt versions, inputs and outputs (handling personal data), latency, cost and feedback."
  - "Pin model versions and rerun the test set before upgrading."
  - "Every production failure becomes a test case; don't train on unreviewed model outputs (model collapse)."

cards:
  - q: "Why does quality drift with no code change?"
    a: "Inputs change, the world changes (facts, policies), and provider models update."
  - q: "Data drift vs concept drift?"
    a: "Data drift: inputs change. Concept drift: the right answer for the same input changes."
  - q: "PSI formula and thresholds?"
    a: "Σ (current − baseline) ln(current ÷ baseline). < 0.1 stable, 0.1–0.25 investigate, > 0.25 act."
  - q: "Why can't input monitoring catch concept drift?"
    a: "The inputs look the same; only the correct outputs changed. Monitor output quality too."
  - q: "Leading indicators for LLM quality?"
    a: "Format-check failures, 'not sure' rate, thumbs-down rate, LLM-judge scores on sampled traffic."
  - q: "What to log on every LLM call?"
    a: "Model and prompt versions, inputs and outputs, latency, tokens/cost, user feedback."
  - q: "How to handle provider model updates?"
    a: "Pin versions; rerun the test set before switching."
  - q: "What is model collapse?"
    a: "Training repeatedly on unreviewed model outputs amplifies errors and loses the tails of the real distribution."

labs:
  drift:
    mode: psi
    intro: "Each round compares how traffic was spread at launch with this week, using the population stability index (PSI). Predict the size of the shift and what to do, then see."
    done: "PSI tells you that the inputs moved, not whether quality moved. Use it as a fast tripwire, then run the evaluation set on the slice that moved, and keep separate checks on outputs for the drift inputs can't show."
    rounds:
      - q: "A new 'upload a document' button shipped. How big is the shift in prompt length?"
        labels: ["under 100 tokens", "100–500", "500–2,000", "2,000–8,000", "over 8,000"]
        baseline: [0.3, 0.4, 0.2, 0.08, 0.02]
        current: [0.2, 0.3, 0.2, 0.15, 0.15]
        options: ["Major (over 0.25)", "Moderate (0.1–0.25)", "Stable (under 0.1)"]
        answer: 0
        explain: "PSI 0.38, mostly from the over-8,000 bucket growing 7×. Check long-document quality, the context limit and the bill."
      - q: "Spanish went from 5% to 20% of questions. What's the right response?"
        labels: [English, Spanish, other]
        baseline: [0.9, 0.05, 0.05]
        current: [0.75, 0.2, 0.05]
        options: ["Moderate shift: run the test set on Spanish questions", "Stable: ignore it", "Major: roll back the release"]
        answer: 0
        explain: "PSI 0.24, just under 'act'. Nothing has broken yet, but a fifth of all questions now arrive in Spanish, and they deserve their own test cases."
      - q: "This week's lengths differ from launch by a point in one bucket. Alert?"
        labels: ["under 100 tokens", "100–500", "500–2,000", "2,000–8,000", "over 8,000"]
        baseline: [0.3, 0.4, 0.2, 0.08, 0.02]
        current: [0.29, 0.41, 0.2, 0.08, 0.02]
        options: ["No: stable", "Yes: investigate", "Yes: act"]
        answer: 0
        explain: "PSI 0.0006: ordinary week-to-week noise. Alerting on this would teach the team to ignore alerts."
      - q: "Question topics barely moved, yet complaints doubled after the returns window changed from 30 to 14 days. What's going on?"
        labels: [returns, shipping, billing]
        baseline: [0.5, 0.3, 0.2]
        current: [0.45, 0.3, 0.25]
        options: ["Concept drift: same questions, new right answers", "Data drift", "Nothing: PSI is low"]
        answer: 0
        explain: "PSI 0.02, stable, because the questions didn't change. The answers did. Update the sources and the test set's expected answers, and monitor output quality, not only inputs."
---

# Monitoring & Drift

<span class="lens-tag">delays</span><span class="lens-tag">feedback-loops</span><span class="lens-tag">testing-not-guessing</span>

*Stage 5 · AI in Production · stop 3 of 3*

::: tip How this page works (about 20 minutes)
You will **guess** first, **judge four shifts in live traffic** before you see the method, **fill in** a drift check, and finish by **writing down everything you remember**. Then 8 cards go into your [review deck](/review).
:::

## 0. Pretest

Answer before reading anything. Guessing wrong is fine: it makes the right answer stick harder when you meet it.

<Checkpoint id="pre1" />
<Checkpoint id="pre2" />
<Checkpoint id="pre3" />

## 1. Play: did something change?

<LabPlay id="drift" />

## 2. Reflect

<Checkpoint id="reflect" />

## 3. Look through the lenses

### 3a. Testing, not guessing: two kinds of drift, two kinds of monitor

Three things change under a launched feature: who uses it and how (**data drift**), what the right answer is (**concept drift**), and the model behind the API (**provider updates**).

<Checkpoint id="kinds" />

Data drift shows in the inputs, so compare their distribution now with launch. The population stability index adds up how much each bucket moved, weighted by how surprising the move is:

```
PSI = Σ (current − baseline) × ln(current ÷ baseline)

< 0.10   stable                (noise)
0.10–0.25 moderate             investigate: run evals on the slice that moved
> 0.25   major                 act
```

<Checkpoint id="psi" />

```python
import math

def psi(baseline, current, eps=1e-6):
    total = 0.0
    for b, c in zip(baseline, current):
        b, c = max(b, eps), max(c, eps)
        total += (c - b) * math.log(c / b)
    return total

def alert_level(value):
    if value < 0.1:
        return "stable"
    return "investigate" if value < 0.25 else "act"
```

Now write it yourself. Scroll the code above out of view first.

<FillTemplate />

### 3b. Delays: fast signals before slow outcomes

The signals that matter most (complaints, refunds, churn) are the slowest to arrive. By the time they move, weeks of bad answers have gone out:

```
same day      input drift (PSI), format-check failures, 'not sure' rate, latency, cost
days          thumbs-down rate, escalations to humans, LLM-judge scores on sampled traffic
weeks         complaints, refunds, churn, monthly human review
```

<Checkpoint id="delays" />
<Checkpoint id="log" />

### 3c. Feedback loops: make monitoring improve the system

Monitoring pays off when what it finds changes the system:

```
production → monitors flag a slice → sample and label → new test cases → fix → evals pass → release
     ↑                                                                                      │
     └──────────────────────────────────────────────────────────────────────────────────────┘
```

<Checkpoint id="loopback" />
<Checkpoint id="collapse" />

## 4. Memory hooks

::: info The story
**A restaurant whose menu never changed while the neighbourhood did.** New customers ordered differently (data drift), a supplier changed an ingredient (concept drift), and the head chef was quietly replaced (provider update). The owner found out from the reviews a month later.
:::

::: info The picture
**Two bar charts side by side**, launch and this week, with a tripwire at PSI 0.25, and a second tripwire on the output side for what the bars can't show.
:::

::: info The rhyme
**Inputs drift and answers age; watch the fast signs before the slow ones rage.**
:::

::: info The numbers
PSI **0.38** (uploads) act · **0.24** (Spanish) investigate · **0.0006** noise · **0.02** while concept drift doubled complaints. Thresholds **0.1** / **0.25**.
:::

## 5. Spot it: what kind of change?

<Checkpoint id="d1" />
<Checkpoint id="d2" />
<Checkpoint id="d3" />
<Checkpoint id="d4" />
<Checkpoint id="d5" />

**The tells:**

- The mix of inputs moved → data drift; evaluate the slice.
- Inputs same, answers now wrong → concept drift; update sources and expected answers.
- Behaviour changed with no deploy → provider update; pin versions.
- Problems found weeks late → add leading indicators.

## 6. Concept in one sentence

> **After launch, inputs drift, right answers change and provider models update, so you watch fast signals (input distributions with PSI, format failures, abstain and thumbs-down rates, judged samples) because outcome feedback arrives late, pin model versions, and turn every failure found into a test case.**

## 7. Free recall

Write everything you remember about monitoring and drift, then compare with the key points.

<FreeRecall />

## 8. Lock it in

<ReviewDeck />

## Experiment (≤ 24 hours)

1. Take a month of anything you log with a category (support tickets, search queries, your own notes by tag). Bucket the first week and the last week.
2. **Write your prediction first:** the PSI between them, and which bucket moved the most.
3. Compute it with `psi`. Then shuffle the records randomly into two halves and compute PSI again: that's your noise level. Is the real shift clearly above it?

## Stage 5 complete

That is the end of **AI in Production**, and of the AI road: how models learn, how they represent text, how LLMs behave, how to build with them, and how to keep them working after launch. Do the Stage 5 mastery check on the [road map](./#stage-5).

---

[Road map](./) · Related: [Evaluating LLM Output](./evaluation) · [Hallucinations & Guardrails](./hallucinations) · [Overfitting & Validation](./overfitting) · lens page [Delays](/lenses/systems/delays)
