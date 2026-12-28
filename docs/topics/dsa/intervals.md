---
title: Intervals
summary: Sort, then sweep once. Most interval problems are a choice of what to sort by and what to remember.
order: 503
stage: 5
lenses: [framing-the-problem, pattern-recognition, bottlenecks]

checkpoints:
  pre1:
    kind: pretest
    q: "Merge the overlapping intervals in [1, 3], [2, 6], [8, 10], [15, 18]."
    options: ["[1, 6], [8, 10], [15, 18]", "[1, 10], [15, 18]", "Nothing overlaps"]
    answer: 0
    explain: "[1, 3] and [2, 6] overlap because 2 ≤ 3. [8, 10] starts after 6, so it stays separate."
  pre2:
    kind: pretest
    q: "You get intervals in random order. What is almost always the first step?"
    options: ["Sort them", "Put them in a hash map", "Build a graph"]
    answer: 0
    explain: "Sorting turns 'which intervals could overlap?' (all pairs, O(n²)) into 'does this one overlap the previous one?' (one pass). By start or by end depends on the question."
  pre3:
    kind: pretest
    q: "Meetings [0, 30], [5, 10] and [15, 20]. How many rooms do you need?"
    accept: ["2", "two"]
    explain: "2. The long meeting overlaps each short one, but the short ones never overlap each other. The answer is the most meetings happening at the same moment."
  reflect:
    q: "In the game, why was it enough to compare each interval with the LAST merged interval only?"
    options:
      - "They're sorted by start, so if the new interval overlaps anything already merged, it overlaps the last one"
      - "To save memory"
      - "Earlier merged intervals were deleted"
    answer: 0
    explain: "Every earlier merged interval ends before the last one starts, and the new interval starts even later. Only the last one can still be open."
  contain:
    q: "The current merged interval is [1, 10] and the next is [2, 5]. What's the merged interval's end now?"
    options: ["5", "10"]
    answer: 1
    explain: "10. Take max(old end, new end). Writing `end = new_end` is the classic bug: it shrinks [1, 10] to [1, 5]."
  touch:
    q: "Do [1, 4] and [4, 6] merge in LeetCode 56?"
    options: ["Yes: the test is start ≤ current end", "No: they only touch"]
    answer: 0
    explain: "In LeetCode 56, touching counts as overlapping. Other problems (meeting rooms) treat a meeting ending at 4 and one starting at 4 as compatible. Read which one you have: it's one character, < or ≤."
  removals:
    q: "The fewest intervals to remove so that the rest don't overlap. What do you sort by?"
    options: ["Start", "End"]
    answer: 1
    explain: "End. It's the one-room scheduling problem from Greedy in disguise: keep as many as possible by earliest end, remove the rest."
  rooms:
    q: "What does 'minimum number of meeting rooms' really ask for?"
    options: ["The most meetings in progress at any single moment", "The number of meetings", "The number of merged intervals"]
    answer: 0
    explain: "The busiest moment is the bottleneck. Any fewer rooms and someone has nowhere to go then; that many is enough for every other moment."
  sweep:
    kind: predict
    q: "Write +1 at each meeting start and −1 at each end, then add them up in time order. For [0, 30], [5, 10], [15, 20], what's the highest running total?"
    accept: ["2", "two"]
    explain: "Times 0 (+1 → 1), 5 (+1 → 2), 10 (−1 → 1), 15 (+1 → 2), 20 (−1 → 1), 30 (−1 → 0). The peak, 2, is the rooms needed."
  tie:
    q: "At time 10, one meeting ends and another starts. Which event should the sweep process first, so they can share a room?"
    options: ["The end (−1)", "The start (+1)"]
    answer: 0
    explain: "End first. Sorting (time, change) tuples does it for you, because −1 sorts before +1."
  d1:
    kind: drill
    q: "Combine overlapping booked time slots into continuous busy blocks."
    options: ["Sort by start + merge", "Sort by end (greedy)", "Sweep line / heap of ends", "Two pointers"]
    answer: 0
    explain: "Merge intervals."
  d2:
    kind: drill
    q: "The most talks one person can attend fully, with no two at once."
    options: ["Sort by start + merge", "Sort by end (greedy)", "Sweep line / heap of ends", "Two pointers"]
    answer: 1
    explain: "Earliest end first."
  d3:
    kind: drill
    q: "The fewest servers so that no job ever waits, given each job's start and end."
    options: ["Sort by start + merge", "Sort by end (greedy)", "Sweep line / heap of ends", "Two pointers"]
    answer: 2
    explain: "Meeting rooms with another name: the peak number of jobs running at once."
  d4:
    kind: drill
    q: "Two people's free times, each a sorted list of non-overlapping intervals. When are both free?"
    options: ["Sort by start + merge", "Sort by end (greedy)", "Sweep line / heap of ends", "Two pointers"]
    answer: 3
    explain: "One pointer per list. Intersect the two current intervals, then advance whichever ends first (LeetCode 986)."
  d5:
    kind: drill
    q: "The fewest arrows to burst every balloon, where each balloon spans an x-range."
    options: ["Sort by start + merge", "Sort by end (greedy)", "Sweep line / heap of ends", "Two pointers"]
    answer: 1
    explain: "Shoot at the earliest end; it bursts everything that started by then. Same greedy as one-room scheduling (LeetCode 452)."

