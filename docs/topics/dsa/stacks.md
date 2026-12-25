---
title: Stacks & Monotonic Stack
summary: A stack holds the things still waiting for an answer.
order: 202
stage: 2
lenses: [deconstructing-complexity, first-principles, pattern-recognition]
---

# Stacks & Monotonic Stack

<span class="lens-tag">deconstructing-complexity</span><span class="lens-tag">first-principles</span><span class="lens-tag">pattern-recognition</span>

*Stage 2 · Linear Patterns · stop 2 of 4*

## 1. The scenario

A weather app shows, for each of the next 100,000 days in a forecast, **how many days until a warmer day**.

The direct approach: for each day, scan forward until you find a warmer one. If temperatures mostly fall (a long cold spell), each scan runs to the end: up to ~5 billion comparisons.

A stack does it in at most 200,000 operations.

## 2. Reflect: what just happened?

When you scan forward from day 3, you pass days 4, 5, 6… and learn things about them too, then throw that away and scan again from day 4. What do the days still waiting for a warmer day have in common?

## 3. Look through the lenses

### Deconstructing complexity: one sentence first

A stack is **last in, first out**: you can only add to the top (`push`) or take from the top (`pop`), both O(1). That sounds limiting, but it matches a very common situation:

> **A stack holds the things still waiting for an answer, where the most recent one gets answered first.**

- Matching brackets: each `(` waits for its `)`, and the most recent open bracket must close first.
- Undo: the most recent action is undone first.
- Function calls: the most recent call returns first (the *call stack*).

```python
def balanced(text):
    pairs = {')': '(', ']': '[', '}': '{'}
    waiting = []
    for ch in text:
        if ch in '([{':
            waiting.append(ch)
        elif ch in pairs:
            if not waiting or waiting.pop() != pairs[ch]:
                return False
    return not waiting
```

`balanced("([)]")` is False: when `)` arrives, the most recent opener waiting is `[`, not `(`.

### First principles: why the monotonic stack is O(n)

For "days until warmer", the days still waiting have something in common: **their temperatures never increase from bottom to top**. Each new day first pops every colder day sitting on top (it is their answer), and only then is pushed itself, so it always lands on a day at least as warm. The stack stays sorted on its own: a *monotonic* stack.

```python
def days_until_warmer(temps):
    answer = [0] * len(temps)
    waiting = []                         # indexes; their temps decrease bottom → top
    for i, t in enumerate(temps):
        while waiting and temps[waiting[-1]] < t:
            j = waiting.pop()            # day j finally found a warmer day: today
            answer[j] = i - j
        waiting.append(i)
    return answer
```

With `[73, 74, 75, 71, 69, 72, 76, 73]` the answer is `[1, 1, 4, 2, 1, 1, 0, 0]`. On day 5 (72°), days 4 (69°) and 3 (71°) are popped together: one new warm day answers two waiting days.

Why is a `while` inside a `for` still O(n)? Count what happens to each index, not each loop: **every index is pushed exactly once and popped at most once**. Total work ≤ 2n, whatever the shape of the data.

### Pattern recognition: "next greater" in disguise

| Problem | What waits on the stack | Pops when |
|---|---|---|
| Days until warmer / next greater element | days not yet beaten | a larger value arrives |
| Next smaller element | values not yet undercut | a smaller value arrives |
| Stock span (how many days back was the price ≤ today) | earlier higher prices | today's price beats them |
| Largest rectangle in a histogram | bars whose right edge is unknown | a shorter bar arrives |
| Remove k digits to make the smallest number | digits that might stay | a smaller digit arrives and k > 0 |

The tell: **for each item, find the nearest item to the left or right that is bigger or smaller.**

## 4. Concept in one sentence

> **A monotonic stack keeps only the items still waiting for an answer, and each new item answers every waiting item it beats, so each item is pushed and popped at most once.**

## 5. Experiment (≤ 24 hours)

1. Add counters for pushes and pops to `days_until_warmer`. Run it on 100,000 random temperatures, on a strictly falling list and on a strictly rising list.
2. **Write your prediction first:** for each input, how many pushes and how many pops?
3. Then write "next smaller element to the left" by changing only one comparison and the loop direction.

## Spot it

- Brackets, nesting, undo, "most recent first" → plain stack.
- "Next greater / next smaller / nearest larger to the left" → monotonic stack.
- A `while` popping inside a `for` → argue O(n) by counting pushes and pops, not loops.

---

[← Sliding Window](./sliding-window) · [Road map](./) · Next stop: [Linked Lists →](./linked-lists)
