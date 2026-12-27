---
title: Tree DFS & BFS
summary: Four visiting orders answer four kinds of question. Pick the order from what flows where, and write each function's contract before its body.
order: 302
stage: 3
lenses: [pattern-recognition, deconstructing-complexity, framing-the-problem]

checkpoints:
  pre1:
    kind: pretest
    q: "In a binary search tree, every left subtree holds smaller values and every right subtree larger ones. Visiting left subtree, then the node, then right subtree gives the values in what order?"
    options: ["Random", "Sorted ascending", "Sorted descending", "Insertion order"]
    answer: 1
    explain: "Sorted ascending. Everything smaller comes out before a node and everything larger after it, at every level. That's in-order traversal."
  pre2:
    kind: pretest
    q: "To compute the height of every node, should a node be handled before or after its children?"
    options: ["Before", "After"]
    answer: 1
    explain: "After: a node's height is 1 + the taller child's height, so the children's answers must exist first. That's post-order."
  pre3:
    kind: pretest
    q: "Is looking up a value in a binary search tree always O(log n)?"
    options: ["Yes", "No, only when the tree is balanced"]
    answer: 1
    explain: "Lookup costs the tree's height. Insert 1, 2, 3, … in order and the tree becomes a chain: height n, lookup O(n)."
  reflect:
    q: "In round 1, why did the in-order taps come out sorted?"
    options:
      - "Because the values happened to be small"
      - "Because at every node, everything in the left subtree is smaller and everything in the right is larger, and in-order visits left, node, right"
      - "Because in-order is the same as level-order"
    answer: 1
    explain: "The BST rule holds at every node, so the left-node-right order sorts the whole tree, one subtree at a time."
  contract:
    q: "max_depth(node) promises: 'given a node, returns the number of nodes on the longest path down from it'. What does max_depth(None) return?"
    options: ["0", "1", "−1", "None"]
    answer: 0
    explain: "0: an empty tree has no nodes on any path. Then a leaf gets 1 + max(0, 0) = 1, which matches the contract."
  bst:
    q: "To validate a BST, a function checks node.left.val < node.val < node.right.val at every node. Is that enough?"
    options: ["Yes", "No"]
    answer: 1
    explain: "No. A value deep in the left subtree can still be bigger than an ancestor (5 → left 3 → right 6 passes every local check but 6 > 5). Pass down the allowed range (low, high) instead."
  skewed:
    kind: predict
    q: "Insert 1, 2, 3, …, 1,000 into an empty BST in that order. What is its height?"
    accept: ["1000", "1,000", "999"]
    explain: "1,000: each value is bigger than all before it, so every node hangs off the right of the last. A balanced tree of 1,000 nodes has height 10."
  diameter:
    q: "The longest path between any two nodes (the diameter) bends at some node. How long is the path through node X, in edges?"
    options:
      - "height(left) + height(right)"
      - "max(height(left), height(right))"
      - "1 + height(left)"
    answer: 0
    explain: "It goes down the left as far as it can and down the right as far as it can. The function returns height (what the parent needs) but records left + right (what the question asks)."
  d1:
    kind: drill
    q: "Find the 3rd smallest value in a binary search tree."
    options: ["Pre-order", "In-order", "Post-order", "Level-order (BFS)"]
    answer: 1
    explain: "In-order visits a BST in sorted order. Stop at the 3rd node visited."
  d2:
    kind: drill
    q: "List the value you'd see at each depth looking at the tree from the right side."
    options: ["Pre-order", "In-order", "Post-order", "Level-order (BFS)"]
    answer: 3
    explain: "Per-depth question: BFS, one level at a time; take the last node of each level."
  d3:
    kind: drill
    q: "Find the subtree whose values add up to the largest sum."
    options: ["Pre-order", "In-order", "Post-order", "Level-order (BFS)"]
    answer: 2
    explain: "A subtree's sum needs its children's sums first: post-order, bottom-up."
  d4:
    kind: drill
    q: "Write a tree to a string so it can be rebuilt exactly, root first."
    options: ["Pre-order", "In-order", "Post-order", "Level-order (BFS)"]
    answer: 0
    explain: "Pre-order with markers for empty children: the root comes first, so rebuilding can create it before its subtrees."
  d5:
    kind: drill
    q: "Pass each node the sum of values on the path from the root down to it."
    options: ["Pre-order", "In-order", "Post-order", "Level-order (BFS)"]
    answer: 0
    explain: "Information flows down: a node must get its parent's sum before its children get theirs. Pre-order (top-down)."

