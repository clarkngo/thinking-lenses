---
title: Big-O
summary: Predict how code scales before you run it.
order: 101
stage: 1
lenses: [first-principles, pareto, testing-not-guessing]
---

# Big-O

<span class="lens-tag">first-principles</span><span class="lens-tag">pareto</span><span class="lens-tag">testing-not-guessing</span>

*Stage 1 · Foundations · stop 1 of 4*

## 1. The scenario

You write a check for duplicate user IDs:

```python
def has_duplicate(ids):
    for i in range(len(ids)):
        for j in range(i + 1, len(ids)):
            if ids[i] == ids[j]:
                return True
    return False
```

With 1,000 users it finishes instantly. The company grows to 1,000,000 users and the nightly job that calls it now takes **hours**: in Python the inner comparison runs at roughly 10–50 million per second, and there are about 500 billion of them.

## 2. Reflect: what just happened?

The input grew **1,000×**. The running time grew about **1,000,000×**. Nothing about the code changed. Guess before reading on: what rule connects those two numbers?

## 3. Look through the lenses

### First principles: count the work, not the seconds

Seconds depend on the machine, the language and the moon. What does not change is **how many basic steps the code takes as a function of n**.

The inner loop runs `n−1` times, then `n−2`, … down to 1:

```
(n−1) + (n−2) + … + 1 = n(n−1)/2 ≈ n²/2 comparisons
```

| n | comparisons |
|---|---|
| 1,000 | ~500,000 |
| 1,000,000 | ~500,000,000,000 |

Input ×1,000 → work ×1,000,000. That is the whole idea of **O(n²)**: double the input, quadruple the work.

Big-O is the answer to one question: **"if n doubles, what happens to the work?"**

| Big-O | n doubles → work | Typical source |
|---|---|---|
| O(1) | same | index into an array, hash lookup |
| O(log n) | +1 step | halving each time (binary search) |
| O(n) | ×2 | one pass |
| O(n log n) | a bit more than ×2 | good sorting |
| O(n²) | ×4 | loop inside a loop over the same data |
| O(2ⁿ) | squared | trying every subset |

### Pareto: only the dominant term matters

Say a function does exactly `n² + 100n + 5000` steps. At n = 10,000:

```
n²    = 100,000,000   (99%)
100n  =   1,000,000   (1%)
5000  =       5,000   (0.005%)
```

One term is almost all of the cost, and its share only grows with n. That is why Big-O drops constants and smaller terms: **O(n² + 100n + 5000) = O(n²)**. When optimising, find the dominant term first; shaving the others is wasted effort.

The flip side: constants *do* matter at small n. An O(n²) insertion sort beats an O(n log n) merge sort on 10 items, which is why real sort libraries switch to insertion sort for small pieces.

### Testing, not guessing: check your Big-O with a stopwatch

You can verify a Big-O claim without any maths: time the code at n, 2n, 4n and look at the **ratio** between runs.

- ratio ≈ 2 → O(n)
- ratio ≈ 4 → O(n²)
- ratio ≈ 1 → O(1) or O(log n)

The fix for the scenario, a set, turns the inner loop into a hash lookup:

```python
def has_duplicate(ids):
    seen = set()
    for x in ids:          # n times
        if x in seen:      # O(1) on average
            return True
        seen.add(x)
    return False
```

O(n): a million IDs takes well under a second. (Why `x in seen` is O(1) is the [Hash Maps](./hash-maps) stop.)

## 4. Concept in one sentence

> **Big-O describes how the amount of work grows when the input grows, keeping only the term that dominates for large inputs.**

## 5. Experiment (≤ 24 hours)

1. Time both versions of `has_duplicate` on lists of unique random IDs of size 1,000, 2,000, 4,000 and 8,000.
2. **Before running, write down your prediction** for the ratio between consecutive runs of each version.
3. Compute the actual ratios. Which version matched O(n²), and at what n did the set version stop looking like it takes zero time?

## Spot it

- A loop inside a loop over the **same** data → suspect O(n²).
- Halving the problem each step → O(log n).
- `in` / `contains` on a **list** inside a loop → hidden O(n²). On a set or map → O(n).

---

[← Road map](./) · Next stop: [Arrays & Strings →](./arrays-and-strings)
