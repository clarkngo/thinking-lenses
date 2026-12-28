---
title: Context Windows
summary: An LLM has no memory between calls, only the tokens you send. The context window caps them, and every token in it costs compute, memory and money.
lenses: [bottlenecks, stocks-and-flows, framing-the-problem]
order: 303
stage: 3

checkpoints:
  pre1:
    kind: pretest
    q: "A chat assistant 'remembers' what you said 10 messages ago. How?"
    options: ["The app resends the whole conversation with every message", "The model updates its weights as you chat", "It stores a summary inside the model"]
    answer: 0
    explain: "The model is stateless. Every request carries the full history (or as much of it as fits)."
  pre2:
    kind: pretest
    q: "A model has a 128,000-token window. Roughly how many pages of text is that?"
    options: ["About 190 pages", "About 20 pages", "About 2,000 pages"]
    answer: 0
    explain: "128,000 tokens × ¾ ≈ 96,000 words; at ~500 words a page, about 190 pages."
  pre3:
    kind: pretest
    q: "In a long prompt, where is a model most likely to overlook a key fact?"
    options: ["In the middle", "At the very start", "At the very end"]
    answer: 0
    explain: "'Lost in the middle' (Liu et al., 2023): retrieval accuracy was highest for facts near the start or end of long contexts and dipped in the middle. Newer models do better, but test yours."
  reflect:
    q: "In the game, what did the long chat lose when it hit the limit?"
    options:
      - "Most of the first turn, where the user set the rules, because the oldest unpinned part is cut first"
      - "The system prompt"
      - "Nothing: the model compresses old turns"
    answer: 0
    explain: "Whatever the app drops, the model never saw. Instructions given early in a long chat are the first to go, unless they live in the pinned system prompt."
  window:
    q: "What counts against the context window?"
    options: ["System prompt, every message in the history, documents, tool results, and the answer being generated", "Only your latest message", "Only the documents"]
    answer: 0
    explain: "Input and output share it. A 128k window with 120k of input leaves at most 8k for the answer."
  quadratic:
    kind: predict
    q: "A 20-turn chat, each turn adding 500 tokens, with the whole history resent every turn. Total input tokens billed? (whole number)"
    accept: ["105000", "105,000", "105 000"]
    explain: "Turn k sends 500k tokens: 500 × (1 + 2 + … + 20) = 500 × 210 = 105,000, though the chat is only 10,000 tokens long. The history is a stock; you pay for it again on every flow. Prompt caching and summarising old turns cut this."
  kvstock:
    q: "During one long generation, what grows in GPU memory with every token?"
    options: ["The KV cache: the keys and values of every earlier token, in every layer", "The weights", "The vocabulary"]
    answer: 0
    explain: "Weights are fixed; the KV cache is a stock that grows by one token's worth (0.5 MB in the game's model) per step. It limits how many conversations a GPU can serve at once."
  gqa:
    q: "How does grouped-query attention (GQA) shrink the KV cache?"
    options: ["Several query heads share one key/value head, so fewer keys and values are stored", "It deletes old tokens", "It compresses the weights"]
    answer: 0
    explain: "Ainslie et al. (2023). With 32 query heads sharing 8 KV heads the cache is 4× smaller, with little quality loss. Most recent open models use it."
  bigger:
    q: "Your document is 500,000 tokens; the window is 128,000. What's the usual fix?"
    options:
      - "Split it into chunks, retrieve only the relevant ones for each question (RAG), or summarise in stages"
      - "Send it anyway; the model will skim"
      - "Raise the temperature"
    answer: 0
    explain: "Retrieval-augmented generation is Stage 4. Even when everything fits, sending only what's relevant is cheaper, faster and often more accurate."
  frame:
    q: "A long-running agent starts ignoring its original goal after an hour. Which framing fits?"
    options:
      - "Its goal scrolled out of, or got buried in, the context: keep it pinned and keep the context small"
      - "The model got tired"
      - "The weights drifted"
    answer: 0
    explain: "The model only knows what's in the window right now. Context is a budget to manage, not a memory."
  d1:
    kind: drill
    q: "A chatbot forgets a rule the user gave at the start of a long conversation."
    options: ["Truncated or buried context", "Sampling temperature", "Tokenization", "Too few parameters"]
    answer: 0
    explain: "Early turns are cut first or lost in the middle. Pin rules in the system prompt."
  d2:
    kind: drill
    q: "Costs for a support bot grow much faster than the number of messages."
    options: ["The whole history is resent each turn", "Tokenization", "Temperature", "The model is getting bigger"]
    answer: 0
    explain: "Billed tokens grow with the square of the conversation length."
  d3:
    kind: drill
    q: "A server can hold 40 short chats in GPU memory but only 3 very long ones."
    options: ["KV cache memory grows with context length", "The weights grow", "Tokenization", "Temperature"]
    answer: 0
    explain: "Each conversation keeps its own KV cache; long ones take most of the memory."
  d4:
    kind: drill
    q: "A model given 50 retrieved passages answers worse than with the best 5."
    options: ["Relevant facts buried among distractors", "Too few tokens", "Temperature too low", "Tokenization"]
    answer: 0
    explain: "More context isn't free: distractors and lost-in-the-middle effects hurt."
  d5:
    kind: drill
    q: "You set max_tokens to 4,000 but the answer stops after 1,500 tokens, mid-sentence."
    options: ["The input left only 1,500 tokens of the window for output", "Temperature", "Tokenization", "The model got bored"]
    answer: 0
    explain: "Input and output share the window."

