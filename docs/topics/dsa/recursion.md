---
title: Recursion
summary: Solve the smallest case directly, and trust a smaller call to solve the rest. State the contract first, then count the calls.
order: 301
stage: 3
lenses: [deconstructing-complexity, first-principles, testing-not-guessing]

checkpoints:
  pre1:
    kind: pretest
    q: "f(n) calls f(n − 1) and f(n − 2) and adds the results; f(0) = 0, f(1) = 1. How many calls does f(30) make in total?"
    options: ["About 30", "About 900", "About 2.7 million"]
    answer: 2
    explain: "2,692,537. Each call makes two more, so the call tree grows like 1.6ⁿ. The same small values are recomputed over and over. Section 3b fixes it."
  pre2:
    kind: pretest
    q: "A recursive function has no base case. What happens in Python?"
    options: ["It returns None", "It runs forever", "RecursionError after about 1,000 nested calls"]
    answer: 2
    explain: "Every call adds a frame to the call stack. Python stops at a depth of 1,000 by default and raises RecursionError."
  pre3:
    kind: pretest
    q: "To compute x¹⁰⁰⁰⁰⁰⁰ with recursion, what is the fewest number of calls you need?"
    options: ["About 1,000,000", "About 1,000", "About 20"]
    answer: 2
    explain: "About 20. xⁿ = (x^(n/2))², so each call halves n: 1,000,000 → 500,000 → … → 0 in 21 calls."
  reflect:
    q: "In the game, why couldn't f(4) be the first call to return?"
    options:
      - "Because it is the biggest number"
      - "Because a call returns only after every call it made has returned"
      - "Because Python runs calls from left to right"
    answer: 1
    explain: "f(4) needs f(3) and f(2) first. Calls return bottom-up: the deepest calls finish first, and their answers flow back up."
  contract:
    q: "You're writing count_files(folder). What should you write first?"
    options:
      - "The loop over every file on the disk"
      - "The contract: 'given a folder, returns how many files are inside it, at any depth', plus the case with no subfolders"
      - "A global counter"
    answer: 1
    explain: "With the contract written down, the body is easy: files directly in this folder + count_files(sub) for each subfolder. You trust the contract for the smaller call instead of tracing it."
  calls:
    kind: predict
    q: "Add @cache to f. How many times does the function body actually run for f(30) now?"
    accept: ["31"]
    explain: "31: once for each of f(0)…f(30). Every other call finds its answer in the cache. 2.7 million → 31."
  depth:
    q: "sum_list(xs) = xs[0] + sum_list(xs[1:]). Why is this a bad idea for a list of 100,000 numbers in Python?"
    options:
      - "Addition is slow"
      - "It recurses 100,000 deep (RecursionError at 1,000), and each xs[1:] copies the list, making it O(n²)"
      - "Lists can't be sliced"
    answer: 1
    explain: "Two costs hide in one line: depth n, and an O(n) copy per call. Recursion fits when the problem branches or shrinks fast; a plain loop fits a flat list."
  d1:
    kind: drill
    q: "Add up a list of 1,000,000 numbers."
    options: ["Plain loop", "Recursion", "Recursion + memo"]
    answer: 0
    explain: "Flat data, nothing branches: a loop (or sum()). Recursion would be a million frames deep."
  d2:
    kind: drill
    q: "Total size of a folder, including every nested subfolder."
    options: ["Plain loop", "Recursion", "Recursion + memo"]
    answer: 1
    explain: "The data is shaped like a tree, so the code is too: size(folder) = own files + size(each subfolder)."
  d3:
    kind: drill
    q: "Count the ways to climb 40 stairs taking 1 or 2 steps at a time."
    options: ["Plain loop", "Recursion", "Recursion + memo"]
    answer: 2
    explain: "ways(n) = ways(n − 1) + ways(n − 2): the same subproblems repeat, like f above. Without memo it's about 331 million calls; with it, 41."
  d4:
    kind: drill
    q: "Evaluate a nested expression like (1 + (2 * (3 + 4)))."
    options: ["Plain loop", "Recursion", "Recursion + memo"]
    answer: 1
    explain: "Each parenthesis contains a smaller expression of the same kind: recursion mirrors the nesting."
  d5:
    kind: drill
    q: "Compute the 10,000th Fibonacci number."
    options: ["Plain loop", "Recursion", "Recursion + memo"]
    answer: 0
    explain: "Memoized recursion would still go 10,000 calls deep and crash. Two variables in a loop: a, b = b, a + b."

