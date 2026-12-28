---
title: Two Pointers
summary: Each step rules out a whole row of possibilities, so O(n²) pairs take O(n) steps.
order: 104
stage: 1
lenses: [pattern-recognition, first-principles, framing-the-problem]

checkpoints:
  pre1:
    kind: pretest
    q: "A SORTED list holds 1,000,000 prices. Find two that add up to exactly $100, with no extra memory. How many steps does the best approach need at most?"
    options: ["About 500 billion", "About 1,000,000", "About 20"]
    answer: 1
    explain: "At most a million: each step rules out one price for good. Checking every pair is the 500 billion."
  pre2:
    kind: pretest
    q: "One pointer starts at the smallest number, one at the largest. Their sum is too small. Which pointer moves?"
    options: ["The left one, to a bigger number", "The right one, to a smaller number"]
    answer: 0
    explain: "Moving left → right is the only way to make the sum bigger. The game makes you do it."
  pre3:
    kind: pretest
    q: "To remove duplicates from a sorted array in place, how many indexes do you need?"
    options: ["One", "Two: one reads ahead, one marks where to write", "None: use a set"]
    answer: 1
    explain: "Two moving the same direction: fast reads every item, slow marks the next slot to keep. Section 3b."
  reflect:
    q: "In the game, why was it safe to drop a number for good?"
    options:
      - "Even with its best possible partner still in play, the sum was wrong"
      - "It had already been looked at once"
      - "It was at the edge of the array"
    answer: 0
    explain: "If even the biggest partner left is too small, every other partner is too. So that number is in no answer, and neither is any pair that contains it."
  safe:
    q: "nums[l] + nums[r] < target. Why can nums[l] never be part of an answer?"
    options: ["nums[r] is the largest number still in play, and even it is too small a partner", "nums[l] is the smallest number in the array"]
    answer: 0
    explain: "Every other partner of nums[l] is ≤ nums[r], so every sum with nums[l] is too small. One step removes a whole row of pairs."
  steps:
    kind: predict
    q: "n = 1,000,000 sorted numbers. At most how many loop steps does the two-pointer search take?"
    accept: ["1000000", "999999", "1,000,000", "999,999", "n", "a million", "one million"]
    explain: "About n: every step moves one pointer inward, and they can only move n − 1 times before they meet."
  shape:
    q: "Move all zeros to the end of an array in place, keeping the other numbers in order. Which shape?"
    options: ["Opposite ends", "Fast and slow (same direction)", "One pointer per sequence"]
    answer: 1
    explain: "Fast scans every number; slow marks where the next non-zero goes. Opposite ends would scramble the order."
  sortfirst:
    q: "An UNSORTED list. You only need to know whether some two numbers add up to the target, using O(1) extra memory. Plan?"
    options: ["Sort it, then two pointers: O(n log n)", "Hash map: O(n)", "Check every pair: O(n²)"]
    answer: 0
    explain: "The hash map is faster but needs O(n) memory. Order doesn't matter to a yes/no answer, so sort first and walk inward."
  indexes:
    q: "Same problem, but now you must return the ORIGINAL indexes, and memory is fine."
    options: ["Sort, then two pointers", "Hash map"]
    answer: 1
    explain: "Sorting moves the items away from their original indexes. The one-pass dict from Hash Maps wins here."
  d1:
    kind: drill
    q: "Is 'A man, a plan, a canal: Panama' a palindrome, ignoring punctuation and case?"
    options: ["Two pointers: opposite ends", "Two pointers: fast and slow", "Hash map"]
    answer: 0
    explain: "Compare from both ends, skipping anything that isn't a letter or digit."
  d2:
    kind: drill
    q: "Remove every copy of val from an array in place and return the new length."
    options: ["Two pointers: opposite ends", "Two pointers: fast and slow", "Hash map"]
    answer: 1
    explain: "Fast reads, slow writes the items you keep."
  d3:
    kind: drill
    q: "Unsorted array: return the indexes of two numbers that add up to the target."
    options: ["Two pointers: opposite ends", "Two pointers: fast and slow", "Hash map"]
    answer: 2
    explain: "Unsorted and you need indexes: the one-pass dict."
  d4:
    kind: drill
    q: "Pick two of n vertical lines that, with the x-axis, hold the most water."
    options: ["Two pointers: opposite ends", "Two pointers: fast and slow", "Hash map"]
    answer: 0
    explain: "Start with the widest pair and move the shorter line inward: the shorter line can't do better with any narrower partner (LeetCode 11)."
  d5:
    kind: drill
    q: "Does a linked list loop back on itself? Use O(1) memory."
    options: ["Two pointers: opposite ends", "Two pointers: fast and slow", "Hash map"]
    answer: 1
    explain: "A fast pointer (2 steps) and a slow one (1 step) meet if and only if there's a cycle. A set of visited nodes works too, but uses O(n) memory."

