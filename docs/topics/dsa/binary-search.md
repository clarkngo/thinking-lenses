---
title: Binary Search
summary: Find where "no" switches to "yes" in log₂ n checks, even when the problem never says "search".
order: 204
stage: 2
lenses: [framing-the-problem, first-principles, testing-not-guessing]

checkpoints:
  pre1:
    kind: pretest
    q: "1,000 commits, one of them broke the tests, and every commit after it is broken too. Each test tells you only 'fine' or 'broken'. What is the fewest tests that always finds the first broken commit?"
    options: ["About 500", "About 100", "About 30", "About 10"]
    answer: 3
    explain: "10. Each test can cut the suspects in half, and 1,000 halves to 1 in 10 steps."
  pre2:
    kind: pretest
    q: "Can binary search find 'the smallest ship capacity that delivers all packages in 5 days'? There is no sorted array anywhere."
    options: ["No, binary search needs a sorted array", "Yes"]
    answer: 1
    explain: "Yes. What it needs is a yes/no question that flips only once: if capacity c works, every bigger capacity works too. That is section 3c."
  pre3:
    kind: pretest
    q: "In a binary search with `while lo < hi`, the middle element passes the test. What should happen?"
    options: ["hi = mid", "hi = mid - 1", "lo = mid", "lo = mid + 1"]
    answer: 0
    explain: "hi = mid: the middle might be the answer itself, so it must stay in range. You will see why in section 3b."
  reflect:
    q: "In the game, what single fact let you ignore most commits without testing them?"
    options:
      - "Commits are numbered in order"
      - "Once a commit is broken, every later commit is broken too"
      - "The broken commit is usually a recent one"
      - "Each test is fast"
    answer: 1
    explain: "That one fact means a single test tells you about every commit on one side of it, not just itself."
  billion:
    kind: predict
    q: "1,000 suspects take 10 halvings. How many halvings for 1,000,000,000 suspects?"
    accept: ["30", "29", "31"]
    explain: "About 30. A thousand times more data costs only 10 more checks, because 2¹⁰ ≈ 1,000."
  keep:
    q: "ok(mid) is True. Why `hi = mid` and not `hi = mid - 1`?"
    options:
      - "mid itself might be the first True, so it has to stay inside [lo, hi]"
      - "It makes the loop faster"
      - "Python rounds division down"
    answer: 0
    explain: "The invariant is 'the answer is always inside [lo, hi]'. Throwing mid away could throw the answer away."
  skip:
    q: "ok(mid) is False. Why is `lo = mid + 1` safe?"
    options:
      - "Because mid was already tested"
      - "Because mid is False, and everything left of mid is False too, so none of them can be the first True"
      - "To avoid an infinite loop, even if it sometimes skips the answer"
    answer: 1
    explain: "False, False, …, True, True: if mid is False, so is everything before it. Skip them all, including mid."
  range:
    q: "Weights [1, 2, …, 10] must ship in order within 5 days. Which range must contain the smallest working capacity?"
    options: ["0 to 55", "10 to 55", "1 to 10", "5 to 50"]
    answer: 1
    explain: "Below 10 the heaviest package never fits. At 55 (the total) everything ships on day 1. The answer is between."
  d1:
    kind: drill
    q: "Find the first day a stock closed above $100, given 10 years of daily closing prices."
    options: ["Binary search", "Not binary search"]
    answer: 1
    explain: "Prices go up and down, so 'above $100?' flips many times. No single switch point, no binary search. Scan once: O(n)."
  d2:
    kind: drill
    q: "Find the fewest servers that keep p99 latency under 200 ms, where adding servers never makes latency worse."
    options: ["Binary search", "Not binary search"]
    answer: 0
    explain: "'Does n servers work?' is no, no, …, yes, yes. Binary search on the answer."
  d3:
    kind: drill
    q: "Compute √2 to 6 decimal places, using only multiplication."
    options: ["Binary search", "Not binary search"]
    answer: 0
    explain: "'Is x × x ≥ 2?' flips once as x grows. Halve the interval until it is narrower than 0.000001."
  d4:
    kind: drill
    q: "Find the longest substring with no repeated characters."
    options: ["Binary search", "Not binary search"]
    answer: 1
    explain: "Contiguous + longest + a rule that can break: that is a sliding window."
  d5:
    kind: drill
    q: "Find the first release where a config key exists, knowing keys are never removed once added."
    options: ["Binary search", "Not binary search"]
    answer: 0
    explain: "'Does release r have the key?' is no, no, …, yes, yes, because keys are never removed. Bisect the releases."

