---
title: Transformers
summary: One simple block (attention, then a small network) stacked dozens of times. Count its parameters and you can reason about any model's size and cost.
lenses: [emergence, deconstructing-complexity, leverage-points]
order: 204
stage: 2

checkpoints:
  pre1:
    kind: pretest
    q: "GPT-2 small and GPT-3 are built from the same kind of block. Roughly how many times more parameters does GPT-3 have?"
    options: ["About 1,400×", "About 10×", "About 2×"]
    answer: 0
    explain: "124 million against 175 billion. Same design, much wider and deeper: most of the difference between them is scale."
  pre2:
    kind: pretest
    q: "Inside each transformer block, which part has more parameters?"
    options: ["The MLP (feed-forward network)", "Attention", "They're exactly equal"]
    answer: 0
    explain: "Attention has 4d² (query, key, value and output matrices); the MLP widens to 4d and back, 8d². Two-thirds of each block is MLP."
  pre3:
    kind: pretest
    q: "A model can learn a new pattern from three examples in its prompt, with no change to its weights. What's that called?"
    options: ["In-context learning", "Fine-tuning", "Overfitting"]
    answer: 0
    explain: "Nobody programmed it. It appears in large transformers trained on next-token prediction: a behaviour that emerges from the parts."
  reflect:
    q: "In the game, what made GPT-3 so much bigger than GPT-2 small?"
    options:
      - "Width d appears squared: 16× wider and 8× deeper gives about 2,000× the block parameters"
      - "A completely different architecture"
      - "A much bigger vocabulary"
    answer: 0
    explain: "12 × layers × d². The vocabulary barely changed; the embeddings went from 39M to 618M while the blocks went from 85M to 174B."
  block:
    q: "What does each part of a block do?"
    options:
      - "Attention mixes information between tokens; the MLP processes each token on its own; residual connections add each result back to the input"
      - "Attention stores facts; the MLP picks the next word"
      - "Both do the same thing twice"
    answer: 0
    explain: "x = x + attention(norm(x)); x = x + mlp(norm(x)). The residual 'stream' lets each block add a small update instead of rewriting everything."
  formula:
    kind: predict
    q: "Per block: about 12d² parameters. A model with d = 4,096 and 32 layers: about how many billion parameters in its blocks? (whole number)"
    accept: ["6", "6.4", "6.44"]
    explain: "12 × 32 × 4,096² ≈ 6.4 billion. That's the '7B' class of open models (their exact MLP sizes differ a little)."
  residual:
    q: "Why do residual connections (x + block(x)) matter for stacking 96 layers?"
    options:
      - "Gradients flow straight back through the additions, so deep stacks still train"
      - "They halve the parameters"
      - "They add positional information"
    answer: 0
    explain: "Without them, gradients pass through 96 layers of transformations and shrink or explode, the vanishing-gradient problem from the Backpropagation stop."
  induction:
    q: "Researchers found 'induction heads': pairs of attention heads that, after seeing '… A B … A', predict B. Why does that matter?"
    options:
      - "A simple circuit, learned without being designed, explains much of in-context copying and pattern completion"
      - "It proves models memorise their training data"
      - "It's a hard-coded rule in the architecture"
    answer: 0
    explain: "Olsson et al. (Anthropic, 2022). Emergence in the systems sense: simple parts and a training signal produce a capability nobody wrote down."
  caution:
    q: "Some 'emergent abilities' seem to appear suddenly at a certain model size. What's one reason to be careful with that claim?"
    options:
      - "An all-or-nothing metric (exact match) can hide steady gradual improvement and make it look like a jump"
      - "Large models can't be measured"
      - "It's always a bug"
    answer: 0
    explain: "Wei et al. (2022) catalogued sudden jumps; Schaeffer et al. (2023) showed several smooth out under continuous metrics. Test how you measure before concluding."
  chinchilla:
    q: "DeepMind's Chinchilla (2022) had 70B parameters yet beat the 280B Gopher. What was the leverage point?"
    options:
      - "Training data: Chinchilla used about 20 tokens per parameter (1.4 trillion tokens), roughly 4× Gopher's data with the same compute"
      - "A new architecture"
      - "A bigger vocabulary"
    answer: 0
    explain: "Hoffmann et al. (2022): for a fixed compute budget, many models were too big and undertrained. Balance parameters and data."
  d1:
    kind: drill
    q: "Training compute ≈ 6 × parameters × tokens. A 1-billion-parameter model on 20 billion tokens needs about how many FLOPs?"
    options: ["About 1.2 × 10²⁰", "About 1.2 × 10¹²", "About 2 × 10¹⁰"]
    answer: 0
    explain: "6 × 10⁹ × 2 × 10¹⁰ = 1.2 × 10²⁰."
  d2:
    kind: drill
    q: "Which part of the block lets a token use information from other tokens?"
    options: ["Attention", "The MLP", "Layer norm", "The embedding table"]
    answer: 0
    explain: "The MLP works on each token separately; only attention moves information between positions."
  d3:
    kind: drill
    q: "You double the width d and keep the layers. The block parameters grow by…"
    options: ["4×", "2×", "8×", "They stay the same"]
    answer: 0
    explain: "d appears squared: 2² = 4."
  d4:
    kind: drill
    q: "You double the context length. The parameter count changes by…"
    options: ["Nothing (except learned position tables, if any)", "2×", "4×", "It halves"]
    answer: 0
    explain: "Weights are shared across positions. Context length changes compute and memory (n² attention, KV cache), not parameters."
  d5:
    kind: drill
    q: "Chinchilla rule of thumb: about how many training tokens for a compute-optimal 10B-parameter model?"
    options: ["About 200 billion", "About 10 billion", "About 10 trillion"]
    answer: 0
    explain: "≈ 20 tokens per parameter. (Many current models train well past this, trading extra training compute for cheaper inference.)"