template: |
  def merge(intervals):
      intervals.sort(key=lambda iv: [[iv[0] ]])
      out = [intervals[0]]
      for start, end in intervals[1:]:
          if start <= [[out[-1][1] ]]:
              out[-1][1] = [[max(out[-1][1], end)]]
          else:
              out.[[append([start, end])]]
      return out

recall:
  - "An interval is [start, end]. Two intervals overlap when each starts before the other ends: a.start ≤ b.end and b.start ≤ a.end."
  - "First step: sort. That turns 'all pairs' (O(n²)) into 'compare with the previous one' (O(n log n) total)."
  - "Merge: sort by start; if the next start ≤ the last merged end, extend the end with max; otherwise start a new interval."
  - "The bug to avoid: end = new_end instead of max(end, new_end), which shrinks intervals that contain others."
  - "Most non-overlapping / fewest removals / fewest arrows: sort by END and take greedily."
  - "Rooms or servers needed = the most intervals in progress at one moment: sweep +1/−1 events, or a heap of end times."
  - "At equal times, process ends before starts if back-to-back intervals may share."
  - "Two sorted interval lists: two pointers, advancing whichever interval ends first."

cards:
  - q: "When do [a, b] and [c, d] overlap?"
    a: "When a ≤ d and c ≤ b (each starts before the other ends). Use < instead if touching doesn't count."
  - q: "Merge intervals: the steps?"
    a: "Sort by start. Keep a list of merged intervals. For each interval: if start ≤ last end, last end = max(last end, end); else append it."
  - q: "Why compare only with the last merged interval?"
    a: "Sorted by start, all earlier merged intervals end before the last one begins, so only the last one can still overlap."
  - q: "Most non-overlapping intervals (or fewest removals): sort by what?"
    a: "By end. Keep each interval that starts at or after the last kept end. Removals = n − kept."
  - q: "Minimum meeting rooms: two ways."
    a: "Sweep: +1 at starts, −1 at ends, sorted by time (ends first on ties); answer = peak. Or sort by start and keep a min-heap of end times; its maximum size is the answer."
  - q: "Insert an interval into a sorted, non-overlapping list?"
    a: "Copy intervals ending before it; merge every interval that overlaps it into it (min start, max end); copy the rest."
  - q: "Interval list intersections (two sorted lists)?"
    a: "Two pointers. Overlap = [max(starts), min(ends)] if max(starts) ≤ min(ends). Advance the pointer whose interval ends first."
  - q: "Which systems lens fits 'minimum rooms', and why?"
    a: "Bottlenecks: capacity is set by the single busiest moment, not by the total number of meetings."

