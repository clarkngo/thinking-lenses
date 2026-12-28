---
title: Arrays & Strings
summary: Why index is instant, insert-at-front is slow, and string building can be O(n²).
order: 102
stage: 1
lenses: [first-principles, cause-effect, testing-not-guessing]

checkpoints:
  pre1:
    kind: pretest
    q: "A Python list holds 1,000,000 items. Which of these is slowest?"
    options: ["Read a[500000]", "a.append(x)", "a.insert(0, x)"]
    answer: 2
    explain: "insert(0, x). Reading is arithmetic and appending uses the free slot at the end, but inserting at the front shifts all million items one slot right."
  pre2:
    kind: pretest
    q: "In Java, a loop builds a 100,000-character string with `s += ch`. Roughly how many characters get copied in total?"
    options: ["100,000", "5 billion", "10 billion"]
    answer: 1
    explain: "About 5 billion: each += copies the whole string so far, 1 + 2 + … + 100,000 ≈ n²/2. Section 3b."
  pre3:
    kind: pretest
    q: "Why is reading a[i] O(1), even in a huge array?"
    options: ["The computer caches recent reads", "Its address is computed: start + i × item size", "Arrays are kept sorted"]
    answer: 1
    explain: "Items sit side by side, so the position of item i is one multiplication and one addition away. No searching."
  reflect:
    q: "In the game, what did an insert at slot k cost?"
    options: ["Always 1 move", "One move per item from slot k to the end", "Nothing, like append"]
    answer: 1
    explain: "Every item after the insert point shifts one slot right. Inserting at slot 0 moves everything; appending moves nothing."
  address:
    kind: predict
    q: "An array of 8-byte numbers starts at address 1000. At what address is a[25]?"
    accept: ["1200"]
    explain: "1000 + 25 × 8 = 1200. The same sum works for a[25] or a[25,000,000]: that's why indexing is O(1)."
  search:
    q: "Finding the position of the value 42 in an unsorted array: is that O(1) too?"
    options: ["Yes, it's still an array", "No, O(n): arithmetic finds a position, not a value"]
    answer: 1
    explain: "The address formula needs i. To find which i holds 42 you have to look, item by item. Sorted data allows binary search; a set or dict gives O(1)."
  total:
    q: "Building a list of n items with insert(0, x) every time costs how many moves in total?"
    options: ["About n", "About n²/2", "About n log n"]
    answer: 1
    explain: "0 + 1 + 2 + … + (n − 1) ≈ n²/2. For 200,000 log lines that's about 20 billion moves."
  timing:
    kind: predict
    q: "The insert(0, x) loop builds 10,000 items in 0.1 s. About how long for 20,000?"
    options: ["About 0.2 s", "About 0.4 s", "About 0.8 s"]
    answer: 1
    explain: "About 0.4 s. It's O(n²), so doubling n quadruples the work. The append-then-reverse version would go from about 0.001 s to 0.002 s."
  deque:
    q: "You need fast adds and removes at both ends of a sequence. Which Python type?"
    options: ["list", "collections.deque", "str"]
    answer: 1
    explain: "deque: appendleft and popleft are O(1). A list only has a cheap end on the right."
  join:
    q: "What's the fix for building a string with += in a loop?"
    options: ["Collect the pieces in a list and join them once", "Reserve a longer string first", "Build it backwards"]
    answer: 0
    explain: "`''.join(parts)` in Python, StringBuilder in Java: one O(n) pass. (CPython often speeds up `s += t` in place, but that's an implementation detail you can't rely on.)"
  d1:
    kind: drill
    q: "a[len(a) // 2] on a list of a million items."
    options: ["O(1)", "O(n)", "O(n²)"]
    answer: 0
    explain: "Indexing is arithmetic, whatever the index."
  d2:
    kind: drill
    q: "a.pop(0) once, on a list of n items."
    options: ["O(1)", "O(n)", "O(n²)"]
    answer: 1
    explain: "Every remaining item shifts left one slot. Use deque.popleft() for a queue."
  d3:
    kind: drill
    q: "`while a: a.pop(0)` on a list of n items."
    options: ["O(1)", "O(n)", "O(n²)"]
    answer: 2
    explain: "n pops, each O(n): about n²/2 shifts. The classic slow queue."
  d4:
    kind: drill
    q: "a.append(x) for n items, one by one. Total cost?"
    options: ["O(1)", "O(n)", "O(n²)"]
    answer: 1
    explain: "Each append is O(1) on average (the list sometimes grows its block, but rarely), so n appends cost O(n)."
  d5:
    kind: drill
    q: "`x in a`, where a is a list."
    options: ["O(1)", "O(n)", "O(n²)"]
    answer: 1
    explain: "A scan from the front. Inside a loop over n items, that's the hidden O(n²) from the Big-O stop."

