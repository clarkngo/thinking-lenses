---
title: Tokenization
summary: A model never sees letters or words, only tokens, the chunks a frequency-counting algorithm chose. Many odd LLM behaviours start here.
lenses: [deconstructing-complexity, pareto, second-order]
order: 201
stage: 2

checkpoints:
  pre1:
    kind: pretest
    q: "Roughly how many tokens is a 1,500-word English article for a typical LLM?"
    options: ["About 2,000", "About 1,500", "About 9,000 (one per letter)"]
    answer: 0
    explain: "Rule of thumb for English: about 4 characters, or ¾ of a word, per token. 1,500 ÷ 0.75 = 2,000."
  pre2:
    kind: pretest
    q: "Why do LLMs often miscount the letters in 'strawberry'?"
    options: ["They see a few multi-letter chunks, not individual letters", "They can't count at all", "The word is too rare"]
    answer: 0
    explain: "The word arrives as something like 'str' + 'aw' + 'berry'. Counting r's means reasoning about the spelling inside tokens it never saw split apart."
  pre3:
    kind: pretest
    q: "The same message in English and in Thai: which usually costs more tokens?"
    options: ["Thai, often several times more", "English", "They cost the same: tokens are words"]
    answer: 0
    explain: "Tokenizers learn their chunks mostly from English-heavy data, so other languages split into more, smaller pieces. More tokens means higher cost and less fits in the context."
  reflect:
    q: "In the game, why did 'lowest' become a single token while 'widest' stayed four?"
    options:
      - "'lowest' appeared 4 times and shared pieces with other frequent words; 'widest' appeared twice"
      - "'lowest' is a more important word"
      - "Short words always merge first"
    answer: 0
    explain: "BPE only counts. Frequent sequences earn their own token; rare ones stay in pieces. It also split 'newest' as ne + west: frequency, not meaning."
  algo:
    q: "What does byte-pair encoding (BPE) repeat to build its vocabulary?"
    options:
      - "Find the most frequent adjacent pair of tokens in the corpus and merge it into a new token"
      - "Split words at syllable boundaries"
      - "Assign every dictionary word its own number"
    answer: 0
    explain: "Start from single characters (or bytes), merge the top pair, recount, repeat, tens of thousands of times. GPT-2's vocabulary is 50,257: 256 bytes, 50,000 merges and one special token."
  bytes:
    q: "Modern tokenizers start from the 256 possible bytes rather than letters. What does that buy?"
    options: ["Any text, emoji or binary junk can be encoded, so there's never an 'unknown' token", "Faster training", "Fewer tokens for English"]
    answer: 0
    explain: "Byte-level BPE can always fall back to raw bytes. Rare text just costs more tokens."
  count:
    kind: predict
    q: "In the game, 66 letters became 30 tokens after 5 merges. How many letters per token is that, to one decimal?"
    accept: ["2.2"]
    explain: "66 ÷ 30 = 2.2. With 50,000 merges on real text the ratio reaches about 4 characters per token in English."
  zipf:
    q: "A vocabulary of 100,000 tokens: why are a few thousand of them enough to cover most of any English text?"
    options: ["Word frequencies are extremely skewed: a small set of common pieces makes up most text", "The rest are unused padding", "English only has a few thousand words"]
    answer: 0
    explain: "Zipf's law: frequency falls roughly as 1 ÷ rank. That's the Pareto shape BPE exploits: give the common stuff short codes."
  space:
    q: "' Hello' (with a leading space) and 'Hello': same token?"
    options: ["Usually not: the space is part of the token", "Yes, spaces are ignored", "Only in code"]
    answer: 0
    explain: "Most tokenizers glue the leading space onto the word. Trailing spaces and odd spacing in prompts can change tokens, and sometimes outputs."
  numbers:
    q: "Why does tokenization make arithmetic harder for LLMs?"
    options: ["Numbers split into irregular chunks (like '123' + '45'), so digits don't line up by place value", "Numbers aren't tokenized", "Digits are too rare"]
    answer: 0
    explain: "Adding 12345 + 678 is easy digit by digit, hard when the pieces are 123|45 and 678. Some newer tokenizers split numbers into single digits for this reason."
  d1:
    kind: drill
    q: "A model miscounts the letters in a long word."
    options: ["Tokenization", "Too little training data", "Sampling temperature", "Context window too small"]
    answer: 0
    explain: "It sees chunks, not letters."
  d2:
    kind: drill
    q: "The same support prompt costs three times as much in Burmese as in English."
    options: ["Tokenization", "Too little training data", "Sampling temperature", "Context window too small"]
    answer: 0
    explain: "Same meaning, more tokens: you pay (and fill the context) per token."
  d3:
    kind: drill
    q: "Given a 300-page document, the model ignores instructions from page 1."
    options: ["Tokenization", "Too little training data", "Sampling temperature", "Context window too small"]
    answer: 3
    explain: "300 pages ≈ 150,000 tokens or more: past many models' limits, or far from where attention focuses."
  d4:
    kind: drill
    q: "Asking the same question twice gives two differently worded answers."
    options: ["Tokenization", "Too little training data", "Sampling temperature", "Context window too small"]
    answer: 2
    explain: "Random sampling at temperature above 0. (Stage 3 covers it.)"
  d5:
    kind: drill
    q: "Before calling an API, you want to know whether a prompt fits the 8,000-token limit."
    options: ["Tokenization", "Too little training data", "Sampling temperature", "Context window too small"]
    answer: 0
    explain: "Count with the model's own tokenizer (e.g. tiktoken for OpenAI models); word counts are only an estimate."