template: |
  def max_depth(node):
      if node is None:
          return [[0]]
      left = max_depth([[node.left]])
      right = max_depth([[node.right]])
      return [[1 + max(left, right)||max(left, right) + 1]]

  def level_order(root):
      out, q = [], deque([root] if root else [])
      while q:
          level = []
          for _ in range([[len(q)]]):
              node = q.[[popleft()]]
              level.append(node.val)
              if node.left: q.append(node.left)
              if node.right: q.append(node.right)
          out.append(level)
      return out

recall:
  - "Pre-order: node, then left, then right. Use it when information flows down (path sums, copying, serializing)."
  - "In-order: left, node, right. On a BST it visits values in sorted order."
  - "Post-order: left, right, then node. Use it when a node needs its children's answers (height, subtree sums, diameter)."
  - "Level-order is BFS with a queue; for _ in range(len(q)) processes one depth at a time."
  - "Write the contract first ('given a node, returns …'); None is the base case."
  - "A function can return one thing (height) and record another (best diameter) in an outer variable."
  - "BST operations cost the height: log₂ n when balanced (20 for a million), n when skewed."
  - "Validating a BST needs a (low, high) range passed down, not just a check against the children."

cards:
  - q: "The four tree orders, and when to use each."
    a: "Pre (node, L, R): info flows down, copying.\nIn (L, node, R): BST in sorted order.\nPost (L, R, node): needs children's answers (height, sums).\nLevel (BFS): per-depth questions."
  - q: "Write max_depth(node)."
    a: "def max_depth(node):\n    if node is None:\n        return 0\n    return 1 + max(max_depth(node.left), max_depth(node.right))"
  - q: "How do you process a tree one level at a time?"
    a: "BFS with a deque. At the start of each level, n = len(q); pop exactly n nodes, appending their children. Those n nodes are one level."
  - q: "Why is in-order traversal of a BST sorted?"
    a: "At every node, the left subtree is smaller and the right is larger. Left, node, right outputs smaller values, then the node, then larger, recursively."
  - q: "Diameter of a binary tree: what does the helper return, and what does it record?"
    a: "Returns the height (what the parent needs). Records left_height + right_height as the best path through this node (what the question asks)."
  - q: "Why isn't checking node.left.val < node.val < node.right.val enough to validate a BST?"
    a: "A deeper node can break an ancestor's rule (5 → left 3 → right 6). Pass a (low, high) range down: every node must be inside it."
  - q: "Cost of BST lookup, balanced vs skewed, for a million nodes?"
    a: "It's O(height): about 20 steps balanced, up to 1,000,000 skewed (sorted inserts make a chain)."
  - q: "Top-down vs bottom-up tree recursion: how do you tell which one you need?"
    a: "Does a node need something from its parent (pass it as an argument: top-down), or from its children (use return values: bottom-up)?"

