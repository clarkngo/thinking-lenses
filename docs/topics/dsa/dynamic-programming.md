---
title: Dynamic Programming
summary: Solve every smaller version of the problem once, store the answers, and build the big answer from them.
order: 502
stage: 5
lenses: [first-principles, deconstructing-complexity, pattern-recognition]

checkpoints:
  pre1:
    kind: pretest
    q: "Coins 1, 3, 4. You already know the fewest coins for every amount below 10. How do you get the answer for 10?"
    options: ["Take the biggest coin, 4, and add the answer for 6", "Try each coin as the last one: 1 + best(10 − c), and keep the smallest", "Count the coins in 10 ÷ 4"]
    answer: 1
    explain: "Whatever the best answer is, it ends with some coin c, and the rest is the best answer for 10 − c. Try all three; keep the minimum. That's the whole game."
  pre2:
    kind: pretest
    q: "A plain recursive coin-change for amount 30 with coins 1, 3, 4 makes how many calls?"
    options: ["About 90", "About 2,500", "About 2.5 million"]
    answer: 2
    explain: "2,550,408 calls, because the same amounts get solved over and over. A table needs 30 cells × 3 coins ≈ 90 steps."
  pre3:
    kind: pretest
    q: "What three things do you write down before coding a DP?"
    options: ["The state, the recurrence and the base case", "The loop, the array and the return", "The input size, the time limit and the language"]
    answer: 0
    explain: "What a cell means, how a cell is computed from smaller cells, and which cells you know without computing. Section 3a."
  reflect:
    q: "In the game, what did you need in order to fill dp[a]?"
    options: ["Only cells to its left that were already filled", "The whole table, filled in any order", "Only dp[a − 1]"]
    answer: 0
    explain: "Each cell depends on smaller amounts only. Fill left to right and every cell you need is already there."
  state:
    q: "Climbing stairs: you can step 1 or 2 stairs at a time. What should dp[i] mean?"
    options: ["The number of ways to reach stair i", "The number of steps taken so far", "Whether stair i can be reached"]
    answer: 0
    explain: "The state is a precise sentence about a smaller problem. Then dp[i] = dp[i − 1] + dp[i − 2]: the last step was a 1 or a 2."
  base:
    kind: predict
    q: "Coin change table with dp = [0, inf, inf, …]. Why is dp[0] = 0?"
    options: ["Paying 0 takes no coins, and every other cell builds on it", "Python lists start at 0", "It's arbitrary"]
    answer: 0
    explain: "Base cases are the answers you know without recursion. Get one wrong and every cell built on it is wrong too."
  overlap:
    q: "Why does plain recursion blow up on coin change?"
    options: ["The same smaller amounts are solved again and again from different paths", "Recursion is slow in Python", "There are too many coin values"]
    answer: 0
    explain: "Overlapping subproblems. best(5) is asked for by best(6), best(8) and best(9), each of which is asked for many times. Store each answer once."
  memo:
    q: "Adding @cache to the recursive version gives which cost for amount n and k coins?"
    options: ["O(n · k)", "O(kⁿ)", "O(n log n)"]
    answer: 0
    explain: "Each of the n amounts is computed once, trying k coins. Memoized top-down and the bottom-up table do the same work."
  space:
    q: "House Robber: dp[i] uses only dp[i − 1] and dp[i − 2]. How much memory do you really need?"
    options: ["Two variables", "An array of n", "An n × n table"]
    answer: 0
    explain: "Keep the last two values and roll them forward. Shrinking the table to what the recurrence reads is the usual last step."
  lcs:
    q: "Longest common subsequence of strings a and b. What's the state?"
    options: ["dp[i][j] = LCS of the first i letters of a and the first j letters of b", "dp[i] = LCS ending at letter i of a", "dp[c] = how often letter c appears"]
    answer: 0
    explain: "Two strings → two indexes → a 2D table. If a[i−1] == b[j−1], dp[i][j] = dp[i−1][j−1] + 1; otherwise the max of dropping a letter from either string."
  d1:
    kind: drill
    q: "Number of distinct ways to climb n stairs taking 1 or 2 at a time."
    options: ["1D DP", "2D DP", "Greedy", "Backtracking"]
    answer: 0
    explain: "dp[i] = dp[i − 1] + dp[i − 2]: a Fibonacci-shaped 1D table."
  d2:
    kind: drill
    q: "Fewest single-letter edits to turn 'horse' into 'ros'."
    options: ["1D DP", "2D DP", "Greedy", "Backtracking"]
    answer: 1
    explain: "Edit distance: dp[i][j] over prefixes of both words."
  d3:
    kind: drill
    q: "List every way to split a string into palindromes."
    options: ["1D DP", "2D DP", "Greedy", "Backtracking"]
    answer: 3
    explain: "You must output every split, not count them or find the best: generate them with backtracking."
  d4:
    kind: drill
    q: "Maximum sum of houses robbed when you can't rob two neighbours."
    options: ["1D DP", "2D DP", "Greedy", "Backtracking"]
    answer: 0
    explain: "dp[i] = max(dp[i − 1], dp[i − 2] + nums[i]): skip this house or rob it."
  d5:
    kind: drill
    q: "Most non-overlapping meetings in one room."
    options: ["1D DP", "2D DP", "Greedy", "Backtracking"]
    answer: 2
    explain: "Earliest end first has an exchange proof, so no table is needed."

