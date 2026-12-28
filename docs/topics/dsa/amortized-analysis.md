---
title: Amortized Analysis
summary: Some operations are occasionally expensive. Charge every operation a little extra, bank it, and show the bank never runs dry.
order: 601
stage: 6
lenses: [stocks-and-flows, first-principles, second-order]

checkpoints:
  pre1:
    kind: pretest
    q: "list.append sometimes has to copy the whole list into a bigger block. Is append still O(1)?"
    options: ["Yes, on average over many appends", "No, it's O(n)", "Only for short lists"]
    answer: 0
    explain: "O(1) amortized: the copies are rare enough that, spread over all appends, each pays a constant. One unlucky append is still O(n)."
  pre2:
    kind: pretest
    q: "An array doubles its capacity whenever it fills up. After 1,000,000 appends, about how many item copies have happened in total?"
    options: ["About 1 million", "About 20 million", "About 500 billion"]
    answer: 0
    explain: "Fewer than 2 million (it works out to about 1 million here): 1 + 2 + 4 + … + 524,288 < 2 × 524,288. Doubling keeps the total linear."
  pre3:
    kind: pretest
    q: "Is 'amortized O(1)' the same as 'O(1) on average for random inputs'?"
    options: ["Yes", "No"]
    answer: 1
    explain: "No. Amortized is a guarantee for every sequence of operations, with no randomness. A hash map's O(1) is an average over hash values; a doubling array's O(1) is amortized."
  reflect:
    q: "In the game, what happened to the bank balance just before each copy?"
    options: ["It had saved up at least enough to pay for the copy", "It was always zero", "It went negative and recovered"]
    answer: 0
    explain: "Every cheap append saved 2 coins. By the time the array was full again, the savings covered moving every item. That's the banker's method."
  stock:
    q: "In the bank picture, what is the stock, and what are the flows?"
    options:
      - "Stock: saved coins. Inflow: the fixed charge per operation. Outflow: the actual cost of each operation"
      - "Stock: the array. Flows: appends and pops"
      - "There is no stock, only flows"
    answer: 0
    explain: "Amortized analysis is stocks and flows: if the inflow is a constant per operation and the stock never goes negative, the total cost is at most that constant × the number of operations."
  why3:
    q: "Why does each append need to bank 3 coins, not 1?"
    options:
      - "1 pays for its own write; 2 are saved: one to copy itself later and one to copy an item already there"
      - "Because 3 is a safe guess"
      - "One coin per pointer"
    answer: 0
    explain: "After a doubling to 2k slots, the next k appends each save 2 coins: 2k coins, exactly enough to copy all 2k items at the next resize."
  total:
    kind: predict
    q: "A doubling array starts with 1 slot. How many copies happen in total while appending 17 items? (Resizes happen at sizes 1, 2, 4, 8 and 16.)"
    accept: ["31"]
    explain: "1 + 2 + 4 + 8 + 16 = 31. Plus 17 writes, that's 48 for 17 appends: under 3 each, as in the game."
  plusk:
    q: "Instead of doubling, the array grows by 100 slots when full. What's the total copying cost of n appends?"
    options: ["O(n)", "O(n log n)", "O(n²)"]
    answer: 2
    explain: "Copies of 100, 200, 300, … up to n: about n²/200. Growing by a constant amount makes append O(n) amortized. Growing by a constant factor (×2, ×1.5, even ×1.125) keeps it O(1)."
  spike:
    q: "A game server appends to a huge list once per frame. Why might amortized O(1) still be a problem?"
    options:
      - "The rare append that copies the whole list takes far longer than one frame"
      - "Amortized O(1) is slower than O(1) on average"
      - "Lists can't grow past a million items"
    answer: 0
    explain: "Amortized cost bounds the total, not each step. If one slow step is unacceptable (frames, trading, real-time control), preallocate or use a structure without spikes."
  where:
    q: "Which of these is NOT an amortized argument from earlier stops?"
    options: ["Monotonic stack: each item pushed and popped once", "Sliding window: l only moves forward", "Binary search: halving each step"]
    answer: 2
    explain: "Binary search is O(log n) for every single call. The stack and window have occasional long inner loops, paid for by the total number of moves."
  d1:
    kind: drill
    q: "A queue built from two stacks: one for pushes, one for pops that is refilled only when empty. Cost per operation?"
    options: ["O(1) amortized", "O(1) worst case", "O(log n)", "O(n) amortized"]
    answer: 0
    explain: "Each item is moved from the push stack to the pop stack at most once. One refill can be O(n), but it's paid for by the pushes before it."
  d2:
    kind: drill
    q: "Reading arr[i] from a Python list."
    options: ["O(1) amortized", "O(1) worst case", "O(log n)", "O(n) amortized"]
    answer: 1
    explain: "Every single read is O(1): address arithmetic, no occasional slow case."
  d3:
    kind: drill
    q: "Union-find with path compression and union by size: cost per operation?"
    options: ["O(1) amortized", "O(1) worst case", "O(log n)", "O(n) amortized"]
    answer: 0
    explain: "Effectively O(1) amortized (the inverse Ackermann function, at most 4 or 5 for any realistic n). One find can walk a long path, but it flattens it for everyone after."
  d4:
    kind: drill
    q: "Appending to an array that grows by 10 slots whenever it's full."
    options: ["O(1) amortized", "O(1) worst case", "O(log n)", "O(n) amortized"]
    answer: 3
    explain: "Constant-amount growth: about n/10 resizes, each copying up to n items. O(n²) total, O(n) per append."
  d5:
    kind: drill
    q: "heapq.heappush on a heap of n items."
    options: ["O(1) amortized", "O(1) worst case", "O(log n)", "O(n) amortized"]
    answer: 2
    explain: "One sift-up along one path: O(log n) every time (ignoring the list's own occasional resize)."