practice:
  - lc: 104
    title: Maximum Depth of Binary Tree
    slug: maximum-depth-of-binary-tree
    level: Easy
    hint: "Contract: 'given a node, returns the depth of its subtree'. None returns 0. Bottom-up."
    sketch: |
      if not root:
          return 0
      return 1 + max(self.maxDepth(root.left), self.maxDepth(root.right))
  - lc: 226
    title: Invert Binary Tree
    slug: invert-binary-tree
    level: Easy
    hint: "Swap each node's children, then invert both subtrees. Any order works as long as every node is visited once."
    sketch: |
      if root:
          root.left, root.right = self.invertTree(root.right), self.invertTree(root.left)
      return root
  - lc: 543
    title: Diameter of Binary Tree
    slug: diameter-of-binary-tree
    level: Easy
    hint: "Return height, record left + right. The longest path may not pass through the root."
    sketch: |
      best = 0
      def height(node):
          nonlocal best
          if not node:
              return 0
          l, r = height(node.left), height(node.right)
          best = max(best, l + r)
          return 1 + max(l, r)
      height(root)
      return best
  - lc: 102
    title: Binary Tree Level Order Traversal
    slug: binary-tree-level-order-traversal
    level: Medium
    hint: "BFS with a deque. len(q) at the start of each round is exactly one level."
    sketch: |
      out, q = [], deque([root] if root else [])
      while q:
          level = []
          for _ in range(len(q)):
              node = q.popleft()
              level.append(node.val)
              if node.left:
                  q.append(node.left)
              if node.right:
                  q.append(node.right)
          out.append(level)
      return out
  - lc: 98
    title: Validate Binary Search Tree
    slug: validate-binary-search-tree
    level: Medium
    hint: "Top-down: pass each node the range (low, high) it must fit in. Going left lowers high to node.val; going right raises low."
    sketch: |
      def ok(node, low, high):
          if not node:
              return True
          if not (low < node.val < high):
              return False
          return ok(node.left, low, node.val) and ok(node.right, node.val, high)
      return ok(root, float('-inf'), float('inf'))
  - lc: 124
    title: Binary Tree Maximum Path Sum
    slug: binary-tree-maximum-path-sum
    level: Hard
    hint: "Diameter's pattern with values. Return the best downward path from this node (dropping negative branches); record node + left + right as a path bending here."
    sketch: |
      best = float('-inf')
      def down(node):
          nonlocal best
          if not node:
              return 0
          l = max(down(node.left), 0)       # a negative branch is better skipped
          r = max(down(node.right), 0)
          best = max(best, node.val + l + r)
          return node.val + max(l, r)
      down(root)
      return best

trees:
  inorder:
    mode: in
    tree: &bst
      v: 8
      c:
        - v: 3
          c: [{ v: 1 }, { v: 6, c: [{ v: 4 }, { v: 7 }] }]
        - v: 10
          c: [null, { v: 14, c: [{ v: 13 }] }]
    intro: "A binary search tree: smaller values to the left, larger to the right. Round 1, in-order: tap the left subtree, then the node, then the right subtree, starting from the root's far left."
    done: "1, 3, 4, 6, 7, 8, 10, 13, 14: sorted. In-order turns a BST into a sorted list, which is why 'k-th smallest in a BST' is an in-order walk."
  postorder:
    mode: post
    tree: *bst
    intro: "Round 2, post-order: a node is tapped only after both of its subtrees are completely done."
    done: "The root came last. Post-order is the order to use when a node needs its children's answers first: heights, subtree sums, deleting a tree."
  levelorder:
    mode: level
    tree: *bst
    intro: "Round 3, level-order: depth 0, then depth 1, then depth 2, each from left to right."
    done: "That's BFS on a tree. With a queue, the nodes of one depth are exactly what's in the queue when that level starts."
---

# Tree DFS & BFS

<span class="lens-tag">pattern-recognition</span><span class="lens-tag">deconstructing-complexity</span><span class="lens-tag">framing-the-problem</span>

*Stage 3 · Recursion & Trees · stop 2 of 4*

::: tip How this page works (about 30 minutes)
You will **guess** first, **walk the same tree in three orders** before you see the code, **fill in** the code, and finish by **writing down everything you remember**. Then 8 cards go into your review deck, and six LeetCode problems follow.
:::

## 0. Pretest

Answer before reading anything. Guessing wrong is fine: it makes the right answer stick harder when you meet it.

<Checkpoint id="pre1" />
<Checkpoint id="pre2" />
<Checkpoint id="pre3" />

## 1. Play: one tree, three walks

<TreePlay id="inorder" />
<TreePlay id="postorder" />
<TreePlay id="levelorder" />

## 2. Reflect

<Checkpoint id="reflect" />

## 3. Look through the lenses

### 3a. Pattern recognition: the order follows the information

A tree is a graph with no cycles where every node except the root has exactly one parent. Each node has at most two children in a **binary** tree. Every tree algorithm is a walk, and which walk depends on **which way the information flows**:

| order | visits | information flows | typical question |
|---|---|---|---|
| pre-order | node, left, right | **down**, parent → child | path sums, copy/serialize a tree |
| in-order | left, node, right | sorted (on a BST) | k-th smallest, validate BST |
| post-order | left, right, node | **up**, child → parent | height, subtree sums, diameter |
| level-order | depth by depth | across a level | right-side view, minimum depth |

