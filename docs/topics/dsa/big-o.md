---
title: Big-O
summary: Predict how code scales before you run it, by asking one question - if n doubles, what happens to the work?
order: 101
stage: 1
lenses: [first-principles, pareto, testing-not-guessing]

checkpoints:
  pre1:
    kind: pretest
    q: "Some code takes 1 second on 1,000 items. It has a loop inside a loop over the same list. About how long on 10,000 items?"
    options: ["10 seconds", "100 seconds", "1,000 seconds"]
    answer: 1
    explain: "100 seconds. 10× the items means 10 × 10 = 100× the pairs to check. That is what O(n²) means."
  pre2:
    kind: pretest
    q: "For n = 10, which does fewer steps: 50·n or n²?"
    options: ["50·n", "n²"]
    answer: 1
    explain: "n²: 100 steps against 500. Big-O says n² loses for large n (past n = 50 here), not that it loses everywhere. The game shows this."
  pre3:
    kind: pretest
    q: "A LeetCode problem says n ≤ 100,000. Will an O(n²) solution in Python pass?"
    options: ["Yes", "No"]
    answer: 1
    explain: "No. 100,000² is 10 billion steps, and Python does roughly 10–50 million simple steps a second: that's minutes, and the limit is about a second."
  reflect:
    q: "In the game, which two pieces of code swapped places between n = 10 and n = 1,000,000?"
    options: ["50·n and n²", "log n and n", "n² and 2ⁿ"]
    answer: 0
    explain: "At n = 10, n² (100) beats 50·n (500). At a million, n² is a trillion and 50·n is 50 million. Constants decide small inputs; the growth rate decides big ones."
  double:
    kind: predict
    q: "Code is O(n²). n doubles. The work is multiplied by what?"
    accept: ["4", "×4", "x4", "4x", "4×", "four"]
    explain: "4: (2n)² = 4n². For O(n) it's 2, for O(log n) it's one extra step, and for O(2ⁿ) the work is squared."
  nested:
    q: "`for i in range(n):` with `for j in range(5):` inside. What is the Big-O?"
    options: ["O(n)", "O(n²)", "O(5n²)"]
    answer: 0
    explain: "O(n). The inner loop runs 5 times whatever n is, so the total is 5n. Nested loops only mean O(n²) when both loops grow with n."
  halving:
    kind: predict
    q: "`while n > 1: n //= 2`. How many times does this loop run when n = 1,000,000?"
    accept: ["20", "19", "about 20", "~20"]
    explain: "About 20, because 2²⁰ ≈ 1,000,000. Anything that halves the problem each step is O(log n)."
  dominant:
    q: "A function does n² + 100n + 5,000 steps. At n = 10,000, what share of the work is the n² term?"
    options: ["About 50%", "About 90%", "About 99%"]
    answer: 2
    explain: "n² = 100,000,000 and 100n = 1,000,000: n² is 99% of the total, and its share keeps growing with n. So the whole thing is O(n²)."
  ratio:
    kind: predict
    q: "Timings: n = 1,000 → 0.02 s, n = 2,000 → 0.08 s, n = 4,000 → 0.32 s. What is the Big-O?"
    options: ["O(n)", "O(n log n)", "O(n²)", "O(2ⁿ)"]
    answer: 2
    explain: "Each doubling multiplies the time by 4: O(n²). A ratio near 2 means O(n); a ratio near 1 means O(1) or O(log n)."
  hidden:
    q: "`if x in seen:` runs inside a loop over n items, and `seen` is a list. What is the Big-O?"
    options: ["O(n)", "O(n²)"]
    answer: 1
    explain: "O(n²). `in` on a list scans it, which is O(n), and it runs n times. Make `seen` a set and the same line is O(1) on average, so the whole loop is O(n)."
  d1:
    kind: drill
    q: "Sort the list, then make one pass over it."
    options: ["O(1)", "O(log n)", "O(n)", "O(n log n)", "O(n²)"]
    answer: 3
    explain: "Sorting is O(n log n) and the pass is O(n). Keep the dominant term: O(n log n)."
  d2:
    kind: drill
    q: "Look up one key in a dict."
    options: ["O(1)", "O(log n)", "O(n)", "O(n log n)", "O(n²)"]
    answer: 0
    explain: "O(1) on average: the key is hashed straight to a slot. That's the Hash Maps stop."
  d3:
    kind: drill
    q: "For each item in a list, call `nums.index(item)`."
    options: ["O(1)", "O(log n)", "O(n)", "O(n log n)", "O(n²)"]
    answer: 4
    explain: "`index` scans the list from the start, O(n), and it runs n times: O(n²), hidden in one innocent-looking call."
  d4:
    kind: drill
    q: "Binary search in a sorted list of n items."
    options: ["O(1)", "O(log n)", "O(n)", "O(n log n)", "O(n²)"]
    answer: 1
    explain: "Each check halves what's left: O(log n), about 20 checks for a million items."
  d5:
    kind: drill
    q: "Sum a list, then sum it a second time."
    options: ["O(1)", "O(log n)", "O(n)", "O(n log n)", "O(n²)"]
    answer: 2
    explain: "2n steps. Constants are dropped: O(n). Two loops one after the other add; only loops inside each other multiply."

