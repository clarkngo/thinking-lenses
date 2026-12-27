---
title: Graph Traversal
summary: BFS and DFS visit everything reachable, each node once, in O(V + E). A queue goes wide and finds fewest steps; a stack goes deep.
order: 401
stage: 4
lenses: [pattern-recognition, framing-the-problem, first-principles]

checkpoints:
  pre1:
    kind: pretest
    q: "A map is a grid of '1' (land) and '0' (water). Count the islands. Which family of algorithm is this?"
    options: ["Sorting", "Two pointers", "Graph traversal", "Binary search"]
    answer: 2
    explain: "Each land cell is a node, and touching land cells are joined by an edge. One island = one connected group. Count the groups by traversing."
  pre2:
    kind: pretest
    q: "In a maze where every move costs the same, you want the fewest moves from start to exit. BFS or DFS?"
    options: ["BFS", "DFS", "Either gives the fewest moves"]
    answer: 0
    explain: "BFS. It explores everything 1 move away, then 2, then 3, so the first time it reaches the exit is by the fewest moves. DFS can wander down a long corridor first."
  pre3:
    kind: pretest
    q: "A graph has V nodes and E edges. A traversal visits every node once. What is its time?"
    options: ["O(V)", "O(V + E)", "O(V × E)", "O(V²)"]
    answer: 1
    explain: "O(V + E): each node is visited once, and each edge is looked at once from each end. Section 3c shows why."
  reflect:
    q: "In the BFS game, why did the step counts come out as the shortest possible?"
    options:
      - "Because BFS picks the alphabetically first neighbour"
      - "Because BFS finishes every node at distance d before it touches any node at distance d + 1"
      - "Because the graph had no cycles"
    answer: 1
    explain: "Layer by layer. When a node is first reached, every shorter route has already been explored, so the first route found is a shortest one."
  mark:
    q: "In BFS, why mark a node as seen when you add it to the queue, not when you take it out?"
    options:
      - "It doesn't matter, both give the same work"
      - "Otherwise the same node can be added to the queue many times, once per neighbour that finds it"
      - "Python's deque requires it"
    answer: 1
    explain: "If D has 4 visited neighbours, marking late lets all 4 queue D. On a dense graph the queue can grow to O(E) duplicates. Mark it when you queue it."
  deep:
    kind: predict
    q: "A 300 × 300 grid is all land. Recursive DFS starts in a corner. In the worst case, how deep can the recursion go? (Python's default limit is 1,000.)"
    accept: ["90000", "90,000", "90k"]
    explain: "90,000: one call per cell, if DFS snakes through every cell before backing up. That is 90 times past the default limit: RecursionError. Use an explicit stack (or BFS) on big grids."
  nodes:
    kind: predict
    q: "A lock has 4 wheels, each 0–9. One move turns one wheel up or down by one. How many nodes does this graph have?"
    accept: ["10000", "10,000", "10k"]
    explain: "10⁴ = 10,000 codes. Each has 8 neighbours (4 wheels × 2 directions). BFS over 10,000 nodes is instant."
  cost:
    q: "BFS on a 1,000 × 1,000 grid with 4-way moves. Roughly how much work?"
    options: ["About 5 million steps", "About 1 trillion steps", "About 20 billion steps"]
    answer: 0
    explain: "V = 1,000,000 cells and about 4 neighbour checks each: roughly 5 million steps in total, a few seconds in Python. Each cell is handled once, never once per path."
  d1:
    kind: drill
    q: "Fewest knight moves from one square of a chessboard to another."
    options: ["BFS", "DFS", "Either works", "Neither"]
    answer: 0
    explain: "Fewest moves, every move costs 1: BFS. Nodes are squares, edges are knight moves."
  d2:
    kind: drill
    q: "Count the friend groups in a social network (friends of friends are the same group)."
    options: ["BFS", "DFS", "Either works", "Neither"]
    answer: 2
    explain: "You only need to visit everything reachable, not the shortest route. Either works; union-find also works (stop 4)."
  d3:
    kind: drill
    q: "Cheapest flight route where every flight has a different price."
    options: ["BFS", "DFS", "Either works", "Neither"]
    answer: 3
    explain: "Edges have different weights, so fewest flights is not cheapest. That is Dijkstra, stop 3."
  d4:
    kind: drill
    q: "List every possible path from node 0 to node n−1 in a graph with no cycles."
    options: ["BFS", "DFS", "Either works", "Neither"]
    answer: 1
    explain: "Every path, not the shortest one: go deep, record the path, back up and try the next branch. DFS with backtracking."
  d5:
    kind: drill
    q: "Rotten oranges spread to fresh neighbours every minute. How many minutes until all are rotten?"
    options: ["BFS", "DFS", "Either works", "Neither"]
    answer: 0
    explain: "Minutes = layers. Put every rotten orange in the queue at minute 0 (multi-source BFS) and count layers."

