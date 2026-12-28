---
title: Inference Cost & Latency
summary: Every request is paid per token and waits per output token. Long prompts drive cost, long answers drive latency, and most traffic doesn't need the biggest model.
lenses: [bottlenecks, pareto, leverage-points]
order: 501
stage: 5

checkpoints:
  pre1:
    kind: pretest
    q: "An LLM API charges $3 per million input tokens and $15 per million output tokens. A request sends 2,000 tokens and gets 300 back. Which part costs more?"
    options: ["The input: $0.0060 against $0.0045", "The output: it's 5× the price", "They're equal"]
    answer: 0
    explain: "Output tokens cost more each, but there are far fewer of them. Long system prompts, histories and retrieved documents usually dominate the bill."
  pre2:
    kind: pretest
    q: "What mostly decides how long a user waits for a full answer?"
    options: ["How many tokens the answer has: they're generated one at a time", "How long the prompt is", "The temperature"]
    answer: 0
    explain: "The prompt is processed in parallel; output tokens are generated one forward pass at a time (Next-Token Prediction)."
  pre3:
    kind: pretest
    q: "Does every request need your largest, most expensive model?"
    options: ["Usually not: route the easy majority to a smaller model and keep the large one for hard cases", "Yes, always", "Only at night"]
    answer: 0
    explain: "Model routing and cascades: try cheap first, escalate when needed. Often a 5–10× saving."
  reflect:
    q: "Which single change cut the bill the most in the game?"
    options:
      - "Routing 80% of traffic to a small model: $31,500 → $8,400 a month"
      - "Prompt caching"
      - "Shorter answers"
    answer: 0
    explain: "Caching nearly halved the bill (a big win for almost no effort), but routing changed the price of most requests by 12×. Do both and it falls to about $4,500."
  formula:
    q: "What's the cost of one request?"
    options:
      - "input tokens × input price + output tokens × output price (cached input at its own, lower price)"
      - "A flat fee per request"
      - "Output tokens only"
    answer: 0
    explain: "Multiply by requests per day and 30 days for the monthly bill. Do this on a napkin before building."
  month:
    kind: predict
    q: "50,000 requests a day at $0.004 each. Monthly cost in dollars (30 days)?"
    accept: ["6000", "6,000", "$6000", "$6,000"]
    explain: "50,000 × 0.004 = $200 a day × 30 = $6,000."
  latency:
    q: "Time to answer ≈ time to first token + output tokens ÷ tokens per second. At 50 tokens/s and 0.5 s to the first token, a 1,000-token answer takes…"
    options: ["About 20 s", "About 2 s", "About 1 minute"]
    answer: 0
    explain: "0.5 + 1,000 ÷ 50 = 20.5 s. Streaming shows tokens as they're made, so users see text after 0.5 s even though the answer takes 20."
  caching:
    q: "Why does prompt caching help so much for chatbots and RAG apps?"
    options:
      - "The long, fixed part of the prompt (instructions, examples, tools) repeats on every call; cached tokens are billed at a fraction and processed faster"
      - "It caches the answers"
      - "It shortens the output"
    answer: 0
    explain: "Put the fixed parts first and the variable parts last so the shared prefix is as long as possible."
  pareto:
    q: "80% of support questions are simple ('where's my order?'). What's the leverage point?"
    options:
      - "Send them to a small model (or no model: a database lookup), and reserve the large model for the 20% that need it"
      - "Make the large model faster"
      - "Shorten all answers"
    answer: 0
    explain: "Pareto: most of the cost sits in traffic that doesn't need the most capable model. Check with your evaluation set that the small model holds up on that slice."
  batch:
    q: "Overnight you need to label 2 million documents; nobody waits for any single answer. What lowers the cost?"
    options: ["A batch API (often about half price) and a small model, since latency doesn't matter", "Streaming", "A larger model"]
    answer: 0
    explain: "Batch jobs trade latency for price. Match the setup to whether a person is waiting."
  d1:
    kind: drill
    q: "Your RAG app's bill doubled after you raised top-k from 5 to 10 chunks."
    options: ["Input tokens: more retrieved text on every call", "Output tokens", "Temperature", "Tokenization"]
    answer: 0
    explain: "Each chunk is paid on every request. Rerank and send fewer."
  d2:
    kind: drill
    q: "Users complain answers take 30 seconds to appear."
    options: ["Stream the output and shorten answers", "Shorten the prompt", "Raise temperature", "Use a bigger model"]
    answer: 0
    explain: "Wait time is mostly output length ÷ speed; streaming shows the first words in under a second."
  d3:
    kind: drill
    q: "A 3,000-token system prompt is identical on every call."
    options: ["Prompt caching (fixed prefix first)", "Fine-tune now", "Raise max tokens", "Batch API"]
    answer: 0
    explain: "Cheapest fix, no quality risk. Fine-tuning to drop the prompt is a larger later step."
  d4:
    kind: drill
    q: "A cheap model handles 90% of requests well but fails on long legal questions."
    options: ["Route: send the legal ones to the larger model", "Use the large model for everything", "Drop the legal questions", "Raise temperature"]
    answer: 0
    explain: "A classifier or simple rules pick the route; measure both slices."
  d5:
    kind: drill
    q: "Generating 20 product descriptions per minute vs 20,000 overnight: which can use the batch API?"
    options: ["The overnight job", "The per-minute job", "Both", "Neither"]
    answer: 0
    explain: "Batch suits work where no one is waiting."

