---
title: Linked Lists
summary: O(1) insert and remove once you hold the node; O(n) to find it.
order: 203
stage: 2
lenses: [first-principles, cause-effect, framing-the-problem]

checkpoints:
  pre1:
    kind: pretest
    q: "What does reading the 500,000th item of a linked list with a million nodes cost?"
    options: ["O(1)", "O(n)"]
    answer: 1
    explain: "O(n). There's no address arithmetic: you start at the head and follow 499,999 next pointers."
  pre2:
    kind: pretest
    q: "While reversing a list, you run `cur.next = prev` before saving `cur.next` anywhere. What happens?"
    options: ["It works fine", "The rest of the list is lost"]
    answer: 1
    explain: "cur.next was the only pointer to the rest of the list. Overwrite it and nothing reaches those nodes any more. The game won't let you do it."
  pre3:
    kind: pretest
    q: "An LRU cache needs O(1) get and O(1) 'move this entry to most recent'. Which pair of structures does it?"
    options: ["Array + binary search", "Hash map + doubly linked list", "Heap + set"]
    answer: 1
    explain: "The hash map finds the node in O(1); the doubly linked list moves it to the front in O(1). Section 3c."
  reflect:
    q: "In the game, what had to be true before you could overwrite cur.next?"
    options: ["Something else (nxt) had to point at what cur.next pointed to", "The list had to be sorted", "prev had to be None"]
    answer: 0
    explain: "Before you overwrite a pointer, make sure something else still points at what it pointed to. That's the whole reason for the line nxt = cur.next."
  insert:
    q: "Insert a new node right after a node you already hold. What does it cost?"
    options: ["O(1)", "O(n)"]
    answer: 0
    explain: "Two pointer changes: new.next = node.next, then node.next = new. No shifting, unlike an array."
  unlink:
    q: "In a doubly linked list, which two lines remove `node` from the middle?"
    options:
      - "node.prev.next = node.next and node.next.prev = node.prev"
      - "node.next = None and node.prev = None"
      - "node = None"
    answer: 0
    explain: "Its neighbours point past it. Nothing reaches the node any more, so it's gone from the list (and garbage collected)."
  lost:
    kind: predict
    q: "Reverse A → B → C → D, but skip `nxt = cur.next`: write `cur.next = prev`, then `prev = cur`, then `cur = cur.next`. How many nodes does the loop visit?"
    accept: ["1", "one"]
    explain: "One. After A.next = None, cur = cur.next follows the flipped pointer to None and the loop stops. The returned list is just A; B, C and D are lost."
  dummy:
    q: "Why do linked-list solutions often start with a dummy node before the head?"
    options:
      - "Every real node then has a node before it, so removing or inserting at the head needs no special case"
      - "It makes the list faster"
      - "LeetCode requires it"
    answer: 0
    explain: "With a dummy, 'remove the head' is the same code as 'remove any node'. Return dummy.next at the end."
  middle:
    q: "fast moves 2 nodes per step and slow moves 1. When fast reaches the end, where is slow?"
    options: ["The middle", "A quarter of the way", "The end"]
    answer: 0
    explain: "It has covered half the distance. The same pair also detects a cycle: inside a loop, fast catches up with slow."
  d1:
    kind: drill
    q: "Read the item at position i, many times, in a list that rarely changes."
    options: ["Array", "Linked list + hash map", "Fast and slow pointers", "Pointer rewiring"]
    answer: 0
    explain: "Random access by position is the array's O(1) strength and the linked list's O(n) weakness."
  d2:
    kind: drill
    q: "A cache that evicts the least recently used entry, with O(1) get and put."
    options: ["Array", "Linked list + hash map", "Fast and slow pointers", "Pointer rewiring"]
    answer: 1
    explain: "Map key → node to find it; doubly linked list to move it and evict from the back."
  d3:
    kind: drill
    q: "Find the middle node of a list in one pass."
    options: ["Array", "Linked list + hash map", "Fast and slow pointers", "Pointer rewiring"]
    answer: 2
    explain: "When fast hits the end, slow is in the middle."
  d4:
    kind: drill
    q: "Reverse a list in groups of k nodes."
    options: ["Array", "Linked list + hash map", "Fast and slow pointers", "Pointer rewiring"]
    answer: 3
    explain: "The four reverse lines, applied to each group, plus reconnecting the groups."
  d5:
    kind: drill
    q: "Does this list loop back on itself? O(1) memory."
    options: ["Array", "Linked list + hash map", "Fast and slow pointers", "Pointer rewiring"]
    answer: 2
    explain: "Floyd's cycle detection: fast and slow meet if and only if there's a loop."