template: |
  class DynamicArray:
      def __init__(self):
          self.cap, self.size = 1, 0
          self.data = [None]

      def append(self, x):
          if self.size == [[self.cap]]:          # full
              self.cap *= [[2]]
              new = [None] * self.cap
              for i in range(self.size):        # the occasional O(n) copy
                  new[i] = [[self.data[i] ]]
              self.data = new
          self.data[self.size] = x
          self.size [[+= 1]]

recall:
  - "Amortized cost = total cost of a sequence of operations ÷ number of operations, guaranteed for every sequence."
  - "It's not an average over random inputs: no luck is involved."
  - "A doubling array: copies cost 1 + 2 + 4 + … < 2n in total, so append is O(1) amortized, though one append can be O(n)."
  - "Banker's method (stocks and flows): charge each operation a constant, bank the excess, show the bank never goes negative."
  - "Doubling array: charge 3 per append. 1 pays the write, 2 are saved to copy items at the next resize."
  - "Growing by a constant factor keeps O(1) amortized; growing by a constant amount makes it O(n) amortized."
  - "Aggregate method: count the total work directly, e.g. each item pushed once and popped once in a monotonic stack."
  - "Amortized bounds the total, not each step: when a single slow step matters (latency), amortized O(1) may not be enough."

cards:
  - q: "What does 'O(1) amortized' promise?"
    a: "Any sequence of m operations costs O(m) in total, even though a single operation may cost more."
  - q: "Amortized vs average case?"
    a: "Amortized is a worst-case guarantee over a sequence of operations. Average case assumes random inputs (like hash values) and can be unlucky."
  - q: "Why is appending to a doubling array O(1) amortized?"
    a: "Resizes at sizes 1, 2, 4, …, n copy 1 + 2 + 4 + … + n < 2n items in total. Spread over n appends, that's under 2 copies each."
  - q: "Banker's method for the doubling array?"
    a: "Charge 3 per append: 1 for the write, 2 banked. After a resize to 2k, k cheap appends bank 2k, enough to copy 2k items next time."
  - q: "Grow by ×2 vs grow by +100: total cost of n appends?"
    a: "×2 (any constant factor): O(n). +100 (any constant amount): about n²/200, so O(n²)."
  - q: "Queue from two stacks: why O(1) amortized?"
    a: "Each item moves from the in-stack to the out-stack at most once, and the out-stack is refilled only when empty."
  - q: "Name three amortized arguments from the road."
    a: "Monotonic stack (each item pushed and popped once), sliding window (l and r only move forward), union-find with path compression, dynamic arrays and hash map resizing."
  - q: "When is amortized O(1) not good enough?"
    a: "When a single slow operation is unacceptable: frame deadlines, latency limits, real-time control. Preallocate or use a structure with a worst-case bound."