template: |
  from collections import Counter

  def merge(toks, pair):
      out, i = [], 0
      while i < len(toks):
          if toks[i:i + 2] == pair:
              out.append([[toks[i] + toks[i + 1] ]])
              i += 2
          else:
              out.append(toks[i])
              i += 1
      return tuple(out)

  def learn_bpe(words, merges):          # words: {("l","o","w"): count, ...}
      rules = []
      for _ in range(merges):
          pairs = Counter()
          for toks, n in words.items():
              for a, b in zip(toks, toks[1:]):
                  pairs[(a, b)] += [[n]]
          best = [[max(pairs, key=pairs.get)]]
          rules.append(best)
          words = {merge(toks, best): n for toks, n in words.items()}
      return rules

recall:
  - "Models read and write tokens: chunks of text from a fixed vocabulary (50,257 for GPT-2; around 100,000–200,000 for newer models)."
  - "BPE builds the vocabulary by repeatedly merging the most frequent adjacent pair, starting from characters or bytes."
  - "Starting from 256 bytes means any input can be encoded; rare text just takes more tokens."
  - "English averages about 4 characters, or ¾ of a word, per token; other languages often need several times more."
  - "Cost, speed and context limits are all counted in tokens."
  - "Tokens follow frequency, not meaning: 'newest' may split as ne + west."
  - "Letter counting, spelling, arithmetic and odd spacing go wrong because the model sees chunks, not characters."
  - "Measure, don't guess: count with the model's own tokenizer."

cards:
  - q: "How does BPE build a vocabulary?"
    a: "Start from characters or bytes; repeatedly merge the most frequent adjacent pair into a new token; stop at the target vocabulary size."
  - q: "English rule of thumb for tokens?"
    a: "About 4 characters or ¾ of a word per token: 1,500 words ≈ 2,000 tokens."
  - q: "Why byte-level BPE?"
    a: "Starting from the 256 bytes means any text can be encoded, with no unknown token."
  - q: "Why do non-English prompts often cost more?"
    a: "The vocabulary was learned mostly from English, so other languages split into more, smaller tokens."
  - q: "Why do LLMs struggle to count letters in 'strawberry'?"
    a: "They see multi-letter tokens, not characters."
  - q: "Why is arithmetic harder through tokens?"
    a: "Numbers split into irregular chunks, so digits don't line up by place value."
  - q: "GPT-2's vocabulary size, and where it comes from?"
    a: "50,257 = 256 bytes + 50,000 merges + 1 end-of-text token."
  - q: "What's counted in tokens when you use an LLM API?"
    a: "Price, rate limits, speed and the context window."

labs:
  bpe:
    mode: bpe
    corpus: { low: 1, lower: 1, lowest: 4, newest: 3, widest: 2, stew: 1 }
    intro: "A tiny corpus: six words, each with how often it appears. Every word starts as single letters. Each round, find the most frequent pair of neighbouring tokens across the whole corpus (count × appearances); it gets merged into one new token."
    done: "Five merges turned 66 letters into 30 tokens. 'lowest' became a single token because it was frequent; 'widest' is still four pieces; and 'newest' split as ne + west, because counting found 'west' first. Real tokenizers run this same loop 50,000 to 200,000 times."
    rounds:
      - explain: "s + t appears 10 times (every -est word, plus stew). e + s is close behind at 9, but st wins and steals the s."
      - explain: "e + st now appears 9 times: lowest ×4, newest ×3, widest ×2. The suffix -est becomes one token."
      - explain: "w + est appears 7 times (lowest ×4 + newest ×3). So 'newest' becomes ne + west: the merge follows counts, not meaning."
      - explain: "l + o appears 6 times (low, lower, lowest ×4)."
      - explain: "lo + west appears 4 times: 'lowest' is now a single token, while 'low' and 'lower' keep lo + w."
---

# Tokenization

<span class="lens-tag">deconstructing-complexity</span><span class="lens-tag">pareto</span><span class="lens-tag">second-order</span>

*Stage 2 · Representations · stop 1 of 4*

