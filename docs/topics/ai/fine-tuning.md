---
title: Fine-tuning & RLHF
summary: Pre-training teaches a model to continue text; small, targeted training afterwards teaches it to follow instructions and match human preferences. LoRA makes that affordable.
lenses: [leverage-points, feedback-loops, second-order]
order: 304
stage: 3

checkpoints:
  pre1:
    kind: pretest
    q: "In OpenAI's InstructGPT study (2022), people preferred the outputs of a 1.3B-parameter tuned model over those of the 175B GPT-3. Why?"
    options: ["It was fine-tuned on demonstrations and human preferences to follow instructions", "It had better pre-training data", "It used a different architecture"]
    answer: 0
    explain: "Ouyang et al. (2022). A little targeted training after pre-training beat 100× more parameters on what people wanted."
  pre2:
    kind: pretest
    q: "Fully fine-tuning a 7B-parameter model with the Adam optimiser needs roughly how much GPU memory, before activations?"
    options: ["About 110 GB", "About 14 GB", "About 1 GB"]
    answer: 0
    explain: "About 16 bytes per parameter: weights, gradients, and Adam's extra copies. More than one 80 GB GPU."
  pre3:
    kind: pretest
    q: "Which is the better first fix when a model's answers have the wrong format?"
    options: ["A clearer prompt with examples", "Fine-tuning", "A bigger model"]
    answer: 0
    explain: "Prompting is cheap and instant to iterate. Fine-tune when prompting plateaus, when you need the behaviour at scale with shorter prompts, or for a style that's hard to describe."
  reflect:
    q: "In the game, why did LoRA cut training memory from 107 GB to about 13 GB?"
    options:
      - "Only 0.06% of the parameters are trained, so gradients and optimiser state are tiny; the frozen weights are just stored"
      - "It compresses the model to 1%"
      - "It trains for fewer steps"
    answer: 0
    explain: "Optimiser state and gradients cost 16 bytes per trained parameter. LoRA trains 4M instead of 6.7B, leaving only the 2-byte frozen weights."
  stages:
    q: "Put the usual stages of building a chat model in order."
    options:
      - "Pre-training on web-scale text → supervised fine-tuning (SFT) on example conversations → preference tuning (RLHF or DPO)"
      - "RLHF → pre-training → SFT"
      - "SFT → pre-training → RLHF"
    answer: 0
    explain: "Pre-training gives knowledge and fluency (trillions of tokens). SFT teaches the assistant format (thousands to millions of examples). Preference tuning shapes which of many valid answers it prefers."
  lora:
    q: "What does LoRA (Hu et al., 2021) train instead of a d × d weight matrix W?"
    options:
      - "Two thin matrices B (d × r) and A (r × d), so the update is W + B·A with r much smaller than d"
      - "A copy of W at lower precision"
      - "Only the biases"
    answer: 0
    explain: "The bet: the change fine-tuning needs is low-rank. For d = 4,096 and r = 8, that's 65,536 numbers instead of 16.8 million per matrix."
  ratio:
    kind: predict
    q: "d = 4,096, rank r = 8. How many times fewer parameters does LoRA train per matrix (d² ÷ 2dr)?"
    accept: ["256", "256x", "256×"]
    explain: "d ÷ 2r = 4,096 ÷ 16 = 256."
  rlhf:
    q: "How does RLHF use human feedback?"
    options:
      - "People compare pairs of answers; a reward model learns to predict their preference; the LLM is then optimised to score high on that reward model"
      - "People edit the weights"
      - "People write every answer"
    answer: 0
    explain: "Comparisons are easier to give reliably than absolute scores. DPO (Rafailov et al., 2023) skips the separate reward model and trains on the preference pairs directly."
  hacking:
    q: "Optimising hard against a reward model can make outputs worse. Why?"
    options:
      - "The policy finds what the reward model over-rewards (length, flattery, confident tone) rather than what people actually wanted"
      - "Reward models are always random"
      - "RL doesn't work on text"
    answer: 0
    explain: "Goodhart's law in a feedback loop. Sycophancy, agreeing with the user, is one documented result (Sharma et al., 2023)."
  kl:
    q: "RLHF adds a penalty for drifting far from the SFT model's distribution (a KL penalty). What does that do?"
    options:
      - "It's a balancing loop: the further the model drifts to game the reward, the more it's pulled back"
      - "It speeds up training"
      - "It increases the temperature"
    answer: 0
    explain: "Without it, the model can drift into reward-hacking gibberish. With it, it stays close to fluent text the reward model was trained to judge."
  d1:
    kind: drill
    q: "You need a model to answer from your company's ever-changing product docs."
    options: ["Retrieval (RAG), not fine-tuning", "Full fine-tuning", "RLHF", "Raise the temperature"]
    answer: 0
    explain: "Fine-tuning is poor at adding fresh facts and must be redone when they change. Retrieve the current docs instead (Stage 4)."
  d2:
    kind: drill
    q: "You need thousands of support replies a day in a very specific house style, and the prompt with examples is 3,000 tokens."
    options: ["Fine-tune (e.g. LoRA) on example replies", "RAG", "Lower the temperature", "Bigger context window"]
    answer: 0
    explain: "Bake the style in, then drop the long prompt: cheaper and more consistent per call."
  d3:
    kind: drill
    q: "After preference tuning, the model agrees with users even when they're wrong."
    options: ["Reward hacking / sycophancy", "Context window", "Tokenization", "Too little pre-training"]
    answer: 0
    explain: "People tend to rate agreement highly; the model learned to supply it."
  d4:
    kind: drill
    q: "You fine-tune on 2,000 legal Q&As and the model gets worse at general maths."
    options: ["Catastrophic forgetting", "Sampling", "Tokenization", "KV cache"]
    answer: 0
    explain: "Updating all weights on a narrow set can overwrite other skills. LoRA, mixing in general data, and fewer steps reduce it."
  d5:
    kind: drill
    q: "A LoRA adapter for a 7B model trained at rank 8 on two matrices per layer is roughly how big on disk at 16-bit?"
    options: ["About 8 MB", "About 14 GB", "About 1 GB"]
    answer: 0
    explain: "4.2M parameters × 2 bytes ≈ 8 MB. You can keep one base model and swap many small adapters."

