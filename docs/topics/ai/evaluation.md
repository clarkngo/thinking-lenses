---
title: Evaluating LLM Output
summary: Outputs are random and judgments are fuzzy, so 'it looked good' proves little. Build a test set from real cases, score it the same way every time, and read results with their error bars.
lenses: [testing-not-guessing, framing-the-problem, feedback-loops]
order: 404
stage: 4

checkpoints:
  pre1:
    kind: pretest
    q: "Prompt A passes 18 of 20 test cases; prompt B passes 16 of 20. Is A better?"
    options: ["Can't tell yet: 20 cases is too few to separate 90% from 80%", "Yes, clearly", "No, B is better"]
    answer: 0
    explain: "With 20 cases the uncertainty is about ±13 percentage points. A gap of 2 cases is well within chance."
  pre2:
    kind: pretest
    q: "You use an LLM to judge which of two answers is better. What bias should you test for first?"
    options: ["Position bias: favouring whichever answer is shown first (or second)", "None: models are neutral", "Spelling bias"]
    answer: 0
    explain: "Zheng et al. (2023), 'Judging LLM-as-a-Judge', found position, verbosity and self-preference biases. Swap the order and compare."
  pre3:
    kind: pretest
    q: "Where should test cases come from?"
    options: ["Real inputs, including the hard and weird ones, with the answer or criteria agreed in advance", "Cases you invent after seeing the outputs", "The model itself, unchecked"]
    answer: 0
    explain: "A test set made of easy, invented cases measures a product nobody uses."
  reflect:
    q: "In the game, what turned 'A seems better' into 'A is better'?"
    options:
      - "More cases: the same 90% vs 80% became clear at 200 per prompt (p ≈ 0.005)"
      - "A better judge"
      - "Lower temperature"
    answer: 0
    explain: "The rates didn't change; the error bars shrank. Uncertainty falls with the square root of the number of cases."
  margin:
    kind: predict
    q: "Pass rate 80% on 100 cases. The 95% margin is about 1.96 × √(0.8 × 0.2 ÷ 100). In percentage points, roughly? (whole number)"
    accept: ["8", "±8", "8%", "7.8"]
    explain: "1.96 × 0.04 = 0.078: about ±8 points. Halving the margin needs 4× the cases."
  define:
    q: "Before writing any test, what must you decide?"
    options:
      - "What 'good' means for this feature, written down as checkable criteria (correct fields, cites a source, under 100 words…)"
      - "Which model to use"
      - "How many tokens to allow"
    answer: 0
    explain: "Framing the problem: a vague goal like 'helpful' can't be scored consistently. Split it into criteria you can check."
  scorers:
    q: "Which scorer fits each check? Exact JSON fields, factual answers with a known value, and tone of a reply."
    options:
      - "Code (exact match / schema), code or a judge comparing to the reference, and an LLM judge with a rubric checked against human labels"
      - "An LLM judge for everything"
      - "Human review for everything"
    answer: 0
    explain: "Use the cheapest scorer that's reliable: code first, judges for what code can't check, people to calibrate the judges."
  judge:
    q: "How do you know your LLM judge can be trusted?"
    options:
      - "Have people label a sample, and measure how often the judge agrees with them, in both answer orders"
      - "Ask the judge whether it's accurate"
      - "Use the biggest model"
    answer: 0
    explain: "A judge is a model too: evaluate it before you rely on it."
  loop:
    q: "What does 'eval-driven development' look like?"
    options:
      - "Every prompt, model or retrieval change runs the test set; failures from production become new test cases"
      - "Test once before launch"
      - "Rely on user complaints"
    answer: 0
    explain: "A reinforcing feedback loop: the test set grows from real failures, so the same failure doesn't come back unnoticed."
  split:
    q: "A RAG answer scores badly. What should the evaluation tell you?"
    options:
      - "Which stage failed: retrieval (was the answer in the passages?) or generation (was the answer faithful to them?)"
      - "Only the final score"
      - "Which model to buy"
    answer: 0
    explain: "Score components separately so a failure points at its cause."
  d1:
    kind: drill
    q: "After a prompt change, 3 of the 5 cases you looked at got better."
    options: ["Not enough evidence: run the full test set", "Ship it", "Revert it", "Change the model"]
    answer: 0
    explain: "5 hand-picked cases can't detect a change of a few points, in either direction."
  d2:
    kind: drill
    q: "Your judge rates longer answers higher, even when they're padded."
    options: ["Verbosity bias: add a rubric and check against human labels", "Position bias", "Overfitting", "Tokenization"]
    answer: 0
    explain: "Control length, or state in the rubric that length isn't a merit."
  d3:
    kind: drill
    q: "Your test set scores 98%, yet users complain a lot."
    options: ["The test set doesn't match real traffic", "Too many tests", "Temperature", "Judge position bias"]
    answer: 0
    explain: "Sample test cases from production, especially from complaints."
  d4:
    kind: drill
    q: "How many test cases for about ±5 points at an 80% pass rate?"
    options: ["About 250", "About 25", "About 2,500"]
    answer: 0
    explain: "1.96² × 0.16 ÷ 0.05² ≈ 246."
  d5:
    kind: drill
    q: "You've tuned your prompt against the same 50 test cases for two weeks."
    options: ["You may have overfitted to them: keep a held-out set", "It's fully validated", "Add more prompts", "Raise temperature"]
    answer: 0
    explain: "Same lesson as Overfitting & Validation: tune on one set, report on another."

