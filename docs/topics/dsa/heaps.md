---
title: Heaps & Top-K
summary: A heap keeps only the smallest item in order, so push and pop cost log n. For the top k of n, keep a heap of size k and ignore the rest.
order: 303
stage: 3
lenses: [pareto, first-principles, pattern-recognition]

checkpoints:
  pre1:
    kind: pretest
    q: "You need the 10 largest of 1,000,000 numbers. What is the cheapest correct approach?"
    options: ["Sort all of them and take the last 10", "Keep a heap of the 10 best seen so far", "Binary search"]
    answer: 1
    explain: "Sorting orders 999,990 numbers you'll throw away. A heap of size 10 does about log₂ 10 ≈ 3 steps per number instead of log₂ 1,000,000 ≈ 20, and uses 10 slots of memory instead of a million."
  pre2:
    kind: pretest
    q: "A min-heap holds a million items. How long does reading the smallest one take?"
    options: ["O(1)", "O(log n)", "O(n)"]
    answer: 0
    explain: "O(1): it's always at index 0. Removing it is what costs O(log n)."
  pre3:
    kind: pretest
    q: "To keep the k LARGEST numbers from a stream, which heap of size k do you use?"
    options: ["A max-heap", "A min-heap"]
    answer: 1
    explain: "A min-heap, which feels backwards. Its top is the weakest of your current top k, the one to compare against and evict. Section 3a."
  reflect:
    q: "In the game, how many swaps could one push or pop make at most?"
    options: ["One", "One per level of the tree (its height)", "Up to the number of items"]
    answer: 1
    explain: "An item only moves along one path between the root and a leaf. The height of a complete tree is log₂ n: 20 for a million items."
  doorman:
    q: "The min-heap holds your current top k. At the end, what is heap[0]?"
    options: ["The largest number", "The k-th largest number", "The smallest number in the whole input"]
    answer: 1
    explain: "heap[0] is the smallest of the k largest: exactly the k-th largest. That's LeetCode 215 in four lines."
  cost:
    q: "n = 1,000,000 and k = 10. Roughly how many comparisons: heap of size k, versus sorting everything?"
    options: ["Heap: about 3 million; sort: about 20 million", "Both about 20 million", "Heap: about 10; sort: about 20 million"]
    answer: 0
    explain: "n log k ≈ 1,000,000 × 3.3 versus n log n ≈ 1,000,000 × 20. In practice the heap does even better: most numbers lose to heap[0] in a single comparison."
  parent:
    kind: predict
    q: "A heap is stored in an array. Which index is the parent of index 9?"
    accept: ["4"]
    explain: "(9 − 1) // 2 = 4. And index 4's children are 2·4 + 1 = 9 and 2·4 + 2 = 10. No pointers needed: the shape is fixed, so arithmetic finds everything."
  heapify:
    q: "heapq.heapify(list) turns n items into a heap at once. What does it cost?"
    options: ["O(n)", "O(n log n)", "O(log n)"]
    answer: 0
    explain: "O(n). It sifts down from the bottom up, and most items sit near the bottom where sifting is short. Pushing n items one by one is O(n log n)."
  d1:
    kind: drill
    q: "Return the 5 points closest to the origin out of 10 million."
    options: ["Heap", "Sort once", "Hash map", "Binary search"]
    answer: 0
    explain: "Top k with k much smaller than n: a heap of size 5 (a max-heap by distance, evicting the farthest)."
  d2:
    kind: drill
    q: "Report the median after every new number in a stream."
    options: ["Heap", "Sort once", "Hash map", "Binary search"]
    answer: 0
    explain: "Two heaps: a max-heap for the lower half and a min-heap for the upper half. The median sits at their tops (LeetCode 295)."
  d3:
    kind: drill
    q: "Merge 1,000 sorted log files into one sorted file."
    options: ["Heap", "Sort once", "Hash map", "Binary search"]
    answer: 0
    explain: "A heap of the 1,000 current heads: pop the smallest, push the next line from that same file. O(N log 1,000) for N lines total."
  d4:
    kind: drill
    q: "Does this array contain any duplicate?"
    options: ["Heap", "Sort once", "Hash map", "Binary search"]
    answer: 2
    explain: "Membership, not order: a set, O(n)."
  d5:
    kind: drill
    q: "Print all 5,000 scores of a finished exam from highest to lowest."
    options: ["Heap", "Sort once", "Hash map", "Binary search"]
    answer: 1
    explain: "You need everything in order, once, and the data isn't changing: just sort. Heaps win when you need only the top, or when items keep arriving."

