---
title: Sliding Window
summary: Reuse the last window's work, so every element enters once and leaves once.
order: 201
stage: 2
lenses: [pattern-recognition, stocks-and-flows, first-principles]

checkpoints:
  pre1:
    kind: pretest
    q: "86,400 per-second request counts. Find the busiest 300-second window. Summing every window from scratch takes about 26 million additions. About how many does the best approach take?"
    options: ["About 26 million", "About 170,000", "About 300"]
    answer: 1
    explain: "About 2 per second of data: one number enters, one leaves. 2 × 86,400 ≈ 170,000, whatever the window size."
  pre2:
    kind: pretest
    q: "What is the length of the longest substring of 'abcabcbb' with no repeated character?"
    accept: ["3"]
    explain: "3 ('abc'). The game finds the answer for a harder string one move at a time."
  pre3:
    kind: pretest
    q: "Find the shortest subarray of [1, −10, 7] with sum ≥ 7, by growing on the right and shrinking from the left. Does that work here?"
    options: ["Yes", "No"]
    answer: 1
    explain: "No. The negative number breaks the rule the window relies on. Section 3c shows exactly how."
  reflect:
    q: "In the game, how many times could one character enter the window, and how many times leave it?"
    options: ["At most once each", "Once per window position", "As many times as it repeats in the string"]
    answer: 0
    explain: "r only moves right and l only moves right. So each character is added once and dropped at most once: at most 2n moves in total."
  flow:
    q: "Window 1 covers seconds 0–299, window 2 covers seconds 1–300. sum(window 2) = sum(window 1) + …"
    options: ["counts[300] − counts[0]", "counts[299] − counts[0]", "counts[300] − counts[1]"]
    answer: 0
    explain: "Second 300 flows in, second 0 flows out. The other 299 numbers are shared, so there's nothing to recount."
  kgrows:
    kind: predict
    q: "busiest_window runs on a million numbers. The window size k grows from 10 to 1,000. What happens to the running time?"
    options: ["About 100× longer", "About the same"]
    answer: 1
    explain: "About the same: still one add and one subtract per number. The from-scratch version would take 100× longer."
  whilefor:
    q: "longest_unique has a while loop inside a for loop. Why is it still O(n)?"
    options: ["l only moves forward, so the while runs at most n times in total, across the whole run", "The while loop usually runs only once"]
    answer: 0
    explain: "Count moves of l, not loop nesting: at most n. The for loop moves r n times. 2n in total."
  shape:
    q: "Shortest subarray with sum ≥ target, all numbers positive. Which window shape?"
    options: ["Fixed size k", "Variable: longest valid", "Variable: shortest valid"]
    answer: 2
    explain: "Grow until valid, then shrink while still valid, recording the length each time it's valid."
  negative:
    q: "Why does the shrinking window break with negative numbers?"
    options:
      - "Adding a number no longer always increases the sum, so 'too small, so grow' stops being a safe rule"
      - "Python is slow with negative numbers"
      - "Negative numbers can't be summed in O(1)"
    answer: 0
    explain: "The window needs the condition to move in one direction as it grows. Use a running sum + hash map instead (Hash Maps, LeetCode 560)."
  d1:
    kind: drill
    q: "The highest average of any 5 consecutive sensor readings."
    options: ["Sliding window", "Two pointers (opposite ends)", "Running sum + hash map", "Not contiguous: another tool"]
    answer: 0
    explain: "Fixed window of size 5: add the new reading, subtract the oldest."
  d2:
    kind: drill
    q: "The longest substring with at most 2 distinct characters."
    options: ["Sliding window", "Two pointers (opposite ends)", "Running sum + hash map", "Not contiguous: another tool"]
    answer: 0
    explain: "Variable window with a Counter: shrink while it holds more than 2 distinct characters."
  d3:
    kind: drill
    q: "How many subarrays sum to exactly k, when numbers can be negative?"
    options: ["Sliding window", "Two pointers (opposite ends)", "Running sum + hash map", "Not contiguous: another tool"]
    answer: 2
    explain: "Negative numbers break the window. Count earlier running sums equal to total − k."
  d4:
    kind: drill
    q: "The longest increasing subsequence, where the items don't have to be next to each other."
    options: ["Sliding window", "Two pointers (opposite ends)", "Running sum + hash map", "Not contiguous: another tool"]
    answer: 3
    explain: "Not contiguous, so no window. That's dynamic programming (Stage 5)."
  d5:
    kind: drill
    q: "Sorted array: find two numbers that add up to the target."
    options: ["Sliding window", "Two pointers (opposite ends)", "Running sum + hash map", "Not contiguous: another tool"]
    answer: 1
    explain: "A pair, not a range: opposite ends."