template: |
  def block(x):                                   # x: one row per token
      x = x + [[attention(layer_norm(x))]]          # mix information across tokens
      x = x + [[mlp(layer_norm(x))]]                # process each token on its own
      return x

  def transformer(token_ids, layers):
      x = embed[token_ids] + position[: len(token_ids)]
      for _ in range([[layers]]):
          x = block(x)
      return layer_norm(x) @ [[embed.T]]            # a score for every possible next token

  def param_count(layers, d, vocab):
      return vocab * d + [[12 * d * d * layers||12 * layers * d * d]]

recall:
  - "A transformer is one block repeated: attention (mixes information across tokens) then an MLP (processes each token), each added back through a residual connection."
  - "Parameters per block ≈ 12d²: 4d² attention, 8d² MLP. Total ≈ 12 × layers × d² + vocab × d."
  - "GPT-2 small: 12 layers, d = 768 → 124M. GPT-2 XL: 48 × 1,600 → 1.5B. GPT-3: 96 × 12,288 → 175B."
  - "Width counts squared: double d, 4× the block parameters. Context length changes compute, not parameters."
  - "Residual connections and layer norm let gradients reach the bottom of very deep stacks."
  - "Training compute ≈ 6 × parameters × tokens; Chinchilla: about 20 tokens per parameter for a compute-optimal run."
  - "Capabilities like in-context learning emerge from simple parts at scale; induction heads are one circuit behind it."
  - "Claims of sudden 'emergent abilities' depend on the metric: check with continuous measures before believing a jump."

cards:
  - q: "What are the two halves of a transformer block, and what does each do?"
    a: "Attention mixes information between tokens; the MLP processes each token on its own. Each is added back to the residual stream."
  - q: "Parameters per block, and the split?"
    a: "≈ 12d²: attention 4d² (Q, K, V, output), MLP 8d² (d → 4d → d)."
  - q: "Total transformer parameters, roughly?"
    a: "12 × layers × d² + vocab × d."
  - q: "GPT-2 small, GPT-2 XL and GPT-3 configs and sizes?"
    a: "12 × 768 → 124M; 48 × 1,600 → 1.5B; 96 × 12,288 → 175B."
  - q: "What does doubling context length do to parameters and compute?"
    a: "Parameters: unchanged. Attention scores: 4×. KV cache memory: 2×."
  - q: "Training compute rule of thumb?"
    a: "FLOPs ≈ 6 × parameters × training tokens."
  - q: "Chinchilla's lesson?"
    a: "For a fixed compute budget, balance parameters and data, about 20 tokens per parameter; a 70B model on 1.4T tokens beat a 280B one."
  - q: "What are induction heads?"
    a: "An attention circuit that, after seeing '… A B … A', predicts B: a learned mechanism behind in-context copying."