template: |
  import heapq

  def top_k(nums, k):
      heap = []                          # min-heap of the k largest so far
      for x in nums:
          heapq.heappush(heap, x)
          if len(heap) > [[k]]:
              heapq.[[heappop(heap)]]          # evict the weakest
      return [[sorted(heap, reverse=True)]]

recall:
  - "A min-heap keeps one rule: every parent is ≤ its children. So the smallest item is always at the top (index 0)."
  - "It lives in an array: parent of i is (i − 1) // 2, children are 2i + 1 and 2i + 2."
  - "push: add at the bottom, swap up while smaller than the parent. pop: move the last item to the top, swap down with the smaller child."
  - "push and pop cost O(log n), reading the top O(1), heapify O(n)."
  - "Top k largest: a MIN-heap of size k; its top is the weakest of the k, and at the end it is the k-th largest."
  - "That costs O(n log k) time and O(k) memory, versus O(n log n) and O(n) to sort."
  - "Python's heapq is a min-heap only: push negatives for a max-heap, and tuples (priority, tiebreaker, item) for records."
  - "Merging k sorted lists: keep the k current heads in a heap."

cards:
  - q: "What rule does a min-heap keep, and what does it NOT keep?"
    a: "Every parent ≤ its children, so the minimum is at the top.\nSiblings and cousins are in no particular order: a heap is not sorted."
  - q: "Array formulas for a heap at index i."
    a: "Parent: (i − 1) // 2.\nChildren: 2i + 1 and 2i + 2."
  - q: "How do push and pop restore the heap rule?"
    a: "push: append at the end, swap up while smaller than the parent.\npop: take the root, move the last item to the root, swap down with the SMALLER child while larger than it."
  - q: "Costs: peek, push, pop, heapify."
    a: "Peek O(1), push O(log n), pop O(log n), heapify O(n)."
  - q: "Top k largest from n numbers: which heap, what size, what cost?"
    a: "A min-heap of size k: push each number, pop when size > k. O(n log k) time, O(k) memory. heap[0] ends as the k-th largest."
  - q: "How do you get a max-heap with Python's heapq?"
    a: "Push negated values (-x) and negate again when you pop. For records, push tuples like (-priority, id, item)."
  - q: "Why put a tiebreaker in heap tuples, e.g. (dist, i, node)?"
    a: "If two priorities tie, Python compares the next element. ListNode or dict objects can't be compared, so a unique number i in the middle stops the error."
  - q: "Merge k sorted lists with a heap: what's in the heap and what's the cost?"
    a: "The current head of each list (at most k items). Pop the smallest, push its successor. O(N log k) for N items in total."

