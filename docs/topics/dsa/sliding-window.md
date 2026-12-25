---
title: Sliding Window
summary: Reuse the last window's work, so every element enters once and leaves once.
order: 201
stage: 2
lenses: [pattern-recognition, stocks-and-flows, first-principles]
---

# Sliding Window

<span class="lens-tag">pattern-recognition</span><span class="lens-tag">stocks-and-flows</span><span class="lens-tag">first-principles</span>

*Stage 2 · Linear Patterns · stop 1 of 4*

## 1. The scenario

You have request counts for every second of a day: 86,400 numbers. Find the busiest 5-minute window (300 consecutive seconds).

The direct approach sums each window from scratch: 86,400 windows × 300 additions ≈ **26 million** additions. Fine for a day. For a year of data (31.5 million seconds) it is ≈ **9.5 billion**.

There is a version that does about two operations per second of data, no matter how wide the window is.

## 2. Reflect: what just happened?

Window 1 covers seconds 0–299. Window 2 covers seconds 1–300. They share 299 of their 300 numbers. The direct approach throws all of that shared work away and adds it up again. How much of the work is actually new each time the window moves?

## 3. Look through the lenses

### Stocks & flows: the window is a stock

Think of the window as a bucket. As it slides one step, **one number flows in on the right and one flows out on the left**. Nothing else changes.

```
sum(window 2) = sum(window 1) + counts[300] − counts[0]
```

```python
def busiest_window(counts, k):
    s = sum(counts[:k])            # fill the first window once
    best, start = s, 0
    for r in range(k, len(counts)):
        s += counts[r] - counts[r - k]     # inflow − outflow
        if s > best:
            best, start = s, r - k + 1
    return start, best
```

Every number enters the window once and leaves once: about **2n operations, O(n)**, whatever `k` is. A year of data is now ~63 million steps instead of ~9.5 billion.

### Pattern recognition: fixed vs. variable windows

The busiest-5-minutes problem has a **fixed** size. The more common interview shape has a **variable** size: grow the window on the right, shrink it from the left whenever a rule is broken.

*Longest substring with no repeated characters:*

```python
def longest_unique(s):
    window = set()
    l = best = 0
    for r, ch in enumerate(s):
        while ch in window:        # rule broken: shrink from the left
            window.remove(s[l])
            l += 1
        window.add(ch)             # grow on the right
        best = max(best, r - l + 1)
    return best
```

The `while` inside the `for` looks like O(n²), but it is not: `l` only moves forward, so across the whole run it moves at most n times in total. Same stock-and-flow argument: each character flows in once and out at most once.

| Shape | Moves | Typical wording |
|---|---|---|
| Fixed size k | both ends move together | "every window of size k", "moving average", "max sum of k consecutive" |
| Variable, longest valid | grow right; shrink left while invalid | "longest substring/subarray such that…" |
| Variable, shortest valid | grow right until valid; shrink left while still valid | "smallest subarray with sum ≥ target", "minimum window containing…" |

### First principles: when you are allowed to shrink

Shrinking from the left is only safe if **making the window smaller can never make a broken window valid in some other way you skipped**. For sums, that means the numbers must be **non-negative**.

Counterexample: smallest subarray with sum ≥ 7 in `[1, −10, 7]`.

```
r=0  window [1]          sum 1    < 7  → grow
r=1  window [1, −10]     sum −9   < 7  → grow
r=2  window [1, −10, 7]  sum −2   < 7  → end, "no answer"
```

The answer is `[7]`, length 1. The −10 broke the rule "adding numbers only increases the sum", so the window never had a reason to drop the left side. With negative numbers you need a different tool (prefix sums, sometimes with a monotonic deque).

Before using a variable window, check: **does growing the window only ever push the condition in one direction?**

## 4. Concept in one sentence

> **A sliding window updates the previous answer with what enters and what leaves, so each element is handled at most twice instead of once per window.**

## 5. Experiment (≤ 24 hours)

1. Generate 1,000,000 random per-second counts. Time the from-scratch version and `busiest_window` for k = 10, 100 and 1,000.
2. **Write your prediction first:** how does each version's time change as k grows by 10×?
3. Then run the "smallest subarray with sum ≥ target" window on an array with negative numbers and find an input where it gives the wrong answer, without looking at the counterexample above.

## Spot it

- "Contiguous" subarray or substring + "longest / shortest / maximum / at most k" → sliding window.
- Fixed size k → one add and one remove per step.
- Variable size → check that the condition is monotonic (non-negative numbers, counts of distinct items) before shrinking.
- Not contiguous (any subset) → not a window problem; think DP or backtracking.

---

[← Two Pointers](./two-pointers) · [Road map](./) · Next stop: [Stacks & Monotonic Stack →](./stacks)