template: |
  def pair_with_sum(nums, target):        # nums is sorted
      l, r = 0, [[len(nums) - 1]]
      while [[l < r]]:
          s = nums[l] + nums[r]
          if s == target:
              return l, r
          if s < target:
              [[l += 1]]                       # need more: drop the smallest
          else:
              [[r -= 1]]                       # need less: drop the largest
      return None

recall:
  - "Two pointers turn a search over all pairs (n²/2) into one pass (n) when each step can rule something out for good."
  - "Opposite ends: on sorted input, l starts at the smallest, r at the largest."
  - "Sum too small → l moves right; too big → r moves left. Each move drops one number and every pair that contains it."
  - "It's safe because nums[r] is the largest partner left: if even that's too small, nums[l] is in no answer."
  - "Fast and slow: fast reads ahead, slow marks where to write (remove duplicates, move zeros) or moves half as fast (cycles, middle)."
  - "One pointer per sequence: merge two sorted lists, check a subsequence."
  - "Each pointer only moves forward, so total work = total distance travelled = O(n)."
  - "Unsorted? Sort first (O(n log n), O(1) memory) unless you need original indexes; then use a hash map."

cards:
  - q: "Pair with a target sum in a sorted array: where do the pointers start and how do they move?"
    a: "l at index 0, r at the end. Sum too small → l += 1. Too big → r -= 1. Equal → found. Stop when l meets r."
  - q: "Why is it safe to move l when nums[l] + nums[r] < target?"
    a: "nums[r] is the biggest partner still in play. If even that sum is too small, nums[l] is too small with every partner, so it's in no answer."
  - q: "What are the three shapes of two pointers?"
    a: "Opposite ends moving inward; fast and slow moving the same way; one pointer in each of two sequences."
  - q: "Why is two pointers O(n) when it has a while loop over pairs?"
    a: "Each pointer only moves forward (or inward), so the total number of moves is at most n."
  - q: "Remove duplicates from a sorted array in place: what do the two pointers do?"
    a: "fast scans every item; slow points at the last kept item. When nums[fast] differs from nums[slow], move slow on and copy nums[fast] there."
  - q: "Hash map or two pointers for pair sum?"
    a: "Unsorted + need indexes → hash map (O(n) time, O(n) space). Sorted or sortable + little memory → two pointers (O(1) space)."
  - q: "3Sum in O(n²): how?"
    a: "Sort. For each i, run the opposite-ends pair search for −nums[i] on the part to its right. Skip equal neighbours to avoid duplicate triples."
  - q: "Container With Most Water: which pointer moves and why?"
    a: "The shorter line. Any narrower container using it is capped by the same height and less width, so it can't win."

