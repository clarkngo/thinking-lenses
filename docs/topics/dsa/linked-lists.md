---
title: Linked Lists
summary: O(1) insert and remove once you hold the node; O(n) to find it.
order: 203
stage: 2
lenses: [first-principles, cause-effect, framing-the-problem]
---

# Linked Lists

<span class="lens-tag">first-principles</span><span class="lens-tag">cause-effect</span><span class="lens-tag">framing-the-problem</span>

*Stage 2 · Linear Patterns · stop 3 of 4*

## 1. The scenario

You are building an LRU cache (least recently used: when full, evict the entry nobody has touched for longest) with 100,000 entries, handling 50,000 reads per second. Every read must move that entry to the "most recent" end.

First attempt: keep the keys in an array, most recent last. Moving a key from the middle to the end shifts on average 50,000 items. At 50,000 reads per second that is **2.5 billion moves per second**. It falls over.

The fix that every real LRU cache uses is a linked list plus a hash map, and each read becomes a handful of pointer changes.

## 2. Reflect: what just happened?

The [array](./arrays-and-strings) was slow for the same reason as `insert(0, x)`: items sit side by side, so making room means shifting. What would a list look like if its items did not have to sit side by side at all?

## 3. Look through the lenses

### First principles: a node knows only its neighbour

A linked list stores each item in its own **node**, anywhere in memory. Each node holds a value and a pointer to the next node.

```
head → [A | •] → [B | •] → [C | •] → None
```

There is no `start + i × size` arithmetic, so the trade-offs flip compared with arrays:

| Operation | Array | Linked list |
|---|---|---|
| read item `i` | O(1) | O(n): walk from the head |
| insert / remove at the front | O(n) | O(1) |
| insert / remove next to a node you already hold | O(n) | O(1) |
| scan everything | O(n), cache-friendly | O(n), but each step can be a cache miss |

A **doubly** linked list also stores a pointer to the previous node, so a node can unlink itself in O(1):

```python
node.prev.next = node.next
node.next.prev = node.prev
```

### Cause & effect: the order of pointer changes

Most linked list bugs are a broken chain. Reversing a list:

```python
def reverse(head):
    prev, cur = None, head
    while cur:
        nxt = cur.next      # 1. save the rest of the list
        cur.next = prev     # 2. flip this node's pointer
        prev = cur          # 3. step forward
        cur = nxt
    return prev
```

Trace what happens if you skip step 1:

```
cur.next = prev                 (trigger: pointer overwritten first)
→ the only reference to the rest of the list is gone
→ cur = cur.next now follows the flipped pointer back to prev (None on the first pass)
→ the loop stops after one node, and every node after it is lost
```

The rule: **before you overwrite a pointer, make sure something else still points at what it pointed to.** Drawing boxes and arrows for three nodes catches almost every one of these bugs.

### Framing the problem: when is a linked list actually the answer?

Rarely on its own. Its O(1) insert only helps if you can **reach the node in O(1)**, and finding it by walking is O(n). So in practice a linked list is usually paired with something that hands you the node directly:

```
LRU cache
  hash map:  key → node            (find the node in O(1))
  doubly linked list of nodes      (move it to the front in O(1), evict from the back in O(1))
```

That is exactly how Python's `OrderedDict` and Java's `LinkedHashMap` work, and both can be used as LRU caches directly.

In interviews, linked lists mostly test pointer handling: reverse, merge two sorted lists, find the middle, detect a cycle. The last two use the fast/slow shape from [Two Pointers](./two-pointers): a fast pointer moving 2 steps and a slow one moving 1 meet if and only if there is a cycle.

## 4. Concept in one sentence

> **A linked list gives up instant indexing so that, once you hold a node, inserting or removing next to it takes O(1) pointer changes.**

## 5. Experiment (≤ 24 hours)

1. Implement an LRU cache with a dict plus a doubly linked list (`get`, `put`, capacity), using dummy head and tail nodes so there are no empty-list special cases.
2. Implement the same cache with a plain list of keys.
3. **Write your prediction first:** for capacity 10,000 and 200,000 random reads, how many times slower is the list version? Then measure.

## Spot it

- "Move to front", "remove from the middle", "evict the oldest" in O(1) → doubly linked list + hash map.
- Reverse, merge, reorder in place → pointer manipulation; draw three nodes first.
- Middle of a list, cycle detection, "k-th from the end" → fast/slow pointers.
- Need random access by position → array, not a linked list.

---

[← Stacks & Monotonic Stack](./stacks) · [Road map](./) · Next stop: [Binary Search →](./binary-search)
