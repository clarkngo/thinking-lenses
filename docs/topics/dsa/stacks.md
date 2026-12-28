---
title: Stacks & Monotonic Stack
summary: A stack holds the things still waiting for an answer.
order: 202
stage: 2
lenses: [deconstructing-complexity, first-principles, pattern-recognition]

checkpoints:
  pre1:
    kind: pretest
    q: "A forecast covers 100,000 days. For each day you want the number of days until a warmer day. Scanning forward from every day can take about 5 billion comparisons. What's the most the best approach needs?"
    options: ["About 5 billion", "About 200,000", "About 17"]
    answer: 1
    explain: "About 200,000: each day is pushed onto a stack once and popped at most once."
  pre2:
    kind: pretest
    q: "Is the bracket string '([)]' balanced?"
    options: ["Yes: two opens and two closes of each kind", "No"]
    answer: 1
    explain: "No. When ')' arrives, the most recent unclosed bracket is '[', not '('. Brackets have to close in last-opened, first-closed order: a stack."
  pre3:
    kind: pretest
    q: "Is a while loop inside a for loop always O(n²)?"
    options: ["Yes", "No: count how many times each item is handled"]
    answer: 1
    explain: "No. If every item enters and leaves a stack at most once, the inner loop runs at most n times in total. Section 3b."
  reflect:
    q: "In the game, what was always true about the temperatures on the stack, from bottom to top?"
    options: ["They never went up", "They were in no particular order", "They always went up"]
    answer: 0
    explain: "A new day first pops every colder day on top, so it always lands on a day at least as warm. The stack stays sorted by itself: a monotonic stack."
  bracket:
    q: "Checking '(a[b)': when ')' arrives, what's on top of the stack?"
    options: ["(", "["]
    answer: 1
    explain: "'[' is the most recent opener still waiting. It doesn't match ')', so the string isn't balanced."
  total:
    kind: predict
    q: "days_until_warmer runs on 100,000 days. At most how many pushes and pops are there in total?"
    accept: ["200000", "200,000", "2n", "199999", "199,999"]
    explain: "100,000 pushes (one per day) plus at most 100,000 pops (a day can only leave once): 200,000, whatever the temperatures."
  falling:
    kind: predict
    q: "The temperatures fall every single day for 100,000 days. How many pops happen?"
    options: ["0", "100,000", "About 5 billion"]
    answer: 0
    explain: "None: no day is ever warmer than the one before. Every day is pushed and waits forever, so every answer is 0."
  smaller:
    q: "You want the next SMALLER element instead of the next warmer one. What changes?"
    options: ["Pop while the top is bigger than the new item", "Loop from the end", "Use a queue instead"]
    answer: 0
    explain: "Flip one comparison. The stack then rises from bottom to top instead of falling."
  rectangle:
    q: "Largest rectangle in a histogram uses a monotonic stack. What waits on it?"
    options: ["Bars whose right edge isn't known yet", "The tallest bar seen so far", "Every bar, sorted by height"]
    answer: 0
    explain: "A bar's rectangle can stretch right until a shorter bar arrives. That shorter bar pops it and fixes its width."
  d1:
    kind: drill
    q: "Check that every HTML tag is closed, in the right order."
    options: ["Plain stack", "Monotonic stack", "Hash map", "Sliding window"]
    answer: 0
    explain: "Nesting: the most recently opened tag must close first."
  d2:
    kind: drill
    q: "For each day's stock price: how many consecutive days up to and including today had a price ≤ today's?"
    options: ["Plain stack", "Monotonic stack", "Hash map", "Sliding window"]
    answer: 1
    explain: "The stock span: the nearest bigger price to the left. Pop every price ≤ today and add up their spans."
  d3:
    kind: drill
    q: "Evaluate '3 4 + 2 *' (reverse Polish notation)."
    options: ["Plain stack", "Monotonic stack", "Hash map", "Sliding window"]
    answer: 0
    explain: "Push numbers; on an operator, pop two, push the result. Answer: 14."
  d4:
    kind: drill
    q: "For each element, find the next greater element to its right."
    options: ["Plain stack", "Monotonic stack", "Hash map", "Sliding window"]
    answer: 1
    explain: "The game exactly: the waiting items pop when something bigger arrives."
  d5:
    kind: drill
    q: "The longest substring with no repeated character."
    options: ["Plain stack", "Monotonic stack", "Hash map", "Sliding window"]
    answer: 3
    explain: "A contiguous range that grows and shrinks: sliding window, with a set inside."