template: |
  def longest_unique(s):
      window = set()
      l = best = 0
      for r, ch in enumerate(s):
          while ch [[in window]]:          # rule broken: shrink
              window.remove([[s[l] ]])
              [[l += 1]]
          window.add(ch)                    # grow
          best = max(best, [[r - l + 1]])
      return best

recall:
  - "A window is a contiguous range [l, r]. As it slides, one item flows in on the right and one flows out on the left."
  - "Update the answer with what enters and what leaves; never recompute the whole window."
  - "Fixed size k: s += a[r] − a[r − k]. O(n) whatever k is."
  - "Variable, longest valid: grow on the right; while the window breaks the rule, shrink from the left; record the length."
  - "Variable, shortest valid: grow until valid; while still valid, record the length and shrink."
  - "A while inside the for is still O(n): l and r each move at most n times."
  - "Shrinking is only safe if the condition is monotonic: growing the window only ever pushes it one way (e.g. non-negative numbers)."
  - "Negative numbers or 'not contiguous' → not a window: running sum + hash map, or DP."

cards:
  - q: "What is the one-line update for a fixed-size window sum?"
    a: "s += a[r] − a[r − k]: add what flows in, subtract what flows out."
  - q: "Template for 'longest substring/subarray such that…'?"
    a: "For each r: add a[r]. While the window breaks the rule: remove a[l], l += 1. Then best = max(best, r − l + 1)."
  - q: "Template for 'shortest subarray such that…'?"
    a: "For each r: add a[r]. While the window satisfies the rule: best = min(best, r − l + 1), remove a[l], l += 1."
  - q: "Why is a sliding window with an inner while loop O(n)?"
    a: "Each element enters once (r) and leaves at most once (l). Total moves ≤ 2n."
  - q: "When is shrinking from the left NOT safe?"
    a: "When the condition isn't monotonic, e.g. sums with negative numbers: a longer window can have a smaller sum."
  - q: "What do you track in the window for 'at most k distinct characters' or anagram problems?"
    a: "A Counter (or dict) of the characters inside the window, updated by one on each add and remove."
  - q: "Longest Repeating Character Replacement (424): when is a window valid?"
    a: "When its length − (count of its most common letter) ≤ k: the rest are the letters you'd replace."
  - q: "Name the tells for a sliding window."
    a: "Contiguous subarray or substring + longest / shortest / max / at most k / every window of size k."