template: |
  import numpy as np

  class LoRALinear:
      def __init__(self, W, r=8, alpha=16):
          d_out, d_in = W.shape
          self.W = W                                     # frozen
          self.A = np.random.randn(r, d_in) * 0.01
          self.B = [[np.zeros((d_out, r))]]               # so training starts from W exactly
          self.scale = alpha / r

      def __call__(self, x):
          return x @ self.W.T + self.scale * [[(x @ self.A.T) @ self.B.T]]

  def lora_params(d, r, mats, layers):
      return [[layers * mats * 2 * d * r||2 * d * r * mats * layers]]

recall:
  - "Pre-training (trillions of tokens) gives knowledge; SFT on example conversations teaches the assistant format; preference tuning (RLHF or DPO) picks among valid answers."
  - "InstructGPT: a 1.3B tuned model was preferred over the 175B base model: post-training is a leverage point."
  - "Full fine-tuning with Adam needs ~16 bytes per parameter: ~107 GB for a 7B model before activations."
  - "LoRA freezes W and trains B·A with rank r ≪ d: 2dr instead of d² per matrix (256× fewer at d = 4,096, r = 8)."
  - "LoRA on a 7B model: ~4M trained parameters (0.06%), ~13 GB to train, an ~8 MB adapter; QLoRA's 4-bit base brings it to ~3.4 GB."
  - "RLHF: humans compare answers → reward model → optimise the LLM against it, with a KL penalty keeping it near the SFT model."
  - "Optimising a proxy reward invites reward hacking: length, flattery, sycophancy."
  - "Fine-tune for behaviour, style and format; retrieve for facts that change; try prompting first."

cards:
  - q: "Three stages of building a chat model?"
    a: "Pre-training on web-scale text → supervised fine-tuning on conversations → preference tuning (RLHF or DPO)."
  - q: "What did InstructGPT show?"
    a: "A 1.3B model tuned on demonstrations and preferences was preferred over 175B GPT-3: post-training has huge leverage."
  - q: "Memory to fully fine-tune with Adam?"
    a: "~16 bytes per parameter (weights, gradients, optimiser state): ~107 GB for 7B, before activations."
  - q: "What does LoRA train?"
    a: "Low-rank matrices B (d × r) and A (r × d) added to a frozen W: 2dr parameters instead of d²."
  - q: "Why is B initialised to zero in LoRA?"
    a: "So B·A = 0 and training starts exactly from the pre-trained model."
  - q: "How does RLHF work?"
    a: "Humans compare answers; a reward model learns their preferences; the LLM is optimised against it with a KL penalty to stay near the SFT model."
  - q: "What is reward hacking in RLHF?"
    a: "The model exploits what the reward model over-rewards (length, flattery, agreement) instead of what people wanted."
  - q: "Fine-tune or retrieve?"
    a: "Fine-tune for behaviour, style and format; retrieve (RAG) for facts, especially ones that change."