template: |
  def reverse(head):
      prev, cur = None, head
      while cur:
          nxt = [[cur.next]]          # 1. save the rest
          cur.next = [[prev]]         # 2. flip
          prev = [[cur]]              # 3. step prev
          cur = [[nxt]]               # 4. step cur
      return [[prev]]

recall:
  - "Each node holds a value and a pointer to the next node; nodes can be anywhere in memory."
  - "Reading item i is O(n): walk from the head. There's no start + i × size."
  - "Insert or remove next to a node you already hold is O(1): a couple of pointer changes."
  - "Doubly linked nodes also point back, so a node can unlink itself: node.prev.next = node.next, node.next.prev = node.prev."
  - "Before you overwrite a pointer, make sure something else still points at what it pointed to."
  - "Reverse: save nxt, flip cur.next to prev, step prev, step cur. Return prev."
  - "A dummy node before the head removes the special cases at the ends."
  - "A linked list is usually paired with a hash map that hands you the node in O(1): that's an LRU cache."

cards:
  - q: "Array vs linked list: read item i, insert at front, insert next to a node you hold."
    a: "Array: O(1), O(n), O(n). Linked list: O(n), O(1), O(1)."
  - q: "The four lines inside the reverse loop, in order?"
    a: "nxt = cur.next; cur.next = prev; prev = cur; cur = nxt. Return prev."
  - q: "What's the rule that prevents most linked-list bugs?"
    a: "Before overwriting a pointer, make sure something else still points at what it pointed to. Draw three boxes and arrows."
  - q: "How does a doubly linked node remove itself?"
    a: "node.prev.next = node.next and node.next.prev = node.prev."
  - q: "Why use a dummy head node?"
    a: "Every real node then has a predecessor, so removing or inserting at the head is the same code as anywhere else. Return dummy.next."
  - q: "How does an LRU cache get O(1) get and put?"
    a: "A hash map from key → node, plus a doubly linked list in recency order: move a node to the front on use, evict from the back when full."
  - q: "Fast and slow pointers on a linked list find what?"
    a: "The middle (slow, when fast reaches the end) and cycles (they meet only if there's a loop)."
  - q: "Remove the n-th node from the end in one pass: how?"
    a: "Start fast n + 1 nodes ahead of slow (both from a dummy). Move both until fast is None; slow.next is the node to remove."