practice:
  - lc: 232
    title: Implement Queue using Stacks
    slug: implement-queue-using-stacks
    level: Easy
    hint: "An inbox stack for pushes and an outbox stack for pops. Refill the outbox only when it's empty: each item moves once."
    sketch: |
      class MyQueue:
          def __init__(self):
              self.inbox, self.outbox = [], []

          def push(self, x):
              self.inbox.append(x)

          def _shift(self):
              if not self.outbox:
                  while self.inbox:
                      self.outbox.append(self.inbox.pop())

          def pop(self):
              self._shift()
              return self.outbox.pop()

          def peek(self):
              self._shift()
              return self.outbox[-1]

          def empty(self):
              return not self.inbox and not self.outbox
  - lc: 901
    title: Online Stock Span
    slug: online-stock-span
    level: Medium
    hint: "A monotonic stack of (price, span). A new price swallows every smaller-or-equal price and its span. One call can pop many, but each price is popped once in total."
    sketch: |
      class StockSpanner:
          def __init__(self):
              self.stack = []          # (price, span), prices falling

          def next(self, price):
              span = 1
              while self.stack and self.stack[-1][0] <= price:
                  span += self.stack.pop()[1]
              self.stack.append((price, span))
              return span
  - lc: 380
    title: Insert Delete GetRandom O(1)
    slug: insert-delete-getrandom-o1
    level: Medium
    hint: "A list for random.choice plus a dict from value to index. To delete from the middle in O(1), move the last item into the hole."
    sketch: |
      class RandomizedSet:
          def __init__(self):
              self.items, self.pos = [], {}

          def insert(self, val):
              if val in self.pos:
                  return False
              self.pos[val] = len(self.items)
              self.items.append(val)
              return True

          def remove(self, val):
              if val not in self.pos:
                  return False
              i, last = self.pos[val], self.items[-1]
              self.items[i], self.pos[last] = last, i
              self.items.pop()
              del self.pos[val]
              return True

          def getRandom(self):
              return random.choice(self.items)
  - lc: 1352
    title: Product of the Last K Numbers
    slug: product-of-the-last-k-numbers
    level: Medium
    hint: "Running products since the last zero. The product of the last k is a division of two of them. A zero resets the list: everything before it would give 0 anyway."
    sketch: |
      class ProductOfNumbers:
          def __init__(self):
              self.prefix = [1]        # products since the last zero

          def add(self, num):
              if num == 0:
                  self.prefix = [1]
              else:
                  self.prefix.append(self.prefix[-1] * num)

          def getProduct(self, k):
              if k >= len(self.prefix):
                  return 0
              return self.prefix[-1] // self.prefix[-1 - k]
  - lc: 1381
    title: Design a Stack With Increment Operation
    slug: design-a-stack-with-increment-operation
    level: Medium
    hint: "Don't add val to k items now. Write it on item k − 1 as a pending increment, and pass it down when that item is popped: deferred work, paid later."
    sketch: |
      class CustomStack:
          def __init__(self, maxSize):
              self.max, self.stack, self.inc = maxSize, [], []

          def push(self, x):
              if len(self.stack) < self.max:
                  self.stack.append(x)
                  self.inc.append(0)

          def pop(self):
              if not self.stack:
                  return -1
              add = self.inc.pop()
              if self.inc:
                  self.inc[-1] += add
              return self.stack.pop() + add

          def increment(self, k, val):
              if self.stack:
                  self.inc[min(k, len(self.stack)) - 1] += val
  - lc: 239
    title: Sliding Window Maximum
    slug: sliding-window-maximum
    level: Hard
    hint: "A deque of indexes whose values fall from front to back. Pop smaller values from the back before pushing; drop the front when it leaves the window. Each index enters and leaves once: O(n) amortized."
    sketch: |
      dq, out = deque(), []          # indexes, values falling
      for i, x in enumerate(nums):
          while dq and nums[dq[-1]] <= x:
              dq.pop()
          dq.append(i)
          if dq[0] <= i - k:
              dq.popleft()
          if i >= k - 1:
              out.append(nums[dq[0]])
      return out

plays:
  bank:
    mode: amortized
    n: 17
    charge: 3
    intro: "An array that starts with 1 slot and doubles when it's full. Append 17 items. Before each append, say what it costs: 1 for the write, plus 1 per item copied if the array is full. Every append also pays 3 coins into a bank; the real cost comes out of it."
    done: "The spikes got bigger, 2, 3, 5, 9, 17, but further apart, and the bank always had enough saved to pay for the next one. That's what amortized O(1) means: the total stays under 3 per append, even though one append cost 17."
---

# Amortized Analysis

<span class="lens-tag">stocks-and-flows</span><span class="lens-tag">first-principles</span><span class="lens-tag">second-order</span>

*Stage 6 · Mastery · stop 1 of 3*

::: tip How this page works (about 25 minutes)
You will **guess** first, **run a growing array with a bank account** before you see any rules, **fill in** the code, and finish by **writing down everything you remember**. Then 8 cards go into your review deck, and six LeetCode problems follow.
:::

## 0. Pretest

Answer before reading anything. Guessing wrong is fine: it makes the right answer stick harder when you meet it.

<Checkpoint id="pre1" />
<Checkpoint id="pre2" />
<Checkpoint id="pre3" />

## 1. Play: pay for the copies

<ChoicePlay id="bank" />

## 2. Reflect

<Checkpoint id="reflect" />

## 3. Look through the lenses

### 3a. Stocks and flows: the bank account

Some operations are cheap almost always and expensive now and then. Judging them by their worst single step overstates the cost; judging by a typical step hides the spikes. **Amortized analysis** asks what a whole sequence costs, divided by its length.

