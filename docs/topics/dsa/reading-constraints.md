---
title: Reading the Constraints
summary: The input limits tell you the intended complexity before you think of an algorithm. Read them first.
order: 602
stage: 6
lenses: [framing-the-problem, pattern-recognition, testing-not-guessing]

checkpoints:
  pre1:
    kind: pretest
    q: "A problem says n ≤ 20. What does that suggest?"
    options: ["Something exponential, like trying all 2ⁿ subsets, is allowed", "You need O(n)", "Use binary search"]
    answer: 0
    explain: "2²⁰ ≈ 1 million. Setters pick tiny limits when the intended solution is exponential; otherwise they'd use 10⁵."
  pre2:
    kind: pretest
    q: "The input is a single number n ≤ 10⁹. What can you afford?"
    options: ["O(log n) or O(√n): you can't even loop up to n", "O(n)", "O(n log n)"]
    answer: 0
    explain: "A billion loop steps in Python takes minutes. √(10⁹) ≈ 31,623 and log₂(10⁹) ≈ 30 are both instant."
  pre3:
    kind: pretest
    q: "'Return the answer modulo 10⁹ + 7.' What does that usually hint?"
    options: ["The answer counts something astronomically large: DP or combinatorics", "Use a hash map", "Sort the input"]
    answer: 0
    explain: "You only take a modulus of a number too big to print. Counting ways, paths or arrangements is almost always DP."
  reflect:
    q: "In the game, what happened to the allowed complexity as n grew?"
    options: ["The bigger n, the faster the algorithm had to be", "It stayed the same", "It got slower"]
    answer: 0
    explain: "The budget is fixed (about one second), so a bigger input leaves fewer steps per item. Read n, and the class of solution follows."
  python:
    q: "Why does this page budget about 10⁷ simple steps, when C++ guides often say 10⁸ or more?"
    options: ["Simple steps in Python are roughly 10–100× slower than in C++", "Python gets less time on LeetCode", "10⁷ is a typo"]
    answer: 0
    explain: "The same table shifts down a notch in Python: where C++ guides say n ≤ 500 for O(n³), plan for about 200."
  estimate:
    kind: predict
    q: "n = 2 × 10⁵ and your idea is O(n log n). About how many steps is that? (log₂ of 2 × 10⁵ ≈ 18)"
    options: ["About 3.6 million", "About 40 billion", "About 18"]
    answer: 0
    explain: "2 × 10⁵ × 18 = 3.6 × 10⁶: well inside 10⁷. Do this multiplication before you write any code."
  n40:
    q: "n ≤ 40 and you need the best subset. 2⁴⁰ ≈ 10¹² is far too slow. What fits?"
    options:
      - "Split into two halves of 20: list each half's 2²⁰ ≈ 10⁶ subset sums, sort one, and combine with binary search"
      - "O(n²) over pairs"
      - "Greedy by size"
    answer: 0
    explain: "Meet in the middle: 2 × 10⁶ instead of 10¹². The odd limit of 40 is the hint (LeetCode 1755)."
  values:
    q: "n ≤ 10⁵, but every value is between 0 and 100. What does the small value range allow?"
    options: ["Counting in an array of 101 slots: O(n + 101)", "Nothing different", "Binary search on the value"]
    answer: 0
    explain: "Limits on values matter too. A small range means counting sort or a fixed-size count array instead of a comparison sort or hash map."
  grid:
    q: "A grid of up to 1,000 × 1,000 cells. Is a BFS over every cell OK?"
    options: ["Yes: about 10⁶ cells × 4 neighbours", "No: 1,000 × 1,000 is too big"]
    answer: 0
    explain: "Multiply the dimensions first: 10⁶ cells. O(cells) is fine; O(cells²) = 10¹² is not."
  edges:
    q: "Constraints: 1 ≤ n ≤ 10⁵ and −10⁴ ≤ nums[i] ≤ 10⁴. Which edge cases must your code survive?"
    options: ["n = 1 and negative numbers", "An empty list", "Only positive numbers"]
    answer: 0
    explain: "Constraints also list your test cases: the smallest n, the extreme values, negatives, duplicates. An empty list is ruled out by n ≥ 1."
  d1:
    kind: drill
    q: "n ≤ 15. Count the ways to split the items into two groups with equal sums."
    options: ["Brute force / backtracking", "O(n²) / 2D DP", "Sort / heap / O(n log n)", "Binary search on the answer / math"]
    answer: 0
    explain: "2¹⁵ = 32,768 splits: just try them all."
  d2:
    kind: drill
    q: "Two strings of up to 1,000 letters each. The fewest edits to turn one into the other."
    options: ["Brute force / backtracking", "O(n²) / 2D DP", "Sort / heap / O(n log n)", "Binary search on the answer / math"]
    answer: 1
    explain: "1,000 × 1,000 = 10⁶ cells: the edit-distance table fits easily."
  d3:
    kind: drill
    q: "Up to 10⁵ meetings. How many rooms are needed?"
    options: ["Brute force / backtracking", "O(n²) / 2D DP", "Sort / heap / O(n log n)", "Binary search on the answer / math"]
    answer: 2
    explain: "10⁵ rules out pairs (10¹⁰). Sort the events and sweep."
  d4:
    kind: drill
    q: "The integer square root of x, where x ≤ 2³¹ − 1."
    options: ["Brute force / backtracking", "O(n²) / 2D DP", "Sort / heap / O(n log n)", "Binary search on the answer / math"]
    answer: 3
    explain: "x is about 2 × 10⁹: even counting up to √x is OK, but binary search does it in about 31 steps."
  d5:
    kind: drill
    q: "n ≤ 2,000. Count the pairs (i, j) that satisfy some condition."
    options: ["Brute force / backtracking", "O(n²) / 2D DP", "Sort / heap / O(n log n)", "Binary search on the answer / math"]
    answer: 1
    explain: "2,000² = 4 × 10⁶: checking every pair is allowed, and probably intended."