template: |
  def request_cost(tin, tout, pin, pout, cached=0, pcache=None):
      pcache = pin if pcache is None else pcache
      return ((tin - cached) * pin + [[cached * pcache]] + tout * pout) / 1e6

  def monthly(per_request, requests_per_day, days=30):
      return [[per_request * requests_per_day * days]]

  def time_to_answer(tout, tokens_per_s, first_token_s):
      return first_token_s + [[tout / tokens_per_s]]

recall:
  - "Cost per request = input tokens × input price + output tokens × output price; × requests × 30 for a month."
  - "Long prompts (system text, history, retrieved chunks) usually dominate cost even though output tokens cost more each."
  - "Latency ≈ time to first token + output tokens ÷ tokens per second; output length is the main lever."
  - "Streaming makes the first words appear in under a second, even when the full answer takes 20."
  - "Prompt caching bills a repeated fixed prefix at a fraction: put fixed parts first."
  - "Route the easy majority to a small model (Pareto); escalate the hard cases."
  - "Batch APIs trade latency for price when nobody is waiting."
  - "Do the napkin maths before building: 100,000 requests/day × $0.0105 ≈ $31,500 a month."

cards:
  - q: "Cost of one LLM request?"
    a: "Input tokens × input price + output tokens × output price (cached input at its lower price)."
  - q: "Which usually dominates cost, input or output?"
    a: "Input, because prompts with history and documents are long, even though output tokens cost more each."
  - q: "What mostly sets latency?"
    a: "Output length: time ≈ first-token time + output tokens ÷ tokens per second."
  - q: "What does streaming change?"
    a: "When users see text (under a second), not when the answer finishes."
  - q: "How does prompt caching cut cost?"
    a: "A repeated fixed prefix is billed at a fraction and processed faster; put fixed parts first."
  - q: "Model routing?"
    a: "Send easy requests to a small model and hard ones to a large model; often 5–10× cheaper."
  - q: "When to use a batch API?"
    a: "Large jobs nobody waits on: cheaper, slower."
  - q: "The game's support bot: cost before and after caching + routing?"
    a: "About $31,500 a month → about $4,500."