The cleanest way to see it is the bank from the game, a stock with one inflow and one outflow:

```
inflow:   a fixed charge per operation (3 coins per append)
outflow:  the real cost of that operation (1, or 1 + copies)
stock:    saved coins: must never go negative
```

If the stock never goes negative, the real total is at most charge × operations. So each append is **O(1) amortized**.

<Checkpoint id="stock" />
<Checkpoint id="why3" />

### 3b. First principles: count the total directly

Sometimes it's easier to add up all the work at once (the *aggregate* method). Resizes happen at sizes 1, 2, 4, …, so for n appends:

```
copies = 1 + 2 + 4 + … + (largest power of 2 below n)  <  2n
total  = n writes + < 2n copies  <  3n           → O(1) per append
```

<Checkpoint id="total" />

The growth **factor** is what matters, not its size. Python's list grows by about 1.125×, Java's ArrayList by 1.5×: both still give a geometric series. Growing by a fixed **amount** doesn't:

<Checkpoint id="plusk" />

```python
class DynamicArray:
    def __init__(self):
        self.cap, self.size = 1, 0
        self.data = [None]

    def append(self, x):
        if self.size == self.cap:          # full
            self.cap *= 2
            new = [None] * self.cap
            for i in range(self.size):        # the occasional O(n) copy
                new[i] = self.data[i]
            self.data = new
        self.data[self.size] = x
        self.size += 1
```

Now write it yourself. Scroll the code above out of view first.

<FillTemplate />

You've already used this argument on the road, without the name: the [monotonic stack](./stacks) (each item pushed once, popped at most once), the [sliding window](./sliding-window) (l and r only move forward), [union-find](./union-find) with path compression and [hash map](./hash-maps) resizing.

<Checkpoint id="where" />

### 3c. Second-order thinking: the spike still happens

Amortized O(1) bounds the **total**. It says nothing kind about the single unlucky operation: appending to a list of 100 million items occasionally copies 100 million pointers in one go. Usually that's fine. Sometimes the second-order effect is the whole problem:

<Checkpoint id="spike" />

Fixes when one slow step matters: preallocate (`[None] * n`), use a structure with a worst-case bound, or spread the copy out over the following operations (incremental resizing, which some hash tables do).

## 4. Memory hooks

::: info The story
**Saving for a new apartment.** Every month you put aside a fixed amount. When the lease ends and you have to move everything, the savings cover it, and each move is to a place twice as big, so moves come half as often.
:::

::: info The picture
**A bar chart with rare, growing spikes** under a flat dashed line: the spikes double in height but halve in frequency, so the average stays under the line.
:::

::: info The rhyme
**Pay a little every time, and the big bill is already paid.** And: **grow by a factor, never by a fixed amount.**
:::

::: info The numbers
17 appends: **48** total cost, **2.82** each, worst single append **17**. Copies for n appends: under **2n**.
:::

## 5. Spot it: what kind of bound?

<Checkpoint id="d1" />
<Checkpoint id="d2" />
<Checkpoint id="d3" />
<Checkpoint id="d4" />
<Checkpoint id="d5" />

**The tells:**

- An occasional expensive step that "resets" something (resize, refill, flatten) → think amortized; count total work.
- A while loop inside a for loop where each item is handled at most once overall → amortized O(1) per item.
- "Each call must be fast" (latency, real time) → amortized isn't enough; you need a worst-case bound.

## 6. Concept in one sentence

> **Amortized analysis charges each operation a fixed amount and shows the savings always cover the rare expensive operations, so the total cost of any sequence is that charge times its length.**

## 7. Free recall

Write everything you remember about amortized analysis, then compare with the key points.

<FreeRecall />

## 8. Lock it in

<ReviewDeck />

## 9. Practice on LeetCode

1. **Before you code, write:** which operation is occasionally expensive, and why the total over all operations stays small.
2. **25 minutes without help.** Then log the attempt honestly.
3. Problems you couldn't solve alone come back on the [Review](/review) page in 3 days.

<PracticeSet />

::: tip Python toolkit
`collections.deque` (O(1) at both ends, no spikes from shifting). `random.choice(list)` is O(1). `sys.getsizeof(lst)` lets you watch a list's capacity jump as it grows.
:::

## Experiment (≤ 24 hours)

1. Append 1,000,000 items to a Python list, recording `sys.getsizeof(lst)` after each append and the time of each append with `time.perf_counter_ns()`.
2. **Write your prediction first:** how many times does the size jump, and what ratio separates consecutive capacities?
3. Plot or print the jumps. Then find the slowest single append and compare it with the average.

---

[← Tries](./tries) · [Road map](./) · Next stop: [Reading the Constraints →](./reading-constraints)