template: |
  def fit_to_window(parts, limit):
      # parts: oldest first, each {"tokens": n, "pin": bool}
      over = sum(p["tokens"] for p in parts) - [[limit]]
      kept = []
      for p in parts:
          n = p["tokens"]
          if over > 0 and not [[p["pin"] ]]:
              cut = min(over, n)
              n -= cut
              over -= [[cut]]
          kept.append(n)
      return kept

  def kv_cache_bytes(tokens, layers, d, bytes_per=2):
      return [[2 * layers * d * bytes_per * tokens||2 * tokens * layers * d * bytes_per]]

recall:
  - "The model is stateless: every request sends the whole context, and the window caps how many tokens that can be."
  - "Input and output share the window: system prompt, history, documents, tool results and the answer."
  - "Apps cut the oldest unpinned content first, so early instructions are the first to go; pin rules in the system prompt."
  - "Facts in the middle of long contexts are easier to miss ('lost in the middle')."
  - "Resending history makes billed tokens grow with the square of conversation length: 20 turns × 500 → 105,000."
  - "The KV cache stores keys and values for every token in every layer: about 0.5 MB per token for a 7B-class model at 16-bit, 64 GB at 128k."
  - "Grouped-query attention shares KV heads to shrink the cache (8 of 32 → 4× smaller)."
  - "When it doesn't fit or isn't relevant: retrieve, chunk or summarise instead of stuffing."

cards:
  - q: "How does a chat model 'remember' earlier messages?"
    a: "It doesn't: the app resends the conversation with every request."
  - q: "What shares the context window?"
    a: "System prompt, history, documents, tool results and the generated answer."
  - q: "What gets lost first in a long chat?"
    a: "The oldest unpinned turns: often the user's early instructions."
  - q: "What is 'lost in the middle'?"
    a: "Models are more likely to miss facts placed in the middle of a long context than at its start or end."
  - q: "Total input tokens for 20 turns of 500 tokens, resending history?"
    a: "500 × 210 = 105,000: quadratic in conversation length."
  - q: "KV cache size formula?"
    a: "2 × layers × d × bytes × tokens (× KV share with GQA). 7B-class at fp16: 0.5 MB per token, 64 GB at 128k."
  - q: "What does grouped-query attention do?"
    a: "Lets several query heads share one key/value head, shrinking the KV cache (e.g. 4×)."
  - q: "128,000 tokens is roughly how much text?"
    a: "About 96,000 words, or 190 pages."

labs:
  ctx:
    mode: window
    intro: "Two budgets: what fits in the window, and what the KV cache costs in GPU memory. Predict each, then see."
    done: "The window is a hard cap on what the model can see, and every token inside it costs memory on the GPU and money on your bill. Deciding what goes in the context is one of the main design decisions when you build with LLMs."
    rounds:
      - q: "A long chat needs 8,000 tokens; the window is 6,000. The system prompt, the new question and room for the answer are pinned. What gets cut?"
        limit: 6000
        parts:
          - { label: system prompt, tokens: 400, pin: true }
          - { label: "turn 1: user sets the rules", tokens: 2500 }
          - { label: "turn 2", tokens: 2000 }
          - { label: "turn 3", tokens: 1800 }
          - { label: new question, tokens: 300, pin: true }
          - { label: room for the answer, tokens: 1000, pin: true }
        options: ["Most of turn 1", "The system prompt", "Turn 3"]
        answer: 0
        explain: "2,000 tokens over, cut oldest first: turn 1 keeps only its last 500 tokens. If the rules were at its start, the model never sees them."
      - q: "A 200-page PDF (about 133,000 tokens) and a question, in a 128,000-token window. What happens?"
        limit: 128000
        parts:
          - { label: system prompt, tokens: 500, pin: true }
          - { label: "the PDF, 200 pages", tokens: 133000 }
          - { label: question, tokens: 100, pin: true }
          - { label: room for the answer, tokens: 4000, pin: true }
        options: ["About 14 pages are cut", "It fits", "The question is cut"]
        answer: 0
        explain: "137,600 needed, 9,600 over: about 14 of the 200 pages (at about 665 tokens a page) never reach the model. Better: retrieve the relevant pages (RAG, Stage 4)."
      - q: "A 7B-class model: 32 layers, width 4,096, 16-bit numbers. How big is the KV cache for one 128,000-token conversation?"
        kv: { layers: 32, d: 4096, bytes: 2 }
        lengths: [4096, 32768, 131072]
        options: ["About 64 GB", "About 64 MB", "About 640 GB"]
        answer: 0
        explain: "0.5 MB per token × 131,072 tokens = 64 GB: more than the model's own 14 GB of weights, and most of an 80 GB GPU, for a single conversation."
      - q: "Same model with grouped-query attention: 32 query heads share 8 key/value heads. The 128k cache becomes…"
        kv: { layers: 32, d: 4096, bytes: 2, share: 0.25 }
        lengths: [4096, 32768, 131072]
        options: ["16 GB", "64 GB", "2 GB"]
        answer: 0
        explain: "A quarter of the keys and values: 128 KB per token, 16 GB at 128k. That's why most recent models use GQA."
