---
title: Sampling & Temperature
summary: The model gives a distribution; a sampling rule picks the token. Temperature, top-k and top-p reshape that distribution, and small tails add up over long outputs.
lenses: [cause-effect, second-order, testing-not-guessing]
order: 302
stage: 3

checkpoints:
  pre1:
    kind: pretest
    q: "You ask an LLM the same question twice and get two different answers. Where does the difference come from?"
    options: ["The next token is sampled at random from a distribution", "The model learned something in between", "A bug"]
    answer: 0
    explain: "The weights didn't change. With temperature above 0 the model picks each token at random, weighted by its probabilities."
  pre2:
    kind: pretest
    q: "What does raising the temperature do?"
    options: ["Flattens the distribution, so unlikely tokens are picked more often", "Makes the model smarter", "Makes answers longer"]
    answer: 0
    explain: "Temperature divides the logits before softmax. Above 1, gaps shrink; below 1, the top token dominates."
  pre3:
    kind: pretest
    q: "Temperature 0: is the output guaranteed to be identical every run?"
    options: ["Usually but not always: ties and floating-point differences between runs can still change it", "Yes, always", "No, it's random"]
    answer: 0
    explain: "T = 0 means greedy: always take the top token. In practice, batching and GPU arithmetic can flip near-ties, so APIs rarely promise exact repeatability."
  reflect:
    q: "In the game, 'purple' had a 1% chance at T = 1. Why does that matter for a 500-token answer?"
    options:
      - "Small chances at every token add up: something unlikely is almost certain to be picked somewhere in a long output"
      - "It doesn't: 1% is negligible"
      - "Only the first token is sampled"
    answer: 0
    explain: "If each token has a 1% tail, the chance of at least one tail pick in 500 tokens is 1 − 0.99⁵⁰⁰ ≈ 99%. That's why top-p and top-k cut the tail."
  formula:
    q: "How is temperature T applied?"
    options:
      - "Divide every logit by T, then softmax"
      - "Multiply the probabilities by T"
      - "Add T to the top logit"
    answer: 0
    explain: "p_i = e^(z_i/T) ÷ Σ e^(z_j/T). T → 0 approaches argmax; T → ∞ approaches uniform."
  ratio:
    kind: predict
    q: "Two tokens with logits 3.0 and 2.0. At T = 1 the first is e¹ ≈ 2.7× as likely. At T = 0.5, how many times as likely? (1 decimal)"
    accept: ["7.4", "7.39"]
    explain: "The gap doubles to 2.0: e² ≈ 7.4. Halving T squares the probability ratio."
  topk:
    q: "Top-k sampling with k = 3 does what?"
    options: ["Keeps only the 3 most likely tokens, renormalises, samples from those", "Samples 3 tokens at once", "Repeats the last 3 tokens"]
    answer: 0
    explain: "A fixed-size cut. The weakness: when the model is sure, 3 is too many; when it's unsure, 3 may be too few."
  topp:
    q: "Top-p (nucleus) sampling with p = 0.9 adapts better than top-k. Why?"
    options:
      - "It keeps the smallest set of tokens whose probabilities reach 90%, so the set shrinks when the model is confident and grows when it isn't"
      - "It always keeps 90 tokens"
      - "It removes the top 10%"
    answer: 0
    explain: "Holtzman et al. (2020), 'The Curious Case of Neural Text Degeneration'. In the game, p = 0.9 kept 3 tokens; for a near-certain next token it would keep 1."
  task:
    q: "Which settings suit extracting fields from an invoice into JSON?"
    options: ["Low temperature (0–0.3): you want the most likely, consistent answer", "High temperature (1.5) for variety", "It doesn't matter"]
    answer: 0
    explain: "Extraction, classification and code want the top choice. Brainstorming and fiction benefit from more spread."
  evals:
    q: "You test a prompt once at T = 0.8 and it works. What should you conclude?"
    options: ["Very little: run it many times and measure how often it works", "It works", "Lower the temperature and ship"]
    answer: 0
    explain: "A sampled output is one draw from a distribution. Measure the rate (e.g. 46 of 50 runs), not a single anecdote."
  d1:
    kind: drill
    q: "A story generator keeps producing bland, repetitive text."
    options: ["Temperature too low / greedy decoding", "Temperature too high", "Context window", "Tokenization"]
    answer: 0
    explain: "Greedy decoding favours safe, high-frequency continuations and can loop. Raise T or use top-p."
  d2:
    kind: drill
    q: "Outputs occasionally contain random words or switch language mid-sentence."
    options: ["Temperature too high / no top-p", "Temperature too low", "Context window", "Tokenization"]
    answer: 0
    explain: "The long tail is being sampled. Lower T or add top-p."
  d3:
    kind: drill
    q: "Logits 2, 1, 0. What happens to the distribution as T → ∞?"
    options: ["It approaches uniform: 1/3 each", "All on the first", "It stays the same"]
    answer: 0
    explain: "Every logit ÷ T → 0, every e⁰ = 1."
  d4:
    kind: drill
    q: "Probabilities 0.6, 0.25, 0.1, 0.05. With top-p = 0.8, how many tokens are kept?"
    accept: ["2"]
    explain: "0.6 < 0.8, then 0.6 + 0.25 = 0.85 ≥ 0.8: two tokens."
  d5:
    kind: drill
    q: "You want five different subject lines from one prompt."
    options: ["Sample several times at T ≈ 0.8–1", "T = 0, five calls", "Top-k = 1"]
    answer: 0
    explain: "T = 0 would give the same line five times."

