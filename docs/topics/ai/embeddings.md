---
title: Embeddings & Similarity Search
summary: Turn meaning into coordinates, so "similar" becomes "pointing the same way" and search becomes geometry.
lenses: [pattern-recognition, first-principles, bottlenecks]
order: 202
stage: 2

checkpoints:
  pre1:
    kind: pretest
    q: "A search for 'cheap flights' should also find a page that says 'low-cost airfare'. What makes that possible?"
    options: ["Comparing meaning as vectors (embeddings)", "A bigger keyword index", "Sorting pages alphabetically"]
    answer: 0
    explain: "The two phrases share no words, but a model maps both to nearby vectors. Similar meaning, similar direction."
  pre2:
    kind: pretest
    q: "Two vectors point in exactly the same direction, but one is three times longer. Their cosine similarity is…"
    options: ["1", "1/3", "0"]
    answer: 0
    explain: "Cosine compares direction only. Length is ignored, which is why it's the usual measure for embeddings."
  pre3:
    kind: pretest
    q: "1 million documents, each embedded as 1,536 float32 numbers. Roughly how much memory?"
    options: ["About 6 GB", "About 6 MB", "About 6 TB"]
    answer: 0
    explain: "10⁶ × 1,536 × 4 bytes ≈ 6.1 GB. Vector search has a memory bill before it has a speed bill."
  reflect:
    q: "In the game's last round, why wasn't the nearest dot the best match?"
    options:
      - "Cosine compares direction; the closest dot pointed a different way from the query"
      - "The game had a bug"
      - "Distance is always wrong for embeddings"
    answer: 0
    explain: "‘girl’ sat closer to ‘child’, but pointed the same way as ‘woman’. With vectors scaled to length 1, distance and cosine agree; with raw vectors they can disagree."
  axes:
    q: "Real embeddings have hundreds of dimensions. What does one dimension mean?"
    options:
      - "Usually nothing you can name: meaning is spread across many dimensions"
      - "Each one is a word in the vocabulary"
      - "Each one is a topic someone labelled"
    answer: 0
    explain: "The game's two named axes are a teaching simplification. Learned dimensions are mixed; only directions and angles between vectors carry the meaning."
  analogy:
    q: "Why does king − man + woman land near queen?"
    options:
      - "The 'male → female' difference is roughly the same vector wherever it appears"
      - "The model memorised that exact sentence"
      - "Because queen is the most common word"
    answer: 0
    explain: "Consistent relationships become consistent offsets. The word2vec papers (Mikolov et al., 2013) made this famous; real results are approximate, and the input words themselves are excluded from the answer."
  cosine:
    kind: predict
    q: "a = (3, 4) and b = (6, 8). What is their cosine similarity?"
    accept: ["1", "1.0", "1.00"]
    explain: "b = 2a: same direction. Dot = 18 + 32 = 50; lengths 5 and 10; 50 ÷ 50 = 1."
  normalize:
    q: "Why do vector databases often scale every embedding to length 1 when storing it?"
    options:
      - "Then cosine is a plain dot product, and Euclidean distance gives the same ranking"
      - "To save memory"
      - "Because longer vectors are wrong"
    answer: 0
    explain: "For unit vectors, distance² = 2 − 2·cosine. One cheap operation, and the two measures agree."
  brute:
    q: "Exact search compares the query with every vector: 1M × 768 ≈ 770 million multiply-adds per query. At 1,000 queries a second, what do production systems do?"
    options:
      - "Approximate nearest-neighbour indexes (like HNSW graphs) that check a small fraction of vectors"
      - "Sort the vectors once and binary search"
      - "Nothing: brute force scales fine"
    answer: 0
    explain: "Sorting doesn't work in hundreds of dimensions. ANN indexes trade a little recall (sometimes missing a true top-10 result) for 100× or more speed."
  limits:
    q: "‘The movie was not good’ and ‘The movie was good’ often get very similar embeddings. What does that teach?"
    options:
      - "Embeddings capture what text is about more reliably than what it asserts"
      - "The model is broken"
      - "Cosine similarity can't be trusted at all"
    answer: 0
    explain: "Same topic, opposite claim. Check retrieval results; for meaning-critical decisions, follow similarity search with a model that reads the text."
  d1:
    kind: drill
    q: "Find past support tickets that describe the same problem as a new one, in different words."
    options: ["Embedding similarity search", "Keyword / exact match", "A database index lookup", "Train a classifier"]
    answer: 0
    explain: "Same meaning, different wording: the textbook case for embeddings."
  d2:
    kind: drill
    q: "Find every log line containing the error code E1042."
    options: ["Embedding similarity search", "Keyword / exact match", "A database index lookup", "Train a classifier"]
    answer: 1
    explain: "An exact token. Embeddings might return E1043 as 'similar', which is exactly wrong here."
  d3:
    kind: drill
    q: "Fetch order #88213 for a customer."
    options: ["Embedding similarity search", "Keyword / exact match", "A database index lookup", "Train a classifier"]
    answer: 2
    explain: "An exact key in a table: a B-tree or hash index answers in microseconds."
  d4:
    kind: drill
    q: "Pick the 5 paragraphs of a 300-page manual most relevant to a user's question, to give to an LLM."
    options: ["Embedding similarity search", "Keyword / exact match", "A database index lookup", "Train a classifier"]
    answer: 0
    explain: "Retrieval-augmented generation (RAG): embed the chunks once, embed each question, take the top-k by cosine."
  d5:
    kind: drill
    q: "Sort 50,000 incoming emails into 6 departments, and you have 20,000 labelled examples."
    options: ["Embedding similarity search", "Keyword / exact match", "A database index lookup", "Train a classifier"]
    answer: 3
    explain: "Fixed categories plus labels: train a classifier (often on top of embeddings as features)."