practice:
  - lc: 643
    title: Maximum Average Subarray I
    slug: maximum-average-subarray-i
    level: Easy
    hint: "Fixed window of size k. Sum the first k once, then add one and subtract one per step."
    sketch: |
      s = best = sum(nums[:k])
      for r in range(k, len(nums)):
          s += nums[r] - nums[r - k]
          best = max(best, s)
      return best / k
  - lc: 3
    title: Longest Substring Without Repeating Characters
    slug: longest-substring-without-repeating-characters
    level: Medium
    hint: "The game, as code: a set for the window; shrink while the new character is already inside."
    sketch: |
      window = set()
      l = best = 0
      for r, ch in enumerate(s):
          while ch in window:
              window.remove(s[l])
              l += 1
          window.add(ch)
          best = max(best, r - l + 1)
      return best
  - lc: 209
    title: Minimum Size Subarray Sum
    slug: minimum-size-subarray-sum
    level: Medium
    hint: "All numbers are positive, so shrinking is safe. Shortest valid: grow, then shrink while the sum is still ≥ target, recording the length."
    sketch: |
      l = total = 0
      best = float('inf')
      for r, x in enumerate(nums):
          total += x
          while total >= target:
              best = min(best, r - l + 1)
              total -= nums[l]
              l += 1
      return 0 if best == float('inf') else best
  - lc: 567
    title: Permutation in String
    slug: permutation-in-string
    level: Medium
    hint: "A permutation of s1 is any window of length len(s1) with the same letter counts. Fixed window over s2, with a Counter updated by one in and one out."
    sketch: |
      k = len(s1)
      need = Counter(s1)
      window = Counter(s2[:k])
      if window == need:
          return True
      for r in range(k, len(s2)):
          window[s2[r]] += 1
          window[s2[r - k]] -= 1
          if window == need:
              return True
      return False
  - lc: 424
    title: Longest Repeating Character Replacement
    slug: longest-repeating-character-replacement
    level: Medium
    hint: "A window is fine when its length minus its most common letter's count is ≤ k. Track counts in the window and shrink while it isn't fine."
    sketch: |
      count = Counter()
      l = best = top = 0
      for r, ch in enumerate(s):
          count[ch] += 1
          top = max(top, count[ch])
          while r - l + 1 - top > k:
              count[s[l]] -= 1
              l += 1
          best = max(best, r - l + 1)
      return best
  - lc: 76
    title: Minimum Window Substring
    slug: minimum-window-substring
    level: Hard
    hint: "Shortest valid window. Keep need = Counter(t) and a count of characters still missing. Grow until missing is 0, then shrink while it stays 0, recording the best."
    sketch: |
      need = Counter(t)
      missing = len(t)
      l = 0
      best = (0, float('inf'))
      for r, ch in enumerate(s):
          if need[ch] > 0:
              missing -= 1
          need[ch] -= 1
          while missing == 0:
              if r - l < best[1] - best[0]:
                  best = (l, r)
              need[s[l]] += 1
              if need[s[l]] > 0:
                  missing += 1
              l += 1
      return "" if best[1] == float('inf') else s[best[0]:best[1] + 1]

arrays:
  window:
    mode: window
    s: dvdfacbd
    intro: "Find the longest stretch of this string with no repeated letter. The shaded cells are the window. Each move, either grow it by adding the next letter on the right, or shrink it by dropping the letter on the left."
    done: "The window never moved backwards: every letter was added once and dropped at most once. Starting again from scratch at every position would have rechecked the same letters over and over."
---

# Sliding Window

<span class="lens-tag">pattern-recognition</span><span class="lens-tag">stocks-and-flows</span><span class="lens-tag">first-principles</span>

*Stage 2 · Linear Patterns · stop 1 of 4*

::: tip How this page works (about 25 minutes)
You will **guess** first, **slide a window yourself** before you see any rules, **fill in** the code, and finish by **writing down everything you remember**. Then 8 cards go into your review deck, and six LeetCode problems follow.
:::

## 0. Pretest

Answer before reading anything. Guessing wrong is fine: it makes the right answer stick harder when you meet it.

<Checkpoint id="pre1" />
<Checkpoint id="pre2" />
<Checkpoint id="pre3" />

## 1. Play: grow or shrink

<ArrayPlay id="window" />

## 2. Reflect

<Checkpoint id="reflect" />

## 3. Look through the lenses

### 3a. Stocks and flows: the window is a stock

You have request counts for every second of a day, 86,400 numbers, and want the busiest 5-minute window (300 consecutive seconds). Summing each window from scratch is 86,400 × 300 ≈ **26 million** additions. For a year of data (31.5 million seconds) it's ≈ **9.5 billion**.

But window 1 (seconds 0–299) and window 2 (seconds 1–300) share 299 of their 300 numbers. Think of the window as a bucket: as it slides one step, **one number flows in on the right and one flows out on the left**. Nothing else changes.

<Checkpoint id="flow" />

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