template: |
  import math

  def run_eval(system, cases, check):
      passed = sum(check(system(c["input"]), c["expected"]) for c in [[cases]])
      return passed, len(cases)

  def wilson(k, n, z=1.96):              # 95% interval for a pass rate
      p = k / n
      den = 1 + z**2 / n
      centre = (p + z**2 / (2 * n)) / den
      half = z * math.sqrt([[p * (1 - p) / n]] + z**2 / (4 * n**2)) / den
      return [[centre - half, centre + half]]

recall:
  - "Write down what 'good' means as checkable criteria before testing."
  - "Build the test set from real inputs, hard cases included, with answers or criteria fixed in advance."
  - "Score with code where possible, an LLM judge with a rubric where not, and people to calibrate the judge."
  - "LLM judges have position, verbosity and self-preference biases: swap orders and check against human labels."
  - "Read pass rates with intervals: 80% on 100 cases is about ±8 points; ±5 needs ~250 cases."
  - "Uncertainty falls with √n: halving the margin takes 4× the cases."
  - "Score pipeline stages separately (retrieval, then faithfulness) so failures point at causes."
  - "Rerun the set on every change, add production failures to it, and keep a held-out set to avoid overfitting."

cards:
  - q: "18/20 vs 16/20: is A better?"
    a: "Can't tell: the intervals overlap widely (p ≈ 0.38). At 180/200 vs 160/200 the gap is clear (p ≈ 0.005)."
  - q: "95% margin for a pass rate?"
    a: "About 1.96 × √(p(1−p)/n): 80% on 100 cases ≈ ±8 points."
  - q: "Cases needed for ±5 points at 80%?"
    a: "About 250 (1.96² × 0.16 ÷ 0.05²)."
  - q: "Biases of LLM judges?"
    a: "Position, verbosity and self-preference. Swap answer order, use a rubric, check against human labels."
  - q: "Which scorer to use?"
    a: "Code for exact checks, an LLM judge with a rubric for fuzzy ones, people to calibrate the judge."
  - q: "Where should test cases come from?"
    a: "Real traffic, including hard cases and past failures, with criteria fixed before seeing outputs."
  - q: "What is eval-driven development?"
    a: "Every change reruns the test set; production failures become new cases."
  - q: "How do you avoid overfitting a prompt to the test set?"
    a: "Tune on one set and report on a held-out set."

labs:
  evals:
    mode: evalci
    intro: "Pass rates from test runs. Each is a sample, so each has a range of plausible true values. Predict what the numbers support, then see the 95% intervals."
    done: "A pass rate without its interval is half a number. Small test sets can't separate close prompts, and a judge is a model whose biases you can measure the same way."
    rounds:
      - q: "Prompt A passes 18 of 20; prompt B passes 16 of 20. Is A better?"
        rows: [{ label: prompt A, pass: 18, n: 20 }, { label: prompt B, pass: 16, n: 20 }]
        options: ["Can't tell yet", "Yes: 90% vs 80%", "No: B is better"]
        answer: 0
        explain: "A: 70–97%; B: 58–92%. The intervals overlap almost entirely, and a gap this size happens by chance 38% of the time."
      - q: "Same pass rates, 200 cases each: 180 vs 160. Now?"
        rows: [{ label: prompt A, pass: 180, n: 200 }, { label: prompt B, pass: 160, n: 200 }]
        options: ["A is very likely better", "Still can't tell", "B is better"]
        answer: 0
        explain: "A: 85–93%; B: 74–85%. The intervals barely touch, and a gap this big would happen by chance only about 0.5% of the time."
      - q: "A system passes 80% of cases. About how many cases until the interval is about ±5 points?"
        rows: [{ label: 20 cases, pass: 16, n: 20 }, { label: 100 cases, pass: 80, n: 100 }, { label: 250 cases, pass: 200, n: 250 }, { label: "1,000 cases", pass: 800, n: 1000 }]
        options: ["About 250", "About 50", "About 5,000"]
        answer: 0
        explain: "Widths: 34, 16, 10 and 5 points. 250 cases gives about ±5; 4× the cases halves the width again."
      - q: "A judge compares 100 pairs of equally good answers and picks the first-shown one 70 times. Is it biased?"
        rows: [{ label: picks first answer, pass: 70, n: 100 }]
        ref: 0.5
        options: ["Yes: 50% is outside its interval", "No: 70 is close enough to 50", "Can't tell from 100 pairs"]
        answer: 0
        explain: "Interval 60–78%, well clear of the 50% a fair judge would give. Fix: judge each pair in both orders and count only consistent verdicts."
---

# Evaluating LLM Output

<span class="lens-tag">testing-not-guessing</span><span class="lens-tag">framing-the-problem</span><span class="lens-tag">feedback-loops</span>

*Stage 4 · Building with LLMs · stop 4 of 4*

