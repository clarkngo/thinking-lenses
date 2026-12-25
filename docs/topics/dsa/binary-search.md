---
title: Binary Search
summary: Halve the possibilities with every check, even when the problem never says "search".
order: 204
stage: 2
lenses: [framing-the-problem, first-principles, testing-not-guessing]
---

# Binary Search

<span class="lens-tag">framing-the-problem</span><span class="lens-tag">first-principles</span><span class="lens-tag">testing-not-guessing</span>

*Stage 2 · Linear Patterns · stop 4 of 4*

## 1. The scenario

Tests passed on Monday's release. Today they fail. There are 1,000 commits in between, and each test run takes 10 minutes.

Testing commits one by one could take up to 1,000 runs: about a week. `git bisect` finds the commit that broke it in **10 runs**: under two hours.

## 2. Reflect: what just happened?

Bisect never looked at most of the commits. It only needed one fact about the history to skip them. What is that fact, and where else is it true?

## 3. Look through the lenses

### Testing, not guessing: each test halves the suspects

The fact: **every commit before the bad one is good, every commit from it onward is bad.**

```
commit:  1  2  3 … 612 613 614 … 1000
result:  ✓  ✓  ✓ …  ✓   ✗   ✗  …   ✗
```

Test the middle commit. If it passes, the bug is in the right half; if it fails, it is in the left half (or is this commit). Either way, one test removes half the suspects.

```
1000 → 500 → 250 → 125 → 63 → 32 → 16 → 8 → 4 → 2 → 1     (10 tests)
```

Instead of guessing which commit looks suspicious, you run the cheapest experiment that cuts the possibilities in half.

### First principles: why log₂ n, and how not to get it wrong

Halving n until 1 is left takes log₂ n steps. That number grows absurdly slowly:

| n | checks needed |
|---|---|
| 1,000 | 10 |
| 1,000,000 | 20 |
| 1,000,000,000 | 30 |

Binary search is famous for off-by-one bugs, so use one template and keep one rule (the *invariant*): **the answer is always inside `[lo, hi]`.**

```python
def first_true(lo, hi, ok):
    """Smallest x in [lo, hi] where ok(x) is True.
    Assumes ok looks like False, False, …, True, True and ok(hi) is True."""
    while lo < hi:
        mid = (lo + hi) // 2
        if ok(mid):
            hi = mid          # mid could be the answer: keep it
        else:
            lo = mid + 1      # mid is not the answer, nor anything left of it
    return lo
```

Finding a value in a sorted array is one use: `first_true(0, len(a) - 1, lambda i: a[i] >= target)`, then check whether `a[i] == target`. (In Python, `bisect.bisect_left` is this, already written.)

### Framing the problem: binary search on the answer

The strongest use of binary search is on problems that never mention searching.

> *Packages with weights `[1, 2, 3, 4, 5, 6, 7, 8, 9, 10]` must ship in order within 5 days. What is the smallest ship capacity that works?*

Reframe it as a yes/no question about a number:

> *"Can a ship of capacity c do it in 5 days?"*

That question has the same shape as the commit history: if capacity c works, every bigger capacity also works.

```
capacity: 10 11 12 13 14 15 16 … 55
works?     ✗  ✗  ✗  ✗  ✗  ✓  ✓ …  ✓
```

```python
def ship_within_days(weights, days):
    def ok(cap):                       # greedy: load each day until the next package won't fit
        used, load = 1, 0
        for w in weights:
            if load + w > cap:
                used, load = used + 1, 0
            load += w
        return used <= days
    return first_true(max(weights), sum(weights), ok)    # → 15
```

The answer is between the heaviest package (10) and everything in one day (55). Binary search checks 5 capacities instead of up to 46, and each check is O(n): **O(n log(sum))** overall.

The tell: **"minimum X such that…" or "maximum X such that…", where a bigger X makes it easier (or harder) in only one direction.**

## 4. Concept in one sentence

> **Binary search works on any yes/no question whose answers switch from no to yes exactly once, and finds the switch point in log₂ n checks.**

## 5. Experiment (≤ 24 hours)

1. Write `first_true` from memory, then test it on the edge cases where bugs live: an array of size 1, size 2, a target smaller than every item, larger than every item, and repeated values.
2. Solve "Koko eating bananas" (minimum eating speed to finish piles within h hours) using `first_true` and a new `ok` function.
3. **Write your prediction first:** how many times will `ok` be called for piles summing to 1,000,000,000? Count the calls to check.

## Spot it

- Sorted array + "find", "first", "last", "insert position" → classic binary search.
- "Minimum speed / capacity / time such that…" with one-way feasibility → binary search on the answer.
- "Find where it broke" over a timeline → bisect.
- No monotonic yes/no shape → binary search does not apply.

## Stage 2 complete

That is the end of **Linear Patterns**. Do the Stage 2 mastery check on the [road map](./#stage-2) before moving on.

---

[← Linked Lists](./linked-lists) · [Road map](./)