template: |
  import numpy as np

  def sample(logits, T=1.0, top_p=1.0, rng=np.random.default_rng()):
      if T == 0:
          return int(np.argmax(logits))
      z = np.asarray(logits) / [[T]]
      p = np.exp(z - z.max())
      p = p / p.sum()
      order = np.argsort(-p)
      cum = np.cumsum(p[order])
      keep = order[: [[np.searchsorted(cum, top_p) + 1]] ]
      q = np.zeros_like(p)
      q[keep] = p[keep]
      return int(rng.choice(len(p), p=[[q / q.sum()]]))

recall:
  - "The model outputs logits; a sampling rule turns them into one chosen token."
  - "Temperature divides the logits before softmax: T < 1 sharpens, T > 1 flattens, T = 0 is greedy (argmax)."
  - "Halving T squares the probability ratio between two tokens."
  - "Top-k keeps a fixed number of tokens; top-p keeps the smallest set reaching probability p, adapting to confidence."
  - "Small per-token tail risks compound: 1% per token → ~99% chance of at least one tail pick in 500 tokens."
  - "Low temperature for extraction, classification and code; higher for brainstorming and fiction."
  - "Greedy decoding can be bland and loop; high temperature can derail."
  - "Sampled output is one draw: test prompts by running them many times and measuring the rate."

cards:
  - q: "How is temperature applied?"
    a: "Divide logits by T, then softmax. T < 1 sharpens, T > 1 flattens, T → 0 = argmax."
  - q: "What does halving T do to two tokens' probability ratio?"
    a: "Squares it: logits 3 vs 2 go from 2.7× to 7.4×."
  - q: "Top-k vs top-p?"
    a: "Top-k keeps a fixed k tokens; top-p keeps the smallest set whose probability reaches p, so it adapts to how confident the model is."
  - q: "Why cut the tail at all?"
    a: "Tiny per-token chances compound: 1% per token gives ~99% odds of at least one odd pick in 500 tokens."
  - q: "Is T = 0 perfectly deterministic?"
    a: "Usually but not guaranteed: near-ties and GPU arithmetic can differ between runs."
  - q: "Temperature for JSON extraction vs brainstorming?"
    a: "Extraction: 0–0.3. Brainstorming: around 0.8–1."
  - q: "Symptom of greedy decoding on open-ended text?"
    a: "Bland, generic, sometimes repetitive loops."
  - q: "How should you test a prompt run at T > 0?"
    a: "Run it many times and measure the success rate; one run is one sample."

labs:
  temp:
    mode: sample
    context: "The weather today is"
    logits: { sunny: 3.0, cloudy: 2.2, rainy: 1.8, cold: 1.0, purple: -1.0 }
    intro: "The model has scored five candidate next tokens (real models score the whole vocabulary). Predict how each sampling setting turns those scores into probabilities."
    done: "The model's job ends at the logits. Temperature, top-k and top-p are choices you make afterwards: they decide whether you get the safest token, a variety of good ones, or now and then something absurd."
    rounds:
      - q: "At temperature 1 (plain softmax), what's the chance of 'sunny'?"
        temps: [1]
        options: ["About 50%", "100%: it has the top score", "20%: one in five"]
        answer: 0
        explain: "53%. The top token is likely, not certain: nearly half the time you get something else."
      - q: "At temperature 0.2, what happens to 'sunny'?"
        temps: [0.2, 1]
        options: ["It rises to about 98%", "It stays at 53%", "It drops"]
        answer: 0
        explain: "Dividing by 0.2 multiplies every gap by 5, so the top token takes almost everything. At T = 0 it's exactly argmax: greedy decoding."
      - q: "At temperature 2, the chance of 'purple' becomes…"
        temps: [1, 2]
        options: ["About 5×, from 1% to 5%", "0%", "Unchanged at 1%"]
        answer: 0
        explain: "Gaps halve, so the tail grows. One token in twenty would be 'purple' here: fine for poetry, bad for a forecast."
      - q: "Top-p = 0.9 at T = 1: how many tokens stay in the running?"
        topP: 0.9
        options: ["3", "5", "1"]
        answer: 0
        explain: "53% + 24% = 76% (not yet 90%), + 16% = 92%: three tokens. 'cold' and 'purple' are cut and the three survivors are renormalised: sunny 57%, cloudy 26%, rainy 17%."
      - q: "Top-k = 1 is the same as…"
        topK: 1
        options: ["Greedy decoding (T = 0)", "Temperature 1", "Top-p = 1"]
        answer: 0
        explain: "Only the top token survives, with probability 100%."