template: |
  def first_true(lo, hi, ok):
      while [[lo < hi]]:
          mid = [[(lo + hi) // 2||lo + (hi - lo) // 2]]
          if ok(mid):
              hi = [[mid]]          # yes → keep it
          else:
              lo = [[mid + 1]]      # no → skip it
      return [[lo||hi]]

recall:
  - "Binary search finds where a yes/no answer switches from no to yes, and it needs that switch to happen exactly once."
  - "Each check halves the suspects: 1,000 → 10 checks, 1 million → 20, 1 billion → 30."
  - "Template: while lo < hi, mid = (lo + hi) // 2, then hi = mid or lo = mid + 1, return lo."
  - "Yes → keep it (hi = mid), because mid could be the answer. No → skip it (lo = mid + 1)."
  - "Invariant: the answer is always inside [lo, hi]."
  - "Binary search on the answer: 'minimum X such that…', with a range for X and an ok(X) that only flips once."
  - "It does not apply when the yes/no answer flips more than once (unsorted data, values that go up and down)."
  - "git bisect is binary search over commit history."

cards:
  - q: "What wording in a problem should make you think 'binary search'?"
    a: "A yes/no question that switches from no to yes exactly once.\n• sorted data + find / first / last / insert position\n• 'minimum (or maximum) X such that…' where a bigger X only makes it easier\n• 'where did it break?' over a timeline"
  - q: "Binary search in one sentence."
    a: "It works on any yes/no question whose answers switch from no to yes exactly once, and finds the switch point in log₂ n checks."
  - q: "Write first_true(lo, hi, ok) from memory."
    a: "def first_true(lo, hi, ok):\n    while lo < hi:\n        mid = (lo + hi) // 2\n        if ok(mid):\n            hi = mid        # yes → keep it\n        else:\n            lo = mid + 1    # no → skip it\n    return lo"
  - q: "ok(mid) is True. What do you set, and why?"
    a: "hi = mid. Mid could be the first True, so it must stay in range.\nRhyme: yes → keep it."
  - q: "ok(mid) is False. What do you set, and why?"
    a: "lo = mid + 1. Mid is False, and so is everything left of it.\nRhyme: no → skip it."
  - q: "How many checks for 1,000 items? A million? A billion?"
    a: "10, 20, 30.\nEvery ×1,000 adds only 10 checks, because 2¹⁰ ≈ 1,000."
  - q: "'Binary search on the answer': what three things do you need?"
    a: "1. A range [lo, hi] that must contain the answer.\n2. A check ok(x): does x work?\n3. Proof that ok flips only once (if x works, every bigger x works)."
  - q: "When can you NOT use binary search?"
    a: "When the yes/no answer flips more than once, e.g. 'price above $100?' over prices that rise and fall. There is no single switch point to find."
practice:
  - lc: 278
    title: First Bad Version
    slug: first-bad-version
    level: Easy
    hint: "The game you just played. isBadVersion(v) flips from no to yes once, at the first bad version. Search versions 1..n."
    sketch: "return first_true(1, n, isBadVersion)"
  - lc: 35
    title: Search Insert Position
    slug: search-insert-position
    level: Easy
    hint: "Is nums[i] >= target? The first yes is where target is, or where it would go. If no index says yes, the answer is len(nums)."
    sketch: "return first_true(0, len(nums), lambda i: nums[i] >= target)\n# hi = len(nums): ok(hi) is never called, because mid < hi\n# Python: bisect.bisect_left(nums, target) does the same"
  - lc: 34
    title: Find First and Last Position of Element in Sorted Array
    slug: find-first-and-last-position-of-element-in-sorted-array
    level: Medium
    hint: "Two searches with the same template. First: nums[i] >= target. Last: the first nums[i] > target, minus one."
    sketch: "n = len(nums)\nfirst = first_true(0, n, lambda i: nums[i] >= target)\nif first == n or nums[first] != target:\n    return [-1, -1]\nlast = first_true(0, n, lambda i: nums[i] > target) - 1\nreturn [first, last]"
  - lc: 153
    title: Find Minimum in Rotated Sorted Array
    slug: find-minimum-in-rotated-sorted-array
    level: Medium
    hint: "The array is not sorted, but nums[i] <= nums[-1] still flips once: no on the high left part, yes from the minimum onward."
    sketch: "i = first_true(0, len(nums) - 1, lambda i: nums[i] <= nums[-1])\nreturn nums[i]"
  - lc: 875
    title: Koko Eating Bananas
    slug: koko-eating-bananas
    level: Medium
    hint: "Binary search on the answer. Can Koko finish at speed k within h hours? A faster speed only makes it easier. Speeds range from 1 to max(piles)."
    sketch: "def ok(k):\n    return sum((p + k - 1) // k for p in piles) <= h   # ceil(p / k)\nreturn first_true(1, max(piles), ok)"
  - lc: 410
    title: Split Array Largest Sum
    slug: split-array-largest-sum
    level: Hard
    hint: "Binary search on the answer: the largest sum allowed, cap. Greedily fill each piece until it would pass cap. Is the number of pieces <= k? A bigger cap only needs fewer pieces. cap ranges from max(nums) to sum(nums)."
    sketch: "def ok(cap):\n    pieces, run = 1, 0\n    for x in nums:\n        if run + x > cap:\n            pieces, run = pieces + 1, 0\n        run += x\n    return pieces <= k\nreturn first_true(max(nums), sum(nums), ok)"
---

# Binary Search

<span class="lens-tag">framing-the-problem</span><span class="lens-tag">first-principles</span><span class="lens-tag">testing-not-guessing</span>

*Stage 2 · Linear Patterns · stop 4 of 4*

::: tip How this page works (about 25 minutes)
You will **guess** before you read, **play** before you're told the rule, **fill in** the code instead of copying it, and finish by **writing down everything you remember**. Then 8 cards go into your review deck and come back tomorrow, in 3 days, in a week… That last part is what makes it stay.

After that, six LeetCode problems turn recognizing the pattern into solving with it. Spread them over the next few days.
:::

## 0. Pretest

Answer before reading anything. Guessing wrong is fine: it makes the right answer stick harder when you meet it.

<Checkpoint id="pre1" />
<Checkpoint id="pre2" />
<Checkpoint id="pre3" />

## 1. Play: find the broken commit

Tests passed on Monday's release. Today they fail. There are 1,000 commits in between, and each test run takes 10 minutes. Find the commit that broke it, using as few test runs as you can.

<BisectGame />

Play it twice. The second time, try to beat 10.

## 2. Reflect

<Checkpoint id="reflect" />

## 3. Look through the lenses

### 3a. Testing, not guessing: each test halves the suspects

Ask the right question of each commit: **"Is it broken?"**

```
commit:    1   2   3  …  612  613  614  …  1000
broken?    no  no  no …  no   YES  YES  …  YES
                              ↑
                        find the first YES
```

Test the middle. If it is broken, the first broken commit is here or to the left. If it is fine, it is to the right. Either way, one test removes half the suspects:

```
1000 → 500 → 250 → 125 → 63 → 32 → 16 → 8 → 4 → 2 → 1      (10 tests)
```

This is exactly what `git bisect` does. Instead of guessing which commit looks suspicious, you run the cheapest experiment that cuts the possibilities in half.

<Checkpoint id="billion" />

| n | checks needed |
|---|---|
| 1,000 | 10 |
| 1,000,000 | 20 |
| 1,000,000,000 | 30 |

### 3b. First principles: one template, one rule

Binary search is famous for off-by-one bugs. Avoid them with one template and one rule, the **invariant**: *the answer is always inside `[lo, hi]`.*

```python
def first_true(lo, hi, ok):
    """Smallest x in [lo, hi] where ok(x) is True.
    Assumes ok looks like False, …, False, True, …, True and ok(hi) is True."""
    while lo < hi:
        mid = (lo + hi) // 2
        if ok(mid):
            hi = mid          # yes → keep it
        else:
            lo = mid + 1      # no → skip it
    return lo
```

The two branches are the whole algorithm. Check that you can explain each one:

<Checkpoint id="keep" />
<Checkpoint id="skip" />

Now write it yourself. Scroll the code above out of view first.

<FillTemplate />

Searching a sorted array is one use of the same template: `first_true(0, len(a) - 1, lambda i: a[i] >= target)`, then check whether `a[i] == target`. In Python, `bisect.bisect_left` is this, already written.

### 3c. Framing the problem: binary search on the answer

The most useful kind of binary search is on problems that never mention searching.

> *Packages with weights `[1, 2, 3, 4, 5, 6, 7, 8, 9, 10]` must ship in order within 5 days. What is the smallest ship capacity that works?*

Reframe it as a yes/no question about a number: **"Can a ship of capacity c do it in 5 days?"** If capacity c works, every bigger capacity works too, so the answers switch once:

```
capacity:  10  11  12  13  14  15  16  …  55
works?     no  no  no  no  no  YES YES …  YES
```

<Checkpoint id="range" />

```python
def ship_within_days(weights, days):
    def ok(cap):                     # greedy: fill each day until the next package won't fit
        used, load = 1, 0
        for w in weights:
            if load + w > cap:
                used, load = used + 1, 0
            load += w
        return used <= days
    return first_true(max(weights), sum(weights), ok)    # → 15
```

Binary search checks 5 capacities instead of up to 46, and each check is O(n): **O(n log(sum))** overall.

## 4. Memory hooks

Four hooks to hang this on. When you try to remember binary search, start from any one of them.

::: info The story
Monday's release passed, today's fails, 1,000 commits between them. **10 test runs** find the culprit.
:::

::: info The picture
`no no no no YES YES YES` · every binary search is **"find the first YES"**.
:::

::: info The rhyme
**Yes → keep it** (`hi = mid`). **No → skip it** (`lo = mid + 1`).
:::

::: info The numbers
**1,000 → 10 · million → 20 · billion → 30.** Every ×1,000 adds 10 checks.
:::

## 5. Spot it: which tool?

Recognising when to use it is the skill that matters most in interviews. These are mixed on purpose.

<Checkpoint id="d1" />
<Checkpoint id="d2" />
<Checkpoint id="d3" />
<Checkpoint id="d4" />
<Checkpoint id="d5" />

**Use binary search when:**
- sorted array + "find", "first", "last", "insert position";
- "minimum speed / capacity / time such that…", and more always helps (or always hurts);
- "where did it break?" over a timeline.

**Not when:** the yes/no answer flips more than once.

## 6. Concept in one sentence

> **Binary search works on any yes/no question whose answers switch from no to yes exactly once, and finds the switch point in log₂ n checks.**

## 7. Free recall

Writing down what you remember, without looking, strengthens memory more than reading the page again. Write everything you remember about binary search, then compare with the key points.

<FreeRecall />

## 8. Lock it in

Recall each card from memory before you reveal the answer. Your ratings decide when each card comes back: tomorrow, then 3 days, a week, 3 weeks, 2 months. Five minutes on those days is what moves this into long-term memory.

<ReviewDeck />

## 9. Practice on LeetCode

The page gets you to *recognize* binary search. Solving problems is what makes you *fluent*. These six problems hide the same pattern in different ways, from easy to hard. Work down the list, one or two a day.

**Rules that make practice count:**

1. **Before you code, write two lines:** the range `[lo, hi]` and the yes/no question `ok(x)`. If you can't write them, that's the gap: open the hint.
2. **Give yourself 25 minutes without help.** Struggling first is what builds the skill. Reading a solution first feels productive but rarely sticks.
3. **Log every attempt honestly.** If you couldn't solve it alone, it comes back in 3 days. Re-solve it from a blank editor. Solved alone, it comes back in 2 weeks; solve it alone again and it's mastered. Due re-solves show up on the [Review](/review) page.

<PracticeSet />

::: tip Python toolkit
`bisect.bisect_left(a, x)` is `first_true` for "is `a[i] >= x`?", and `bisect_right(a, x)` is "is `a[i] > x`?". On Python 3.10+ (LeetCode uses newer), `bisect_left(range(lo, hi), True, key=ok)` searches the answer with your own `ok`. Write the template yourself until it's automatic, then use `bisect` to save time.
:::

## Experiment (≤ 24 hours)

1. Before you solve **875. Koko Eating Bananas**, **write your prediction:** if the largest pile has 1,000,000,000 bananas, how many times will `ok` be called?
2. Solve it, then add a counter inside `ok` and compare the count with your prediction.
3. Test your `first_true` on the inputs where bugs live: size 1, size 2, a target smaller than every item, larger than every item, and repeated values.

## Stage 2 complete

That is the end of **Linear Patterns**. Do the Stage 2 mastery check on the [road map](./#stage-2) before moving on.

---

[← Linked Lists](./linked-lists) · [Road map](./) · Next stage: [Recursion →](./recursion)