template: |
  from collections import deque

  def bfs(start, neighbors):
      dist = {start: 0}
      q = [[deque([start])]]
      while q:
          u = q.[[popleft()]]
          for v in neighbors(u):
              if v not in [[dist]]:
                  dist[v] = [[dist[u] + 1]]
                  q.[[append(v)]]
      return dist

recall:
  - "A graph is nodes plus edges; many problems hide one (grid cells, words, lock codes, accounts)."
  - "BFS uses a queue and explores in layers, so it finds the fewest steps when every edge costs the same."
  - "DFS uses a stack (or recursion) and goes as deep as possible before backing up."
  - "Mark a node as seen when you add it to the queue, not when you take it out."
  - "Both visit each node once and each edge once from each end: O(V + E)."
  - "Count connected components by starting a new traversal from every node not seen yet."
  - "Recursive DFS can hit Python's recursion limit of 1,000 on big grids; use an explicit stack or BFS."
  - "Multi-source BFS: put every starting node in the queue at distance 0."

cards:
  - q: "BFS vs DFS: what is the one difference in the code, and what does it change?"
    a: "BFS takes from the front of a queue (popleft); DFS from the top of a stack (pop, or recursion).\nQueue goes wide (layers, fewest steps). Stack goes deep."
  - q: "Write BFS that returns the distance in steps to every reachable node."
    a: "from collections import deque\n\ndef bfs(start, neighbors):\n    dist = {start: 0}\n    q = deque([start])\n    while q:\n        u = q.popleft()\n        for v in neighbors(u):\n            if v not in dist:\n                dist[v] = dist[u] + 1\n                q.append(v)\n    return dist"
  - q: "When must you use BFS instead of DFS?"
    a: "When you need the fewest steps and every step costs the same (unweighted shortest path, minutes to spread, fewest moves)."
  - q: "Why mark a node as seen when you queue it, not when you pop it?"
    a: "Otherwise every neighbour that finds it queues it again: duplicates, up to O(E) of them.\nRhyme: mark it when you queue it."
  - q: "Time of BFS/DFS on V nodes and E edges, and why?"
    a: "O(V + E). Each node is queued once; each edge is checked once from each end."
  - q: "How do you count islands, or any connected components?"
    a: "Loop over every node. If it is not seen yet, count += 1 and traverse from it, marking everything it reaches. The number of starts is the number of components."
  - q: "Why can recursive DFS crash in Python, and what do you do instead?"
    a: "Python's recursion limit is 1,000 frames; a 300×300 grid can need 90,000. Use an explicit stack (list + pop) or BFS."
  - q: "What is multi-source BFS, and when do you use it?"
    a: "Start the queue with every source at distance 0, then run normal BFS. Use it for 'distance to the nearest X' or things spreading from many places at once (rotting oranges)."