template: |
  def min_coins(coins, amount):
      dp = [float('inf')] * (amount + 1)
      dp[0] = [[0]]                              # base case
      for a in range(1, [[amount + 1]]):
          for c in coins:
              if [[c <= a]]:
                  dp[a] = min(dp[a], [[dp[a - c] + 1]])   # recurrence
      return dp[amount] if dp[amount] != float('inf') else -1

recall:
  - "DP = solve each smaller version of the problem once, store the answer, build bigger answers from it."
  - "It applies when the problem has overlapping subproblems and the best answer is built from best answers to smaller problems."
  - "Write three things first: the state (what dp[i] means, in a sentence), the recurrence, and the base case."
  - "Coin change: dp[a] = 1 + min(dp[a − c]) over coins c ≤ a; dp[0] = 0."
  - "Top-down = recursion + @cache; bottom-up = fill a table in an order where every needed cell is already done. Same work."
  - "Cost = number of states × work per state: coin change is O(amount × coins)."
  - "If a cell reads only the last row or last two cells, keep only those: O(n) or O(1) memory."
  - "Shapes: 1D over a prefix (stairs, robber, coins), 2D over two strings (LCS, edit distance), best-ending-here (LIS)."

cards:
  - q: "What two properties make a problem a DP problem?"
    a: "Overlapping subproblems (the same smaller problem comes up many times) and optimal substructure (the best answer is built from best answers to smaller problems)."
  - q: "The three things to write before coding a DP?"
    a: "State: what dp[i] means. Recurrence: how dp[i] comes from smaller states. Base case: the states you know outright."
  - q: "Coin change recurrence and base case?"
    a: "dp[0] = 0; dp[a] = 1 + min(dp[a − c]) for each coin c ≤ a; unreachable stays infinity (return −1)."
  - q: "Top-down vs bottom-up?"
    a: "Top-down: recursive function + @cache, computes only states it needs. Bottom-up: loop over states in dependency order, no recursion limit. Same Big-O."
  - q: "How do you get the cost of a DP?"
    a: "Number of states × work per state. Coin change: amount × coins. LCS: len(a) × len(b) × O(1)."
  - q: "House Robber recurrence?"
    a: "dp[i] = max(dp[i − 1], dp[i − 2] + nums[i]). Only two previous values are read, so two variables suffice."
  - q: "LCS recurrence?"
    a: "If a[i−1] == b[j−1]: dp[i][j] = dp[i−1][j−1] + 1. Else dp[i][j] = max(dp[i−1][j], dp[i][j−1])."
  - q: "Longest increasing subsequence: the O(n²) state?"
    a: "dp[i] = length of the longest increasing subsequence ending at i = 1 + max(dp[j]) over j < i with nums[j] < nums[i]."