---

# Sampling & Temperature

<span class="lens-tag">cause-effect</span><span class="lens-tag">second-order</span><span class="lens-tag">testing-not-guessing</span>

*Stage 3 · Large Language Models · stop 2 of 4*

::: tip How this page works (about 20 minutes)
You will **guess** first, **reshape a next-token distribution** before you see the formulas, **fill in** a sampler, and finish by **writing down everything you remember**. Then 8 cards go into your [review deck](/review).
:::

## 0. Pretest

Answer before reading anything. Guessing wrong is fine: it makes the right answer stick harder when you meet it.

<Checkpoint id="pre1" />
<Checkpoint id="pre2" />
<Checkpoint id="pre3" />

## 1. Play: turn the dials

<LabPlay id="temp" />

## 2. Reflect

<Checkpoint id="reflect" />

## 3. Look through the lenses

### 3a. Cause and effect: one dial, one formula

[Next-token prediction](./next-token-prediction) ends with a logit per token. Sampling decides which one you get:

```
p_i = e^(z_i / T) / Σ_j e^(z_j / T)

T → 0   argmax: always the top token (greedy)
T = 1   the model's own distribution
T > 1   flatter: the tail gets more chances
```

<Checkpoint id="formula" />
<Checkpoint id="ratio" />

Then two ways to cut off the tail before picking:

<Checkpoint id="topk" />
<Checkpoint id="topp" />

```python
import numpy as np

def sample(logits, T=1.0, top_p=1.0, rng=np.random.default_rng()):
    if T == 0:
        return int(np.argmax(logits))
    z = np.asarray(logits) / T
    p = np.exp(z - z.max())
    p = p / p.sum()
    order = np.argsort(-p)
    cum = np.cumsum(p[order])
    keep = order[: np.searchsorted(cum, top_p) + 1]
    q = np.zeros_like(p)
    q[keep] = p[keep]
    return int(rng.choice(len(p), p=q / q.sum()))
```

Now write it yourself. Scroll the code above out of view first.

<FillTemplate />

### 3b. Second-order thinking: tails compound

A 1% chance looks harmless for one token. An answer is hundreds of tokens, each a fresh draw:

```
P(at least one 1% pick)    100 tokens: 1 − 0.99¹⁰⁰ ≈ 63%
                           500 tokens: 1 − 0.99⁵⁰⁰ ≈ 99%
```

And because generation is autoregressive, one odd token becomes context for everything after it. That's why chat products usually combine a moderate temperature with top-p.

<Checkpoint id="task" />

### 3c. Testing, not guessing: outputs are samples

If the output is random, one run is an anecdote. A prompt that "worked" at T = 0.8 may fail 1 time in 5.

<Checkpoint id="evals" />

## 4. Memory hooks

::: info The story
**A wine-tasting panel with a thermostat.** Cold room (low T): everyone agrees on the favourite. Warm room: opinions spread out, and now and then someone picks the odd one.
:::

::: info The picture
**A bar chart being squeezed and stretched**: low T makes the tallest bar tower over the rest; high T flattens all the bars towards the same height.
:::

::: info The rhyme
**Cool it to be certain, warm it to explore; cut the tail with top-p, or purple's at the door.**
:::

::: info The numbers
sunny **53%** at T = 1, **98%** at T = 0.2. purple **1% → 5%** at T = 2. Top-p 0.9 keeps **3**. 1% over 500 tokens → **99%**.
:::

## 5. Spot it: which dial?

<Checkpoint id="d1" />
<Checkpoint id="d2" />
<Checkpoint id="d3" />
<Checkpoint id="d4" />
<Checkpoint id="d5" />

**The tells:**

- Same input, different outputs → sampling, not learning.
- Bland, looping text → too greedy. Random words, derailing → too hot or no tail cut.
- "It worked when I tried it" → measure a rate over many runs.

## 6. Concept in one sentence

> **Sampling turns the model's logits into a chosen token: temperature divides the logits to sharpen or flatten the distribution, top-k and top-p cut off the unlikely tail, and since tiny per-token risks compound over long outputs, the settings should match the task and be judged over many runs.**

## 7. Free recall

Write everything you remember about sampling, then compare with the key points.

<FreeRecall />

## 8. Lock it in

<ReviewDeck />

## Experiment (≤ 24 hours)

1. Copy `sample` above. Use logits `[3.0, 2.2, 1.8, 1.0, -1.0]`.
2. **Write your prediction first:** in 10,000 samples at T = 1, how many times is index 4 ('purple') picked? At T = 2? With T = 2 and top_p = 0.9?
3. Run each with `collections.Counter` and compare with your predictions.

---

[Road map](./) · Related: [Next-Token Prediction](./next-token-prediction) · [Attention](./attention) · [Context Windows](./context-windows) · lens page [Cause and effect](/lenses/analytical/cause-effect)
