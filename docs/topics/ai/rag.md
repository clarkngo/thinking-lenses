---
title: Retrieval-Augmented Generation
summary: Fetch the relevant passages, put them in the prompt, and have the model answer from them. The answer can only be as good as what was retrieved.
lenses: [deconstructing-complexity, bottlenecks, second-order]
order: 402
stage: 4

checkpoints:
  pre1:
    kind: pretest
    q: "An LLM was trained a year ago. How can it answer from your company's docs, written last week?"
    options: ["Put the relevant docs into the prompt at question time", "It can't", "Fine-tune it every day"]
    answer: 0
    explain: "Retrieval-augmented generation (Lewis et al., 2020): search first, then generate with what was found in the context."
  pre2:
    kind: pretest
    q: "A RAG bot gives a wrong answer. What's the most common cause?"
    options: ["The passage with the answer was never retrieved", "The model is too small", "The temperature was too high"]
    answer: 0
    explain: "If the right passage isn't in the context, the model can only guess. Check retrieval first."
  pre3:
    kind: pretest
    q: "Embedding search finds passages by…"
    options: ["Similar meaning: vectors close to the question's vector", "Exact keyword matches only", "Alphabetical order"]
    answer: 0
    explain: "The Embeddings stop: similar meaning → nearby vectors. That's its strength, and its weakness with exact names and IDs."
  reflect:
    q: "In round 2, why did 'Can I return a gift card?' miss the gift-card rule?"
    options:
      - "Its embedding sat closer to the general returns and refunds chunks; the one word that mattered, 'gift card', carried little weight"
      - "The gift-card chunk was deleted"
      - "k was too large"
    answer: 0
    explain: "The model then saw 'Returns are accepted within 30 days' and would likely answer yes: wrong, fluent, and backed by a real (but irrelevant) source."
  pipeline:
    q: "Put the RAG pipeline in order."
    options:
      - "Split docs into chunks → embed and index them (once) → embed the question → retrieve top-k → put them in the prompt → generate with citations"
      - "Generate → retrieve → embed"
      - "Fine-tune → retrieve → chunk"
    answer: 0
    explain: "Indexing happens ahead of time; retrieval and generation happen per question."
  chunk:
    q: "Chunks that are too large, and chunks that are too small: what goes wrong?"
    options:
      - "Too large: each chunk's vector blurs several topics and wastes context. Too small: a fact gets split from the context that explains it"
      - "Nothing; size doesn't matter"
      - "Small chunks are always better"
    answer: 0
    explain: "A few hundred tokens with some overlap is a common start; measure on your own questions."
  recall:
    kind: predict
    q: "3 relevant chunks exist; top-5 retrieval returns 2 of them plus 3 others. Recall@5 as a fraction?"
    accept: ["2/3", "0.67", ".67", "67%", "0.667"]
    explain: "Recall = relevant retrieved ÷ relevant that exist = 2/3. Precision = 2/5."
  hybrid:
    q: "Users search for 'error E4471' and embedding search returns general error pages. What helps?"
    options:
      - "Hybrid search: combine keyword search (e.g. BM25) with embeddings, then rerank"
      - "Raise the temperature"
      - "Use longer chunks"
    answer: 0
    explain: "Exact IDs, names and rare terms are what keyword search is good at. A reranker (a model scoring question–passage pairs) then orders the combined list."
  ground:
    q: "How do you reduce answers that go beyond the retrieved text?"
    options:
      - "Instruct the model to answer only from the passages, cite them, and say when they don't contain the answer"
      - "Retrieve more passages"
      - "Lower the chunk size"
    answer: 0
    explain: "Citations also let users and evaluators check each claim against its source."
  stale:
    q: "A policy changed yesterday, and the bot still quotes the old one. Where's the bug?"
    options: ["The index: the old chunk wasn't updated or removed", "The model's weights", "The temperature"]
    answer: 0
    explain: "The index is a copy of your docs: it needs updating and deleting like any cache. Keep source and date with each chunk."
  d1:
    kind: drill
    q: "Questions about exact product codes get vague answers."
    options: ["Add keyword search (hybrid)", "Bigger model", "Higher temperature", "Longer answers"]
    answer: 0
    explain: "Embeddings blur exact strings; keywords don't."
  d2:
    kind: drill
    q: "The right passage is retrieved, ranked 9th of 10, and the answer ignores it."
    options: ["Rerank, retrieve fewer, or place the best passages at the start or end", "Retrieve 50 instead", "Raise temperature", "Use smaller chunks"]
    answer: 0
    explain: "Buried among distractors: precision and position matter, not only recall."
  d3:
    kind: drill
    q: "Answers cite a document that was deleted last month."
    options: ["Stale index", "Hallucination", "Tokenization", "Sampling"]
    answer: 0
    explain: "Deleting from the source didn't delete from the index."
  d4:
    kind: drill
    q: "You need the model to know your 2,000-page manual for every question. Fine-tune or RAG?"
    options: ["RAG: retrieve the relevant pages per question", "Fine-tune on the manual", "Put all 2,000 pages in every prompt", "Neither"]
    answer: 0
    explain: "RAG gives current, citable facts; fine-tuning is better for behaviour and style."
  d5:
    kind: drill
    q: "To find out whether a bad answer came from retrieval or generation, you first check…"
    options: ["Whether the retrieved passages contained the answer", "The temperature", "The model's size", "The prompt length"]
    answer: 0
    explain: "Split the pipeline: retrieval recall first, then faithfulness of the answer to the passages."