template: |
  import numpy as np

  def top_k(query, docs, k):
      q = query / [[np.linalg.norm(query)]]
      d = docs / np.linalg.norm(docs, axis=1, keepdims=True)
      scores = [[d @ q]]                 # cosine of every doc
      return np.argsort([[-scores]])[:k]   # highest first

recall:
  - "An embedding is a list of numbers (often 384 to 3,072) that a model assigns to a piece of text, image or audio."
  - "Similar meaning → similar direction. Cosine similarity = dot(a, b) ÷ (|a| × |b|), from −1 to 1; length is ignored."
  - "Scale vectors to length 1 and cosine is just a dot product; Euclidean distance then gives the same ranking."
  - "Single dimensions rarely mean anything nameable; directions and differences do (king − man + woman ≈ queen)."
  - "Exact search is a matrix–vector product over every document; at scale, approximate indexes like HNSW check a small fraction."
  - "Memory: documents × dimensions × 4 bytes, e.g. 1M × 1,536 ≈ 6 GB."
  - "RAG: embed chunks once, embed the question, take the top-k by cosine, give them to the LLM."
  - "Embeddings capture what text is about, not reliably what it claims (negation); exact tokens need keyword search."

cards:
  - q: "What is an embedding?"
    a: "A vector of numbers a model assigns to text (or an image), placed so that similar meanings point in similar directions."
  - q: "Cosine similarity formula, and what it ignores?"
    a: "dot(a, b) ÷ (|a| × |b|), between −1 and 1. It ignores vector length and compares direction only."
  - q: "Why normalise embeddings to length 1?"
    a: "Cosine becomes a plain dot product, and Euclidean distance gives the same ranking (distance² = 2 − 2·cos)."
  - q: "What does king − man + woman ≈ queen show?"
    a: "Consistent relationships become consistent vector offsets (word2vec, Mikolov et al. 2013). Results are approximate."
  - q: "Memory for 1M embeddings of 1,536 float32s?"
    a: "10⁶ × 1,536 × 4 bytes ≈ 6.1 GB."
  - q: "Exact vs approximate nearest-neighbour search?"
    a: "Exact compares with every vector (one big matrix product). ANN indexes like HNSW check a small fraction, trading a little recall for large speed-ups."
  - q: "RAG in one line?"
    a: "Embed document chunks once; for each question, retrieve the top-k chunks by cosine and put them in the LLM's prompt."
  - q: "When are embeddings the wrong tool?"
    a: "Exact tokens (IDs, error codes), exact keys (use an index), and meaning that hinges on negation or precise claims."

labs:
  words:
    mode: embed
    axes: [royal, female]
    items:
      - { label: king, v: [0.9, -0.8] }
      - { label: queen, v: [0.9, 0.8] }
      - { label: man, v: [-0.7, -0.8] }
      - { label: woman, v: [-0.7, 0.8] }
      - { label: prince, v: [0.8, -0.6] }
      - { label: child, v: [-0.6, 0.0] }
    rounds:
      - query: princess
        v: [0.7, 0.7]
        explain: "‘princess’ points almost exactly the way ‘queen’ does (cosine 0.998). ‘prince’ shares the royal half and points the other way on the second axis."
      - query: "king − man + woman"
        v: [0.9, 0.8]
        explain: "Subtract ‘man’, add ‘woman’: the step from male to female, applied to ‘king’. In this toy it lands exactly on ‘queen’; in real embeddings it lands near it."
      - query: girl
        v: [-0.3, 0.35]
        explain: "The closest dot is ‘child’ (distance 0.46), but ‘girl’ points the same way as ‘woman’ (cosine 1.00 against 0.65). Cosine compares direction, not how far the dots are."
    intro: "Six words placed on two made-up axes: how royal, and how female. Each round adds a query word (dashed arrow). Pick the word most similar to it, by meaning."
    done: "Similarity is the angle between arrows. Real embeddings do the same in hundreds of dimensions without named axes, which is why you can't draw them but can still compute cosines."
---

# Embeddings & Similarity Search