practice:
  - lc: 733
    title: Flood Fill
    slug: flood-fill
    level: Easy
    hint: "Nodes are pixels; an edge joins two neighbouring pixels that both have the starting colour. Traverse from (sr, sc) and recolour as you go. Watch out when the new colour equals the old one."
    sketch: |
      start = image[sr][sc]
      if start == color:
          return image
      stack = [(sr, sc)]
      image[sr][sc] = color
      while stack:
          r, c = stack.pop()
          for nr, nc in ((r+1, c), (r-1, c), (r, c+1), (r, c-1)):
              if 0 <= nr < len(image) and 0 <= nc < len(image[0]) and image[nr][nc] == start:
                  image[nr][nc] = color
                  stack.append((nr, nc))
      return image
  - lc: 200
    title: Number of Islands
    slug: number-of-islands
    level: Medium
    hint: "Loop over every cell. Each '1' you haven't seen starts a new island: count it, then traverse and mark all land it touches."
    sketch: |
      R, C = len(grid), len(grid[0])
      count = 0
      for r in range(R):
          for c in range(C):
              if grid[r][c] == "1":
                  count += 1
                  grid[r][c] = "0"              # mark when you push
                  stack = [(r, c)]
                  while stack:
                      i, j = stack.pop()
                      for ni, nj in ((i+1, j), (i-1, j), (i, j+1), (i, j-1)):
                          if 0 <= ni < R and 0 <= nj < C and grid[ni][nj] == "1":
                              grid[ni][nj] = "0"
                              stack.append((ni, nj))
      return count
  - lc: 994
    title: Rotting Oranges
    slug: rotting-oranges
    level: Medium
    hint: "Minutes are BFS layers. Put every rotten orange in the queue at minute 0. If a fresh orange is never reached, return -1."
    sketch: |
      R, C = len(grid), len(grid[0])
      q = deque((r, c) for r in range(R) for c in range(C) if grid[r][c] == 2)
      fresh = sum(row.count(1) for row in grid)
      minutes = 0
      while q and fresh:
          minutes += 1
          for _ in range(len(q)):               # one whole layer per minute
              r, c = q.popleft()
              for nr, nc in ((r+1, c), (r-1, c), (r, c+1), (r, c-1)):
                  if 0 <= nr < R and 0 <= nc < C and grid[nr][nc] == 1:
                      grid[nr][nc] = 2
                      fresh -= 1
                      q.append((nr, nc))
      return minutes if fresh == 0 else -1
  - lc: 1091
    title: Shortest Path in Binary Matrix
    slug: shortest-path-in-binary-matrix
    level: Medium
    hint: "Fewest cells from top-left to bottom-right, all moves cost 1: BFS. Moves go in 8 directions. The answer counts cells, so the start is 1."
    sketch: |
      n = len(grid)
      if grid[0][0] or grid[n-1][n-1]:
          return -1
      dist = {(0, 0): 1}
      q = deque([(0, 0)])
      while q:
          r, c = q.popleft()
          if (r, c) == (n-1, n-1):
              return dist[(r, c)]
          for dr in (-1, 0, 1):
              for dc in (-1, 0, 1):
                  nr, nc = r + dr, c + dc
                  if 0 <= nr < n and 0 <= nc < n and grid[nr][nc] == 0 and (nr, nc) not in dist:
                      dist[(nr, nc)] = dist[(r, c)] + 1
                      q.append((nr, nc))
      return -1
  - lc: 133
    title: Clone Graph
    slug: clone-graph
    level: Medium
    hint: "Traverse the original graph. Keep a dict from each original node to its copy; the dict doubles as your 'seen' set."
    sketch: |
      if not node:
          return None
      copy = {node: Node(node.val)}
      stack = [node]
      while stack:
          u = stack.pop()
          for v in u.neighbors:
              if v not in copy:
                  copy[v] = Node(v.val)
                  stack.append(v)
              copy[u].neighbors.append(copy[v])
      return copy[node]
  - lc: 127
    title: Word Ladder
    slug: word-ladder
    level: Hard
    hint: "Nodes are words; an edge joins words that differ by one letter. Fewest transformations, each costs 1: BFS. Generate neighbours by changing each position to a–z and checking a set."
    sketch: |
      words = set(wordList)
      if endWord not in words:
          return 0
      q = deque([(beginWord, 1)])
      words.discard(beginWord)
      while q:
          w, steps = q.popleft()
          if w == endWord:
              return steps
          for i in range(len(w)):
              for ch in "abcdefghijklmnopqrstuvwxyz":
                  nxt = w[:i] + ch + w[i+1:]
                  if nxt in words:
                      words.remove(nxt)         # mark when you queue it
                      q.append((nxt, steps + 1))
      return 0