template: |
  import math

  def fits(n, budget=10**7):
      costs = {
          "n!":      math.factorial(n) if n <= 20 else float('inf'),
          "2^n":     [[2 ** n]] if n <= 60 else float('inf'),
          "n^2":     [[n * n]],
          "n log n": n * [[math.log2(n)]],
          "n":       n,
      }
      return [name for name, c in costs.items() if c <= [[budget]]]

recall:
  - "Read the constraints before thinking of an algorithm: they tell you the intended complexity."
  - "Budget: about 10⁷ simple steps per second in Python (10⁸–10⁹ in C++ or Java)."
  - "Python rough table: n ≤ 10 → n!; n ≤ 20 → 2ⁿ; n ≤ 40 → 2^(n/2); n ≤ 200 → n³; n ≤ 3,000 → n²; n ≤ 10⁶ → n log n; bigger → n, √n or log n."
  - "Multiply it out: plug n into your complexity and compare with 10⁷ before writing code."
  - "Small value ranges allow counting arrays; small k allows heaps of size k or bitmasks."
  - "'Modulo 10⁹ + 7' means counting something huge: DP or combinatorics."
  - "A grid's size is rows × columns: 1,000 × 1,000 is 10⁶ cells."
  - "Constraints also define edge cases: smallest n, extreme values, negatives, duplicates."