practice:
  - lc: 70
    title: Climbing Stairs
    slug: climbing-stairs
    level: Easy
    hint: "The last step was 1 or 2 stairs, so ways(n) = ways(n − 1) + ways(n − 2). Keep only the last two."
    sketch: |
      a, b = 1, 1          # ways to reach stair 0 and stair 1
      for _ in range(n - 1):
          a, b = b, a + b
      return b
  - lc: 198
    title: House Robber
    slug: house-robber
    level: Medium
    hint: "At each house: skip it (keep the best so far) or rob it (best from two houses back + this one)."
    sketch: |
      prev, cur = 0, 0
      for x in nums:
          prev, cur = cur, max(cur, prev + x)
      return cur
  - lc: 322
    title: Coin Change
    slug: coin-change
    level: Medium
    hint: "The game, as code. dp[a] = 1 + min over coins of dp[a − c]. Start with infinity and return −1 if it's still infinity."
    sketch: |
      dp = [0] + [float('inf')] * amount
      for a in range(1, amount + 1):
          for c in coins:
              if c <= a:
                  dp[a] = min(dp[a], dp[a - c] + 1)
      return dp[amount] if dp[amount] != float('inf') else -1
  - lc: 300
    title: Longest Increasing Subsequence
    slug: longest-increasing-subsequence
    level: Medium
    hint: "dp[i] = the longest increasing subsequence that ENDS at i. Look back at every j < i with a smaller value. (O(n log n) exists with binary search; get the O(n²) DP first.)"
    sketch: |
      dp = [1] * len(nums)
      for i in range(len(nums)):
          for j in range(i):
              if nums[j] < nums[i]:
                  dp[i] = max(dp[i], dp[j] + 1)
      return max(dp)
  - lc: 1143
    title: Longest Common Subsequence
    slug: longest-common-subsequence
    level: Medium
    hint: "dp[i][j] over the first i letters of one string and first j of the other. Equal last letters: diagonal + 1. Otherwise drop a letter from one side."
    sketch: |
      m, n = len(text1), len(text2)
      dp = [[0] * (n + 1) for _ in range(m + 1)]
      for i in range(1, m + 1):
          for j in range(1, n + 1):
              if text1[i - 1] == text2[j - 1]:
                  dp[i][j] = dp[i - 1][j - 1] + 1
              else:
                  dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])
      return dp[m][n]
  - lc: 72
    title: Edit Distance
    slug: edit-distance
    level: Medium
    hint: "Same table as LCS. Base cases: turning i letters into nothing takes i deletes. Otherwise 1 + min(delete, insert, replace), or the diagonal for free when the letters match."
    sketch: |
      m, n = len(word1), len(word2)
      dp = [[0] * (n + 1) for _ in range(m + 1)]
      for i in range(m + 1):
          dp[i][0] = i
      for j in range(n + 1):
          dp[0][j] = j
      for i in range(1, m + 1):
          for j in range(1, n + 1):
              if word1[i - 1] == word2[j - 1]:
                  dp[i][j] = dp[i - 1][j - 1]
              else:
                  dp[i][j] = 1 + min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1])
      return dp[m][n]

plays:
  table:
    mode: dp
    coins: [1, 3, 4]
    n: 10
    intro: "The coins from the Greedy game that broke biggest-first: 1, 3 and 4. Fill the table from left to right: dp[a] is the fewest coins that pay a. For each amount, pick the last coin that leads to the fewest."
    done: "dp[6] came out as 2, the answer biggest-first missed, because the table compared every last coin instead of committing to one. Each cell was computed once, from cells already filled: about 30 steps, where plain recursion makes 168 calls for 10 and 2.5 million for 30."
---

# Dynamic Programming

<span class="lens-tag">first-principles</span><span class="lens-tag">deconstructing-complexity</span><span class="lens-tag">pattern-recognition</span>

*Stage 5 · Optimization · stop 2 of 4*

::: tip How this page works (about 30 minutes)
You will **guess** first, **fill a DP table by hand** before you see any rules, **fill in** the code, and finish by **writing down everything you remember**. Then 8 cards go into your review deck, and six LeetCode problems follow.
:::

## 0. Pretest

Answer before reading anything. Guessing wrong is fine: it makes the right answer stick harder when you meet it.

<Checkpoint id="pre1" />
<Checkpoint id="pre2" />
<Checkpoint id="pre3" />

## 1. Play: fill the table

<ChoicePlay id="table" />

## 2. Reflect

<Checkpoint id="reflect" />

## 3. Look through the lenses

### 3a. First principles: state, recurrence, base case

[Greedy](./greedy) failed on coins 1, 3, 4 because it committed to one choice. DP refuses to commit: it keeps **the best answer for every smaller amount**, then tries every last coin.

Every DP is three sentences, written before any code:

| Part | Coin change | Meaning |
|---|---|---|
| **State** | `dp[a]` = fewest coins that pay exactly `a` | a smaller version of the problem, said precisely |
| **Recurrence** | `dp[a] = 1 + min(dp[a − c])` for each coin `c ≤ a` | the last choice, plus the best answer to what's left |
| **Base case** | `dp[0] = 0` | the answer you know without computing |

<Checkpoint id="state" />
<Checkpoint id="base" />