graphs:
  wide:
    mode: bfs
    start: A
    nodes: { A: [10, 12], B: [38, 8], C: [14, 40], D: [40, 36], E: [66, 14], F: [64, 46], G: [90, 30], H: [30, 62], I: [58, 64] }
    edges: [[A, B], [A, C], [B, D], [C, D], [B, E], [D, F], [E, G], [F, G], [H, I]]
    done: "Look at the numbers: everything 1 step away, then 2, then 3. That is why BFS gives the fewest steps. H and I form their own island: to count components, start a new search from every node not seen yet."
  deep:
    mode: dfs
    start: A
    nodes: { A: [10, 12], B: [38, 8], C: [14, 40], D: [40, 36], E: [66, 14], F: [64, 46], G: [90, 30] }
    edges: [[A, B], [A, C], [B, D], [C, D], [B, E], [D, F], [E, G], [F, G]]
    done: "DFS followed one path as far as it could before backing up. Did you reach E by a long way round, even though it is only 2 steps from A? DFS finds every reachable node, but not by the shortest route."
---

# Graph Traversal

<span class="lens-tag">pattern-recognition</span><span class="lens-tag">framing-the-problem</span><span class="lens-tag">first-principles</span>

*Stage 4 · Graphs · stop 1 of 4*

::: tip How this page works (about 30 minutes)
You will **guess** before you read, **play** BFS and DFS by hand before you see the code, **fill in** the code instead of copying it, and finish by **writing down everything you remember**. Then 8 cards go into your review deck, and six LeetCode problems turn recognizing the pattern into solving with it.

DFS uses recursion: if that's still shaky, do [Recursion](./recursion) first.
:::

## 0. Pretest

Answer before reading anything. Guessing wrong is fine: it makes the right answer stick harder when you meet it.

<Checkpoint id="pre1" />
<Checkpoint id="pre2" />
<Checkpoint id="pre3" />

## 1. Play: be the algorithm

A **graph** is just things (nodes) and connections between them (edges). A **traversal** visits every node it can reach from a start, each one once. There are two ways to choose which node to visit next.

**Round 1: BFS (breadth-first).** Start at A. Before going anywhere 2 steps away, visit everything 1 step away. Tap the nodes in order.

<GraphPlay id="wide" />

**Round 2: DFS (depth-first).** Start at A. Always step to an unvisited neighbour of the node you are on. Only when it has none, back up.

<GraphPlay id="deep" />

## 2. Reflect

<Checkpoint id="reflect" />

## 3. Look through the lenses

### 3a. Pattern recognition: a queue goes wide, a stack goes deep

BFS and DFS are the same loop. The only difference is which end of the waiting list you take the next node from:

```
waiting list:  [ B  C  D  E ]
                 ↑           ↑
       BFS takes this     DFS takes this
       (oldest: queue)    (newest: stack)
```

Taking the oldest means you finish a layer before starting the next: **ripples in a pond**. Taking the newest means you keep following the latest lead: **a maze explorer unwinding a thread**, backing up only at dead ends.

```python
from collections import deque

def bfs(start, neighbors):
    dist = {start: 0}
    q = deque([start])
    while q:
        u = q.popleft()                 # oldest first → layers
        for v in neighbors(u):
            if v not in dist:           # mark when you QUEUE it
                dist[v] = dist[u] + 1
                q.append(v)
    return dist
```

<Checkpoint id="mark" />

DFS is the same loop with `q.pop()` (newest first), or written with recursion: a function that visits a node and then calls itself on each unvisited neighbour. The recursion *is* the stack: Python remembers where each call left off and backs up when a call returns.

```python
def dfs(u, neighbors, seen):
    seen.add(u)
    for v in neighbors(u):
        if v not in seen:
            dfs(v, neighbors, seen)     # go deeper; return = back up
```

Recursion is short to write, but Python allows only 1,000 nested calls by default.

<Checkpoint id="deep" />

Now write BFS yourself. Scroll the code above out of view first.

<FillTemplate />

### 3b. Framing the problem: find the nodes and the edges

Most graph problems never say "graph". Before choosing BFS or DFS, answer two questions: **what is a node?** and **what makes two nodes neighbours?**