practice:
  - lc: 1854
    title: Maximum Population Year
    slug: maximum-population-year
    level: Easy
    hint: "A sweep line: +1 in the birth year, −1 in the death year (that year doesn't count). Add up year by year and find the first peak."
    sketch: |
      delta = [0] * 101
      for b, d in logs:
          delta[b - 1950] += 1
          delta[d - 1950] -= 1
      best_year, best, alive = 1950, 0, 0
      for i, change in enumerate(delta):
          alive += change
          if alive > best:
              best, best_year = alive, 1950 + i
      return best_year
  - lc: 56
    title: Merge Intervals
    slug: merge-intervals
    level: Medium
    hint: "The game, as code. Sort by start; compare with the last merged interval; extend with max."
    sketch: |
      intervals.sort(key=lambda iv: iv[0])
      out = [intervals[0]]
      for start, end in intervals[1:]:
          if start <= out[-1][1]:
              out[-1][1] = max(out[-1][1], end)
          else:
              out.append([start, end])
      return out
  - lc: 57
    title: Insert Interval
    slug: insert-interval
    level: Medium
    hint: "Three zones: intervals entirely before the new one, intervals overlapping it (absorb them), intervals entirely after it."
    sketch: |
      out = []
      for i, (s, e) in enumerate(intervals):
          if e < newInterval[0]:
              out.append([s, e])
          elif newInterval[1] < s:
              return out + [newInterval] + intervals[i:]
          else:
              newInterval = [min(s, newInterval[0]), max(e, newInterval[1])]
      return out + [newInterval]
  - lc: 435
    title: Non-overlapping Intervals
    slug: non-overlapping-intervals
    level: Medium
    hint: "Keep as many as possible with earliest end first. Here touching intervals don't overlap, so the test is start ≥ last end."
    sketch: |
      intervals.sort(key=lambda iv: iv[1])
      kept, free_at = 0, float('-inf')
      for s, e in intervals:
          if s >= free_at:
              kept += 1
              free_at = e
      return len(intervals) - kept
  - lc: 1094
    title: Car Pooling
    slug: car-pooling
    level: Medium
    hint: "Meeting rooms with passengers: +num at pickup, −num at drop-off, in time order. Drop-offs first at the same spot, which (time, change) sorting gives you."
    sketch: |
      events = []
      for num, start, end in trips:
          events.append((start, num))
          events.append((end, -num))
      load = 0
      for _, change in sorted(events):
          load += change
          if load > capacity:
              return False
      return True
  - lc: 1235
    title: Maximum Profit in Job Scheduling
    slug: maximum-profit-in-job-scheduling
    level: Hard
    hint: "Weighted intervals break greedy: a long job can be worth more than many short ones. Sort by end; dp[i] = best using the first i jobs = max(skip job i, its profit + best among jobs ending by its start), found with binary search."
    sketch: |
      jobs = sorted(zip(endTime, startTime, profit))
      ends = [e for e, _, _ in jobs]
      dp = [0] * (len(jobs) + 1)
      for i, (e, s, p) in enumerate(jobs):
          j = bisect_right(ends, s)
          dp[i + 1] = max(dp[i], dp[j] + p)
      return dp[-1]

plays:
  merge:
    mode: merge
    intervals: [[1, 4], [2, 3], [3, 7], [9, 10], [10, 12], [14, 16], [17, 19]]
    intro: "The intervals are already sorted by start. Take them one at a time: merge each into the current interval (the last green bar) if it overlaps, or start a new one. Touching counts as overlapping here."
    done: "Each interval was compared with one other interval only: the last merged one. Sorting made that safe. Without it you'd have to check every pair, 21 comparisons here and about 5 billion for 100,000 intervals."
---

# Intervals

<span class="lens-tag">framing-the-problem</span><span class="lens-tag">pattern-recognition</span><span class="lens-tag">bottlenecks</span>

*Stage 5 · Optimization · stop 3 of 4*

::: tip How this page works (about 25 minutes)
You will **guess** first, **merge intervals on a timeline** before you see any rules, **fill in** the code, and finish by **writing down everything you remember**. Then 8 cards go into your review deck, and six LeetCode problems follow.
:::

## 0. Pretest

Answer before reading anything. Guessing wrong is fine: it makes the right answer stick harder when you meet it.

<Checkpoint id="pre1" />
<Checkpoint id="pre2" />
<Checkpoint id="pre3" />

## 1. Play: merge on the timeline

<ChoicePlay id="merge" />

## 2. Reflect

<Checkpoint id="reflect" />

## 3. Look through the lenses

### 3a. Framing the problem: sort first, then it's one pass

Intervals in random order are a pairs problem: any interval could overlap any other, so n intervals need n(n − 1)/2 checks. Sorted by start, the question shrinks to **"does this interval overlap the one I'm building?"**

```python
def merge(intervals):
    intervals.sort(key=lambda iv: iv[0])
    out = [intervals[0]]
    for start, end in intervals[1:]:
        if start <= out[-1][1]:                 # overlaps the last merged interval
            out[-1][1] = max(out[-1][1], end)   # extend it (max, not end!)
        else:
            out.append([start, end])            # a gap: start a new one
    return out
```