template: |
  def days_until_warmer(temps):
      answer = [0] * len(temps)
      waiting = []                       # indexes; temps fall bottom → top
      for i, t in enumerate(temps):
          while [[waiting]] and temps[waiting[-1]] [[<]] t:
              j = [[waiting.pop()]]
              answer[j] = [[i - j]]
          [[waiting.append(i)]]
      return answer

recall:
  - "A stack is last in, first out: push and pop at the top, both O(1). In Python, a list with append and pop."
  - "A stack holds the things still waiting for an answer, where the most recent one gets answered first."
  - "Brackets: push openers; on a closer, pop and check it matches; at the end the stack must be empty."
  - "Monotonic stack: before pushing a new item, pop every waiting item it answers (e.g. every colder day)."
  - "The stack stays sorted by itself: for next-greater, it never rises from bottom to top."
  - "O(n) despite the while inside the for: each item is pushed once and popped at most once, so ≤ 2n operations."
  - "Push indexes, not values, when the answer is a distance (i − j)."
  - "Items left on the stack at the end never found an answer: 0 or −1."

cards:
  - q: "What does a stack hold, in one sentence?"
    a: "The things still waiting for an answer, where the most recent one is answered first."
  - q: "How do you check balanced brackets?"
    a: "Push each opener. On a closer, the stack must be non-empty and its pop must be the matching opener. At the end the stack must be empty."
  - q: "Days until a warmer day: what does the loop body do for day i?"
    a: "While the stack isn't empty and temps[top] < temps[i]: pop j, answer[j] = i − j. Then push i."
  - q: "Why is a monotonic stack O(n)?"
    a: "Count per item, not per loop: each index is pushed once and popped at most once, so ≤ 2n operations."
  - q: "Next greater vs next smaller: what changes?"
    a: "The comparison. Next greater pops while top < new; next smaller pops while top > new."
  - q: "Why push indexes rather than values?"
    a: "You can always read the value back as nums[j], and the index gives you the distance i − j and where to write the answer."
  - q: "Min Stack: how does getMin stay O(1)?"
    a: "Store (value, minimum so far) at each level. The minimum of the stack is the second item of the top pair."
  - q: "Name the tell for a monotonic stack."
    a: "For each item, find the nearest item to its left or right that is bigger or smaller."