| Problem says | Node | Edge |
|---|---|---|
| grid of land and water | a cell `(r, c)` | up/down/left/right, both land |
| change one letter at a time | a word | the words differ in exactly one letter |
| 4-wheel combination lock | a code like `"0000"` | turn one wheel by one |
| merge accounts sharing an email | an account | they share an email |
| course prerequisites | a course | "take A before B" (directed) |

For grids, the neighbours function is always the same few lines:

```python
def neighbors(cell):
    r, c = cell
    for nr, nc in ((r+1, c), (r-1, c), (r, c+1), (r, c-1)):
        if 0 <= nr < R and 0 <= nc < C and grid[nr][nc] == "1":
            yield nr, nc
```

<Checkpoint id="nodes" />

Once the graph is named, "count the islands" becomes **count the connected components**: loop over every node, and each node you haven't seen yet starts a new traversal. The number of starts is the answer.

### 3c. First principles: why it costs O(V + E)

Count the work instead of guessing it. Every node is added to the queue **once** (the `seen` check guarantees it). When a node is taken out, the loop looks at each of its edges. So every edge is looked at once from each end:

```
work = (each node once) + (each edge twice) = O(V + E)
```

No path is ever explored twice, which is why a traversal is fast even when the number of *paths* is astronomical.

<Checkpoint id="cost" />

## 4. Memory hooks

Four hooks to hang this on. When you try to remember traversal, start from any one of them.

::: info The story
**Ripples in a pond** spread one ring at a time: BFS. **A maze explorer with a ball of thread** goes deep and backs up at dead ends: DFS.
:::

::: info The picture
A coffee-shop **queue** serves the oldest first → wide. A **stack** of plates gives you the newest first → deep.
:::

::: info The rhyme
**Queue goes wide, stack goes deep.** And: **mark it when you queue it.**
:::

::: info The numbers
**O(V + E).** Recursion limit **1,000**. A 1,000 × 1,000 grid ≈ **5 million** steps: fine.
:::

## 5. Spot it: which tool?

Recognising which traversal to use is the skill that matters most in interviews. These are mixed on purpose.

<Checkpoint id="d1" />
<Checkpoint id="d2" />
<Checkpoint id="d3" />
<Checkpoint id="d4" />
<Checkpoint id="d5" />

**Use BFS when:** fewest steps, fewest moves, minutes to spread, nearest X, and every step costs the same.

**Use DFS when:** visit or count everything, every path, connected or not; and for backtracking.

**Neither when:** edges have different costs (that's Dijkstra, stop 3).

## 6. Concept in one sentence

> **A traversal visits everything reachable from a start, each node once, in O(V + E): a queue goes wide in layers and finds the fewest steps, a stack goes deep.**

## 7. Free recall

Writing down what you remember, without looking, strengthens memory more than reading the page again. Write everything you remember about BFS and DFS, then compare with the key points.

<FreeRecall />

## 8. Lock it in

Recall each card from memory before you reveal the answer. Your ratings decide when each card comes back: tomorrow, then 3 days, a week, 3 weeks, 2 months.

<ReviewDeck />

## 9. Practice on LeetCode

These six problems hide a traversal in different ways, from easy to hard. Work down the list, one or two a day.

1. **Before you code, write two lines:** what is a node, and what makes two nodes neighbours. Then say BFS or DFS, and why.
2. **Give yourself 25 minutes without help.** Struggling first is what builds the skill.
3. **Log every attempt honestly.** Problems you couldn't solve alone come back on the [Review](/review) page in 3 days.

<PracticeSet />

::: tip Python toolkit
`collections.deque` for queues (`list.pop(0)` is O(n): never use it as a queue). A `set` of tuples for seen grid cells, or overwrite the grid itself (`grid[r][c] = "0"`). `for _ in range(len(q))` processes exactly one BFS layer.
:::

## Experiment (≤ 24 hours)

1. Make a 300 × 300 grid of all `"1"`s and count its islands with the **recursive** DFS from section 3a.
2. **Write your prediction first:** does it print 1, or crash? If it crashes, after roughly how many nested calls?
3. Run it. Then switch to an explicit stack (`stack.pop()`) and run it again. Finally switch `pop()` to `popleft()` on a deque: what changes in the order cells are visited, and what stays the same?

---

[← Backtracking](./backtracking) · [Road map](./) · Next stop: [Topological Sort →](./topological-sort)