cards:
  - q: "About how many simple steps per second should you budget in Python?"
    a: "About 10⁷ (C++ and Java: 10⁸ or more)."
  - q: "n ≤ 10, 20, 40: what do these suggest?"
    a: "10: all permutations (n! ≈ 3.6 million). 20: all subsets or bitmask DP (2ⁿ ≈ 10⁶). 40: meet in the middle (2²⁰ per half)."
  - q: "n ≤ 200 or 500, and n ≤ 3,000 or 5,000: what fits?"
    a: "O(n³) (200 in Python, 500 in C++) and O(n²) (about 3,000 in Python, 5,000 in C++)."
  - q: "n ≤ 10⁵ or 10⁶?"
    a: "O(n log n) or O(n): sorting, heaps, binary search, two pointers, sliding window, hashing."
  - q: "n ≤ 10⁹ or more (a value, not a list length)?"
    a: "O(log n) or O(√n): binary search on the answer, maths, or fast exponentiation."
  - q: "What does 'return the answer modulo 10⁹ + 7' hint?"
    a: "The answer counts something astronomically large: dynamic programming or combinatorics."
  - q: "Constraints say values are between 0 and 100. What does that unlock?"
    a: "A count array of 101 slots: counting sort or frequency tricks in O(n + range)."
  - q: "How do constraints help with testing?"
    a: "They list the edge cases: the smallest n, the largest values, negatives, duplicates. Test those before submitting."

practice:
  - lc: 1365
    title: How Many Numbers Are Smaller Than the Current Number
    slug: how-many-numbers-are-smaller-than-the-current-number
    level: Easy
    hint: "n ≤ 500 allows O(n²), but values are only 0–100: count each value, then take running totals. O(n + 101)."
    sketch: |
      count = [0] * 102
      for x in nums:
          count[x + 1] += 1
      for v in range(1, 102):
          count[v] += count[v - 1]
      return [count[x] for x in nums]
  - lc: 1863
    title: Sum of All Subset XOR Totals
    slug: sum-of-all-subset-xor-totals
    level: Easy
    hint: "n ≤ 12: 2¹² = 4,096 subsets. Just try every one, using the bits of a number as the subset."
    sketch: |
      total = 0
      n = len(nums)
      for mask in range(1 << n):
          x = 0
          for i in range(n):
              if mask >> i & 1:
                  x ^= nums[i]
          total += x
      return total
  - lc: 1395
    title: Count Number of Teams
    slug: count-number-of-teams
    level: Medium
    hint: "n ≤ 1,000: O(n³) over triples is 10⁹, too slow; O(n²) is 10⁶, fine. Fix the middle soldier and count smaller and larger ratings on each side."
    sketch: |
      teams = 0
      for j, mid in enumerate(rating):
          less_left = sum(r < mid for r in rating[:j])
          more_left = j - less_left
          less_right = sum(r < mid for r in rating[j + 1:])
          more_right = len(rating) - j - 1 - less_right
          teams += less_left * more_right + more_left * less_right
      return teams
  - lc: 274
    title: H-Index
    slug: h-index
    level: Medium
    hint: "The answer is at most n, so citations above n can be treated as n. Count papers per citation value, then scan h from n down."
    sketch: |
      n = len(citations)
      count = [0] * (n + 1)
      for c in citations:
          count[min(c, n)] += 1
      papers = 0
      for h in range(n, -1, -1):
          papers += count[h]
          if papers >= h:
              return h
  - lc: 698
    title: Partition to K Equal Sum Subsets
    slug: partition-to-k-equal-sum-subsets
    level: Medium
    hint: "n ≤ 16 says exponential is fine. Backtrack: place each number (largest first) into a bucket that still has room. Skip buckets with the same current sum, which would repeat the same search."
    sketch: |
      total = sum(nums)
      if total % k:
          return False
      target = total // k
      nums.sort(reverse=True)
      if nums[0] > target:
          return False
      buckets = [0] * k
      def place(i):
          if i == len(nums):
              return True
          seen = set()
          for b in range(k):
              if buckets[b] + nums[i] <= target and buckets[b] not in seen:
                  seen.add(buckets[b])
                  buckets[b] += nums[i]
                  if place(i + 1):
                      return True
                  buckets[b] -= nums[i]
          return False
      return place(0)
  - lc: 1755
    title: Closest Subsequence Sum
    slug: closest-subsequence-sum
    level: Hard
    hint: "n ≤ 40 is the tell: 2⁴⁰ is too many, 2²⁰ is fine. List all subset sums of each half, sort one list, and for each sum in the other binary-search for goal − sum."
    sketch: |
      def sums(arr):
          out = {0}
          for x in arr:
              out |= {s + x for s in out}
          return sorted(out)
      half = len(nums) // 2
      left, right = sums(nums[:half]), sums(nums[half:])
      best = abs(goal)
      for s in left:
          i = bisect_left(right, goal - s)
          for j in (i - 1, i):
              if 0 <= j < len(right):
                  best = min(best, abs(s + right[j] - goal))
      return best

