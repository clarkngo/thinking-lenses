---
title: Hallucinations & Guardrails
summary: Models state falsehoods fluently because likely text and true text differ, and because guessing is usually rewarded. Measure confidence, let the model abstain, and check outputs before they act.
lenses: [second-order, cause-effect, testing-not-guessing]
order: 502
stage: 5

checkpoints:
  pre1:
    kind: pretest
    q: "What is an LLM 'hallucination'?"
    options: ["A fluent, confident statement that is false or not supported by the given sources", "Any typo", "A refusal to answer"]
    answer: 0
    explain: "The danger is the confidence: a made-up citation looks just like a real one."
  pre2:
    kind: pretest
    q: "Does retrieval (RAG) eliminate hallucinations?"
    options: ["No: it reduces them, but the model can still misread, over-generalise or ignore the sources", "Yes, completely", "It makes them worse"]
    answer: 0
    explain: "RAG gives the model the facts; it doesn't force the model to use them faithfully. Check the answer against the passages."
  pre3:
    kind: pretest
    q: "A test gives +1 for a right answer and 0 for both wrong answers and 'I don't know'. What does that teach a model?"
    options: ["Always guess: a guess can't score less than abstaining", "Say 'I don't know' often", "Nothing"]
    answer: 0
    explain: "Kalai et al. (2025) argue this is a root cause: most benchmarks grade like that, so training and tuning reward confident guessing."
  reflect:
    q: "In the game, why did 'answer if confidence ≥ 80%' win once wrong answers cost 3 points?"
    options:
      - "It dropped the low-confidence questions where most of the wrong answers were, while keeping most of the right ones"
      - "It answered the most questions"
      - "It never made a mistake"
    answer: 0
    explain: "From 220 wrong answers to 80, at the cost of 300 'not sure' replies. With no penalty, answering everything scored best, which is why the scoring rule matters."
  why:
    q: "Which causes of hallucination follow from how LLMs are built?"
    options:
      - "Trained for likely text, not true text; facts seen rarely are poorly learned; tuning and benchmarks reward answering over abstaining"
      - "Random bugs in the GPU"
      - "Users asking rude questions"
    answer: 0
    explain: "Rare facts (a minor person's birthday, an obscure paper's DOI) are where the model's distribution is flattest, so a plausible guess is most likely."
  kinds:
    q: "A summary states a figure that's not in the source document, and happens to be true. Is that a problem?"
    options:
      - "Yes for a grounded task: the answer isn't faithful to the sources, even if it's factual"
      - "No: it's true"
      - "Only if it's false"
    answer: 0
    explain: "Faithfulness (supported by the given sources) and factuality (true in the world) are different checks. Grounded products need faithfulness, so users can verify."
  agree:
    kind: predict
    q: "You sample 5 answers to the same question: four say 1987, one says 1989. What's the agreement for '1987', as a decimal?"
    accept: ["0.8", ".8", "80%", "4/5"]
    explain: "4 ÷ 5 = 0.8. Self-consistency: when samples disagree, the model is likely guessing (SelfCheckGPT, Manakul et al., 2023)."
  calib:
    q: "A model is 'calibrated' when…"
    options:
      - "Of the answers it gives with 80% confidence, about 80% are right"
      - "It's always confident"
      - "It never abstains"
    answer: 0
    explain: "In the game the 95% bucket was calibrated, but the 50% bucket was right only 40% of the time: overconfident where it matters."
  layers:
    q: "Which guardrails belong around a production LLM feature?"
    options:
      - "Ground answers in sources with citations, validate output format, check claims against sources, allow 'not sure', and route high-stakes cases to a person"
      - "One strongly worded system prompt"
      - "A bigger model"
    answer: 0
    explain: "Layers, like defence in depth: each catches some of what the others miss."
  annoy:
    q: "You set the threshold so high that the bot says 'I'm not sure' to 60% of users. What's the second-order effect?"
    options: ["Users stop using it, or go around it, so the safety gain disappears", "Nothing: no wrong answers", "Costs go up"]
    answer: 0
    explain: "Pick the threshold with the real costs of a wrong answer and of a non-answer, and offer a next step (a link, a human) instead of a dead end."
  d1:
    kind: drill
    q: "A legal research tool cites a case that doesn't exist."
    options: ["Check every citation against a database before showing it", "Raise temperature", "Shorter prompts", "Bigger context"]
    answer: 0
    explain: "Citations can be verified mechanically: do it."
  d2:
    kind: drill
    q: "Five samples of the same question give five different dates."
    options: ["Low self-consistency: abstain or retrieve", "Temperature too low", "Tokenization", "Fine"]
    answer: 0
    explain: "Disagreement is a cheap, useful signal that the model doesn't know."
  d3:
    kind: drill
    q: "A RAG answer adds a refund amount the retrieved policy never mentions."
    options: ["Unfaithful to sources: add a grounding check", "Retrieval recall", "Tokenization", "Context too long"]
    answer: 0
    explain: "Check each claim against the passages (a judge or an entailment model) before replying."
  d4:
    kind: drill
    q: "Your benchmark only counts right answers, and the tuned model now never says 'I don't know'."
    options: ["The scoring rewards guessing: penalise wrong answers", "The model got smarter", "Sampling", "Context"]
    answer: 0
    explain: "You get the behaviour your metric pays for."
  d5:
    kind: drill
    q: "A medical-dosage answer, 92% confident."
    options: ["Route to a person or a verified source", "Ship it: 92% is high", "Raise temperature", "Ask twice"]
    answer: 0
    explain: "Thresholds depend on the cost of a wrong answer; some cases always need review."