<Checkpoint id="contain" />
<Checkpoint id="touch" />

Now write it yourself. Scroll the code above out of view first.

<FillTemplate />

### 3b. Pattern recognition: what you sort by depends on the question

| Question | Sort by | Then |
|---|---|---|
| Merge overlapping intervals | start | extend the last merged interval or start a new one |
| Keep the most non-overlapping / remove the fewest / fewest arrows | **end** | greedy: take each one that starts after the last kept end ([Greedy](./greedy)) |
| How many rooms / servers / cars at once | time of each event | sweep +1/−1, or a min-heap of end times |
| Intersect two sorted lists | (already sorted) | two pointers; advance whichever ends first |
| Weighted intervals: the most profit | end | DP + binary search ([Dynamic Programming](./dynamic-programming)) |

<Checkpoint id="removals" />

### 3c. Bottlenecks: the busiest moment sets the capacity

"How many meeting rooms do we need?" sounds like it depends on the number of meetings. It doesn't. It depends on **the single busiest moment**: that's the bottleneck, and every other moment needs fewer.

<Checkpoint id="rooms" />

Find the busiest moment with a sweep line. Turn each meeting into two events and walk through time:

```python
def rooms_needed(meetings):
    events = []
    for start, end in meetings:
        events.append((start, +1))
        events.append((end, -1))
    in_use = peak = 0
    for _, change in sorted(events):      # ends (−1) sort before starts at the same time
        in_use += change
        peak = max(peak, in_use)
    return peak
```

<Checkpoint id="sweep" />
<Checkpoint id="tie" />

## 4. Memory hooks

::: info The story
**The diary clean-up.** You lay your week's bookings out in order and draw one pen line across each continuous busy stretch. You lift the pen only when there's a gap.
:::

::: info The picture
**Bars on a timeline, and a vertical line sweeping left to right**, counting how many bars it's crossing. The tallest count is the rooms you need.
:::

::: info The rhyme
**Sort by start to merge; sort by end to fit the most.** And: **extend with max, not with the last end.**
:::

::: info The numbers
Unsorted: **n(n − 1)/2** pair checks, about **5 billion** for 100,000 intervals. Sorted: **n log n** to sort plus **n** for the pass.
:::

## 5. Spot it: which tool?

<Checkpoint id="d1" />
<Checkpoint id="d2" />
<Checkpoint id="d3" />
<Checkpoint id="d4" />
<Checkpoint id="d5" />

**The tells:**

- Pairs of numbers called start and end, times, ranges, bookings → intervals: sort first.
- "Merge", "insert", "total covered" → sort by start.
- "Most that fit", "fewest to remove", "fewest arrows" → sort by end, greedy.
- "How many at once", "rooms", "capacity" → sweep line or heap of ends.

## 6. Concept in one sentence

> **Sorting intervals turns "which of all these overlap?" into "does this one overlap the last one?", so most interval problems become a sort plus a single pass.**

## 7. Free recall

Write everything you remember about interval problems, then compare with the key points.

<FreeRecall />

## 8. Lock it in

<ReviewDeck />

## 9. Practice on LeetCode

1. **Before you code, write:** what you sort by, what you remember during the pass, and whether touching intervals count as overlapping.
2. **25 minutes without help.** Then log the attempt honestly.
3. Problems you couldn't solve alone come back on the [Review](/review) page in 3 days.

<PracticeSet />

::: tip Python toolkit
`intervals.sort(key=lambda iv: iv[0])`. Sorting `(time, change)` tuples puts −1 before +1 at equal times. `heapq` for a heap of end times. `bisect.bisect_right(ends, t)` counts how many sorted ends are ≤ t.
:::

## Experiment (≤ 24 hours)

1. Generate 1,000 random meetings in one day. Compute the rooms needed with the sweep, and with a brute force that checks how many meetings are running at every minute.
2. **Write your prediction first:** if every meeting doubled in length, would the rooms needed double, more than double, or less?
3. Run it. Then change the tie rule so starts come before ends at equal times, and see how often the answer changes.

---

[← Dynamic Programming](./dynamic-programming) · [Road map](./) · Next stop: [Tries →](./tries)