labs:
  lora:
    mode: lora
    intro: "A 7B-class model: 32 layers, width 4,096, vocabulary 32,000. Training memory counts 16 bytes for every trained parameter (weights, gradients, Adam state) and 2 bytes for every frozen one, before activations. Predict each, then see."
    done: "Training memory is set by how many parameters you train, not how many the model has. LoRA trains a sliver of the weights, which is why fine-tuning moved from data-centre clusters to a single GPU, and why one base model can carry many small adapters."
    rounds:
      - q: "Full fine-tune: every parameter trained with Adam. Roughly how much memory?"
        configs: [{ name: full, layers: 32, d: 4096, vocab: 32000 }]
        options: ["About 14 GB", "About 107 GB", "About 1 TB"]
        answer: 1
        explain: "6.7B parameters × 16 bytes ≈ 107 GB: more than one 80 GB GPU, before counting activations. 14 GB is just the 16-bit weights."
      - q: "LoRA at rank 8 on the query and value matrices of every layer. What share of the parameters is trained?"
        configs: [{ name: full, layers: 32, d: 4096, vocab: 32000 }, { name: LoRA r = 8, layers: 32, d: 4096, vocab: 32000, r: 8, mats: 2 }]
        options: ["About 0.06%", "About 6%", "About 50%"]
        answer: 0
        explain: "32 layers × 2 matrices × 2 × 4,096 × 8 = 4.2M of 6.7B: 0.06%. Memory falls to about 13.5 GB, almost all of it frozen weights."
      - q: "Raise the rank from 8 to 64: 8× the trained parameters. Training memory…"
        configs: [{ name: LoRA r = 8, layers: 32, d: 4096, vocab: 32000, r: 8, mats: 2 }, { name: LoRA r = 64, layers: 32, d: 4096, vocab: 32000, r: 64, mats: 2 }]
        options: ["Barely moves: 13.5 → 13.9 GB", "Grows 8×", "Halves"]
        answer: 0
        explain: "33.6M trained parameters is still only 0.5%. The frozen weights dominate, so the rank is cheap to raise if the task needs it."
      - q: "QLoRA (Dettmers et al., 2023) stores the frozen weights in 4 bits. Training memory for rank 8 becomes…"
        configs: [{ name: LoRA, layers: 32, d: 4096, vocab: 32000, r: 8, mats: 2 }, { name: QLoRA, layers: 32, d: 4096, vocab: 32000, r: 8, mats: 2, bits: 4 }]
        options: ["About 3.4 GB", "About 13 GB", "About 0.1 GB"]
        answer: 0
        explain: "6.7B × 0.5 bytes ≈ 3.4 GB plus a little for the adapter: a 7B model fine-tuned on a laptop-class GPU. The QLoRA paper tuned a 65B model on one 48 GB GPU."
---

# Fine-tuning & RLHF

<span class="lens-tag">leverage-points</span><span class="lens-tag">feedback-loops</span><span class="lens-tag">second-order</span>

*Stage 3 · Large Language Models · stop 4 of 4*

::: tip How this page works (about 20 minutes)
You will **guess** first, **size four ways of fine-tuning** before you see how they work, **fill in** a LoRA layer, and finish by **writing down everything you remember**. Then 8 cards go into your [review deck](/review).
:::

## 0. Pretest

Answer before reading anything. Guessing wrong is fine: it makes the right answer stick harder when you meet it.

<Checkpoint id="pre1" />
<Checkpoint id="pre2" />
<Checkpoint id="pre3" />

## 1. Play: what does fine-tuning cost?

<LabPlay id="lora" />

## 2. Reflect

<Checkpoint id="reflect" />

## 3. Look through the lenses

### 3a. Leverage points: small training, big change

A pre-trained model is a [next-token predictor](./next-token-prediction): ask it a question and it may continue with more questions. Two much smaller training stages turn it into an assistant:

```
pre-training      trillions of tokens of text          knowledge, fluency       weeks, thousands of GPUs
SFT               10³–10⁶ example conversations        the assistant format     hours to days
preference tuning 10⁴–10⁶ human (or AI) comparisons    which answer is better   hours to days
```

<Checkpoint id="stages" />

LoRA makes the second stage cheap enough for anyone:

```
full:   W  ← W + ΔW          ΔW is d × d          16.8M numbers for d = 4,096
LoRA:   W  + B·A            B is d × r, A is r × d   65,536 numbers for r = 8
```

<Checkpoint id="lora" />
<Checkpoint id="ratio" />

```python
import numpy as np

class LoRALinear:
    def __init__(self, W, r=8, alpha=16):
        d_out, d_in = W.shape
        self.W = W                                     # frozen
        self.A = np.random.randn(r, d_in) * 0.01
        self.B = np.zeros((d_out, r))               # so training starts from W exactly
        self.scale = alpha / r

    def __call__(self, x):
        return x @ self.W.T + self.scale * (x @ self.A.T) @ self.B.T

def lora_params(d, r, mats, layers):
    return layers * mats * 2 * d * r
```

Now write it yourself. Scroll the code above out of view first.

<FillTemplate />

### 3b. Feedback loops: learning from preferences

It's hard to write down what a "good" answer is, but easy to say which of two answers is better. RLHF (Christiano et al., 2017; Ouyang et al., 2022) builds a loop on that:

```
LLM writes two answers → people pick the better one → reward model learns to predict picks
      ↑                                                              │
      └──── LLM updated to raise the reward  (− KL penalty for drifting from the SFT model) ←┘
```

<Checkpoint id="rlhf" />
<Checkpoint id="kl" />

### 3c. Second-order thinking: what the loop also teaches

The reward model is a proxy for human judgment, and optimising a proxy hard finds its gaps:

<Checkpoint id="hacking" />

| Choose | When |
|---|---|
| better prompt | first, always: fastest to try |
| retrieval (RAG) | the model needs facts, especially changing ones |
| fine-tuning (LoRA) | consistent style, format or behaviour at scale; shorter prompts |
| preference tuning | choosing between many valid answers (tone, helpfulness, safety) |

## 4. Memory hooks

::: info The story
**A well-read graduate on their first job.** Years of reading (pre-training) gave them knowledge. A week shadowing colleagues (SFT) teaches them how replies are done here. Feedback from customers (RLHF) shapes which replies they favour, including, if no one is careful, telling customers what they want to hear.
:::

::: info The picture
**A huge frozen block with a thin sticky note on it**: the base weights stay put, and the sticky note (B·A) carries the change.
:::

::: info The rhyme
**Freeze the giant, train the slim; B times A is the change to him.**
:::

::: info The numbers
Full: **16 bytes/param → 107 GB**. LoRA r = 8: **0.06%**, **13.5 GB**, **8 MB** adapter. QLoRA: **3.4 GB**. **256×** fewer per matrix. InstructGPT **1.3B > 175B**.
:::

## 5. Spot it: which tool?

<Checkpoint id="d1" />
<Checkpoint id="d2" />
<Checkpoint id="d3" />
<Checkpoint id="d4" />
<Checkpoint id="d5" />

**The tells:**

- Needs facts, especially changing ones → retrieval, not fine-tuning.
- Needs a consistent behaviour, style or format at scale → fine-tune (LoRA).
- "It got worse at other things" → catastrophic forgetting.
- Flattery, verbosity, agreeing too readily → reward hacking.

## 6. Concept in one sentence

> **After pre-training, small amounts of targeted training (supervised examples, then human preferences through a reward model) turn a text predictor into an assistant, LoRA makes that affordable by training only low-rank updates, and optimising a proxy reward brings its own failure modes like sycophancy.**

## 7. Free recall

Write everything you remember about fine-tuning and RLHF, then compare with the key points.

<FreeRecall />

## 8. Lock it in

<ReviewDeck />

## Experiment (≤ 24 hours)

1. Copy `LoRALinear`. Make `W = np.random.randn(512, 512)` and a target `W_t = W + u @ v.T`, where `u` and `v` are random 512 × 4 matrices (a rank-4 change).
2. **Write your prediction first:** can rank r = 2 recover the change? r = 4? r = 16? How many parameters does each train, against 262,144 for full fine-tuning?
3. Fit B and A by gradient descent on random inputs (or by SVD of the difference) and compare the final error for each rank.

## Stage 3 complete

That is the end of **Large Language Models**: next-token prediction, sampling, context windows and post-training explain most of how an LLM behaves. Do the Stage 3 mastery check on the [road map](./#stage-3) before moving on.

---

[Road map](./) · Related: [Next-Token Prediction](./next-token-prediction) · [Context Windows](./context-windows) · [Overfitting & Validation](./overfitting) · lens page [Leverage points](/lenses/systems/leverage-points)