::: tip How this page works (about 20 minutes)
You will **guess** first, **build a tokenizer by hand** before you see the algorithm, **fill in** BPE training, and finish by **writing down everything you remember**. Then 8 cards go into your [review deck](/review).
:::

## 0. Pretest

Answer before reading anything. Guessing wrong is fine: it makes the right answer stick harder when you meet it.

<Checkpoint id="pre1" />
<Checkpoint id="pre2" />
<Checkpoint id="pre3" />

## 1. Play: merge the most frequent pair

<LabPlay id="bpe" />

## 2. Reflect

<Checkpoint id="reflect" />

## 3. Look through the lenses

### 3a. Deconstructing complexity: text → tokens → numbers

A model's input layer is a table with one row of numbers (an [embedding](./embeddings)) per vocabulary entry. So before anything else, text has to be cut into pieces from a fixed list:

```
"The newest model"  →  ["The", " new", "est", " model"]  →  [id₁, id₂, id₃, id₄]  →  4 vectors
```

(The split here is illustrative; each tokenizer cuts differently.) Whole words would need millions of entries and still miss new words; single characters make sequences 4× longer. **Byte-pair encoding** (BPE; Gage 1994 for compression, Sennrich et al. 2016 for language models) finds the middle ground by counting:

<Checkpoint id="algo" />
<Checkpoint id="bytes" />

```python
from collections import Counter

def merge(toks, pair):
    out, i = [], 0
    while i < len(toks):
        if toks[i:i + 2] == pair:
            out.append(toks[i] + toks[i + 1])
            i += 2
        else:
            out.append(toks[i])
            i += 1
    return tuple(out)

def learn_bpe(words, merges):          # words: {("l","o","w"): count, ...}
    rules = []
    for _ in range(merges):
        pairs = Counter()
        for toks, n in words.items():
            for a, b in zip(toks, toks[1:]):
                pairs[(a, b)] += n
        best = max(pairs, key=pairs.get)
        rules.append(best)
        words = {merge(toks, best): n for toks, n in words.items()}
    return rules
```

Now write it yourself. Scroll the code above out of view first.

<FillTemplate />

### 3b. Pareto: short codes for common text

BPE works because language is lopsided: a small set of pieces makes up most text, so giving them their own tokens shortens almost everything.

<Checkpoint id="count" />
<Checkpoint id="zipf" />

### 3c. Second-order thinking: what tokens cost you

The tokenizer is fixed before training and invisible afterwards, so its side effects show up as puzzling model behaviour and surprising bills:

| Symptom | Cause in the tokens |
|---|---|
| miscounting letters, odd spelling mistakes | the model sees chunks, not characters |
| shaky arithmetic on long numbers | digits split into irregular groups |
| non-English text costs more and fits less | more, smaller tokens per word |
| a trailing space changes the answer | the space belongs to the next token |

<Checkpoint id="space" />
<Checkpoint id="numbers" />

## 4. Memory hooks

::: info The story
**Text-message shorthand.** People who text a lot invent short forms for what they type most ("tmrw", "brb"), never for rare words. BPE does the same, by counting.
:::

::: info The picture
**Letters snapping together like magnets**, the most common pair first, until 'lowest' is one block and 'widest' still four.
:::

::: info The rhyme
**Count the pairs and merge the most; rare words stay in pieces, common ones coast.**
:::

::: info The numbers
**4** characters ≈ **¾** word ≈ 1 token (English). GPT-2: **50,257** tokens. The game: **66 → 30**.
:::

## 5. Spot it: is it the tokenizer?

<Checkpoint id="d1" />
<Checkpoint id="d2" />
<Checkpoint id="d3" />
<Checkpoint id="d4" />
<Checkpoint id="d5" />

**The tells:**

- Errors about letters, spelling, digits or spacing → tokenization.
- Costs or limits that differ by language → tokens per word.
- Anything about price, rate limits or "does it fit" → count tokens with the real tokenizer.

## 6. Concept in one sentence

> **A tokenizer cuts text into chunks from a fixed vocabulary learned by merging the most frequent pairs, so models see frequent pieces rather than letters or words, and cost, limits and some odd mistakes all follow from that.**

## 7. Free recall

Write everything you remember about tokenization, then compare with the key points.

<FreeRecall />

## 8. Lock it in

<ReviewDeck />

## Experiment (≤ 24 hours)

1. Install `tiktoken` and load the `cl100k_base` encoding.
2. **Write your prediction first:** the token count for (a) this sentence, (b) the same sentence in another language you know, (c) the number 1234567890, (d) a 20-line Python function, and (e) the word "strawberry".
3. Encode each, then decode token by token (`enc.decode([t])`) to see where the cuts fall. Which surprised you?

---

[Road map](./) · Related: [Embeddings & Similarity Search](./embeddings) · [Attention](./attention) · lens page [Deconstructing complexity](/lenses/analytical/deconstructing-complexity)
