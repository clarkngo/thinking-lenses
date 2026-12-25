---
title: Hash Maps
summary: O(1) lookup from array indexing plus a hash, kept fast by a feedback loop.
order: 103
stage: 1
lenses: [first-principles, feedback-loops, framing-the-problem]
---

# Hash Maps

<span class="lens-tag">first-principles</span><span class="lens-tag">feedback-loops</span><span class="lens-tag">framing-the-problem</span>

*Stage 1 · Foundations · stop 3 of 4*

## 1. The scenario

Two interview candidates get the same problem: *given a list of numbers and a target, return two numbers that add up to the target.*

- Candidate A checks every pair: O(n²). On 100,000 numbers that is ~5 billion pairs.
- Candidate B makes one pass with a dictionary and is done after 100,000 steps.

Then the interviewer asks B: *"Is a dictionary lookup always O(1)?"* B says yes. That is the wrong answer.

## 2. Reflect: what just happened?

B's speed came from a data structure that answers "have I seen this?" instantly. But "instantly" has conditions. What would have to go wrong for a lookup to become slow?

## 3. Look through the lenses

### First principles: an array plus a function

You already know one thing that is O(1): reading `a[i]` from an [array](./arrays-and-strings). A hash map reuses it.

```
key ──hash()──► big integer ──mod capacity──► bucket index ──► array[index]
"alice"  →  8203471923  →  8203471923 % 16 = 3  →  bucket 3
```

Lookup is: hash the key (O(1) for a fixed-size key), compute the index (O(1)), read the bucket (O(1)).

The only thing that can break this: **two keys landing in the same bucket**, a *collision*. Then the bucket holds a small list that must be searched. If every key collides, the "hash map" is really one long list and lookups are O(n).

So the real answer to the interviewer: **O(1) on average, O(n) in the worst case** — when the hash function is poor or an attacker picks keys that collide on purpose (which is why many languages randomise their string hashing).

### Feedback loops: how it stays fast as it grows

The average number of items per bucket is the **load factor**: `items / buckets`. With 16 buckets and 12 items it is 0.75.

```
more inserts → load factor rises → more collisions → slower lookups
      ▲                                                     │
      └── load factor drops ◄── rehash all items ◄── capacity doubles when load factor > 0.75
```

That is a **balancing loop**: the map watches its own load factor and resizes to push it back down. Java's `HashMap` resizes at 0.75; Python's `dict` resizes when it is about two-thirds full.

Resizing costs O(n) (every item moves to a new bucket), but it happens only when the size doubles, so averaged over all inserts it is still O(1) per insert. This averaging is called *amortized* cost, a Stage 6 stop.

### Framing the problem: change the question

Candidate A framed it as *"find a pair"*, which suggests checking pairs. Candidate B reframed it as:

> *"For each number x, have I already seen target − x?"*

That is a lookup question, and lookups are what hash maps are for:

```python
def two_sum(nums, target):
    seen = {}                      # value → index
    for i, x in enumerate(nums):
        if target - x in seen:
            return seen[target - x], i
        seen[x] = i
```

Many O(n²) problems become O(n) with the same move: **turn "search for a partner" into "remember what I have seen"**.

## 4. Concept in one sentence

> **A hash map turns a key into an array index, so lookups are O(1) on average as long as keys spread out evenly and the table resizes before it gets crowded.**

## 5. Experiment (≤ 24 hours)

Build a tiny hash map in ~25 lines: a list of 8 buckets (each a list of `(key, value)` pairs), `put` and `get`, and **no resizing**.

1. Insert 10,000 random string keys and measure the average bucket length.
2. **Write your prediction first.**
3. Add resizing (double the buckets and rehash when load factor > 0.75) and measure again. What is the average bucket length now, and how many resizes happened?

## Spot it

- "Have I seen this before?", "count how many", "group by" → hash map or set.
- Looking for a pair or complement → store what you have seen, look up what you need.
- Need items in sorted order → a hash map will not help; it has no order.

---

[← Arrays & Strings](./arrays-and-strings) · [Road map](./) · Next stop: [Two Pointers →](./two-pointers)