template: |
  from collections import Counter

  def answer_or_abstain(samples, threshold=0.8):
      # samples: several answers to the same question (self-consistency)
      best, votes = Counter(samples).most_common(1)[0]
      agreement = [[votes / len(samples)]]
      return best if agreement >= [[threshold]] else "I'm not sure."

  def score(right, wrong, penalty):
      return [[right - penalty * wrong]]

recall:
  - "Hallucination: fluent, confident output that's false or unsupported by the sources."
  - "Causes: trained for likely text, rare facts poorly learned, and scoring that rewards guessing over abstaining."
  - "Faithfulness (supported by the given sources) and factuality (true) are different checks."
  - "RAG reduces hallucinations but doesn't remove them: check answers against the passages."
  - "Confidence signals: token probabilities, agreement across samples (self-consistency), a verifier."
  - "Calibrated means 80%-confident answers are right about 80% of the time; models are often overconfident at low confidence."
  - "Abstaining below a threshold trades coverage for accuracy; the best threshold depends on what a wrong answer costs."
  - "Guardrails in layers: grounding and citations, format validation, claim checks, 'not sure', human review for high stakes."

cards:
  - q: "What is a hallucination?"
    a: "A fluent, confident output that's false or not supported by the sources."
  - q: "Why do LLMs hallucinate?"
    a: "They're trained for likely text, rare facts are poorly learned, and scoring often rewards guessing over abstaining."
  - q: "Faithfulness vs factuality?"
    a: "Faithful: supported by the given sources. Factual: true in the world. Grounded apps need faithfulness."
  - q: "What is self-consistency checking?"
    a: "Sample several answers; if they disagree, the model is likely guessing."
  - q: "What does calibrated mean?"
    a: "Stated confidence matches accuracy: 80%-confident answers are right ~80% of the time."
  - q: "The game: answer all vs threshold 80%?"
    a: "220 wrong of 1,000 vs 80 wrong of 700 answered (300 'not sure'). With a −3 penalty, 80% scored best."
  - q: "Why does scoring matter for hallucination?"
    a: "If wrong answers cost no more than abstaining, guessing always wins."
  - q: "Guardrail layers?"
    a: "Grounding with citations, format validation, claim checks against sources, an 'I'm not sure' option, human review for high stakes."

labs:
  abstain:
    mode: abstain
    bins:
      - { conf: 0.95, n: 400, correct: 380 }
      - { conf: 0.85, n: 300, correct: 240 }
      - { conf: 0.7, n: 200, correct: 120 }
      - { conf: 0.5, n: 100, correct: 40 }
    intro: "1,000 test questions, grouped by how confident the model was (say, how many of several samples agreed). Predict what happens when it may answer 'I'm not sure', then see."
    done: "Letting the model abstain turns a fixed error rate into a dial. Where to set it depends on what a wrong answer costs compared with no answer, and a scoring rule that charges nothing for wrong answers sets the dial to 'always guess'."
    rounds:
      - q: "If the model answers everything, how many of the 1,000 answers are wrong?"
        threshold: 0
        options: ["220", "50", "500"]
        answer: 0
        explain: "780 right, 220 wrong, all delivered with the same fluent confidence. Note the 50% bucket: right only 40% of the time, so the model is overconfident there."
      - q: "Now it answers only when confidence is at least 80%. Wrong answers fall to…"
        threshold: 0.8
        options: ["80", "200", "0"]
        answer: 0
        explain: "It answers 700 questions, 88.6% of them correctly, and says 'not sure' to 300. Wrong answers fall by almost two-thirds."
      - q: "At 90%: only 20 wrong answers. What's the catch?"
        threshold: 0.9
        options: ["600 of 1,000 users get 'not sure'", "None", "Accuracy falls"]
        answer: 0
        explain: "95% accurate when it answers, but it answers only 40% of the time. Users may give up on it."
      - q: "A wrong answer costs 3 points, a right one earns 1, 'not sure' scores 0. Which threshold scores best?"
        thresholds: [0, 0.6, 0.8, 0.9]
        penalty: 3
        options: ["80%", "Always answer", "90%"]
        answer: 0
        explain: "Scores 120, 260, 380 and 320. Cutting the shaky answers helps until the right answers you give up cost more than the wrong ones you avoid."
      - q: "Now wrong answers cost nothing extra (penalty 0, like most benchmarks). Which wins?"
        thresholds: [0, 0.6, 0.8, 0.9]
        penalty: 0
        options: ["Always answer", "80%", "90%"]
        answer: 0
        explain: "780 points for guessing everything. A metric that doesn't charge for wrong answers trains models to bluff."