plays:
  budget:
    mode: budget
    budget: 10000000
    cases:
      - { n: 8, text: "return every ordering" }
      - { n: 18, text: "choose any subset" }
      - { n: 200 }
      - { n: 3000 }
      - { n: 100000 }
      - { n: 5000000 }
      - { n: 1000000000000, text: "a single number, not a list" }
    intro: "Seven problems, known only by their limit on n. You have about one second of Python, roughly 10⁷ simple steps. For each, pick the slowest complexity that still fits: that's usually what the problem setter intended."
    done: "You just rebuilt the table competitive programmers keep in their heads. The rungs are far apart: n = 3,000 allows n², but at n = 100,000 n² is already 1,000 times over budget. The limit points at the class of solution before you've thought of one."
---

# Reading the Constraints

<span class="lens-tag">framing-the-problem</span><span class="lens-tag">pattern-recognition</span><span class="lens-tag">testing-not-guessing</span>

*Stage 6 · Mastery · stop 2 of 3*

::: tip How this page works (about 20 minutes)
You will **guess** first, **match input sizes to complexities** before you see the table, **fill in** a small estimator, and finish by **writing down everything you remember**. Then 8 cards go into your review deck, and six LeetCode problems follow, each with a limit that points at the approach.
:::

## 0. Pretest

Answer before reading anything. Guessing wrong is fine: it makes the right answer stick harder when you meet it.

<Checkpoint id="pre1" />
<Checkpoint id="pre2" />
<Checkpoint id="pre3" />

## 1. Play: what fits in one second?

<ChoicePlay id="budget" />

## 2. Reflect

<Checkpoint id="reflect" />

## 3. Look through the lenses

### 3a. Framing the problem: the limits are part of the question

Most people read a problem's story, then the examples, and skip the constraints. Read them **first**. The setter chose them so that the intended solution passes and the slower ones don't, which means they quietly tell you the complexity to aim for.

The budget is about one second. Python does roughly **10⁷** simple steps in that time (C++ and Java do 10⁸ or more, so their tables sit a notch higher):

| n up to | Slowest that fits (Python) | Typical approach |
|---|---|---|
| 10 | O(n!) | try every ordering |
| 20 | O(2ⁿ) | try every subset, bitmask DP |
| 40 | O(2^(n/2)) | meet in the middle |
| ~200 | O(n³) | triple loops, Floyd–Warshall, interval DP |
| ~3,000 | O(n²) | all pairs, 2D DP |
| 10⁵ – 10⁶ | O(n log n) | sort, heap, binary search, two pointers |
| ~10⁷ | O(n) | one pass |
| 10⁹ and up | O(√n), O(log n) | maths, binary search on the answer |

<Checkpoint id="python" />
<Checkpoint id="estimate" />

### 3b. Pattern recognition: more tells hiding in the limits

The size of n isn't the only hint:

| Constraint | What it suggests |
|---|---|
| an unusual n like 40 | split in half (meet in the middle) |
| values in a small range (0–100, lowercase letters) | a count array instead of sorting or hashing |
| k much smaller than n | a heap of size k, or a bitmask over k |
| "modulo 10⁹ + 7" | counting a huge number of ways: DP or combinatorics |
| a grid of R × C | R × C cells is the real n |
| values up to 10⁹ but n ≤ 10⁵ | binary search on the answer, or coordinate compression |