practice:
  - lc: 125
    title: Valid Palindrome
    slug: valid-palindrome
    level: Easy
    hint: "Opposite ends. Skip characters that aren't letters or digits, and compare in lower case."
    sketch: |
      l, r = 0, len(s) - 1
      while l < r:
          if not s[l].isalnum():
              l += 1
          elif not s[r].isalnum():
              r -= 1
          elif s[l].lower() != s[r].lower():
              return False
          else:
              l, r = l + 1, r - 1
      return True
  - lc: 283
    title: Move Zeroes
    slug: move-zeroes
    level: Easy
    hint: "Fast and slow. Slow marks where the next non-zero goes; swap it there when fast finds one."
    sketch: |
      w = 0
      for r in range(len(nums)):
          if nums[r] != 0:
              nums[w], nums[r] = nums[r], nums[w]
              w += 1
  - lc: 167
    title: Two Sum II - Input Array Is Sorted
    slug: two-sum-ii-input-array-is-sorted
    level: Medium
    hint: "The game, as code. Watch out: the answer is 1-indexed."
    sketch: |
      l, r = 0, len(numbers) - 1
      while l < r:
          s = numbers[l] + numbers[r]
          if s == target:
              return [l + 1, r + 1]
          if s < target:
              l += 1
          else:
              r -= 1
  - lc: 15
    title: 3Sum
    slug: 3sum
    level: Medium
    hint: "Sort. Fix nums[i], then two-pointer the rest for a pair summing to −nums[i]. Skip a value equal to the one before it, both for i and after a match, to avoid duplicate triples."
    sketch: |
      nums.sort()
      out = []
      for i in range(len(nums) - 2):
          if i > 0 and nums[i] == nums[i - 1]:
              continue
          l, r = i + 1, len(nums) - 1
          while l < r:
              s = nums[i] + nums[l] + nums[r]
              if s < 0:
                  l += 1
              elif s > 0:
                  r -= 1
              else:
                  out.append([nums[i], nums[l], nums[r]])
                  l += 1
                  while l < r and nums[l] == nums[l - 1]:
                      l += 1
                  r -= 1
      return out
  - lc: 11
    title: Container With Most Water
    slug: container-with-most-water
    level: Medium
    hint: "Start with the widest container. Moving the taller line can only lose width without raising the cap; move the shorter one."
    sketch: |
      l, r, best = 0, len(height) - 1, 0
      while l < r:
          best = max(best, (r - l) * min(height[l], height[r]))
          if height[l] < height[r]:
              l += 1
          else:
              r -= 1
      return best
  - lc: 42
    title: Trapping Rain Water
    slug: trapping-rain-water
    level: Hard
    hint: "Water above a bar = min(tallest to its left, tallest to its right) − its height. From both ends: the side with the lower wall is settled, because the other side is guaranteed to be at least that tall."
    sketch: |
      l, r = 0, len(height) - 1
      left_max = right_max = water = 0
      while l < r:
          if height[l] < height[r]:
              left_max = max(left_max, height[l])
              water += left_max - height[l]
              l += 1
          else:
              right_max = max(right_max, height[r])
              water += right_max - height[r]
              r -= 1
      return water

arrays:
  pairs:
    mode: pairs
    nums: [3, 8, 14, 19, 26, 31, 40, 47]
    target: 57
    intro: "The numbers are sorted. Find two that add up to 57. l starts at the smallest, r at the largest; each step, move one of them inward or say you've found it. Greyed numbers are out for good."
    done: "Every step dropped one number and every pair it was part of. That's why the pointers never need to go back, and why at most n − 1 steps cover all n(n − 1)/2 pairs."
---

# Two Pointers

<span class="lens-tag">pattern-recognition</span><span class="lens-tag">first-principles</span><span class="lens-tag">framing-the-problem</span>

*Stage 1 · Foundations · stop 4 of 4*

::: tip How this page works (about 25 minutes)
You will **guess** first, **move the pointers yourself** before you see any rules, **fill in** the code, and finish by **writing down everything you remember**. Then 8 cards go into your review deck, and six LeetCode problems follow.
:::

## 0. Pretest

Answer before reading anything. Guessing wrong is fine: it makes the right answer stick harder when you meet it.

<Checkpoint id="pre1" />
<Checkpoint id="pre2" />
<Checkpoint id="pre3" />

## 1. Play: squeeze from both ends

<ArrayPlay id="pairs" />

## 2. Reflect

<Checkpoint id="reflect" />

## 3. Look through the lenses

### 3a. First principles: why it is allowed to skip

You have a **sorted** list of 1,000,000 product prices and a gift budget of exactly $100. The [hash map](./hash-maps) trick needs memory to remember what it has seen. This version has none, only the fact that the list is sorted. Put one pointer at the cheapest item and one at the most expensive:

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