Every number enters once and leaves once: about **2n operations**, whatever k is. A year of data drops from ~9.5 billion steps to ~63 million.

<Checkpoint id="kgrows" />

### 3b. Pattern recognition: fixed and variable windows

The busiest-5-minutes problem has a **fixed** size. The more common interview shape has a **variable** size: grow on the right, and shrink from the left whenever a rule is broken. That's the game:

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

<Checkpoint id="whilefor" />

Now write it yourself. Scroll the code above out of view first.

<FillTemplate />

| Shape | Moves | Typical wording |
|---|---|---|
| Fixed size k | both ends move together | "every window of size k", "moving average", "max sum of k consecutive" |
| Variable, longest valid | grow right; shrink left while invalid | "longest substring/subarray such that…" |
| Variable, shortest valid | grow right until valid; shrink left while still valid | "smallest subarray with sum ≥ target", "minimum window containing…" |

<Checkpoint id="shape" />

### 3c. First principles: when you are allowed to shrink

Shrinking from the left is only safe if **growing the window only ever pushes the condition one way**. For sums, that means the numbers must be **non-negative**.

Counterexample: the smallest subarray with sum ≥ 7 in `[1, −10, 7]`.

```
r=0  window [1]          sum 1    < 7  → grow
r=1  window [1, −10]     sum −9   < 7  → grow
r=2  window [1, −10, 7]  sum −2   < 7  → end: "no answer"
```

The answer is `[7]`, length 1. The −10 broke the rule "adding numbers only increases the sum", so the window never had a reason to drop its left side.

<Checkpoint id="negative" />

## 4. Memory hooks

::: info The story
**A train passing a station window.** You count the passengers you can see. As the train moves one carriage along, you add the carriage that appears and subtract the one that leaves. You never recount the whole view.
:::

::: info The picture
**A bucket with a tap on the right and a drain on the left.** The level is the window's sum; each step, one flow in, one flow out.
:::

::: info The rhyme
**Add the new, drop the old, never recount the whole.**
:::

::: info The numbers
Each element: **1** entry, at most **1** exit, so at most **2n** moves. A year of seconds: **~63 million** steps instead of **~9.5 billion**.
:::

## 5. Spot it: which tool?

<Checkpoint id="d1" />
<Checkpoint id="d2" />
<Checkpoint id="d3" />
<Checkpoint id="d4" />
<Checkpoint id="d5" />

**The tells:**

- "Contiguous" subarray or substring + "longest / shortest / maximum / at most k" → sliding window.
- Fixed size k → one add and one remove per step.
- Variable size → first check that the condition is monotonic (non-negative numbers, counts of distinct items).
- Not contiguous (any subset) → not a window; think DP or backtracking.

## 6. Concept in one sentence

> **A sliding window updates the previous answer with what enters and what leaves, so each element is handled at most twice instead of once per window.**

## 7. Free recall

Write everything you remember about sliding windows, then compare with the key points.

<FreeRecall />

## 8. Lock it in

<ReviewDeck />

## 9. Practice on LeetCode

1. **Before you code, write:** fixed or variable, what you track inside the window, and the exact rule that makes you shrink.
2. **25 minutes without help.** Then log the attempt honestly.
3. Problems you couldn't solve alone come back on the [Review](/review) page in 3 days.

<PracticeSet />

::: tip Python toolkit
`collections.Counter` for letter counts in a window (`c[x] -= 1` is fine; `Counter == Counter` ignores zero counts in Python 3.10+). `float('inf')` as the starting "best" for a minimum. `enumerate(s)` gives r and the character together.
:::

## Experiment (≤ 24 hours)

1. Generate 1,000,000 random per-second counts. Time the from-scratch version and `busiest_window` for k = 10, 100 and 1,000.
2. **Write your prediction first:** how does each version's time change as k grows by 10×?
3. Then run the "smallest subarray with sum ≥ target" window on an array with negative numbers and find an input where it gives the wrong answer, without looking at the counterexample above.

---

[← Two Pointers](./two-pointers) · [Road map](./) · Next stop: [Stacks & Monotonic Stack →](./stacks)