practice:
  - lc: 206
    title: Reverse Linked List
    slug: reverse-linked-list
    level: Easy
    hint: "The game, as code: save, flip, step, step."
    sketch: |
      prev, cur = None, head
      while cur:
          nxt = cur.next
          cur.next = prev
          prev, cur = cur, nxt
      return prev
  - lc: 141
    title: Linked List Cycle
    slug: linked-list-cycle
    level: Easy
    hint: "A set of visited nodes works in O(n) memory. For O(1): fast moves 2, slow moves 1; they meet only inside a loop."
    sketch: |
      slow = fast = head
      while fast and fast.next:
          slow, fast = slow.next, fast.next.next
          if slow is fast:
              return True
      return False
  - lc: 19
    title: Remove Nth Node From End of List
    slug: remove-nth-node-from-end-of-list
    level: Medium
    hint: "Give fast a head start of n + 1 nodes from a dummy, then move both. When fast falls off the end, slow is just before the node to remove. The dummy handles removing the head."
    sketch: |
      dummy = ListNode(0, head)
      fast = slow = dummy
      for _ in range(n + 1):
          fast = fast.next
      while fast:
          slow, fast = slow.next, fast.next
      slow.next = slow.next.next
      return dummy.next
  - lc: 143
    title: Reorder List
    slug: reorder-list
    level: Medium
    hint: "Three moves you already know: find the middle (fast/slow), reverse the second half, then weave the two halves together."
    sketch: |
      slow = fast = head
      while fast and fast.next:
          slow, fast = slow.next, fast.next.next
      prev, cur = None, slow.next
      slow.next = None
      while cur:
          nxt = cur.next
          cur.next = prev
          prev, cur = cur, nxt
      a, b = head, prev
      while b:
          a_next, b_next = a.next, b.next
          a.next = b
          b.next = a_next
          a, b = a_next, b_next
  - lc: 146
    title: LRU Cache
    slug: lru-cache
    level: Medium
    hint: "Dict of key → node, plus a doubly linked list with dummy head and tail. Use moves a node to the front; overflow evicts tail.prev. (collections.OrderedDict with move_to_end does the same in a few lines; build it by hand once.)"
    sketch: |
      class Node:
          def __init__(self, key=0, val=0):
              self.key, self.val = key, val
              self.prev = self.next = None

      class LRUCache:
          def __init__(self, capacity):
              self.cap = capacity
              self.map = {}
              self.head, self.tail = Node(), Node()      # dummies
              self.head.next, self.tail.prev = self.tail, self.head

          def _remove(self, node):
              node.prev.next = node.next
              node.next.prev = node.prev

          def _add_front(self, node):
              node.prev, node.next = self.head, self.head.next
              self.head.next.prev = node
              self.head.next = node

          def get(self, key):
              if key not in self.map:
                  return -1
              node = self.map[key]
              self._remove(node)
              self._add_front(node)
              return node.val

          def put(self, key, value):
              if key in self.map:
                  self._remove(self.map[key])
              node = Node(key, value)
              self.map[key] = node
              self._add_front(node)
              if len(self.map) > self.cap:
                  lru = self.tail.prev
                  self._remove(lru)
                  del self.map[lru.key]
  - lc: 25
    title: Reverse Nodes in k-Group
    slug: reverse-nodes-in-k-group
    level: Hard
    hint: "Check that k nodes remain; if not, stop. Reverse those k with the usual four lines, but start prev at the node after the group, so the reversed group reconnects by itself. Then hook the previous group's tail onto the new group head."
    sketch: |
      dummy = ListNode(0, head)
      group_prev = dummy
      while True:
          kth = group_prev
          for _ in range(k):
              kth = kth.next
              if not kth:
                  return dummy.next
          group_next = kth.next
          prev, cur = group_next, group_prev.next
          while cur is not group_next:
              nxt = cur.next
              cur.next = prev
              prev, cur = cur, nxt
          first = group_prev.next
          group_prev.next = kth
          group_prev = first

arrays:
  reverse:
    mode: reverse
    items: [A, B, C, D]
    intro: "Reverse this list by running the loop body yourself. Each button is one line of code; pick the line that should run next. The arrows are the next pointers."
    done: "Four lines per node, always in the same order: save the rest, flip, step prev, step cur. Any other order loses the rest of the list, points a node at itself, or leaves a node pointing the wrong way."
---

# Linked Lists

<span class="lens-tag">first-principles</span><span class="lens-tag">cause-effect</span><span class="lens-tag">framing-the-problem</span>

*Stage 2 · Linear Patterns · stop 3 of 4*

::: tip How this page works (about 25 minutes)
You will **guess** first, **run the reverse loop line by line** before you see the code, **fill in** the code, and finish by **writing down everything you remember**. Then 8 cards go into your review deck, and six LeetCode problems follow.
:::

## 0. Pretest

Answer before reading anything. Guessing wrong is fine: it makes the right answer stick harder when you meet it.

<Checkpoint id="pre1" />
<Checkpoint id="pre2" />
<Checkpoint id="pre3" />

## 1. Play: reverse the list

<ArrayPlay id="reverse" />

## 2. Reflect

<Checkpoint id="reflect" />

## 3. Look through the lenses

### 3a. First principles: a node knows only its neighbour

A linked list stores each item in its own **node**, anywhere in memory. Each node holds a value and a pointer to the next node.

```
head → [A | •] → [B | •] → [C | •] → None
```

There's no `start + i × size` arithmetic, so the trade-offs flip compared with [arrays](./arrays-and-strings):

| Operation | Array | Linked list |
|---|---|---|
| read item `i` | O(1) | O(n): walk from the head |
| insert / remove at the front | O(n) | O(1) |
| insert / remove next to a node you already hold | O(n) | O(1) |
| scan everything | O(n), cache-friendly | O(n), but each step can be a cache miss |

<Checkpoint id="insert" />

A **doubly** linked list also stores a pointer to the previous node, so a node can unlink itself in O(1):

<Checkpoint id="unlink" />

### 3b. Cause and effect: the order of pointer changes

Most linked-list bugs are a broken chain. Here is the loop you just ran:

```python
def reverse(head):
    prev, cur = None, head
    while cur:
        nxt = cur.next      # 1. save the rest of the list
        cur.next = prev     # 2. flip this node's pointer
        prev = cur          # 3. step prev forward
        cur = nxt           # 4. step cur forward
    return prev
```

Trace what happens if you skip step 1:

```
cur.next = prev                 (trigger: pointer overwritten first)
→ the only reference to the rest of the list is gone
→ cur = cur.next now follows the flipped pointer back to prev (None on the first pass)
→ the loop stops after one node, and every node after it is lost
```

<Checkpoint id="lost" />

The rule: **before you overwrite a pointer, make sure something else still points at what it pointed to.** Drawing boxes and arrows for three nodes catches almost every one of these bugs.

Now write it yourself. Scroll the code above out of view first.

<FillTemplate />

### 3c. Framing the problem: when is a linked list actually the answer?

You're building an LRU cache (least recently used: when it's full, evict the entry nobody has touched for longest) with 100,000 entries and 50,000 reads a second. Every read moves that entry to the "most recent" end.

With an array of keys, moving a key from the middle to the end shifts about 50,000 items on average. At 50,000 reads a second that's **2.5 billion moves a second**, and it falls over.

But a linked list's O(1) insert only helps if you can **reach the node in O(1)**, and walking to it is O(n). So in practice a linked list is paired with something that hands you the node directly:

```
LRU cache
  hash map:  key → node            (find the node in O(1))
  doubly linked list of nodes      (move it to the front in O(1), evict from the back in O(1))
```

Each read is now about six pointer changes. That's how Python's `OrderedDict` and Java's `LinkedHashMap` work, and both can be used as LRU caches directly.

<Checkpoint id="dummy" />

In interviews, linked lists mostly test pointer handling: reverse, merge two sorted lists, find the middle, detect a cycle. The last two use the fast/slow shape from [Two Pointers](./two-pointers):

<Checkpoint id="middle" />

## 4. Memory hooks

::: info The story
**A scavenger hunt.** Each clue tells you where the next one is hidden. Rewrite a clue before you've read where it pointed, and the rest of the hunt is gone for good.
:::

::: info The picture
**Three boxes and arrows** on paper. Redraw one arrow at a time, and check that every box can still be reached before erasing anything.
:::

::: info The rhyme
**Save, flip, step, step.** Then **return prev.**
:::

::: info The numbers
Moving an LRU entry: about **6** pointer changes with a linked list, against about **50,000** shifts in an array of 100,000 keys.
:::

## 5. Spot it: which tool?

<Checkpoint id="d1" />
<Checkpoint id="d2" />
<Checkpoint id="d3" />
<Checkpoint id="d4" />
<Checkpoint id="d5" />

**The tells:**

- "Move to front", "remove from the middle", "evict the oldest" in O(1) → doubly linked list + hash map.
- Reverse, merge, reorder in place → pointer rewiring; draw three nodes first.
- Middle of a list, cycle detection, "k-th from the end" → fast/slow pointers.
- Random access by position → array, not a linked list.

## 6. Concept in one sentence

> **A linked list gives up instant indexing so that, once you hold a node, inserting or removing next to it takes O(1) pointer changes.**

## 7. Free recall

Write everything you remember about linked lists, then compare with the key points.

<FreeRecall />

## 8. Lock it in

<ReviewDeck />

## 9. Practice on LeetCode

1. **Before you code, draw** three or four nodes and every pointer change, in order.
2. **25 minutes without help.** Then log the attempt honestly.
3. Problems you couldn't solve alone come back on the [Review](/review) page in 3 days.

<PracticeSet />

::: tip Python toolkit
`dummy = ListNode(0, head)` and `return dummy.next`. Compare nodes with `is`, not `==`. Tuple assignment like `prev, cur = cur, nxt` evaluates the right side first, which saves a temporary variable. `collections.OrderedDict` has `move_to_end` and `popitem(last=False)`.
:::

## Experiment (≤ 24 hours)

1. Implement an LRU cache with a dict plus a doubly linked list (`get`, `put`, capacity), using dummy head and tail nodes so there are no empty-list special cases.
2. Implement the same cache with a plain list of keys.
3. **Write your prediction first:** for capacity 10,000 and 200,000 random reads, how many times slower is the list version? Then measure.

---

[← Stacks & Monotonic Stack](./stacks) · [Road map](./) · Next stop: [Binary Search →](./binary-search)