template: |
  def has_duplicate(ids):
      seen = [[set()]]
      for x in ids:
          if x [[in seen]]:            # O(1) on average
              return True
          seen.[[add(x)]]
      return [[False]]

recall:
  - "Big-O answers one question: if n doubles, what happens to the work?"
  - "Count basic steps as a function of n, not seconds: seconds depend on the machine, steps don't."
  - "O(1) same, O(log n) +1 step, O(n) ×2, O(n log n) a bit more than ×2, O(n²) ×4, O(2ⁿ) squared."
  - "Keep only the dominant term and drop constants: n² + 100n + 5,000 is O(n²)."
  - "Constants still matter for small n: 50·n loses to n² below n = 50."
  - "Loops one after another add (O(n) + O(n) = O(n)); loops inside each other multiply, but only if both grow with n."
  - "Hidden loops count: `in` on a list, `list.index`, `insert(0, x)` and string `+=` are each O(n)."
  - "Check a claim with a stopwatch: time n, 2n, 4n; a ratio of 2 means O(n), 4 means O(n²)."

cards:
  - q: "What single question does Big-O answer?"
    a: "If the input size n doubles, what happens to the amount of work?"
  - q: "n doubles. What happens to the work for O(1), O(log n), O(n), O(n²), O(2ⁿ)?"
    a: "Same; one more step; ×2; ×4; squared."
  - q: "Why does Big-O drop constants and smaller terms?"
    a: "For large n the biggest term is almost all the work: at n = 10,000, n² is 99% of n² + 100n + 5,000, and its share keeps growing."
  - q: "When do nested loops NOT make O(n²)?"
    a: "When the inner loop's length doesn't grow with n (e.g. 5 iterations, or 26 letters). Then it's a constant factor: O(n)."
  - q: "Why is `if x in seen` inside a loop O(n²) when seen is a list, and O(n) when it is a set?"
    a: "`in` scans a list (O(n)) but hashes into a set (O(1) on average). It runs n times either way."
  - q: "How many halvings take 1,000,000 down to 1?"
    a: "About 20, since 2²⁰ ≈ 1,000,000 (and 2¹⁰ ≈ 1,000). That's why O(log n) feels like O(1)."
  - q: "How do you check a Big-O claim without maths?"
    a: "Time the code at n, 2n and 4n and look at the ratios: about 2 → O(n), about 4 → O(n²), about 1 → O(1) or O(log n)."
  - q: "n ≤ 100,000 in a problem's constraints. What does that rule out in Python?"
    a: "O(n²): 10 billion steps at 10–50 million a second is minutes. Aim for O(n log n) or O(n)."