::: tip How this page works (about 20 minutes)
You will **guess** first, **read four test results with their error bars** before you see the method, **fill in** an eval runner, and finish by **writing down everything you remember**. Then 8 cards go into your [review deck](/review).
:::

## 0. Pretest

Answer before reading anything. Guessing wrong is fine: it makes the right answer stick harder when you meet it.

<Checkpoint id="pre1" />
<Checkpoint id="pre2" />
<Checkpoint id="pre3" />

## 1. Play: what do the numbers support?

<LabPlay id="evals" />

## 2. Reflect

<Checkpoint id="reflect" />

## 3. Look through the lenses

### 3a. Testing, not guessing: a pass rate is a sample

[Sampling](./sampling) makes each output one draw, and each test case is one draw from the inputs you'll see. So a pass rate is an estimate:

```
95% margin ≈ 1.96 × √(p (1 − p) / n)

80% pass rate:   n = 20 → ±18    n = 100 → ±8    n = 250 → ±5    n = 1,000 → ±2.5
```

(The game uses the Wilson interval, which behaves better near 0% and 100%, but the idea is the same.)

<Checkpoint id="margin" />

```python
import math

def run_eval(system, cases, check):
    passed = sum(check(system(c["input"]), c["expected"]) for c in cases)
    return passed, len(cases)

def wilson(k, n, z=1.96):              # 95% interval for a pass rate
    p = k / n
    den = 1 + z**2 / n
    centre = (p + z**2 / (2 * n)) / den
    half = z * math.sqrt(p * (1 - p) / n + z**2 / (4 * n**2)) / den
    return centre - half, centre + half
```

Now write it yourself. Scroll the code above out of view first.

<FillTemplate />

### 3b. Framing the problem: decide what "good" means first

"Is it good?" can't be scored. "Does it extract all 6 fields, cite at least one source, stay under 100 words and refuse requests outside policy?" can. Then pick the cheapest reliable scorer for each criterion:

```
exact fields, JSON schema, calls the right tool     → code
matches a known answer                              → code, or a judge comparing to the reference
tone, helpfulness, faithfulness to sources          → LLM judge with a rubric
the judge itself                                    → people label a sample; measure agreement
```

<Checkpoint id="define" />
<Checkpoint id="scorers" />
<Checkpoint id="judge" />

### 3c. Feedback loops: the test set should grow

An evaluation run once at launch goes stale. Rerun it on every change, and feed real failures back in:

```
change prompt / model / retrieval → run test set → compare with intervals → ship or not
         ↑                                                                    │
         └──────── production failures and complaints become new cases ←──────┘
```

<Checkpoint id="loop" />
<Checkpoint id="split" />

## 4. Memory hooks

::: info The story
**A taste test with two spoonfuls.** Two people prefer the new recipe, so the chef changes the menu. Two hundred tasters, half served the new one first and half the old one first, would have settled it.
:::

::: info The picture
**Two horizontal error bars**: at 20 cases they overlap almost completely; at 200 they barely touch.
:::

::: info The rhyme
**A rate with no range is a guess in disguise; four times the cases to halve the size.**
:::

::: info The numbers
18/20 vs 16/20: **p ≈ 0.38**. 180/200 vs 160/200: **p ≈ 0.005**. 80% on 100 → **±8**; **250** cases → ±5. Judge picks first **70/100** → biased.
:::

## 5. Spot it: is the evidence enough?

<Checkpoint id="d1" />
<Checkpoint id="d2" />
<Checkpoint id="d3" />
<Checkpoint id="d4" />
<Checkpoint id="d5" />

**The tells:**

- A decision from a handful of examples → too few cases; compute the interval.
- A judge that likes long or first answers → measure its biases, use a rubric, swap orders.
- Great scores, unhappy users → the test set isn't real traffic.
- The same failure coming back → add it to the set.

## 6. Concept in one sentence

> **Evaluating an LLM feature means writing down what good looks like, scoring a test set of real cases with code, rubric judges and human calibration, reading every pass rate with its interval, and rerunning the set on each change as production failures keep adding to it.**

## 7. Free recall

Write everything you remember about evaluating LLM output, then compare with the key points.

<FreeRecall />

## 8. Lock it in

<ReviewDeck />

## Experiment (≤ 24 hours)

1. Take the prompt from the Prompting experiment (or any LLM task you use). Collect 40 real inputs and write down the expected answer or a pass/fail rule for each.
2. **Write your prediction first:** its pass rate, and how wide you expect the 95% interval to be.
3. Run it, compute `wilson(passed, 40)`, then make one change you believe helps and rerun. Is the difference bigger than the intervals?

## Stage 4 complete

That is the end of **Building with LLMs**: prompts as specs, retrieval for facts, agents as loops, and evaluation to know whether any of it works. Do the Stage 4 mastery check on the [road map](./#stage-4) before moving on.

---

[Road map](./) · Related: [Overfitting & Validation](./overfitting) · [Sampling & Temperature](./sampling) · [Tool Use & Agents](./tool-use-and-agents) · lens page [Testing, not guessing](/lenses/analytical/testing-not-guessing)
