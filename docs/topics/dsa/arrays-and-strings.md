---
title: Arrays & Strings
summary: Why index is instant, insert-at-front is slow, and string building can be O(n²).
order: 102
stage: 1
lenses: [first-principles, cause-effect, testing-not-guessing]
---

# Arrays & Strings

<span class="lens-tag">first-principles</span><span class="lens-tag">cause-effect</span><span class="lens-tag">testing-not-guessing</span>

*Stage 1 · Foundations · stop 2 of 4*

## 1. The scenario

You load 200,000 log lines and want the newest first, so you build the list like this:

```python
events = []
for line in log_lines:
    events.insert(0, parse(line))   # newest goes to the front
```

It takes several seconds. A colleague changes one line, `events.append(parse(line))`, and adds `events.reverse()` at the end. Same result in a few milliseconds.

## 2. Reflect: what just happened?

Both versions put the same 200,000 items in the same final order. One is about a thousand times slower. The difference is *where* each item goes in. Why would the front of a list cost more than the back?

## 3. Look through the lenses

### First principles: an array is one block of memory

An array stores its items **side by side** in one contiguous block. To find item `i`, the computer does arithmetic, not a search:

```
address(i) = start + i × item_size        → O(1), no matter how big the array
```

That one fact explains everything else:

| Operation | Cost | Why |
|---|---|---|
| read / write `a[i]` | O(1) | one multiplication and one addition |
| append at the end | O(1) on average | the slot after the last item is usually free |
| insert / delete at the front or middle | O(n) | every item after it must shift one slot |
| search for a value (unsorted) | O(n) | arithmetic finds a *position*, not a *value* |

Contiguous memory has a second benefit: when the CPU reads one item it loads its neighbours into cache too, so **scanning an array is much faster in practice than scanning a linked list**, even though both are O(n).

### Cause & effect: trace the slowdown

```
insert(0, x)                                   (trigger)
→ every existing item shifts right by one       (k moves when the list has k items)
→ done once per line: 0 + 1 + 2 + … + (n−1)     (≈ n²/2 moves)
→ n = 200,000 → ~20 billion moves              (symptom: seconds, not milliseconds)
```

Appending costs about 1 move per item, so n moves in total, plus one O(n) `reverse()`. If you truly need fast inserts at both ends, use a **deque** (`collections.deque`), which is built for exactly that.

### The same chain in strings

Strings are arrays of characters, and in Java, C# and Python they are **immutable**: "changing" one creates a new copy.

```java
String csv = "";
for (String field : fields) {
    csv += field + ",";       // copies the whole string so far, every time
}
```

Same chain: copy 1, then 2, then 3 … characters → O(n²) total. The fix is the same idea as `append`: collect pieces and join once (`StringBuilder` in Java, `"".join(parts)` in Python). One O(n) pass.

## 4. Concept in one sentence

> **An array is a contiguous block, so finding a position is instant arithmetic but making room for an item means shifting everything after it.**

## 5. Experiment (≤ 24 hours)

1. Build a list of n items with `insert(0, x)` and another with `append(x)` + one `reverse()`, for n = 10,000, 20,000, 40,000.
2. **Write down your prediction first:** when n doubles, what happens to each time?
3. Bonus: do the same in Java with `+=` vs `StringBuilder`. Does the ratio between consecutive runs tell you the Big-O?

## Spot it

- Inserting or removing at the front inside a loop → hidden O(n²); append and reverse, or use a deque.
- Building a string with `+=` in a loop → collect parts, join once.
- "In place" or "O(1) extra space" in a problem → work inside the array with indexes (see [Two Pointers](./two-pointers)).

---

[← Big-O](./big-o) · [Road map](./) · Next stop: [Hash Maps →](./hash-maps)
