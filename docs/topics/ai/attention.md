---
title: Attention
summary: Each token asks a question, every token offers a key, and the answer is a weighted blend of values. A soft dictionary lookup, done for every pair of tokens.
lenses: [first-principles, pattern-recognition, bottlenecks]
order: 203
stage: 2

checkpoints:
  pre1:
    kind: pretest
    q: "In 'The cat sat on the mat because it was tired', how does a model work out what 'it' refers to?"
    options: ["'it' scores every other word for relevance and blends in the most relevant ones", "It looks only at the word just before", "Grammar rules written by programmers"]
    answer: 0
    explain: "That's attention: a relevance score for every pair of tokens, turned into weights."
  pre2:
    kind: pretest
    q: "Doubling a prompt from 4,000 to 8,000 tokens multiplies the attention work by about…"
    options: ["4", "2", "1: it doesn't change"]
    answer: 0
    explain: "Every token scores every token: n² pairs. Twice the tokens, four times the pairs."
  pre3:
    kind: pretest
    q: "Attention by itself: does it know the order of the words?"
    options: ["No: shuffle the words and each gets the same weights; position has to be added separately", "Yes, order is built in", "Only for the first word"]
    answer: 0
    explain: "Scores depend only on the vectors. Transformers add positional information to each token (learned positions, sine waves, or rotary encodings like RoPE)."
  reflect:
    q: "In the game, why did 'it' attend mostly to 'cat'?"
    options:
      - "Its query pointed the way cat's key pointed, so their dot product, and weight, was largest"
      - "Because cat was the nearest word"
      - "Nouns always get the most weight"
    answer: 0
    explain: "Relevance is a dot product between a query and each key. The model learns what to put in queries and keys during training."
  qkv:
    q: "Each token is turned into three vectors. Which description fits?"
    options:
      - "Query: what I'm looking for. Key: what I contain, to be matched. Value: what I pass on if matched"
      - "Three copies for redundancy"
      - "Past, present and future"
    answer: 0
    explain: "Q, K and V are three learned linear projections of the same token vector (Vaswani et al., 2017, 'Attention Is All You Need')."
  softmax:
    kind: predict
    q: "Scores [2, 0, 0]. After softmax, what is the first weight? (2 decimals)"
    accept: ["0.79", ".79", "0.787"]
    explain: "e² ÷ (e² + 1 + 1) = 7.39 ÷ 9.39 ≈ 0.79. Softmax turns any scores into positive weights that sum to 1."
  sqrt:
    q: "Why divide the scores by √d?"
    options:
      - "Dot products of d-dimensional vectors grow with d; without scaling, softmax puts nearly all weight on one token and gradients vanish"
      - "To save memory"
      - "To make weights sum to 1"
    answer: 0
    explain: "Round 3 of the game showed it: scores ×10 sent the weight on cat to 1.00. Scaling keeps softmax in its useful range."
  lookup:
    q: "How is attention like a hash map lookup, and how is it different?"
    options:
      - "Both match a query against keys to fetch values; attention returns a blend of all values, weighted by how well each key matches"
      - "It's identical to a hash map"
      - "There's no similarity"
    answer: 0
    explain: "A hash map returns the one exact match. Attention is a soft, differentiable lookup, so it can be trained by gradient descent."
  heads:
    q: "GPT-2 small uses 12 attention heads of 64 dimensions each instead of one of 768. Why?"
    options:
      - "Each head can attend to a different kind of relation (who did it, which noun, what came before) at the same time"
      - "Twelve heads are cheaper than one"
      - "To use 12 different vocabularies"
    answer: 0
    explain: "Multi-head attention runs several lookups in parallel and concatenates them. Same total width, more kinds of question."
  quad:
    q: "A 128,000-token context: how many attention scores per head, per layer?"
    options: ["About 16 billion", "About 128,000", "About 16 million"]
    answer: 0
    explain: "128,000² ≈ 1.6 × 10¹⁰. That n² is why long context is expensive, and why tricks like FlashAttention (computing it in tiles without storing the full matrix) matter."
  d1:
    kind: drill
    q: "Context grows from 8,000 to 32,000 tokens. The attention score matrix grows by how many times?"
    accept: ["16", "16x", "16×"]
    explain: "4× the tokens, 4² = 16× the pairs."
  d2:
    kind: drill
    q: "In a model that generates text left to right, can token 5 attend to token 7?"
    options: ["No: a causal mask hides later tokens", "Yes, always", "Only in the last layer"]
    answer: 0
    explain: "Otherwise training would let it peek at the answer. The mask sets later scores to −∞ before softmax."
  d3:
    kind: drill
    q: "Two keys get exactly the same score. How does softmax split their weight?"
    options: ["Equally", "All to the first", "All to the second"]
    answer: 0
    explain: "Equal scores, equal exponentials, equal weights."
  d4:
    kind: drill
    q: "Generating token 1,001, the model reuses keys and values computed for tokens 1–1,000 instead of recomputing them. What's this called?"
    options: ["The KV cache", "Weight tying", "Tokenization"]
    answer: 0
    explain: "The KV cache makes each new token cost one row of attention, at the price of memory that grows with context length."
  d5:
    kind: drill
    q: "All scores are multiplied by 0.01 before softmax. The weights become…"
    options: ["Almost equal across tokens", "All on the top token", "Unchanged"]
    answer: 0
    explain: "Tiny scores make every exponential ≈ 1: attention blurs into a plain average."