practice:
  - lc: 1046
    title: Last Stone Weight
    slug: last-stone-weight
    level: Easy
    hint: "Always take the two heaviest: a max-heap. heapq is a min-heap, so store negatives."
    sketch: |
      heap = [-s for s in stones]
      heapq.heapify(heap)
      while len(heap) > 1:
          y = -heapq.heappop(heap)
          x = -heapq.heappop(heap)
          if y != x:
              heapq.heappush(heap, -(y - x))
      return -heap[0] if heap else 0
  - lc: 703
    title: Kth Largest Element in a Stream
    slug: kth-largest-element-in-a-stream
    level: Easy
    hint: "The doorman pattern as a class: a min-heap of size k. After each add, heap[0] is the k-th largest."
    sketch: |
      class KthLargest:
          def __init__(self, k, nums):
              self.k, self.heap = k, []
              for x in nums:
                  self.add(x)

          def add(self, val):
              heapq.heappush(self.heap, val)
              if len(self.heap) > self.k:
                  heapq.heappop(self.heap)
              return self.heap[0]
  - lc: 215
    title: Kth Largest Element in an Array
    slug: kth-largest-element-in-an-array
    level: Medium
    hint: "Min-heap of size k; the answer is heap[0]. (Quickselect averages O(n), but the heap is the safe interview answer.)"
    sketch: |
      heap = []
      for x in nums:
          heapq.heappush(heap, x)
          if len(heap) > k:
              heapq.heappop(heap)
      return heap[0]
  - lc: 347
    title: Top K Frequent Elements
    slug: top-k-frequent-elements
    level: Medium
    hint: "Count with a hash map first, then it's top k by count. heapq.nlargest(k, items, key=...) runs the size-k heap for you."
    sketch: |
      count = Counter(nums)
      return heapq.nlargest(k, count, key=count.get)
  - lc: 973
    title: K Closest Points to Origin
    slug: k-closest-points-to-origin
    level: Medium
    hint: "Top k smallest distances: keep a MAX-heap of size k (negated distances) and evict the farthest. Compare squared distances; no square root needed."
    sketch: |
      heap = []
      for x, y in points:
          heapq.heappush(heap, (-(x*x + y*y), x, y))   # max-heap by distance
          if len(heap) > k:
              heapq.heappop(heap)                       # evict the farthest
      return [[x, y] for _, x, y in heap]
  - lc: 23
    title: Merge k Sorted Lists
    slug: merge-k-sorted-lists
    level: Hard
    hint: "Keep each list's current head in a min-heap. Pop the smallest, attach it, push its next. Put an index in the tuple as a tiebreaker: ListNodes can't be compared."
    sketch: |
      heap = [(node.val, i, node) for i, node in enumerate(lists) if node]
      heapq.heapify(heap)
      dummy = tail = ListNode()
      while heap:
          _, i, node = heapq.heappop(heap)
          tail.next = tail = node
          if node.next:
              heapq.heappush(heap, (node.next.val, i, node.next))
      return dummy.next

heaps:
  minheap:
    ops: [5, 3, 8, 1, 9, 2, pop, pop, pop]
    intro: "You are a min-heap: every parent must be ≤ its children. Numbers arrive one at a time, then three pops. Decide every swap. The row of boxes is the same heap as an array, with its indexes."
    done: "Each push or pop moved one item along one root-to-leaf path. With a million items that path is 20 levels long, so no operation ever does more than about 20 swaps, and the smallest item is always waiting at index 0."
---

# Heaps & Top-K

<span class="lens-tag">pareto</span><span class="lens-tag">first-principles</span><span class="lens-tag">pattern-recognition</span>

*Stage 3 · Recursion & Trees · stop 3 of 4*

::: tip How this page works (about 25 minutes)
You will **guess** first, **be a heap** before you see the rules written down, **fill in** the code, and finish by **writing down everything you remember**. Then 8 cards go into your review deck, and six LeetCode problems follow.
:::

## 0. Pretest

Answer before reading anything. Guessing wrong is fine: it makes the right answer stick harder when you meet it.

<Checkpoint id="pre1" />
<Checkpoint id="pre2" />
<Checkpoint id="pre3" />

## 1. Play: be the heap

<HeapPlay id="minheap" />

## 2. Reflect

<Checkpoint id="reflect" />

## 3. Look through the lenses

### 3a. Pareto: order only the part you need

Sorting puts **every** item in order. Most questions only care about a sliver: the smallest, the next task, the top 10 out of a million (0.001% of the data). A heap is the data structure for "I only need the best few": it keeps exactly one thing in order, **the top**, and leaves everything else loosely arranged.

For the **k largest**, picture a club with room for k people and a doorman. The doorman only ever compares a newcomer with **the weakest person inside**. If the newcomer is stronger, the weakest leaves. The weakest-inside lookup is a **min-heap**:

```python
import heapq

def top_k(nums, k):
    heap = []                          # min-heap of the k largest so far
    for x in nums:
        heapq.heappush(heap, x)
        if len(heap) > k:
            heapq.heappop(heap)        # evict the weakest
    return sorted(heap, reverse=True)
```

<Checkpoint id="doorman" />
<Checkpoint id="cost" />