labs:
  bill:
    mode: cost
    intro: "A support bot: 100,000 requests a day, about 2,000 tokens in (instructions, history, retrieved help articles) and 300 out. Prices are round example figures per million tokens; check your provider's. Predict each, then see the bill."
    done: "Three levers did almost all the work: cache what repeats, route what's easy, and keep answers short when someone is waiting. None of them needed a better model, only arithmetic done before building."
    rounds:
      - q: "Roughly what's the monthly bill?"
        calls: [{ label: large model, requests: 100000, tin: 2000, tout: 300, pin: 3, pout: 15 }]
        options: ["About $31,500", "About $3,150", "About $315,000"]
        answer: 0
        explain: "$0.0105 a request × 100,000 a day × 30 days = $31,500."
      - q: "Output tokens cost 5× more each. Which half of each request costs more?"
        calls: [{ label: large model, requests: 100000, tin: 2000, tout: 300, pin: 3, pout: 15 }]
        options: ["Input", "Output"]
        answer: 0
        explain: "Input $0.0060, output $0.0045. 2,000 tokens at $3 beat 300 at $15: trimming the prompt saves more than trimming the answer."
      - q: "1,800 of the 2,000 input tokens are the same on every call (instructions, examples). With prompt caching they cost $0.30 per million. The bill becomes…"
        calls: [{ label: no caching, requests: 100000, tin: 2000, tout: 300, pin: 3, pout: 15 }, { label: cached prefix, requests: 100000, tin: 2000, tout: 300, pin: 3, pout: 15, cached: 1800, pcache: 0.3 }]
        options: ["About $16,900: nearly half", "About $30,000: caching barely matters", "About $3,000"]
        answer: 0
        explain: "Input falls from $0.0060 to $0.0011 a request. The output part is untouched, so the total falls by 46%."
      - q: "80% of questions are simple and a small model at $0.25 / $1.25 handles them. The blended bill (no caching) is about…"
        calls: [{ label: large model, requests: 100000, tin: 2000, tout: 300, pin: 3, pout: 15, share: 0.2 }, { label: small model, requests: 100000, tin: 2000, tout: 300, pin: 0.25, pout: 1.25, share: 0.8 }]
        options: ["About $8,400", "About $25,000", "About $2,600"]
        answer: 0
        explain: "20% × $31,500 + 80% × $2,625 = $8,400: 73% less. Caching on top brings it to about $4,500."
      - q: "At 50 tokens a second with 0.5 s to the first token, how long until a 300-token answer is complete? And a 1,000-token one?"
        calls: [{ label: 300-token answer, requests: 100000, tin: 2000, tout: 300, pin: 3, pout: 15, tps: 50, ttft: 0.5 }, { label: "1,000-token answer", requests: 100000, tin: 2000, tout: 1000, pin: 3, pout: 15, tps: 50, ttft: 0.5 }]
        options: ["6.5 s and 20.5 s", "0.5 s for both", "3 s and 4 s"]
        answer: 0
        explain: "Each output token is a forward pass. The longer answer also costs twice as much ($0.021 against $0.0105): length is both the latency and a cost lever."
---

# Inference Cost & Latency

<span class="lens-tag">bottlenecks</span><span class="lens-tag">pareto</span><span class="lens-tag">leverage-points</span>

*Stage 5 · AI in Production · stop 1 of 3*

::: tip How this page works (about 20 minutes)
You will **guess** first, **work out a support bot's bill** before you see the formulas, **fill in** a cost calculator, and finish by **writing down everything you remember**. Then 8 cards go into your [review deck](/review).
:::

## 0. Pretest

Answer before reading anything. Guessing wrong is fine: it makes the right answer stick harder when you meet it.

<Checkpoint id="pre1" />
<Checkpoint id="pre2" />
<Checkpoint id="pre3" />

## 1. Play: what does it cost?

<LabPlay id="bill" />

## 2. Reflect

<Checkpoint id="reflect" />

## 3. Look through the lenses

### 3a. Bottlenecks: tokens in for cost, tokens out for time

Two formulas cover most production questions:

```
cost per request  = tokens_in × price_in + tokens_out × price_out        (÷ 1,000,000 for per-million prices)
time to answer    = time to first token + tokens_out ÷ tokens per second
```

The prompt is read in parallel, so it mostly costs money. The answer is written one token at a time ([next-token prediction](./next-token-prediction)), so it mostly costs time. ([Context windows](./context-windows) covers the GPU memory side.)

<Checkpoint id="formula" />
<Checkpoint id="month" />
<Checkpoint id="latency" />

```python
def request_cost(tin, tout, pin, pout, cached=0, pcache=None):
    pcache = pin if pcache is None else pcache
    return ((tin - cached) * pin + cached * pcache + tout * pout) / 1e6

def monthly(per_request, requests_per_day, days=30):
    return per_request * requests_per_day * days

def time_to_answer(tout, tokens_per_s, first_token_s):
    return first_token_s + tout / tokens_per_s
```

Now write it yourself. Scroll the code above out of view first.

<FillTemplate />

### 3b. Pareto: most traffic is easy

A few kinds of request make up most of the volume, and most of those are simple. Paying top-model prices for them is where the money goes.

<Checkpoint id="pareto" />
<Checkpoint id="caching" />

### 3c. Leverage points: order of the fixes

From cheapest to most effort, roughly:

| Fix | Typical effect | Risk |
|---|---|---|
| prompt caching (fixed prefix first) | input cost ↓ up to ~90% on the cached part | none |
| shorter answers, streaming | latency ↓, output cost ↓ | answers too terse |
| fewer retrieved chunks, trimmed history | input cost ↓ | missing context: check with evals |
| batch API for offline jobs | ~50% ↓ | hours of delay |
| routing to a smaller model | 5–10× ↓ on routed traffic | quality on that slice: check with evals |

<Checkpoint id="batch" />

## 4. Memory hooks

::: info The story
**A taxi meter that charges for luggage and for distance.** Luggage (the prompt) goes in once per trip, but there's a lot of it. Distance (the answer) costs more per unit, and it's also what makes the trip take long.
:::

::: info The picture
**Two dials**: a $ dial wired mostly to the prompt's length, a clock dial wired to the answer's length.
:::

::: info The rhyme
**The prompt runs the meter, the answer runs the clock; cache what repeats, and route the easy stock.**
:::

::: info The numbers
**$0.0105** per request → **$31,500**/month. Caching → **$16,900**. Routing 80% → **$8,400**; both → **~$4,500**. 300 tokens at 50/s → **6.5 s**.
:::

## 5. Spot it: which lever?

<Checkpoint id="d1" />
<Checkpoint id="d2" />
<Checkpoint id="d3" />
<Checkpoint id="d4" />
<Checkpoint id="d5" />

**The tells:**

- Bill tracks prompt size → caching, trimming, fewer chunks.
- Users waiting → stream, shorten answers.
- Mostly easy traffic on a big model → route.
- Nobody waiting → batch.

## 6. Concept in one sentence

> **An LLM request costs its input tokens plus its output tokens at their prices and takes about one forward pass per output token, so long prompts drive the bill, long answers drive the wait, and caching repeated prefixes, routing easy traffic to small models and batching offline work are the main levers.**

## 7. Free recall

Write everything you remember about inference cost and latency, then compare with the key points.

<FreeRecall />

## 8. Lock it in

<ReviewDeck />

## Experiment (≤ 24 hours)

1. Pick an LLM feature you use or plan (or the Prompting experiment). Measure or estimate its tokens in and out per request, and guess requests per day.
2. **Write your prediction first:** its monthly cost at your provider's current prices, and which of input or output dominates.
3. Compute it with `request_cost` and `monthly`. Then cost the cheapest two fixes from the table in 3c.

---

[Road map](./) · Related: [Context Windows](./context-windows) · [Retrieval-Augmented Generation](./rag) · [Hallucinations & Guardrails](./hallucinations) · lens page [Bottlenecks](/lenses/systems/bottlenecks)
