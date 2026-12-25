---
title: Two Pointers
summary: Each step rules out a whole row of possibilities, so O(n²) pairs take O(n) steps.
order: 104
stage: 1
lenses: [pattern-recognition, first-principles, framing-the-problem]
---

# Two Pointers

<span class="lens-tag">pattern-recognition</span><span class="lens-tag">first-principles</span><span class="lens-tag">framing-the-problem</span>

*Stage 1 · Foundations · stop 4 of 4*

## 1. The scenario

You have a **sorted** list of 1,000,000 product prices and a gift budget of exactly $100. Find two products that add up to $100, using no extra memory (the [hash map](./hash-maps) trick is off the table).

Checking every pair is ~500 billion checks. There is a way to do it in at most 1,000,000.

## 2. Reflect: what just happened?

The hash map version needed memory to remember what it had seen. This version has no memory at all, only the fact that the list is **sorted**. How could order alone replace memory?

## 3. Look through the lenses

### First principles: why it is allowed to skip

Put one pointer at the cheapest item (`l`) and one at the most expensive (`r`):

```python
def pair_with_sum(prices, target):
    l, r = 0, len(prices) - 1
    while l < r:
        s = prices[l] + prices[r]
        if s == target:
            return l, r
        if s < target:
            l += 1          # need more: drop the cheapest
        else:
            r -= 1          # need less: drop the most expensive
    return None
```

Why is it safe to move `l` when the sum is too small? Because `prices[r]` is the largest price still in play. If even `prices[l] + prices[r]` is too small, then `prices[l]` plus **anything** else is too small too. `prices[l]` cannot be part of any answer, so it is discarded, and so is every pair that contains it.

A walk-through with prices `[10, 25, 40, 55, 75, 90]` and a target of 95:

```
l=10  r=90   sum 100  too big    → r moves left   (90 + anything ≥ 10 is ≥ 100: drop 90)
l=10  r=75   sum  85  too small  → l moves right  (10 + anything ≤ 75 is ≤ 85: drop 10)
l=25  r=75   sum 100  too big    → r moves left
l=25  r=55   sum  80  too small  → l moves right
l=40  r=55   sum  95  ✓ found after 5 steps (there are 15 pairs)
```

At most n steps, because each step removes one item for good. **O(n) time, O(1) extra space.**

### Pattern recognition: three shapes of the same idea

| Shape | Pointers | Classic problems |
|---|---|---|
| **Opposite ends**, moving inward | `l` from the start, `r` from the end | pair sum in a sorted array, valid palindrome, container with most water |
| **Same direction**, fast and slow | `slow` marks where to write, `fast` reads ahead | remove duplicates in place, move zeros, cycle detection in a linked list |
| **Two sequences**, one pointer each | `i` in A, `j` in B | merge two sorted lists, is A a subsequence of B |

The common thread: **each pointer only moves forward**, so the total work is the total distance the pointers travel, which is O(n).

### Framing the problem: "sorted" is the clue, or can I sort it?

If the input is not sorted, ask whether order matters to the answer. For "do any two numbers add to the target?", it does not, so sorting first costs O(n log n) and then two pointers cost O(n): **O(n log n) total, still far better than O(n²)**, and with O(1) extra space unlike the hash map.

If the question asks for the **original indexes**, sorting destroys them. Then the hash map framing wins.

| Need | Use |
|---|---|
| Unsorted, need indexes, memory is fine | Hash map, O(n) time, O(n) space |
| Sorted (or sortable), little memory | Two pointers, O(n) or O(n log n) time, O(1) space |

## 4. Concept in one sentence

> **Two pointers work when every step can safely rule out one item for good, so scanning all pairs collapses into one pass.**

## 5. Experiment (≤ 24 hours)

1. Generate a sorted list of n random integers and a target that has exactly one valid pair. Count the loop iterations of `pair_with_sum` for n = 1,000, 10,000 and 100,000.
2. **Write your prediction first:** how many iterations, as a fraction of n?
3. Then solve "remove duplicates from a sorted array in place" with the fast/slow shape, without looking anything up.

## Spot it

- Input is **sorted**, and you need a pair or triple → opposite ends.
- "In place", "O(1) extra space", "without a new array" → fast and slow.
- Palindrome → opposite ends, comparing as you go.
- Two sorted inputs → one pointer each.

## Stage 1 complete

That is the end of **Foundations**. Before moving on, do the Stage 1 mastery check on the [road map](./#stage-1).

---

[← Hash Maps](./hash-maps) · [Road map](./) · Next stage: [Sliding Window →](./sliding-window)