In code, the first three are the same recursive function. Only the line that handles the node moves:

```python
def walk(node):
    if node is None:
        return
    # pre-order: handle node here
    walk(node.left)
    # in-order: handle node here
    walk(node.right)
    # post-order: handle node here
```

Level-order is the BFS from [Graph Traversal](./graph-traversal), with one twist: process the queue a level at a time.

### 3b. Deconstructing complexity: the contract does the work

A tree problem gets small fast if you write the contract first and let `None` be the base case:

```python
def max_depth(node):
    """Given a node, returns the number of nodes on the longest path down from it."""
    if node is None:
        return 0
    return 1 + max(max_depth(node.left), max_depth(node.right))
```

<Checkpoint id="contract" />

The contract also tells you what **not** to check. This looks right and isn't:

<Checkpoint id="bst" />

Now write both traversals yourself. Scroll the code above out of view first.

<FillTemplate />

### 3c. Framing the problem: return one thing, record another

Some questions ask for something the parent can't use. The **diameter** (longest path between any two nodes) bends at one node, but a parent can only extend a path that goes straight down. Frame it as two jobs:

- **return** what the parent needs: the height;
- **record** what the question asks: the best left + right seen so far.

<Checkpoint id="diameter" />

```python
def diameter(root):
    best = 0
    def height(node):
        nonlocal best
        if not node:
            return 0
        l, r = height(node.left), height(node.right)
        best = max(best, l + r)        # record: path bending here
        return 1 + max(l, r)           # return: what the parent can extend
    height(root)
    return best
```

The cost of all of this is the tree's **height**, which depends entirely on its shape:

<Checkpoint id="skewed" />

## 4. Memory hooks

::: info The story
**A company org chart.** Announcements go down (pre-order: the boss hears first). Headcounts go up (post-order: each manager waits for their teams' numbers). The all-hands seating goes floor by floor (level-order).
:::

::: info The picture
`pre` = node **before** the kids, `in` = node **in between**, `post` = node **after**. The name says where the node goes.
:::

::: info The rhyme
**Pass it down (pre), bubble it up (post).** In-order sorts a search tree.
:::

::: info The numbers
Balanced tree of a million nodes: height **20**. Sorted inserts into a plain BST: height **n**.
:::

## 5. Spot it: which order?

<Checkpoint id="d1" />
<Checkpoint id="d2" />
<Checkpoint id="d3" />
<Checkpoint id="d4" />
<Checkpoint id="d5" />

**Ask first:** does a node need something from its **parent** (pass it as an argument, pre-order) or from its **children** (use return values, post-order)? Sorted on a BST → in-order. Per-depth → BFS.

## 6. Concept in one sentence

> **Every tree algorithm is a walk whose order follows the information: down from the parent (pre-order), up from the children (post-order), sorted through a BST (in-order), or depth by depth (BFS), and it costs the tree's height.**

## 7. Free recall

Write everything you remember about tree traversals, then compare with the key points.

<FreeRecall />

## 8. Lock it in

<ReviewDeck />

## 9. Practice on LeetCode

1. **Before you code, write the contract** and say whether information flows down, up, or level by level.
2. **25 minutes without help.** Then log the attempt honestly.
3. Problems you couldn't solve alone come back on the [Review](/review) page in 3 days.

<PracticeSet />

::: tip Python toolkit
`nonlocal best` lets a nested helper update a variable of the outer function. `float('-inf')` and `float('inf')` make open-ended ranges. On LeetCode, a nested `def` inside the method avoids threading `self` through every call.
:::

## Experiment (≤ 24 hours)

1. Insert 1,000 random numbers into a plain BST (no balancing), then insert 1, 2, …, 1,000 into another.
2. **Write your prediction first:** the height of each tree. (Hint for the random one: it's a small multiple of log₂ 1,000 ≈ 10.)
3. Measure both with `max_depth` (use an iterative version or raise the recursion limit for the sorted one: why?).

---

[← Recursion](./recursion) · [Road map](./) · Next stop: [Heaps & Top-K →](./heaps)