---

# Hallucinations & Guardrails

<span class="lens-tag">second-order</span><span class="lens-tag">cause-effect</span><span class="lens-tag">testing-not-guessing</span>

*Stage 5 · AI in Production · stop 2 of 3*

::: tip How this page works (about 20 minutes)
You will **guess** first, **set a confidence threshold** before you see why models bluff, **fill in** an answer-or-abstain check, and finish by **writing down everything you remember**. Then 8 cards go into your [review deck](/review).
:::

## 0. Pretest

Answer before reading anything. Guessing wrong is fine: it makes the right answer stick harder when you meet it.

<Checkpoint id="pre1" />
<Checkpoint id="pre2" />
<Checkpoint id="pre3" />

## 1. Play: answer, or say "not sure"?

<LabPlay id="abstain" />

## 2. Reflect

<Checkpoint id="reflect" />

## 3. Look through the lenses

### 3a. Cause and effect: where false answers come from

Each cause traces back to an earlier stop:

```
trained to produce likely text              → plausible ≠ true            (Next-Token Prediction)
rare facts seen a few times in training     → flat distribution → guess   (Sampling)
scoring that treats "I don't know" as wrong → guessing is rewarded         (Evaluation)
sources missing, wrong or ignored           → unfaithful answers          (RAG)
```

<Checkpoint id="why" />
<Checkpoint id="kinds" />

### 3b. Testing, not guessing: measure confidence

A model's fluency says nothing about whether it knows. Confidence has to be measured:

- **Token probabilities** of the answer (where the API exposes them).
- **Self-consistency**: sample several answers; agreement is a confidence score.
- **A verifier**: a second model or a rule that checks claims against the sources.

<Checkpoint id="agree" />
<Checkpoint id="calib" />

```python
from collections import Counter

def answer_or_abstain(samples, threshold=0.8):
    # samples: several answers to the same question (self-consistency)
    best, votes = Counter(samples).most_common(1)[0]
    agreement = votes / len(samples)
    return best if agreement >= threshold else "I'm not sure."

def score(right, wrong, penalty):
    return right - penalty * wrong
```

Now write it yourself. Scroll the code above out of view first.

<FillTemplate />

### 3c. Second-order thinking: guardrails have side effects too

No single check catches everything, so guardrails come in layers:

```
input  → retrieve sources → generate with citations → validate format → check claims vs sources → confidence ≥ t? → reply
                                                                                         └─ no → "not sure" + next step / human
```

<Checkpoint id="layers" />
<Checkpoint id="annoy" />

## 4. Memory hooks

::: info The story
**A student in an exam with no penalty for wrong answers.** They fill in every blank, including the ones they have no idea about. Change the rule to −3 for a wrong answer and they leave the shaky ones blank.
:::

::: info The picture
**A dial labelled "answer when confidence ≥"**: turned down, lots of answers and lots of mistakes; turned up, few mistakes and lots of "not sure".
:::

::: info The rhyme
**Fluent isn't factual; sure isn't right; charge for the bluffing, and check before you cite.**
:::

::: info The numbers
Answer all: **220** wrong. ≥ 80%: **80** wrong, **300** "not sure". Penalty 3 → best at **80%** (score **380**). Penalty 0 → "always answer" wins (**780**).
:::

## 5. Spot it: which guardrail?

<Checkpoint id="d1" />
<Checkpoint id="d2" />
<Checkpoint id="d3" />
<Checkpoint id="d4" />
<Checkpoint id="d5" />

**The tells:**

- Specific details (names, numbers, citations) → verify mechanically.
- Samples disagree → low confidence; abstain or retrieve.
- Claims not in the sources → grounding check.
- Model never says "I don't know" → look at what the scoring rewards.

## 6. Concept in one sentence

> **LLMs hallucinate because they're trained to produce likely text and are usually rewarded for guessing, so production systems measure confidence (agreement, probabilities, verifiers), let the model abstain below a threshold set by what errors cost, and check claims against sources before they reach users.**

## 7. Free recall

Write everything you remember about hallucinations and guardrails, then compare with the key points.

<FreeRecall />

## 8. Lock it in

<ReviewDeck />

## Experiment (≤ 24 hours)

1. Write 20 factual questions whose answers you can check: 10 well known, 10 obscure (a small town's founding year, a minor paper's first author).
2. **Write your prediction first:** how many of the obscure ones the model gets right, and whether its 5 samples (temperature 1) will agree more often on the right answers than on the wrong ones.
3. Ask each question 5 times, record the agreement and correctness, and compare accuracy above and below 80% agreement.

---

[Road map](./) · Related: [Next-Token Prediction](./next-token-prediction) · [Evaluating LLM Output](./evaluation) · [Monitoring & Drift](./monitoring-and-drift) · lens page [Second-order thinking](/lenses/analytical/second-order)