template: |
  import numpy as np

  def retrieve(question_vec, chunk_vecs, chunks, k=3):
      q = question_vec / np.linalg.norm(question_vec)
      m = chunk_vecs / np.linalg.norm(chunk_vecs, axis=1, keepdims=True)
      scores = [[m @ q]]
      top = [[np.argsort(-scores)[:k] ]]
      return [chunks[i] for i in top]

  def rag_prompt(question, passages):
      sources = "\n".join(f"[{i + 1}] {p}" for i, p in enumerate(passages))
      return (f"Answer using only the sources below, citing them like [1]. "
              f"If they don't contain the answer, say so.\n\n{sources}\n\n"
              f"Question: {[[question]]}")

recall:
  - "RAG: retrieve relevant passages at question time, put them in the prompt, answer from them with citations."
  - "Pipeline: chunk → embed → index (ahead of time); embed question → top-k → prompt → generate (per question)."
  - "Retrieval is the bottleneck: if the answer isn't retrieved, the model can only guess, often fluently."
  - "Recall@k = relevant retrieved ÷ relevant that exist; precision = relevant retrieved ÷ k."
  - "Larger k raises recall but adds distractors and cost; rerank to put the best first."
  - "Embeddings match meaning but blur exact names and IDs: hybrid search adds keywords (BM25)."
  - "Chunk size trades focus against context; a few hundred tokens with overlap is a common start."
  - "The index is a copy that goes stale: update and delete with the source, and keep source and date per chunk."

cards:
  - q: "What is retrieval-augmented generation?"
    a: "Retrieve relevant passages at question time, put them in the prompt, and have the model answer from them with citations."
  - q: "RAG pipeline steps?"
    a: "Chunk → embed → index; then embed the question → retrieve top-k → build the prompt → generate."
  - q: "Recall@k vs precision?"
    a: "Recall@k: share of relevant chunks retrieved. Precision: share of retrieved chunks that are relevant."
  - q: "First thing to check when a RAG answer is wrong?"
    a: "Whether the retrieved passages contained the answer."
  - q: "Why hybrid search?"
    a: "Embeddings blur exact terms (IDs, names); keyword search (BM25) catches them. Combine, then rerank."
  - q: "Trade-off in choosing k?"
    a: "Larger k: better recall, but more distractors, cost and lost-in-the-middle risk."
  - q: "RAG or fine-tuning for changing facts?"
    a: "RAG: current, citable and updatable without retraining."
  - q: "Why do RAG bots quote outdated policies?"
    a: "The index wasn't updated when the source changed: it's a cache."