practice:
  - lc: 217
    title: Contains Duplicate
    slug: contains-duplicate
    level: Easy
    hint: "n is up to 10⁵, so comparing every pair (5 billion) is too slow. What makes 'have I seen this?' O(1)?"
    sketch: |
      seen = set()
      for x in nums:
          if x in seen:
              return True
          seen.add(x)
      return False
  - lc: 268
    title: Missing Number
    slug: missing-number
    level: Easy
    hint: "You know what 0 + 1 + … + n adds up to without looking at the list. O(n) time, O(1) memory."
    sketch: |
      n = len(nums)
      return n * (n + 1) // 2 - sum(nums)
  - lc: 121
    title: Best Time to Buy and Sell Stock
    slug: best-time-to-buy-and-sell-stock
    level: Easy
    hint: "Every (buy, sell) pair is O(n²). In one pass, carry the lowest price so far: today's best profit is today − lowest."
    sketch: |
      best, low = 0, float('inf')
      for p in prices:
          low = min(low, p)
          best = max(best, p - low)
      return best
  - lc: 238
    title: Product of Array Except Self
    slug: product-of-array-except-self
    level: Medium
    hint: "Recomputing each product is O(n²), and division is banned. The answer at i is (product of everything left of i) × (product of everything right of i): two passes."
    sketch: |
      n = len(nums)
      out = [1] * n
      left = 1
      for i in range(n):
          out[i] = left
          left *= nums[i]
      right = 1
      for i in range(n - 1, -1, -1):
          out[i] *= right
          right *= nums[i]
      return out
  - lc: 53
    title: Maximum Subarray
    slug: maximum-subarray
    level: Medium
    hint: "All subarrays is O(n²) (or O(n³) if you re-sum them). At each index, the best subarray ending here either extends the previous one or starts fresh."
    sketch: |
      best = cur = nums[0]
      for x in nums[1:]:
          cur = max(x, cur + x)
          best = max(best, cur)
      return best
  - lc: 41
    title: First Missing Positive
    slug: first-missing-positive
    level: Hard
    hint: "O(n) time and O(1) memory rules out sorting and sets. The answer is in 1..n+1, so use the array itself: put each value v at index v − 1."
    sketch: |
      n = len(nums)
      for i in range(n):
          while 1 <= nums[i] <= n and nums[nums[i] - 1] != nums[i]:
              j = nums[i] - 1
              nums[i], nums[j] = nums[j], nums[i]
      for i in range(n):
          if nums[i] != i + 1:
              return i + 1
      return n + 1

ranks:
  growth:
    rounds: [10, 1000000]
    intro: "Seven pieces of code, each labelled with how many steps it takes for n items. Tap them in order from the fewest steps to the most, first for n = 10, then for a million."
    items:
      - { label: "1", code: "return nums[0]", f: "1" }
      - { label: "log₂ n", code: "binary search", f: "Math.log2(n)" }
      - { label: "n", code: "for x in nums: …", f: "n" }
      - { label: "n log₂ n", code: "sorted(nums)", f: "n * Math.log2(n)" }
      - { label: "50·n", code: "for x in nums:\n  50 steps", f: "50 * n" }
      - { label: "n²", code: "for x in nums:\n  for y in nums: …", f: "n * n" }
      - { label: "2ⁿ", code: "try every subset", f: "2 ** n" }
    done: "Only 50·n and n² swapped places. For small inputs, constant factors decide; for big inputs, the growth rate decides, and nothing else comes close. That second ordering is what Big-O describes."
---

# Big-O

<span class="lens-tag">first-principles</span><span class="lens-tag">pareto</span><span class="lens-tag">testing-not-guessing</span>

*Stage 1 · Foundations · stop 1 of 4*

::: tip How this page works (about 25 minutes)
You will **guess** first, **rank code by its work** before you see any rules, **fill in** the code, and finish by **writing down everything you remember**. Then 8 cards go into your review deck, and six LeetCode problems follow. Each one has an obvious answer that's too slow.
:::

## 0. Pretest

Answer before reading anything. Guessing wrong is fine: it makes the right answer stick harder when you meet it.

<Checkpoint id="pre1" />
<Checkpoint id="pre2" />
<Checkpoint id="pre3" />

## 1. Play: rank the code

<RankGame id="growth" />

## 2. Reflect

<Checkpoint id="reflect" />

## 3. Look through the lenses

### 3a. First principles: count the work, not the seconds

You write a check for duplicate user IDs:

```python
def has_duplicate(ids):
    for i in range(len(ids)):
        for j in range(i + 1, len(ids)):
            if ids[i] == ids[j]:
                return True
    return False
```

With 1,000 users it finishes instantly. With 1,000,000 users the nightly job takes **hours**. The input grew 1,000×; the time grew about 1,000,000×. Nothing about the code changed.

Seconds depend on the machine and the language. What doesn't change is **how many basic steps the code takes as a function of n**. The inner loop runs n − 1 times, then n − 2, down to 1:

```
(n−1) + (n−2) + … + 1 = n(n−1)/2 ≈ n²/2 comparisons

n = 1,000      →            ~500,000
n = 1,000,000  →    ~500,000,000,000     (hours at 10–50 million a second)
```

Big-O is the answer to one question: **"if n doubles, what happens to the work?"**