```python
def min_coins(coins, amount):
    dp = [float('inf')] * (amount + 1)
    dp[0] = 0                              # base case
    for a in range(1, amount + 1):
        for c in coins:
            if c <= a:
                dp[a] = min(dp[a], dp[a - c] + 1)   # recurrence
    return dp[amount] if dp[amount] != float('inf') else -1
```

Now write it yourself. Scroll the code above out of view first.

<FillTemplate />

### 3b. Deconstructing complexity: the same small problems, again and again

The recurrence is also a perfectly good recursive function. Run it plainly and it's hopeless:

```
best(30) asks best(29), best(27), best(26)
best(29) asks best(28), best(26), best(25)    ← best(26) again
…
amount 10 →       168 calls
amount 20 →    20,736 calls
amount 30 → 2,550,408 calls        (a table: 30 cells × 3 coins ≈ 90 steps)
```

<Checkpoint id="overlap" />

Two ways to compute each small problem only once, which are the same work in different orders:

- **Top-down:** keep the recursion and add `@functools.cache`. Natural to write; only visits the states it needs; Python's recursion limit (about 1,000 deep) can bite.
- **Bottom-up:** fill a table in an order where every cell you read is already done, as in the game. No recursion, and easy to shrink.

<Checkpoint id="memo" />

The cost of any DP is **number of states × work per state**. Coin change: amount × coins.

<Checkpoint id="space" />

### 3c. Pattern recognition: the common shapes

| Shape | State | Examples |
|---|---|---|
| 1D over a prefix | `dp[i]` = answer for the first i items | climbing stairs, house robber, coin change, decode ways |
| Best ending here | `dp[i]` = best answer that ends exactly at i | longest increasing subsequence, maximum subarray |
| 2D over two sequences | `dp[i][j]` = answer for the first i of A and first j of B | longest common subsequence, edit distance |
| 2D over a range | `dp[i][j]` = answer for the slice i..j | palindromic substrings, burst balloons |

<Checkpoint id="lcs" />

The tells: **"how many ways", "minimum / maximum", "is it possible"**, and each step is a choice whose effect lasts (take or skip, which coin, which letter).

## 4. Memory hooks

::: info The story
**The careful accountant.** Asked the fewest coins for 10, she doesn't guess. She checks her ledger for 9, 7 and 6, which she worked out earlier, adds one coin to each, and writes the smallest in the ledger for 10.
:::

::: info The picture
**A row of boxes filled left to right**, each one looking back at a few boxes already filled. For two strings, a grid filled row by row, each cell looking up, left and diagonally.
:::

::: info The rhyme
**State, step, start: then fill the chart.**
:::

::: info The numbers
Coin change for 30: **2,550,408** plain recursive calls, about **90** table steps. Cost = **states × work per state**.
:::

## 5. Spot it: which tool?

<Checkpoint id="d1" />
<Checkpoint id="d2" />
<Checkpoint id="d3" />
<Checkpoint id="d4" />
<Checkpoint id="d5" />

**The tells:**

- Count the ways, find the min or max, or decide if it's possible, and greedy has a counterexample → DP.
- You need to **list** every answer, not count or optimise → backtracking.
- One sequence → usually 1D; two sequences → 2D over both prefixes.

## 6. Concept in one sentence

> **Dynamic programming solves each smaller version of a problem once, stores the answer, and builds the full answer from those stored answers instead of recomputing them.**

## 7. Free recall

Write everything you remember about dynamic programming, then compare with the key points.

<FreeRecall />

## 8. Lock it in

<ReviewDeck />

## 9. Practice on LeetCode

1. **Before you code, write:** the state as a sentence, the recurrence, the base case, and the cost (states × work per state).
2. **25 minutes without help.** Then log the attempt honestly.
3. Problems you couldn't solve alone come back on the [Review](/review) page in 3 days.

<PracticeSet />

::: tip Python toolkit
`from functools import cache` for top-down. `[[0] * (n + 1) for _ in range(m + 1)]` for a 2D table (never `[[0] * (n + 1)] * (m + 1)`, which repeats one row). `float('inf')` for "not reachable yet". `sys.setrecursionlimit` if top-down goes deep.
:::

## Experiment (≤ 24 hours)

1. Write coin change three ways: plain recursion, recursion with `@cache`, and the bottom-up table. Count calls or loop steps for amounts 10, 20 and 30 with coins 1, 3, 4.
2. **Write your prediction first:** how many calls does each version make for amount 30?
3. Then shrink the climbing-stairs table to two variables, and say in one sentence why that's allowed.

---

[← Greedy](./greedy) · [Road map](./) · Next stop: [Intervals →](./intervals)