labs:
  rag:
    mode: retrieve
    chunks:
      - { label: "Refunds are issued within 5 business days", v: [0.9, 0.25] }
      - { label: "Refunds need the original receipt", v: [0.85, 0.05] }
      - { label: "Orders ship within 2 days", v: [0.1, 0.95] }
      - { label: "International shipping costs $15", v: [0.45, 0.85] }
      - { label: "Returns are accepted within 30 days", v: [0.65, 0.6] }
      - { label: "Gift cards can't be returned or refunded", v: [0.95, -0.15] }
      - { label: "Our office dog is called Biscuit", v: [-0.4, 0.3] }
    intro: "A help centre with seven chunks, each embedded as a vector (shown in 2-D; real ones have hundreds of dimensions). For each question, predict what the retriever hands the model."
    done: "The model never sees the knowledge base, only the top k. Most RAG failures happen here: the right chunk ranked too low, or buried among plausible but wrong ones. Measure retrieval on its own before blaming the model."
    rounds:
      - q: "Which chunk ranks first?"
        query: "How long until I get my refund?"
        v: [1, 0.3]
        k: 2
        relevant: ["Refunds are issued within 5 business days"]
        options: ["Refunds are issued within 5 business days", "Refunds need the original receipt", "Returns are accepted within 30 days"]
        answer: 0
        explain: "Cosine 1.00 against 0.97 for the receipt chunk. Both get retrieved; the right one is first."
      - q: "With k = 2, does the gift-card rule reach the model?"
        query: "Can I return a gift card?"
        v: [0.75, 0.45]
        k: 2
        relevant: ["Gift cards can't be returned or refunded"]
        options: ["No: it ranks 5th", "Yes: it ranks 1st", "Yes: it ranks 2nd"]
        answer: 0
        explain: "Recall 0 of 1. The model sees '30 days' and a refund timeline, and will probably say yes: a confident wrong answer with a real citation."
      - q: "Raise k to 5. The gift-card rule is now retrieved. What's the precision?"
        query: "Can I return a gift card?"
        v: [0.75, 0.45]
        k: 5
        relevant: ["Gift cards can't be returned or refunded"]
        options: ["1 of 5", "1 of 1", "5 of 5"]
        answer: 0
        explain: "The one chunk that answers it is in, but last, behind four plausible distractors. Better: hybrid search, where the keyword 'gift card' would put it first, or a reranker."
      - q: "'Do you ship abroad, and what does it cost?' with k = 2. How many of the 2 relevant chunks are retrieved?"
        query: "Do you ship abroad, and what does it cost?"
        v: [0.3, 1]
        k: 2
        relevant: ["Orders ship within 2 days", "International shipping costs $15"]
        options: ["2 of 2", "1 of 2", "0 of 2"]
        answer: 0
        explain: "Cosines 0.98 and 0.98, well clear of third place (0.86). When the question's meaning matches the chunks', embeddings do well."
---

# Retrieval-Augmented Generation

<span class="lens-tag">deconstructing-complexity</span><span class="lens-tag">bottlenecks</span><span class="lens-tag">second-order</span>

*Stage 4 · Building with LLMs · stop 2 of 4*

::: tip How this page works (about 20 minutes)
You will **guess** first, **play the retriever** before you see the pipeline, **fill in** retrieval and the prompt, and finish by **writing down everything you remember**. Then 8 cards go into your [review deck](/review).
:::

## 0. Pretest

Answer before reading anything. Guessing wrong is fine: it makes the right answer stick harder when you meet it.

<Checkpoint id="pre1" />
<Checkpoint id="pre2" />
<Checkpoint id="pre3" />

## 1. Play: what does the model get to see?

<LabPlay id="rag" />

## 2. Reflect

<Checkpoint id="reflect" />

## 3. Look through the lenses

### 3a. Deconstructing complexity: two pipelines

RAG is two pipelines joined by an index. One runs ahead of time, one per question:

```
ahead of time:  documents → chunks (~300 tokens, some overlap) → embed → vector index
per question:   question → embed → top-k nearest chunks → prompt with sources → answer + citations
```

<Checkpoint id="pipeline" />
<Checkpoint id="chunk" />

```python
import numpy as np

def retrieve(question_vec, chunk_vecs, chunks, k=3):
    q = question_vec / np.linalg.norm(question_vec)
    m = chunk_vecs / np.linalg.norm(chunk_vecs, axis=1, keepdims=True)
    scores = m @ q
    top = np.argsort(-scores)[:k]
    return [chunks[i] for i in top]

def rag_prompt(question, passages):
    sources = "\n".join(f"[{i + 1}] {p}" for i, p in enumerate(passages))
    return (f"Answer using only the sources below, citing them like [1]. "
            f"If they don't contain the answer, say so.\n\n{sources}\n\n"
            f"Question: {question}")
```

This is the [embeddings](./embeddings) search plus the [prompting](./prompting) rules: data fenced off, the question last, and a permitted "not in the sources". Now write it yourself. Scroll the code above out of view first.

<FillTemplate />

### 3b. Bottlenecks: retrieval caps the answer

Whatever the model's quality, it answers from the top k. So measure retrieval separately, with questions whose relevant chunks you know:

```
recall@k   = relevant chunks retrieved ÷ relevant chunks that exist     did it find them?
precision  = relevant chunks retrieved ÷ k                               how much noise came along?
```

<Checkpoint id="recall" />
<Checkpoint id="hybrid" />

### 3c. Second-order thinking: a source makes a wrong answer convincing

RAG makes answers checkable, and it also gives wrong answers a real citation. The gift-card round would produce "Yes, within 30 days [1]", with [1] a genuine policy that doesn't apply.

<Checkpoint id="ground" />
<Checkpoint id="stale" />

## 4. Memory hooks

::: info The story
**An open-book exam where a librarian picks the pages.** The student writes well with whatever pages they get. Hand them the wrong chapter, and they write a confident, well-cited, wrong answer.
:::

::: info The picture
**A funnel**: thousands of chunks at the top, k at the bottom, and the model only ever sees the bottom.
:::

::: info The rhyme
**Not retrieved, not believed; rank it high, or it's not received.**
:::

::: info The numbers
Gift-card rule ranked **5th**: recall **0 of 1** at k = 2, precision **1 of 5** at k = 5. Chunks around **300** tokens to start.
:::

## 5. Spot it: retrieval or generation?

<Checkpoint id="d1" />
<Checkpoint id="d2" />
<Checkpoint id="d3" />
<Checkpoint id="d4" />
<Checkpoint id="d5" />

**The tells:**

- Wrong answer → was the answer in the retrieved chunks? If not, fix retrieval.
- Exact IDs, codes or names missed → add keyword search.
- Right chunk retrieved but ignored → rerank, fewer chunks, better position.
- Outdated answers → stale index.

## 6. Concept in one sentence

> **RAG retrieves the top-k chunks closest to the question and has the model answer only from them with citations, so retrieval recall and precision cap the answer's quality, and keyword search, reranking and a fresh index are how you raise that cap.**

## 7. Free recall

Write everything you remember about RAG, then compare with the key points.

<FreeRecall />

## 8. Lock it in

<ReviewDeck />

## Experiment (≤ 24 hours)

1. Take 30 notes or docs of your own, split them into paragraphs, and embed them (e.g. with `sentence-transformers`). Write 10 questions and, for each, which paragraphs answer it.
2. **Write your prediction first:** recall@3 across the 10 questions. Which question will fail?
3. Measure recall@3 and recall@10. For the failures, would a keyword search have found the paragraph?

---

[Road map](./) · Related: [Embeddings & Similarity Search](./embeddings) · [Prompting](./prompting) · [Tool Use & Agents](./tool-use-and-agents) · lens page [Bottlenecks](/lenses/systems/bottlenecks)