Now write it yourself. Scroll the code above out of view first.

<FillTemplate />

### 3b. First principles: a tree that lives in an array

A heap is a binary tree filled level by level, left to right, with no gaps. Because the shape is fixed, it fits in a plain list and arithmetic replaces pointers:

```
index:     0   1   2   3   4   5
value:   [ 1,  3,  2,  5,  9,  8 ]           1
                                           /   \
parent(i)   = (i - 1) // 2                3     2
children(i) = 2i + 1, 2i + 2             / \   /
                                        5   9 8
```

<Checkpoint id="parent" />

The one rule is **every parent ≤ its children**. Both operations break it at one spot and repair it along one path, which is what you did in the game:

- **push:** put the item at the end, swap it **up** while it's smaller than its parent.
- **pop:** take the root, move the last item to the root, swap it **down** with the **smaller** child while it's bigger.

The path is at most the tree's height, log₂ n. So push and pop are O(log n), and peeking at the top is O(1).

<Checkpoint id="heapify" />

### 3c. Pattern recognition: "next best, repeatedly"

A heap fits whenever you repeatedly need **the current best of a changing set**:

| tell | heap use |
|---|---|
| "k largest / smallest / closest / most frequent" | size-k heap |
| "merge k sorted lists / files / streams" | heap of the k current heads |
| "always process the cheapest / earliest / most urgent next" | priority queue (Dijkstra, task schedulers, event simulations) |
| "median of a stream" | two heaps, one per half |

Python's `heapq` only does min-heaps. For a max-heap, push `-x`. For records, push tuples `(priority, tiebreaker, item)`: Python compares tuples left to right, and a unique tiebreaker keeps it from ever comparing two items.

## 4. Memory hooks

::: info The story
**The club doorman.** Room for k people. The doorman compares each newcomer only with the weakest person inside, and swaps them if the newcomer is stronger.
:::

::: info The picture
**A pyramid where every boss is smaller than their team.** Only the top is guaranteed; the rest is loosely ordered.
:::

::: info The rhyme
**For the k biggest, keep the smallest at the door.** And: **sift down to the smaller child.**
:::

::: info The numbers
Parent **(i − 1) // 2**, children **2i + 1, 2i + 2**. A million items: **20** levels. Top 10 of a million: ~**3 million** comparisons vs ~**20 million** to sort.
:::

## 5. Spot it: which tool?

<Checkpoint id="d1" />
<Checkpoint id="d2" />
<Checkpoint id="d3" />
<Checkpoint id="d4" />
<Checkpoint id="d5" />

**Use a heap when:** you need only the top k, or the next best item over and over while items keep arriving.

**Just sort when:** you need everything in order, once.

## 6. Concept in one sentence

> **A heap keeps only its smallest item in order, so push and pop cost log n; for the top k of n items, keep a heap of size k and never sort the rest.**

## 7. Free recall

Write everything you remember about heaps, then compare with the key points.

<FreeRecall />

## 8. Lock it in

<ReviewDeck />

## 9. Practice on LeetCode

1. **Before you code, write:** what goes in the heap, min or max, and what size it may grow to.
2. **25 minutes without help.** Then log the attempt honestly.
3. Problems you couldn't solve alone come back on the [Review](/review) page in 3 days.

<PracticeSet />

::: tip Python toolkit
`heapq.heappush`, `heappop`, `heapify`, and `heap[0]` to peek. `heapq.heappushpop(heap, x)` pushes then pops in one step (faster for the doorman). `heapq.nlargest(k, items, key=...)` and `nsmallest` run a size-k heap for you. `collections.Counter` for "most frequent".
:::

## Experiment (≤ 24 hours)

1. Make a list of 1,000,000 random numbers and time three ways to get the 10 largest: `sorted(nums)[-10:]`, your `top_k`, and `heapq.nlargest(10, nums)`.
2. **Write your prediction first:** rank the three from fastest to slowest, and guess how many times faster the fastest is than `sorted`.
3. Run it. Then repeat with k = 500,000: does the ranking change? Why?

---

[← Tree DFS & BFS](./trees) · [Road map](./) · Next stop: [Backtracking →](./backtracking)