<Checkpoint id="n40" />
<Checkpoint id="values" />
<Checkpoint id="grid" />

### 3c. Testing, not guessing: multiply before you code

Two habits turn the table into a check:

1. **Before coding:** plug the largest n into your complexity and compare with 10⁷. A minute of arithmetic beats twenty minutes on an approach that will time out.
2. **Before submitting:** the constraints list the edge cases to test: the smallest n, the largest values, negatives, duplicates.

```python
import math

def fits(n, budget=10**7):
    costs = {
        "n!":      math.factorial(n) if n <= 20 else float('inf'),
        "2^n":     2 ** n if n <= 60 else float('inf'),
        "n^2":     n * n,
        "n log n": n * math.log2(n),
        "n":       n,
    }
    return [name for name, c in costs.items() if c <= budget]
```

Now write it yourself. Scroll the code above out of view first.

<FillTemplate />

<Checkpoint id="edges" />

## 4. Memory hooks

::: info The story
**The exam timetable.** Before you answer, you check how long you have and how many questions there are. One second, 10⁷ steps: divide by n, and you know how much each item can cost.
:::

::: info The picture
**A ladder of input sizes: 10, 20, 40, 200, 3,000, 10⁵, 10⁷, 10⁹.** Next to each rung, its complexity: n!, 2ⁿ, 2^(n/2), n³, n², n log n, n, log n.
:::

::: info The rhyme
**Read the limits first; they tell you the worst you're allowed.**
:::

::: info The numbers
Python ≈ **10⁷** steps per second. **2²⁰ ≈ 10⁶**, **10!** ≈ **3.6 million**, **3,000² ≈ 10⁷**, **10⁵ × 17 ≈ 1.7 × 10⁶**.
:::

## 5. Spot it: what does the limit allow?

<Checkpoint id="d1" />
<Checkpoint id="d2" />
<Checkpoint id="d3" />
<Checkpoint id="d4" />
<Checkpoint id="d5" />

**The tells:**

- Tiny n (≤ 20) → exponential is intended: backtracking or bitmasks.
- n in the low thousands → O(n²) or a 2D table is intended.
- n around 10⁵ or more → O(n log n) or better: sort, heap, hash, window, binary search.
- A huge single number → O(log n) or O(√n).

## 6. Concept in one sentence

> **The input limits and a budget of about 10⁷ steps per second tell you the slowest complexity that will pass, which narrows the search for an algorithm before you start.**

## 7. Free recall

Write everything you remember about reading constraints, then compare with the key points.

<FreeRecall />

## 8. Lock it in

<ReviewDeck />

## 9. Practice on LeetCode

1. **Before you code, write:** the largest n, the complexity it allows, and the edge cases the constraints imply.
2. **25 minutes without help.** Then log the attempt honestly.
3. Problems you couldn't solve alone come back on the [Review](/review) page in 3 days.

<PracticeSet />

::: tip Python toolkit
`1 << n` and `mask >> i & 1` for subsets as bitmasks. `math.isqrt(x)` for integer square roots. `bisect.bisect_left` for meet in the middle. `time.perf_counter()` to time your own estimate.
:::

## Experiment (≤ 24 hours)

1. Time a plain Python loop that does `total += i` for 10⁶, 10⁷ and 10⁸ iterations.
2. **Write your prediction first:** how many simple steps per second does your machine manage in Python?
3. Run it, then repeat the 10⁷ loop with a list comprehension and with `sum(range(n))`. How far apart are the three, and what does that mean for the table?

---

[← Amortized Analysis](./amortized-analysis) · [Road map](./) · Next stop: [DSA in Real Systems →](./dsa-in-real-systems)