labs:
  sizes:
    mode: params
    intro: "Every model here is the same block stacked up: about 4d² parameters of attention and 8d² of MLP per layer, plus a vocab × d embedding table. Predict each size, then see the breakdown."
    done: "One formula, 12 × layers × d², sized every model from 124 million to 175 billion parameters. The architecture barely changed; the width, depth and data did. And context length, which drives the cost of each request, doesn't appear in the parameter count at all."
    rounds:
      - q: "GPT-2 small: 12 layers, width 768, vocabulary 50,257. Roughly how many parameters?"
        configs: [{ name: GPT-2 small, layers: 12, d: 768, vocab: 50257 }]
        options: ["About 12 million", "About 124 million", "About 1.5 billion"]
        answer: 1
        explain: "38.6M of embeddings + 85M in the blocks ≈ 124M, matching the published figure (the remaining 1M is position embeddings and biases)."
      - q: "In GPT-2 small's blocks, which part holds most of the weights?"
        configs: [{ name: GPT-2 small, layers: 12, d: 768, vocab: 50257 }]
        options: ["The MLP: about two-thirds", "Attention: about two-thirds", "They're equal"]
        answer: 0
        explain: "56.6M in the MLPs against 28.3M in attention. Much of what a model 'knows' is thought to live in those MLP weights."
      - q: "Keep 12 layers but double the width to 1,536. The block parameters grow by…"
        configs: [{ name: GPT-2 small, layers: 12, d: 768, vocab: 50257 }, { name: double width, layers: 12, d: 1536, vocab: 50257 }]
        options: ["2×", "4×", "12×"]
        answer: 1
        explain: "85M → 340M: 4×, because every weight matrix is d × d or d × 4d. The embeddings only double."
      - q: "GPT-3: 96 layers, width 12,288, same vocabulary. Roughly how many parameters?"
        configs: [{ name: GPT-2 small, layers: 12, d: 768, vocab: 50257 }, { name: GPT-3, layers: 96, d: 12288, vocab: 50257 }]
        options: ["About 17 billion", "About 175 billion", "About 1.7 trillion"]
        answer: 1
        explain: "12 × 96 × 12,288² ≈ 174 billion, plus 0.6 billion of embeddings: the published 175B."
      - q: "GPT-2 small with a 4,096-token context instead of 1,024. How many more attention scores per head, per layer?"
        configs: [{ name: "1,024 context", layers: 12, d: 768, vocab: 50257, context: 1024 }, { name: "4,096 context", layers: 12, d: 768, vocab: 50257, context: 4096 }]
        options: ["4×", "16×", "The same"]
        answer: 1
        explain: "1.0M → 16.8M scores: 16×. The parameter count didn't move. Context length is a compute and memory cost, not a size."
---

# Transformers

<span class="lens-tag">emergence</span><span class="lens-tag">deconstructing-complexity</span><span class="lens-tag">leverage-points</span>

*Stage 2 · Representations · stop 4 of 4*

::: tip How this page works (about 20 minutes)
You will **guess** first, **size real models from one formula** before you see the architecture, **fill in** a transformer's skeleton, and finish by **writing down everything you remember**. Then 8 cards go into your [review deck](/review).
:::

## 0. Pretest

Answer before reading anything. Guessing wrong is fine: it makes the right answer stick harder when you meet it.

<Checkpoint id="pre1" />
<Checkpoint id="pre2" />
<Checkpoint id="pre3" />

## 1. Play: size the models

<LabPlay id="sizes" />

## 2. Reflect

<Checkpoint id="reflect" />

## 3. Look through the lenses

### 3a. Deconstructing complexity: one block, many times

Everything from Stage 2 meets here. [Tokens](./tokenization) become [embeddings](./embeddings), then pass through a stack of identical blocks:

```
tokens → embed + position
   ┌──────────────────────────────────────────┐
   │ x = x + attention(norm(x))   mix tokens  │ × L layers
   │ x = x + mlp(norm(x))         per token   │
   └──────────────────────────────────────────┘
   → norm → × embedding table → a score for every next token
```