template: |
  def insert_at(a, size, i, x):
      # a has a free slot at the end; slots 0..size-1 are in use
      for k in range([[size - 1]], i - 1, -1):    # last item first
          a[k + 1] = [[a[k] ]]
      a[i] = [[x]]
      return [[size + 1]]

recall:
  - "An array stores its items side by side in one block of memory."
  - "address(i) = start + i × item size, so reading or writing a[i] is O(1) whatever the size."
  - "Append is O(1) on average: the slot after the last item is usually free."
  - "Insert or delete at the front or middle is O(n): every later item shifts one slot."
  - "Shift from the end backwards, or you overwrite items before they move."
  - "Searching for a value in an unsorted array is O(n): arithmetic finds positions, not values."
  - "insert(0, x) in a loop is O(n²); append and reverse once, or use collections.deque."
  - "Strings are immutable arrays: += in a loop can copy O(n²) characters; collect parts and join once."

cards:
  - q: "Why is a[i] O(1)?"
    a: "Items are contiguous, so the address is start + i × item size: one multiply and one add, no search."
  - q: "Costs on a dynamic array: read a[i], append, insert at front, search for a value."
    a: "O(1), O(1) on average, O(n), O(n)."
  - q: "Why does insert(0, x) inside a loop of n items cost O(n²)?"
    a: "Each insert shifts every existing item: 0 + 1 + … + (n − 1) ≈ n²/2 moves."
  - q: "When shifting items right to make room, which item moves first and why?"
    a: "The last one. Moving an earlier item first overwrites its neighbour before that neighbour has moved."
  - q: "Two fixes for building a list newest-first?"
    a: "Append everything and reverse() once (O(n)), or use collections.deque with appendleft (O(1) each)."
  - q: "Why can `s += piece` in a loop be O(n²), and what's the fix?"
    a: "Strings are immutable, so each += may copy the whole string so far. Collect pieces in a list and ''.join(parts) once (StringBuilder in Java)."
  - q: "Why is scanning an array faster in practice than scanning a linked list, though both are O(n)?"
    a: "Contiguous memory: reading one item loads its neighbours into the CPU cache. Linked nodes can be anywhere, so each step may miss the cache."
  - q: "Merging into an array that has free space at the end: which direction do you fill?"
    a: "From the back. The free slots are at the end, so nothing gets overwritten before it's read (LeetCode 88)."