| Big-O | n doubles → work | Typical source |
|---|---|---|
| O(1) | same | index into an array, hash lookup |
| O(log n) | +1 step | halving each time (binary search) |
| O(n) | ×2 | one pass |
| O(n log n) | a bit more than ×2 | good sorting |
| O(n²) | ×4 | loop inside a loop over the same data |
| O(2ⁿ) | squared | trying every subset |

<Checkpoint id="double" />
<Checkpoint id="nested" />
<Checkpoint id="halving" />

### 3b. Pareto: only the dominant term matters

Say a function does exactly `n² + 100n + 5000` steps. At n = 10,000:

```
n²    = 100,000,000   (99%)
100n  =   1,000,000   (1%)
5000  =       5,000   (0.005%)
```

<Checkpoint id="dominant" />

One term is almost all of the cost, and its share only grows with n. That's why Big-O drops constants and smaller terms: **O(n² + 100n + 5000) = O(n²)**. When you optimise, find the dominant term first. Shaving the others is wasted effort.

The flip side is the game's first round: constants **do** matter at small n. Insertion sort (O(n²)) beats merge sort (O(n log n)) on 10 items, which is why real sort libraries switch to insertion sort for small pieces.

### 3c. Testing, not guessing: check Big-O with a stopwatch

You can verify a Big-O claim without any maths. Time the code at n, 2n and 4n, then look at the **ratio** between runs:

- ratio ≈ 2 → O(n)
- ratio ≈ 4 → O(n²)
- ratio ≈ 1 → O(1) or O(log n)

<Checkpoint id="ratio" />

The fix for the duplicate check turns the inner loop into a hash lookup, so a million IDs takes well under a second:

```python
def has_duplicate(ids):
    seen = set()
    for x in ids:          # n times
        if x in seen:      # O(1) on average
            return True
        seen.add(x)
    return False
```

<Checkpoint id="hidden" />

Now write it yourself. Scroll the code above out of view first.

<FillTemplate />

## 4. Memory hooks

::: info The story
**Handshakes vs. a guestbook.** At a party of 500, everyone shaking hands with everyone is 124,750 handshakes (n²/2). Everyone signing one guestbook is 500 signatures (n). Same party, different algorithm.
:::

::: info The picture
**Double the input and watch the work:** same, +1, ×2, ×4, squared. Five reactions, five Big-Os.
:::

::: info The rhyme
**Drop the constants, keep the king.** The biggest term rules; the rest are courtiers.
:::

::: info The numbers
**2¹⁰ ≈ 1,000** and **2²⁰ ≈ 1,000,000**, so log₂ of a million is about 20. Python does about **10–50 million** simple steps a second, so **n ≤ 10⁵** rules out O(n²).
:::

## 5. Spot it: what's the Big-O?

<Checkpoint id="d1" />
<Checkpoint id="d2" />
<Checkpoint id="d3" />
<Checkpoint id="d4" />
<Checkpoint id="d5" />

**The tells:**

- A loop inside a loop over the **same** data → suspect O(n²).
- Halving the problem each step → O(log n).
- `in` / `index` on a **list** inside a loop → hidden O(n²). On a set or dict → O(n).
- Loops one after another add; loops inside each other multiply.

## 6. Concept in one sentence

> **Big-O describes how the amount of work grows when the input grows, keeping only the term that dominates for large inputs.**

## 7. Free recall

Write everything you remember about Big-O, then compare with the key points.

<FreeRecall />

## 8. Lock it in

<ReviewDeck />

## 9. Practice on LeetCode

1. **Before you code, write:** the slow answer's Big-O, whether the constraints allow it, and the Big-O you're aiming for.
2. **25 minutes without help.** Then log the attempt honestly.
3. Problems you couldn't solve alone come back on the [Review](/review) page in 3 days.

<PracticeSet />

::: tip Python toolkit
`set()` and `dict` for O(1) membership. `sum`, `min`, `max` and `sorted` are each one call but not free: O(n), O(n), O(n) and O(n log n). `time.perf_counter()` for timing your own runs.
:::

## Experiment (≤ 24 hours)

1. Time both versions of `has_duplicate` on lists of unique random IDs of size 1,000, 2,000, 4,000 and 8,000.
2. **Before running, write down your prediction** for the ratio between consecutive runs of each version.
3. Compute the actual ratios. Which version matched O(n²), and at what n did the set version stop looking like it takes zero time?

---

[← Road map](./) · Next stop: [Arrays & Strings →](./arrays-and-strings)