<Checkpoint id="block" />
<Checkpoint id="residual" />

Count the weights and the whole model reduces to one formula:

```
attention   4 matrices of d × d          4d²
MLP         d → 4d → d                    8d²
per block                                12d²
model       12 × layers × d²  +  vocab × d
```

<Checkpoint id="formula" />

```python
def block(x):                                   # x: one row per token
    x = x + attention(layer_norm(x))          # mix information across tokens
    x = x + mlp(layer_norm(x))                # process each token on its own
    return x

def transformer(token_ids, layers):
    x = embed[token_ids] + position[: len(token_ids)]
    for _ in range(layers):
        x = block(x)
    return layer_norm(x) @ embed.T            # a score for every possible next token

def param_count(layers, d, vocab):
    return vocab * d + 12 * d * d * layers
```

This is a sketch: `attention`, `mlp` and `layer_norm` stand for the pieces above, and reusing `embed` for the output (weight tying) is what GPT-2 does. Now write it yourself. Scroll the code above out of view first.

<FillTemplate />

### 3b. Emergence: behaviour nobody wrote

Nothing in the formula mentions grammar, facts, translation or arithmetic. The block is simple; the training goal is only "predict the next token". Yet large transformers do things no line of code describes, the systems-thinking idea of **emergence**: behaviour of the whole that isn't in any part.

<Checkpoint id="induction" />
<Checkpoint id="caution" />

### 3c. Leverage points: what actually moved the needle

Since 2017 the block has changed in details (normalisation placement, positional encodings, MLP variants) but not in shape. The large gains came from scale, and from balancing it:

```
training compute ≈ 6 × parameters × tokens          (Kaplan et al., 2020)
compute-optimal  ≈ 20 tokens per parameter          (Hoffmann et al., 2022)
```

<Checkpoint id="chinchilla" />

## 4. Memory hooks

::: info The story
**An assembly line of identical workstations.** At each station, workers first talk to each other (attention), then each refines their own part (MLP), and add their change to the product moving down the line (residual). A 96-station line builds things a 12-station line can't.
:::

::: info The picture
**A tall stack of identical bricks** labelled "12d²", with a wide flat slab at the bottom (the embedding table).
:::

::: info The rhyme
**Twelve d squared for every layer; talk, then think, then pass it on.**
:::

::: info The numbers
**12d²** per block (4 attention, 8 MLP). **124M** (12 × 768), **1.5B** (48 × 1,600), **175B** (96 × 12,288). **6 × N × D** FLOPs. **20** tokens per parameter.
:::

## 5. Spot it: reason about a transformer

<Checkpoint id="d1" />
<Checkpoint id="d2" />
<Checkpoint id="d3" />
<Checkpoint id="d4" />
<Checkpoint id="d5" />

**The tells:**

- "How big is it?" → 12 × layers × d² + vocab × d.
- "How expensive to train?" → 6 × parameters × tokens.
- "Why is long context expensive?" → n² attention and the KV cache, not parameters.
- "It suddenly can do X" → emergence, but check the metric.

## 6. Concept in one sentence

> **A transformer stacks one block, attention to mix information across tokens and an MLP to process each token, joined by residual connections, so its size is about 12 × layers × width² and its abilities emerge from scaling that simple block with enough data.**

## 7. Free recall

Write everything you remember about transformers, then compare with the key points.

<FreeRecall />

## 8. Lock it in

<ReviewDeck />

## Experiment (≤ 24 hours)

1. Install `transformers` and load `GPT2LMHeadModel.from_pretrained("gpt2")`.
2. **Write your prediction first:** the total parameter count, and the count inside `model.transformer.h[0].mlp` and `model.transformer.h[0].attn`.
3. Count with `sum(p.numel() for p in module.parameters())` and compare with 12d², 8d² and 4d² for d = 768. Where do the small differences come from?

## Stage 2 complete

That is the end of **Representations**: text becomes tokens, tokens become vectors, attention mixes them, and stacked blocks turn them into predictions. Do the Stage 2 mastery check on the [road map](./#stage-2) before moving on.

---

[Road map](./) · Related: [Attention](./attention) · [Tokenization](./tokenization) · [Backpropagation](./backpropagation) · lens page [Emergence](/lenses/systems/emergence)