practice:
  - lc: 20
    title: Valid Parentheses
    slug: valid-parentheses
    level: Easy
    hint: "Push openers. A closer must match the pop. Don't forget the two edge cases: closer on an empty stack, and openers left over at the end."
    sketch: |
      pairs = {')': '(', ']': '[', '}': '{'}
      stack = []
      for ch in s:
          if ch in pairs:
              if not stack or stack.pop() != pairs[ch]:
                  return False
          else:
              stack.append(ch)
      return not stack
  - lc: 496
    title: Next Greater Element I
    slug: next-greater-element-i
    level: Easy
    hint: "Run the monotonic stack over nums2 once, recording each value's next greater in a dict. Then look up each value of nums1."
    sketch: |
      nxt = {}
      stack = []
      for x in nums2:
          while stack and stack[-1] < x:
              nxt[stack.pop()] = x
          stack.append(x)
      return [nxt.get(x, -1) for x in nums1]
  - lc: 155
    title: Min Stack
    slug: min-stack
    level: Medium
    hint: "Each level of the stack remembers the minimum of everything at or below it. Store pairs."
    sketch: |
      class MinStack:
          def __init__(self):
              self.stack = []          # (value, min so far)

          def push(self, val):
              low = min(val, self.stack[-1][1]) if self.stack else val
              self.stack.append((val, low))

          def pop(self):
              self.stack.pop()

          def top(self):
              return self.stack[-1][0]

          def getMin(self):
              return self.stack[-1][1]
  - lc: 739
    title: Daily Temperatures
    slug: daily-temperatures
    level: Medium
    hint: "The game, as code. Push indexes; a warmer day pops and answers every colder day waiting on top."
    sketch: |
      answer = [0] * len(temperatures)
      stack = []
      for i, t in enumerate(temperatures):
          while stack and temperatures[stack[-1]] < t:
              j = stack.pop()
              answer[j] = i - j
          stack.append(i)
      return answer
  - lc: 402
    title: Remove K Digits
    slug: remove-k-digits
    level: Medium
    hint: "A bigger digit followed by a smaller one should go: keep the digits rising. Pop while k > 0 and the top is bigger than the new digit. Trim leftovers from the end and leading zeros."
    sketch: |
      stack = []
      for d in num:
          while k and stack and stack[-1] > d:
              stack.pop()
              k -= 1
          stack.append(d)
      if k:
          stack = stack[:-k]
      return "".join(stack).lstrip("0") or "0"
  - lc: 84
    title: Largest Rectangle in Histogram
    slug: largest-rectangle-in-histogram
    level: Hard
    hint: "Keep bars with rising heights. When a shorter bar arrives, every taller bar it pops has found its right edge; its left edge is where it started. Add a 0 at the end to flush the stack."
    sketch: |
      stack = []                 # (start index, height), heights rising
      best = 0
      for i, h in enumerate(heights + [0]):
          start = i
          while stack and stack[-1][1] >= h:
              j, height = stack.pop()
              best = max(best, height * (i - j))
              start = j
          stack.append((start, h))
      return best

arrays:
  warmer:
    mode: stack
    nums: [73, 74, 75, 71, 69, 72, 76, 73]
    intro: "For each day, how many days until a warmer one? Days wait on a stack until a warmer day arrives. For each new day, decide: pop the waiting day on top (today is its warmer day), or push today and move on."
    done: "Every day was pushed once and popped at most once, so the work is at most 2n however the temperatures go. Day 5 answered two waiting days at once, and day 6 answered two more."
---

# Stacks & Monotonic Stack

<span class="lens-tag">deconstructing-complexity</span><span class="lens-tag">first-principles</span><span class="lens-tag">pattern-recognition</span>

*Stage 2 · Linear Patterns · stop 2 of 4*

::: tip How this page works (about 25 minutes)
You will **guess** first, **run the stack yourself** before you see any rules, **fill in** the code, and finish by **writing down everything you remember**. Then 8 cards go into your review deck, and six LeetCode problems follow.
:::

## 0. Pretest

Answer before reading anything. Guessing wrong is fine: it makes the right answer stick harder when you meet it.

<Checkpoint id="pre1" />
<Checkpoint id="pre2" />
<Checkpoint id="pre3" />

## 1. Play: who's still waiting?

<ArrayPlay id="warmer" />

## 2. Reflect

<Checkpoint id="reflect" />

## 3. Look through the lenses

### 3a. Deconstructing complexity: one sentence first

A stack is **last in, first out**: you can only add to the top (`push`) or take from the top (`pop`), both O(1). That sounds limiting, but it matches a very common situation:

> **A stack holds the things still waiting for an answer, where the most recent one gets answered first.**

- Matching brackets: each `(` waits for its `)`, and the most recent open bracket must close first.
- Undo: the most recent action is undone first.
- Function calls: the most recent call returns first (the *call stack*, from the [Recursion](./recursion) stop).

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

<Checkpoint id="bracket" />

### 3b. First principles: why the monotonic stack is O(n)