<span class="lens-tag">pattern-recognition</span><span class="lens-tag">first-principles</span><span class="lens-tag">bottlenecks</span>

*Stage 2 · Representations · stop 2 of 4*

::: tip How this page works (about 20 minutes)
You will **guess** first, **find similar words by their arrows** before you see any formulas, **fill in** a top-k search, and finish by **writing down everything you remember**. Then 8 cards go into your [review deck](/review).
:::

## 0. Pretest

Answer before reading anything. Guessing wrong is fine: it makes the right answer stick harder when you meet it.

<Checkpoint id="pre1" />
<Checkpoint id="pre2" />
<Checkpoint id="pre3" />

## 1. Play: words as arrows

<LabPlay id="words" />

## 2. Reflect

<Checkpoint id="reflect" />

## 3. Look through the lenses

### 3a. Pattern recognition: meaning as direction

An **embedding model** reads a piece of text and outputs a fixed-length vector, typically a few hundred to a few thousand numbers. It's trained so that texts used in similar ways get vectors pointing in similar directions. Search, recommendations, deduplication and clustering then all become the same question: *which vectors point this way?*

<Checkpoint id="axes" />

The game's named axes were a simplification, but the arithmetic was real. Relationships that repeat across the vocabulary (male → female, country → capital) tend to become repeated offsets:

<Checkpoint id="analogy" />

### 3b. First principles: cosine similarity

The angle between two arrows is measured with the dot product:

```
cos(a, b) = (a · b) / (|a| × |b|)

 1   same direction
 0   unrelated (at right angles)
−1   opposite
```

<Checkpoint id="cosine" />
<Checkpoint id="normalize" />

```python
import numpy as np

def top_k(query, docs, k):
    q = query / np.linalg.norm(query)
    d = docs / np.linalg.norm(docs, axis=1, keepdims=True)
    scores = d @ q                 # cosine of every doc
    return np.argsort(-scores)[:k]   # highest first
```

Now write it yourself. Scroll the code above out of view first.

<FillTemplate />

### 3c. Bottlenecks: memory first, then compute

The code above is exact and fine for thousands of documents. At millions, two bottlenecks appear:

```
memory   documents × dimensions × 4 bytes      1M × 1,536 ≈ 6 GB
compute  documents × dimensions per query      1M × 768 ≈ 770M multiply-adds
```

Sorting can't help: there is no single order for points in 768 dimensions. **Approximate nearest-neighbour** (ANN) indexes trade exactness for speed. HNSW builds a layered graph you greedily walk towards the query (Malkov & Yashunin); IVF clusters the vectors and only searches the nearest clusters. That's [graph traversal](/topics/dsa/graph-traversal) put to work.

<Checkpoint id="brute" />
<Checkpoint id="limits" />

## 4. Memory hooks

::: info The story
**A city where similar shops cluster.** You don't need the address of every bakery: walk towards the smell of bread. Embedding search walks towards the direction of the query.
:::

::: info The picture
**Arrows from one origin.** Similar words are arrows bunched together; the closest dot is not always the arrow pointing your way.
:::

::: info The rhyme
**Angle, not length: cosine measures where it points.**
:::

::: info The numbers
Cosine runs **−1 to 1**. **1M × 1,536 × 4 bytes ≈ 6 GB**. Typical sizes: **384, 768, 1,536** dimensions.
:::

## 5. Spot it: is this a job for embeddings?

<Checkpoint id="d1" />
<Checkpoint id="d2" />
<Checkpoint id="d3" />
<Checkpoint id="d4" />
<Checkpoint id="d5" />

**The tells:**

- "Same meaning, different words" → embeddings.
- An exact ID, code or name → keyword search or a database index.
- A fixed set of labels with examples → a classifier.
- "Find relevant context for an LLM" → embeddings (RAG), then let the model read.

## 6. Concept in one sentence

> **Embeddings place meaning in a vector space so that similar things point the same way, and similarity search finds the vectors with the highest cosine to the query, exactly for small sets and approximately at scale.**

## 7. Free recall

Write everything you remember about embeddings, then compare with the key points.

<FreeRecall />

## 8. Lock it in

<ReviewDeck />

## Experiment (≤ 24 hours)

1. Install `sentence-transformers` and load `all-MiniLM-L6-v2` (384 dimensions, small enough for a laptop).
2. Embed ten sentences: pairs that mean the same in different words, pairs that share words but differ in meaning, and one negation pair (“The service was good” / “The service was not good”).
3. **Write your prediction first:** rank the pairs from most to least similar. Then compute all cosines with the `top_k` code above and compare. Which pair surprised you?

---

[Road map](./) · Related: [Tokenization](./tokenization) · [Attention](./attention) · [Gradient Descent](./gradient-descent) · [DSA in Real Systems](/topics/dsa/dsa-in-real-systems) · lens page [Pattern recognition](/lenses/analytical/pattern-recognition)