practice:
  - lc: 88
    title: Merge Sorted Array
    slug: merge-sorted-array
    level: Easy
    hint: "The free space is at the END of nums1. Filling from the front would overwrite items you still need, as in the game. Fill from the back with the larger of the two tails."
    sketch: |
      i, j, k = m - 1, n - 1, m + n - 1
      while j >= 0:
          if i >= 0 and nums1[i] > nums2[j]:
              nums1[k] = nums1[i]
              i -= 1
          else:
              nums1[k] = nums2[j]
              j -= 1
          k -= 1
  - lc: 724
    title: Find Pivot Index
    slug: find-pivot-index
    level: Easy
    hint: "Summing both sides for every index is O(n²). Keep a running left sum; the right sum is total − left − nums[i]."
    sketch: |
      total, left = sum(nums), 0
      for i, x in enumerate(nums):
          if left == total - left - x:
              return i
          left += x
      return -1
  - lc: 189
    title: Rotate Array
    slug: rotate-array
    level: Medium
    hint: "Rotating one step at a time is O(n·k) shifts. In O(1) extra space: reverse the whole array, then reverse the first k and the rest separately."
    sketch: |
      n = len(nums)
      k %= n
      def rev(l, r):
          while l < r:
              nums[l], nums[r] = nums[r], nums[l]
              l, r = l + 1, r - 1
      rev(0, n - 1)
      rev(0, k - 1)
      rev(k, n - 1)
  - lc: 151
    title: Reverse Words in a String
    slug: reverse-words-in-a-string
    level: Medium
    hint: "split() with no argument drops all the extra spaces. Then reverse the list and join once."
    sketch: |
      return " ".join(reversed(s.split()))
  - lc: 6
    title: Zigzag Conversion
    slug: zigzag-conversion
    level: Medium
    hint: "Keep one list of characters per row and walk the row index down and up. Join each row at the end, never += a string."
    sketch: |
      if numRows == 1:
          return s
      rows = [[] for _ in range(numRows)]
      r, step = 0, 1
      for ch in s:
          rows[r].append(ch)
          if r == 0:
              step = 1
          elif r == numRows - 1:
              step = -1
          r += step
      return "".join("".join(row) for row in rows)
  - lc: 68
    title: Text Justification
    slug: text-justification
    level: Hard
    hint: "Greedily fill each line with words. A word fits if letters + its length + one space per word already on the line ≤ maxWidth. Hand out the extra spaces round-robin from the left; the last line is left-justified."
    sketch: |
      out, line, width = [], [], 0
      for w in words:
          if width + len(w) + len(line) > maxWidth:
              gaps = len(line) - 1 or 1
              for i in range(maxWidth - width):
                  line[i % gaps] += " "
              out.append("".join(line))
              line, width = [], 0
          line.append(w)
          width += len(w)
      out.append(" ".join(line).ljust(maxWidth))
      return out

arrays:
  shift:
    mode: shift
    cap: 7
    items: [A, B, C, D]
    ops:
      - { op: append, v: E }
      - { op: insert, v: X, at: 2 }
      - { op: insert, v: Y, at: 0 }
    intro: "You are the memory. Seven slots in a row, four in use. To insert into a taken slot you must move items one slot to the right yourself: tap the item to move next."
    done: "Append cost nothing, because the next slot was free. Every insert cost one move per item after the insert point, so inserting at the front moved everything. Do that for every item you add and the total is about n²/2 moves."
---

# Arrays & Strings

<span class="lens-tag">first-principles</span><span class="lens-tag">cause-effect</span><span class="lens-tag">testing-not-guessing</span>

*Stage 1 · Foundations · stop 2 of 4*

::: tip How this page works (about 25 minutes)
You will **guess** first, **be the memory** before you see any rules, **fill in** the code, and finish by **writing down everything you remember**. Then 8 cards go into your review deck, and six LeetCode problems follow.
:::

## 0. Pretest

Answer before reading anything. Guessing wrong is fine: it makes the right answer stick harder when you meet it.

<Checkpoint id="pre1" />
<Checkpoint id="pre2" />
<Checkpoint id="pre3" />

## 1. Play: be the memory

<ArrayPlay id="shift" />

## 2. Reflect

<Checkpoint id="reflect" />

## 3. Look through the lenses

### 3a. First principles: an array is one block of memory

An array stores its items **side by side** in one contiguous block. To find item `i`, the computer does arithmetic, not a search:

```
address(i) = start + i × item_size        → O(1), no matter how big the array
```

<Checkpoint id="address" />

That one fact explains the whole cost table:

| Operation | Cost | Why |
|---|---|---|
| read / write `a[i]` | O(1) | one multiplication and one addition |
| append at the end | O(1) on average | the slot after the last item is usually free |
| insert / delete at the front or middle | O(n) | every item after it must shift one slot |
| search for a value (unsorted) | O(n) | arithmetic finds a *position*, not a *value* |

<Checkpoint id="search" />

Contiguous memory has a second benefit: when the CPU reads one item it loads its neighbours into cache too, so **scanning an array is much faster in practice than scanning a linked list**, even though both are O(n).

Here is the game as code. The loop runs from the end, which is exactly the rule you met when you tried to move an early item first:

```python
def insert_at(a, size, i, x):
    # a has a free slot at the end; slots 0..size-1 are in use
    for k in range(size - 1, i - 1, -1):    # last item first
        a[k + 1] = a[k]
    a[i] = x
    return size + 1
```