<Checkpoint id="safe" />

Picture all the pairs as a grid, rows for `l` and columns for `r`. Each step crosses out **a whole row or a whole column**, never just one cell. That's how n steps cover n²/2 pairs.

<Checkpoint id="steps" />

Now write it yourself. Scroll the code above out of view first.

<FillTemplate />

### 3b. Pattern recognition: three shapes of the same idea

| Shape | Pointers | Classic problems |
|---|---|---|
| **Opposite ends**, moving inward | `l` from the start, `r` from the end | pair sum in a sorted array, valid palindrome, container with most water |
| **Same direction**, fast and slow | `slow` marks where to write, `fast` reads ahead | remove duplicates in place, move zeros, cycle detection in a linked list |
| **Two sequences**, one pointer each | `i` in A, `j` in B | merge two sorted lists, is A a subsequence of B |

The common thread: **each pointer only moves forward**, so the total work is the total distance the pointers travel, which is O(n).

<Checkpoint id="shape" />

### 3c. Framing the problem: "sorted" is the clue, or can I sort it?

If the input isn't sorted, ask whether order matters to the answer.

<Checkpoint id="sortfirst" />
<Checkpoint id="indexes" />

| Need | Use |
|---|---|
| Unsorted, need indexes, memory is fine | Hash map, O(n) time, O(n) space |
| Sorted (or sortable), little memory | Two pointers, O(n) or O(n log n) time, O(1) space |

## 4. Memory hooks

::: info The story
**Two friends with one gift budget.** One starts at the cheapest shelf, the other at the most expensive. Too cheap together? The cheap one walks up a shelf. Too pricey? The pricey one walks down. They meet in the middle at the latest.
:::

::: info The picture
**A grid of all pairs.** Each step crosses out a whole row or column, not one cell.
:::

::: info The rhyme
**Too small, left goes right. Too big, right goes left.**
:::

::: info The numbers
8 numbers: **28** pairs, at most **7** steps. A million numbers: **~500 billion** pairs, at most **1 million** steps, **0** extra memory.
:::

## 5. Spot it: which tool?

<Checkpoint id="d1" />
<Checkpoint id="d2" />
<Checkpoint id="d3" />
<Checkpoint id="d4" />
<Checkpoint id="d5" />

**The tells:**

- Input is **sorted**, and you need a pair or triple → opposite ends.
- "In place", "O(1) extra space", "without a new array" → fast and slow.
- Palindrome → opposite ends, comparing as you go.
- Two sorted inputs → one pointer each.

## 6. Concept in one sentence

> **Two pointers work when every step can safely rule out one item for good, so scanning all pairs collapses into one pass.**

## 7. Free recall

Write everything you remember about two pointers, then compare with the key points.

<FreeRecall />

## 8. Lock it in

<ReviewDeck />

## 9. Practice on LeetCode

1. **Before you code, write:** which shape it is, where each pointer starts, and the rule for which one moves.
2. **25 minutes without help.** Then log the attempt honestly.
3. Problems you couldn't solve alone come back on the [Review](/review) page in 3 days.

<PracticeSet />

::: tip Python toolkit
`l, r = 0, len(a) - 1` and `while l < r:`. Swap in one line: `a[i], a[j] = a[j], a[i]`. `str.isalnum()` and `str.lower()` for palindromes. `nums.sort()` sorts in place in O(n log n).
:::

## Experiment (≤ 24 hours)

1. Generate a sorted list of n random integers and a target that has exactly one valid pair. Count the loop iterations of `pair_with_sum` for n = 1,000, 10,000 and 100,000.
2. **Write your prediction first:** how many iterations, as a fraction of n?
3. Then solve "remove duplicates from a sorted array in place" with the fast/slow shape, without looking anything up.

## Stage 1 complete

That is the end of **Foundations**. Before moving on, do the Stage 1 mastery check on the [road map](./#stage-1).

---

[← Hash Maps](./hash-maps) · [Road map](./) · Next stage: [Sliding Window →](./sliding-window)