template: |
  def power(x, n):
      if n == 0:
          return [[1]]
      half = power(x, [[n // 2]])
      if n % 2 == 0:
          return [[half * half]]
      return [[half * half * x||x * half * half]]

recall:
  - "Recursion: handle the smallest case directly (base case), and solve everything else with a call on a smaller input."
  - "Write the contract first: 'given X, returns Y'. Then trust it for the smaller call instead of tracing every level."
  - "Every call needs to move towards the base case, or it never stops."
  - "Calls return bottom-up: a call finishes only after every call it made has finished."
  - "Each active call is a frame on the call stack; Python stops at depth 1,000 (RecursionError)."
  - "Count the calls: two calls per level means about 2ⁿ (f(30) makes 2.7 million calls)."
  - "Memoization (@cache) runs each distinct input once: f(30) drops to 31 calls."
  - "Halving recursion is fast: power(x, n) needs about log₂ n calls (21 for a million)."

cards:
  - q: "The two parts every recursive function needs."
    a: "1. A base case solved directly (the smallest input).\n2. A recursive case that calls itself on a smaller input and builds the answer from it."
  - q: "What is the 'recursive contract', and why write it first?"
    a: "One sentence: 'given X, returns Y'. With it written down you trust the smaller call to keep it, instead of tracing every level in your head."
  - q: "In what order do recursive calls return?"
    a: "Bottom-up: the deepest calls return first. A call returns only after every call it made has returned."
  - q: "How many calls does naive f(30) = f(29) + f(28) make? With @cache?"
    a: "About 2.7 million (grows like 1.6ⁿ).\nWith @cache: 31, one per distinct input."
  - q: "Write power(x, n) in O(log n)."
    a: "def power(x, n):\n    if n == 0:\n        return 1\n    half = power(x, n // 2)\n    if n % 2 == 0:\n        return half * half\n    return half * half * x"
  - q: "Python's recursion limit, and what to do when you'd exceed it."
    a: "About 1,000 frames by default. Convert to a loop or an explicit stack (or raise it with sys.setrecursionlimit and accept the risk)."
  - q: "How do you estimate a recursive function's running time?"
    a: "Number of calls × work per call. Draw the call tree: branches per call ^ depth. Memo: number of distinct inputs × work per call."
  - q: "Two hidden costs in sum_list(xs) = xs[0] + sum_list(xs[1:])?"
    a: "Depth n (crashes past ~1,000) and an O(n) slice copy per call, so O(n²) total. Pass an index instead, or use a loop."

practice:
  - lc: 509
    title: Fibonacci Number
    slug: fibonacci-number
    level: Easy
    hint: "Write the naive recursion first, then add @cache and count how much faster it is. Then try a loop with two variables."
    sketch: |
      @cache
      def f(k):
          return k if k < 2 else f(k - 1) + f(k - 2)
      return f(n)
  - lc: 21
    title: Merge Two Sorted Lists
    slug: merge-two-sorted-lists
    level: Easy
    hint: "Contract: 'given two sorted lists, returns them merged'. The smaller head goes first; its next is the merge of everything else."
    sketch: |
      if not list1 or not list2:
          return list1 or list2
      if list1.val <= list2.val:
          list1.next = self.mergeTwoLists(list1.next, list2)
          return list1
      list2.next = self.mergeTwoLists(list1, list2.next)
      return list2
  - lc: 50
    title: Pow(x, n)
    slug: powx-n
    level: Medium
    hint: "Halve n each call: xⁿ = (x^(n//2))², times one more x if n is odd. Negative n: 1 / x^(−n)."
    sketch: |
      if n < 0:
          return 1 / self.myPow(x, -n)
      if n == 0:
          return 1.0
      half = self.myPow(x, n // 2)
      return half * half if n % 2 == 0 else half * half * x
  - lc: 779
    title: K-th Symbol in Grammar
    slug: k-th-symbol-in-grammar
    level: Medium
    hint: "Don't build the rows (row 30 has 500 million symbols). Symbol k in row n comes from symbol (k + 1) // 2 in row n − 1: same value if k is odd, flipped if even."
    sketch: |
      if n == 1:
          return 0
      parent = self.kthGrammar(n - 1, (k + 1) // 2)
      return parent if k % 2 == 1 else 1 - parent
  - lc: 394
    title: Decode String
    slug: decode-string
    level: Medium
    hint: "Every [ ... ] holds a smaller string of the same kind. Contract: parse(i) decodes from position i up to the matching ], and returns the text and where it stopped."
    sketch: |
      def parse(i):
          out, num = [], 0
          while i < len(s):
              ch = s[i]
              if ch.isdigit():
                  num = num * 10 + int(ch)
              elif ch == "[":
                  inner, i = parse(i + 1)
                  out.append(inner * num)
                  num = 0
              elif ch == "]":
                  return "".join(out), i
              else:
                  out.append(ch)
              i += 1
          return "".join(out), i
      return parse(0)[0]
  - lc: 1106
    title: Parsing A Boolean Expression
    slug: parsing-a-boolean-expression
    level: Hard
    hint: "Same shape as Decode String. parse(i) evaluates the expression starting at i and returns (value, next index). An operator's arguments are smaller expressions."
    sketch: |
      def parse(i):
          ch = expression[i]
          if ch == "t":
              return True, i + 1
          if ch == "f":
              return False, i + 1
          vals = []
          i += 2                          # skip the operator and "("
          while expression[i] != ")":
              if expression[i] == ",":
                  i += 1
                  continue
              v, i = parse(i)
              vals.append(v)
          if ch == "!":
              res = not vals[0]
          elif ch == "&":
              res = all(vals)
          else:
              res = any(vals)
          return res, i + 1
      return parse(0)[0]

trees:
  fib:
    mode: returns
    tree:
      v: f(4)
      val: 3
      c:
        - v: f(3)
          val: 2
          c:
            - v: f(2)
              val: 1
              c: [{ v: f(1), val: 1 }, { v: f(0), val: 0 }]
            - { v: f(1), val: 1 }
        - v: f(2)
          val: 1
          c: [{ v: f(1), val: 1 }, { v: f(0), val: 0 }]
    intro: "f(n) = f(n − 1) + f(n − 2), with f(0) = 0 and f(1) = 1. Each box is one call. Tap the calls in the order they return; a call can only return after every call it made has returned."
    done: "Nine calls for f(4), and f(2) was computed twice from scratch. For f(30) the same tree has 2,692,537 calls. Notice where the answers came from: the bottom boxes, flowing up."
---

# Recursion

<span class="lens-tag">deconstructing-complexity</span><span class="lens-tag">first-principles</span><span class="lens-tag">testing-not-guessing</span>

*Stage 3 · Recursion & Trees · stop 1 of 4*

::: tip How this page works (about 25 minutes)
You will **guess** before you read, **play the call stack** before you're told how it works, **fill in** the code instead of copying it, and finish by **writing down everything you remember**. Then 8 cards go into your review deck, and six LeetCode problems turn recognizing the pattern into solving with it.
:::

## 0. Pretest

Answer before reading anything. Guessing wrong is fine: it makes the right answer stick harder when you meet it.

<Checkpoint id="pre1" />
<Checkpoint id="pre2" />
<Checkpoint id="pre3" />

## 1. Play: be the call stack

<TreePlay id="fib" />

## 2. Reflect

<Checkpoint id="reflect" />

## 3. Look through the lenses

### 3a. Deconstructing complexity: solve the small case, trust the rest

Recursion splits a problem into **the same problem, smaller**, plus a little work. You need exactly two things:

1. **A base case** you can answer directly: an empty list, a leaf, n = 0.
2. **A recursive case** that calls the function on a smaller input and builds the answer from it.

The trick that makes recursion easy instead of dizzying: write the **contract** first, one sentence of the form *"given X, returns Y"*. Then, inside the function, **trust** the contract for the smaller call. Don't trace it.

```python
def count_files(folder):
    """Given a folder, returns how many files are inside it, at any depth."""
    total = len(folder.files)                    # the little work
    for sub in folder.subfolders:
        total += count_files(sub)                # trust the contract
    return total                                 # base case: no subfolders → loop does nothing
```

<Checkpoint id="contract" />

### 3b. First principles: count the calls

Each call does a little work, so the running time is **calls × work per call**. Draw the call tree and count:

```
f(30) → two calls → four → eight → …   about 1.6 per level, 30 levels deep
        f(30) makes 2,692,537 calls
```

Most of those calls repeat work already done: f(2) is computed hundreds of thousands of times. Remember each answer the first time (**memoization**) and every distinct input runs once:

```python
from functools import cache

@cache
def f(n):
    return n if n < 2 else f(n - 1) + f(n - 2)
```

<Checkpoint id="calls" />

The other direction works too: a call tree with **one** branch that **halves** the input is tiny. xⁿ = (x^(n/2))², so power(x, 1,000,000) needs 21 calls instead of a million multiplications:

```python
def power(x, n):
    if n == 0:
        return 1
    half = power(x, n // 2)          # one call, half the size
    if n % 2 == 0:
        return half * half
    return half * half * x
```

Now write it yourself. Scroll the code above out of view first.

<FillTemplate />

### 3c. Testing, not guessing: the stack is real memory

Every call that hasn't returned yet is a **frame** on the call stack, holding its local variables. In the game, the boxes waiting for their children were the stack. Python allows about **1,000** frames, then raises `RecursionError`. Three quick tests catch most recursion bugs before they bite:

| test | catches |
|---|---|
| the smallest input (empty, 0, a leaf) | a missing or wrong base case |
| an input one step bigger | a recursive case that doesn't shrink |
| a large input (10⁵) | depth over 1,000, or an O(n) copy per call |

<Checkpoint id="depth" />

## 4. Memory hooks

::: info The story
**Russian dolls.** To count the dolls, open one and ask the doll inside how many it holds. The smallest doll answers "just me" (base case), and the answers come back out, one doll at a time.
:::

::: info The picture
**Boxes waiting on boxes.** A call can only close once every box it opened has closed. Answers flow **up**.
:::

::: info The rhyme
**State the contract, trust the call.** And: **shrink it, or it never stops.**
:::

::: info The numbers
Stack limit **1,000**. f(30): **2.7 million** calls naive, **31** with `@cache`. power(x, 10⁶): **21** calls.
:::

## 5. Spot it: which tool?

<Checkpoint id="d1" />
<Checkpoint id="d2" />
<Checkpoint id="d3" />
<Checkpoint id="d4" />
<Checkpoint id="d5" />

**Recursion fits when:** the data is nested or tree-shaped (folders, expressions, trees, JSON), or the problem splits into smaller copies of itself.

**Add memo when:** the same smaller inputs come up again and again.

**Use a loop when:** the data is flat, or the depth would pass 1,000.

## 6. Concept in one sentence

> **Recursion solves the smallest case directly and trusts a call on a smaller input to solve the rest; state the contract first, then count the calls, and memoize when they repeat.**

## 7. Free recall

Writing down what you remember, without looking, strengthens memory more than reading the page again. Write everything you remember about recursion, then compare with the key points.

<FreeRecall />

## 8. Lock it in

Recall each card from memory before you reveal the answer. Your ratings decide when each card comes back: tomorrow, then 3 days, a week, 3 weeks, 2 months.

<ReviewDeck />

## 9. Practice on LeetCode

1. **Before you code, write the contract** ("given X, returns Y") and the base case.
2. **Give yourself 25 minutes without help.** Struggling first is what builds the skill.
3. **Log every attempt honestly.** Problems you couldn't solve alone come back on the [Review](/review) page in 3 days.

<PracticeSet />

::: tip Python toolkit
`from functools import cache` then `@cache` on a function memoizes it (arguments must be hashable: tuples, not lists). Inside a LeetCode method, call yourself as `self.methodName(...)`, or define a nested helper function. Pass an index (`i`) instead of slicing (`xs[1:]`) to avoid O(n) copies.
:::

## Experiment (≤ 24 hours)

1. Write naive `f(n)` with a global counter that increments on every call.
2. **Write your prediction first:** how many calls for f(20)? For f(25)? (Hint: each +5 multiplies the calls by about 11.)
3. Run both, then add `@cache` and run again. Finally, call the memoized version on f(5000): predict whether it crashes, then check.

---

[← Binary Search](./binary-search) · [Road map](./) · Next stop: [Tree DFS & BFS →](./trees)