template: |
  import numpy as np

  def attention(Q, K, V):              # one row per token
      d = Q.shape[-1]
      scores = [[Q @ K.T]] / np.sqrt(d)
      weights = np.exp(scores - scores.max(axis=-1, keepdims=True))
      weights = weights / [[weights.sum(axis=-1, keepdims=True)]]
      return [[weights @ V]]

recall:
  - "Each token makes a query, a key and a value: three learned projections of its vector."
  - "Score = query · key ÷ √d; softmax turns scores into positive weights that sum to 1."
  - "Output = weighted sum of values: a soft dictionary lookup, differentiable so it can be trained."
  - "Dividing by √d stops large dot products from making softmax pick one token and kill the gradients."
  - "Multi-head: several smaller lookups in parallel, each free to track a different relation."
  - "Attention ignores order; positional information is added to the tokens."
  - "Causal mask: in generation, each token only sees earlier tokens."
  - "Cost grows with n²: double the context, four times the scores; the KV cache avoids recomputing past keys and values."

cards:
  - q: "Attention formula?"
    a: "softmax(Q·Kᵀ ÷ √d) · V: scores from queries and keys, weights by softmax, output a weighted sum of values."
  - q: "Query, key and value in one line each?"
    a: "Query: what this token looks for. Key: what each token offers to be matched. Value: what each token passes on."
  - q: "Why divide by √d?"
    a: "Dot products grow with dimension; unscaled, softmax saturates onto one token and gradients vanish."
  - q: "How does attention compare with a hash map?"
    a: "Both match a query against keys to fetch values; attention returns a weighted blend of all values, so it's differentiable."
  - q: "Why multiple heads?"
    a: "Several lookups in parallel, each able to attend to a different relation."
  - q: "Does attention know word order?"
    a: "No. Positional information (learned, sinusoidal or rotary) is added to the tokens."
  - q: "What does the causal mask do?"
    a: "Blocks each token from attending to later tokens, so generation can't peek ahead."
  - q: "How does attention cost scale with context length n?"
    a: "As n²: 4× the tokens means 16× the scores. The KV cache saves recomputing past keys and values."

labs:
  attn:
    mode: attention
    d: 2
    tokens:
      - { label: the, k: [0, 0.2], v: [0, 0] }
      - { label: cat, k: [1, 1], v: [1, 0] }
      - { label: sat, k: [1, -1], v: [0, 1] }
      - { label: mat, k: [0.5, 0.8], v: [0.3, 0.1] }
    intro: "Four earlier words, each with a key (what it offers) and a value (what it passes on). The word 'it' sends a query. Each round, predict how its attention is spread, then see the scores and weights."
    done: "Attention is a dot product, a softmax and a weighted average, nothing more. What makes it powerful is that training learns the queries, keys and values, in dozens of heads and layers at once."
    rounds:
      - q: "Which word does 'it' give the most weight?"
        query: it
        qv: [2, 1.5]
        options: [the, cat, sat, mat]
        answer: 1
        explain: "cat's key (1, 1) lines up best with the query (2, 1.5): score 2.47, weight 0.62. mat comes second at 0.25. The output (0.69, 0.10) is mostly cat's value."
      - q: "What do the four weights add up to?"
        query: it
        qv: [2, 1.5]
        options: ["1", "It depends on the query", "4"]
        answer: 0
        explain: "Softmax always gives weights that sum to 1, so the output is a weighted average of the values, never larger than them."
      - q: "Now the scores are 10× larger, which is what happens with long vectors if you don't divide by √d. The weights become…"
        query: it
        qv: [2, 1.5]
        scale: 10
        options: ["Almost all on cat", "More even across the words", "Unchanged"]
        answer: 0
        explain: "Weight on cat: 1.00, everything else ≈ 0. Softmax saturates: attention turns into a hard pick, and the gradients to the other words vanish."
      - q: "Shuffle the sentence: 'mat sat cat the'. Do the weights for 'it' change?"
        query: it
        qv: [2, 1.5]
        reverse: true
        options: ["No: attention on its own ignores word order", "Yes: the nearest word gets more", "Yes: the first word gets more"]
        answer: 0
        explain: "Same weights, just listed in a different order. That's why transformers add positional information to every token before attention."
---

# Attention