For "days until warmer", the days still waiting have something in common: **their temperatures never rise from bottom to top**. Each new day first pops every colder day on top (it is their answer), and only then is pushed itself, so it always lands on a day at least as warm. The stack stays sorted by itself: a *monotonic* stack.

```python
def days_until_warmer(temps):
    answer = [0] * len(temps)
    waiting = []                         # indexes; temps fall bottom → top
    for i, t in enumerate(temps):
        while waiting and temps[waiting[-1]] < t:
            j = waiting.pop()            # day j finally found a warmer day: today
            answer[j] = i - j
        waiting.append(i)
    return answer
```

Why is a `while` inside a `for` still O(n)? Count what happens to each index, not each loop: **every index is pushed exactly once and popped at most once**.

<Checkpoint id="total" />
<Checkpoint id="falling" />

Now write it yourself. Scroll the code above out of view first.

<FillTemplate />

### 3c. Pattern recognition: "next greater" in disguise

| Problem | What waits on the stack | Pops when |
|---|---|---|
| Days until warmer / next greater element | days not yet beaten | a larger value arrives |
| Next smaller element | values not yet undercut | a smaller value arrives |
| Stock span (how many days back was the price ≤ today) | earlier higher prices | today's price beats them |
| Largest rectangle in a histogram | bars whose right edge is unknown | a shorter bar arrives |
| Remove k digits to make the smallest number | digits that might stay | a smaller digit arrives and k > 0 |

The tell: **for each item, find the nearest item to the left or right that is bigger or smaller.**

<Checkpoint id="smaller" />
<Checkpoint id="rectangle" />

## 4. Memory hooks

::: info The story
**The waiting room.** Each day sits down in a waiting room until a warmer day walks in. A warm day walks in and calls out everyone colder, newest first, and they all leave at once. Then it sits down itself.
:::

::: info The picture
**A staircase going down** from the bottom of the stack to the top. A new item knocks off every step lower than itself, then becomes the new bottom step of the stairs.
:::

::: info The rhyme
**Pushed once, popped once: that's 2n, not n².**
:::

::: info The numbers
100,000 days: at most **200,000** pushes and pops, instead of about **5 billion** comparisons scanning forward.
:::

## 5. Spot it: which tool?

<Checkpoint id="d1" />
<Checkpoint id="d2" />
<Checkpoint id="d3" />
<Checkpoint id="d4" />
<Checkpoint id="d5" />

**The tells:**

- Brackets, nesting, undo, "most recent first" → plain stack.
- "Next greater / next smaller / nearest larger to the left" → monotonic stack.
- A `while` popping inside a `for` → argue O(n) by counting pushes and pops, not loops.

## 6. Concept in one sentence

> **A monotonic stack keeps only the items still waiting for an answer, and each new item answers every waiting item it beats, so each item is pushed and popped at most once.**

## 7. Free recall

Write everything you remember about stacks, then compare with the key points.

<FreeRecall />

## 8. Lock it in

<ReviewDeck />

## 9. Practice on LeetCode

1. **Before you code, write:** what waits on the stack, and what event pops it.
2. **25 minutes without help.** Then log the attempt honestly.
3. Problems you couldn't solve alone come back on the [Review](/review) page in 3 days.

<PracticeSet />

::: tip Python toolkit
A plain list is the stack: `append`, `pop()`, and `stack[-1]` to peek (check `if stack` first). `collections.deque` if you also need the other end. `str.lstrip("0")` for leading zeros.
:::

## Experiment (≤ 24 hours)

1. Add counters for pushes and pops to `days_until_warmer`. Run it on 100,000 random temperatures, on a strictly falling list and on a strictly rising list.
2. **Write your prediction first:** for each input, how many pushes and how many pops?
3. Then write "next smaller element to the left" by changing only one comparison and the loop direction.

---

[← Sliding Window](./sliding-window) · [Road map](./) · Next stop: [Linked Lists →](./linked-lists)