Now write it yourself. Scroll the code above out of view first.

<FillTemplate />

### 3b. Cause and effect: trace the slowdown

You load 200,000 log lines and want the newest first, so you build the list like this:

```python
events = []
for line in log_lines:
    events.insert(0, parse(line))   # newest goes to the front
```

It takes several seconds. Change one line to `events.append(parse(line))`, add `events.reverse()` at the end, and the same result takes milliseconds. Follow the chain:

```
insert(0, x)                                   (trigger)
→ every existing item shifts right by one       (k moves when the list has k items)
→ done once per line: 0 + 1 + 2 + … + (n−1)     (≈ n²/2 moves)
→ n = 200,000 → ~20 billion moves              (symptom: seconds, not milliseconds)
```

<Checkpoint id="total" />

Strings follow the same chain. They are arrays of characters, and in Java, C# and Python they are **immutable**: "changing" one creates a new copy.

```java
String csv = "";
for (String field : fields) {
    csv += field + ",";       // copies the whole string so far, every time
}
```

Copy 1, then 2, then 3 … characters → O(n²) in total. The fix is the same idea as append: collect the pieces and join once (`StringBuilder` in Java, `"".join(parts)` in Python).

<Checkpoint id="join" />

### 3c. Testing, not guessing: let the ratio speak

You don't need to trust the chain above. Time it at n and 2n: an O(n²) loop takes about **4×** as long, an O(n) one about **2×**.

<Checkpoint id="timing" />

If you really need cheap inserts at both ends, don't fight the array. Use the structure built for it:

<Checkpoint id="deque" />

## 4. Memory hooks

::: info The story
**The cinema row.** Someone arrives late and wants seat 1. Everyone already seated stands up and shuffles one seat right, starting from the end of the row. Someone who takes the empty seat at the end bothers nobody.
:::

::: info The picture
**Houses on a street, all the same width.** House 25 is at `start + 25 × width`. You can walk straight to it, but you can't know which house has a red door without looking.
:::

::: info The rhyme
**Add to the back, never the front. Join once, don't glue each piece.**
:::

::: info The numbers
Address = **start + i × size**. n inserts at the front ≈ **n²/2** moves: 200,000 lines → about **20 billion**.
:::

## 5. Spot it: what does it cost?

<Checkpoint id="d1" />
<Checkpoint id="d2" />
<Checkpoint id="d3" />
<Checkpoint id="d4" />
<Checkpoint id="d5" />

**The tells:**

- Inserting or removing at the front inside a loop → hidden O(n²); append and reverse, or use a deque.
- Building a string with `+=` in a loop → collect parts, join once.
- "In place" or "O(1) extra space" → work inside the array with indexes (see [Two Pointers](./two-pointers)).
- Free space at the end of an array you're merging into → fill from the back.

## 6. Concept in one sentence

> **An array is a contiguous block, so finding a position is instant arithmetic but making room for an item means shifting everything after it.**

## 7. Free recall

Write everything you remember about arrays and strings, then compare with the key points.

<FreeRecall />

## 8. Lock it in

<ReviewDeck />

## 9. Practice on LeetCode

1. **Before you code, write:** which operations you'll do in a loop, and what each one costs on a list.
2. **25 minutes without help.** Then log the attempt honestly.
3. Problems you couldn't solve alone come back on the [Review](/review) page in 3 days.

<PracticeSet />

::: tip Python toolkit
Slicing `a[i:j]` copies (O(j − i)). `a[::-1]` and `reversed(a)` reverse; `a.reverse()` does it in place. `" ".join(parts)`, `s.split()`, `str.ljust(width)`. `collections.deque` for both ends.
:::

## Experiment (≤ 24 hours)

1. Build a list of n items with `insert(0, x)` and another with `append(x)` + one `reverse()`, for n = 10,000, 20,000 and 40,000.
2. **Write down your prediction first:** when n doubles, what happens to each time?
3. Bonus: do the same in Java with `+=` vs `StringBuilder`. Does the ratio between consecutive runs tell you the Big-O?

---

[← Big-O](./big-o) · [Road map](./) · Next stop: [Hash Maps →](./hash-maps)