<span class="lens-tag">first-principles</span><span class="lens-tag">pattern-recognition</span><span class="lens-tag">bottlenecks</span>

*Stage 2 · Representations · stop 3 of 4*

::: tip How this page works (about 20 minutes)
You will **guess** first, **work out where a word's attention goes** before you see the formula, **fill in** attention in NumPy, and finish by **writing down everything you remember**. Then 8 cards go into your [review deck](/review).
:::

## 0. Pretest

Answer before reading anything. Guessing wrong is fine: it makes the right answer stick harder when you meet it.

<Checkpoint id="pre1" />
<Checkpoint id="pre2" />
<Checkpoint id="pre3" />

## 1. Play: where does "it" look?

<LabPlay id="attn" />

## 2. Reflect

<Checkpoint id="reflect" />

## 3. Look through the lenses

### 3a. First principles: three projections, one dot product

After [embedding](./embeddings), each token is a vector, but a word's meaning depends on its neighbours. Attention lets every token pull in information from the others. Each token's vector is projected three ways:

```
query  q = x · W_Q     what am I looking for?
key    k = x · W_K     what do I offer?
value  v = x · W_V     what do I pass on?

score(i, j) = q_i · k_j ÷ √d
weights_i   = softmax(scores of row i)        positive, sum to 1
output_i    = Σ_j weights_ij · v_j
```

<Checkpoint id="qkv" />
<Checkpoint id="softmax" />
<Checkpoint id="sqrt" />

```python
import numpy as np

def attention(Q, K, V):              # one row per token
    d = Q.shape[-1]
    scores = Q @ K.T / np.sqrt(d)
    weights = np.exp(scores - scores.max(axis=-1, keepdims=True))
    weights = weights / weights.sum(axis=-1, keepdims=True)
    return weights @ V
```

Subtracting the row maximum before `exp` doesn't change softmax but avoids overflow. Now write it yourself. Scroll the code above out of view first.

<FillTemplate />

### 3b. Pattern recognition: a soft dictionary

You've met this shape before: a [hash map](/topics/dsa/hash-maps) matches a key and returns its value. Attention matches a query against **every** key and returns a blend of values, weighted by how well each matched. Because it's a blend rather than a pick, it has a gradient, so training can learn what to put in queries and keys.

<Checkpoint id="lookup" />
<Checkpoint id="heads" />

### 3c. Bottlenecks: every pair, every layer

Each head in each layer scores every token against every token. That's the n² at the heart of long-context cost:

```
context n      scores per head per layer
1,024          ≈ 1 million
8,192          ≈ 67 million
128,000        ≈ 16 billion
```

<Checkpoint id="quad" />

When generating, the model adds one token at a time. Keys and values for earlier tokens don't change, so they're cached (the KV cache): each new token costs one new row of scores, but the cache's memory grows with the context.

## 4. Memory hooks

::: info The story
**A question shouted across a room.** "Who here is an animal?" Everyone holds up a sign (key); the better the match, the louder they answer (weight); you hear a mix of their messages (values), dominated by the best matches.
:::

::: info The picture
**A row of bars under each word**: one tall bar on "cat", a medium one on "mat", tiny ones on the rest, always adding up to one.
:::

::: info The rhyme
**Query meets key, softmax sets the share; the values get blended by how well they compare.**
:::

::: info The numbers
cat **0.62**, mat **0.25**. Scores ×10 → cat **1.00**. Softmax of [2, 0, 0] → **0.79**. 2× context → **4×** scores.
:::

## 5. Spot it: how does attention behave?

<Checkpoint id="d1" />
<Checkpoint id="d2" />
<Checkpoint id="d3" />
<Checkpoint id="d4" />
<Checkpoint id="d5" />

**The tells:**

- "How does a word use its context?" → attention weights over earlier tokens.
- Cost or memory exploding with prompt length → the n² scores and the KV cache.
- Word order mattering → positional encodings, not attention itself.

## 6. Concept in one sentence

> **Attention lets every token score every earlier token by query–key dot products, turn the scores into weights with softmax, and take the weighted average of their values: a trainable soft lookup whose cost grows with the square of the context.**

## 7. Free recall

Write everything you remember about attention, then compare with the key points.

<FreeRecall />

## 8. Lock it in

<ReviewDeck />

## Experiment (≤ 24 hours)

1. Copy `attention` above. Make Q, K and V random with `np.random.randn(6, d)` for d = 4, 64 and 1,024.
2. **Write your prediction first:** as d grows, without the `/ np.sqrt(d)`, does the biggest weight in each row move towards 1, towards 1/6, or stay the same? And with it?
3. Run both versions for each d and print the largest weight per row.

---

[Road map](./) · Related: [Tokenization](./tokenization) · [Embeddings & Similarity Search](./embeddings) · [Transformers](./transformers) · lens page [First principles](/lenses/analytical/first-principles)