---

# Context Windows

<span class="lens-tag">bottlenecks</span><span class="lens-tag">stocks-and-flows</span><span class="lens-tag">framing-the-problem</span>

*Stage 3 · Large Language Models · stop 3 of 4*

::: tip How this page works (about 20 minutes)
You will **guess** first, **fit requests into a window and size the KV cache** before you see the rules, **fill in** a truncation function, and finish by **writing down everything you remember**. Then 8 cards go into your [review deck](/review).
:::

## 0. Pretest

Answer before reading anything. Guessing wrong is fine: it makes the right answer stick harder when you meet it.

<Checkpoint id="pre1" />
<Checkpoint id="pre2" />
<Checkpoint id="pre3" />

## 1. Play: what fits, and what it costs

<LabPlay id="ctx" />

## 2. Reflect

<Checkpoint id="reflect" />

## 3. Look through the lenses

### 3a. Bottlenecks: one window, shared by everything

The model only ever sees one sequence of tokens. Everything you want it to use has to be in that sequence, together with the answer it writes:

```
┌──────────────────────────── context window (e.g. 128,000 tokens) ───────────────────────────┐
│ system prompt │ conversation history │ documents / tool results │ question │ answer → → → │
└─────────────────────────────────────────────────────────────────────────────────────────────┘
```

<Checkpoint id="window" />

When it overflows, something has to go. A common rule is to keep pinned parts and cut the oldest:

```python
def fit_to_window(parts, limit):
    # parts: oldest first, each {"tokens": n, "pin": bool}
    over = sum(p["tokens"] for p in parts) - limit
    kept = []
    for p in parts:
        n = p["tokens"]
        if over > 0 and not p["pin"]:
            cut = min(over, n)
            n -= cut
            over -= cut
        kept.append(n)
    return kept

def kv_cache_bytes(tokens, layers, d, bytes_per=2):
    return 2 * layers * d * bytes_per * tokens
```

Now write it yourself. Scroll the code above out of view first.

<FillTemplate />

### 3b. Stocks and flows: history you pay for again and again

Two stocks grow as a conversation goes on. The **history** is resent on every turn, so you pay for it again each time. The **KV cache** sits in GPU memory while the answer is generated.

<Checkpoint id="quadratic" />
<Checkpoint id="kvstock" />
<Checkpoint id="gqa" />

(The n² cost of attention itself is on the [Attention](./attention) stop.)

### 3c. Framing the problem: context is a budget, not a memory

"The model forgot" is the wrong frame: it never had a memory. The right one is "what was in the window when it answered?" That leads straight to the fixes: pin what matters, drop what doesn't, retrieve instead of stuffing.

<Checkpoint id="bigger" />
<Checkpoint id="frame" />

## 4. Memory hooks

::: info The story
**A whiteboard in a meeting with no minutes.** Everything the group knows has to be on the board. When it fills up, someone erases the oldest corner, and whatever was written there is gone.
:::

::: info The picture
**A conveyor belt of tokens entering a fixed-size box**: new tokens push in on the right, old ones drop out on the left, except the pinned card at the front.
:::

::: info The rhyme
**If it's not in the window, the model can't know; pin what must stay, and let the rest go.**
:::

::: info The numbers
128k ≈ **190 pages**. 20 turns × 500 → **105,000** billed. KV cache **0.5 MB/token**, **64 GB** at 128k, **16 GB** with GQA.
:::

## 5. Spot it: is it the window?

<Checkpoint id="d1" />
<Checkpoint id="d2" />
<Checkpoint id="d3" />
<Checkpoint id="d4" />
<Checkpoint id="d5" />

**The tells:**

- "It forgot" or "it ignored the document" → check what was actually in the window, and where.
- Costs or latency climbing within a conversation → resent history.
- GPU memory limiting concurrent users → KV cache.
- Answers cut off early → input left too little room for output.

## 6. Concept in one sentence

> **A model sees only the tokens in its context window, which input and output share, so long conversations and documents get cut or buried, and every token in the window costs memory (the KV cache) and money on every request.**

## 7. Free recall

Write everything you remember about context windows, then compare with the key points.

<FreeRecall />

## 8. Lock it in

<ReviewDeck />

## Experiment (≤ 24 hours)

1. Take a long article (5,000+ words). Insert one odd sentence ("The office cat is named Turing.") at the start, then the middle, then the end.
2. **Write your prediction first:** in which position will the model most often fail to answer "What is the office cat called?" when the article fills most of its window?
3. Ask each version 5 times and count correct answers per position.

---

[Road map](./) · Related: [Attention](./attention) · [Sampling & Temperature](./sampling) · [Fine-tuning & RLHF](./fine-tuning) · lens page [Bottlenecks](/lenses/systems/bottlenecks)
