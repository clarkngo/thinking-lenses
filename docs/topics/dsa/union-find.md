---
title: Union-Find
summary: Keep track of groups as connections arrive. Every group is a tree pointing at one root; "same root?" answers "connected?" in nearly constant time.
order: 404
stage: 4
lenses: [emergence, first-principles, pattern-recognition]

checkpoints:
  pre1:
    kind: pretest
    q: "100,000 connections arrive one at a time. After each, you must answer 'are X and Y connected now?'. Is re-running BFS after every connection fast enough?"
    options: ["Yes, BFS is O(V + E)", "No: 100,000 BFS runs over a growing graph is billions of steps"]
    answer: 1
    explain: "Each BFS is O(V + E), and you'd run it 100,000 times: around 10¹⁰ steps. Union-find answers each question in nearly constant time."
  pre2:
    kind: pretest
    q: "Two groups of 1,000 people merge. What is the cheapest way to record that?"
    options: ["Relabel every member of one group", "Make one group's leader report to the other group's leader"]
    answer: 1
    explain: "One pointer change. Members still find their group by following leaders upward. That's the whole idea of union-find."
  pre3:
    kind: pretest
    q: "Can union-find handle a connection being removed?"
    options: ["Yes, just undo the union", "No, not efficiently"]
    answer: 1
    explain: "No. Merging throws away which edge joined the groups, so a split can't be undone cheaply. If edges get deleted, think of another tool (or process the events in reverse)."
  reflect:
    q: "In the game, how could you tell an edge was 'already connected'?"
    options:
      - "Its two ends were next to each other on the screen"
      - "Its two ends were already the same colour: the same group, with the same root"
      - "It was the last edge"
    answer: 1
    explain: "Same group = same root. Adding an edge inside a group closes a loop; it doesn't connect anything new."
  height:
    kind: predict
    q: "With union by size (always attach the smaller tree under the larger), how tall can a tree of 1,000,000 elements get?"
    accept: ["20", "19"]
    explain: "About 20 = log₂ 1,000,000. An element gets one level deeper only when its group at least doubles in size, and a group can double only 20 times before passing a million."
  chain:
    kind: predict
    q: "No balancing: union(1, 2), union(2, 3), … always hangs the old root under the new element. After 100,000 elements, how many steps does find(1) take?"
    accept: ["100000", "99999", "100k"]
    explain: "About 100,000: the tree is a single chain. That is why union by size matters: it caps the height at 17 here."
  compress:
    q: "What does path compression do during find(x)?"
    options:
      - "Deletes nodes that are no longer needed"
      - "Points the nodes it walks past closer to the root, so the next find on them is shorter"
      - "Sorts each group"
    answer: 1
    explain: "Finds after that are nearly one step. With both tricks the cost per operation is at most about 4 for any input size you will ever meet (the inverse Ackermann function α(n))."
  d1:
    kind: drill
    q: "Connections stream in. After each one, report how many separate groups there are."
    options: ["Union-find", "BFS/DFS", "Either works", "Neither"]
    answer: 0
    explain: "Incremental connectivity: union-find. Keep a counter and decrement it every time union actually merges."
  d2:
    kind: drill
    q: "Fewest introductions needed to reach a person in a social network."
    options: ["Union-find", "BFS/DFS", "Either works", "Neither"]
    answer: 1
    explain: "Fewest steps: BFS. Union-find knows *whether* two people are connected, not *how far* apart they are."
  d3:
    kind: drill
    q: "A tree got one extra edge, creating a cycle. Find that edge."
    options: ["Union-find", "BFS/DFS", "Either works", "Neither"]
    answer: 0
    explain: "Add edges in order; the first one whose ends already share a root is the extra one (LeetCode 684)."
  d4:
    kind: drill
    q: "Count the islands in a fixed grid that never changes."
    options: ["Union-find", "BFS/DFS", "Either works", "Neither"]
    answer: 2
    explain: "Static graph: a traversal is simplest, but union-find works too. Union-find shines when connections arrive over time (LeetCode 305: islands appearing one at a time)."
  d5:
    kind: drill
    q: "Users can friend and unfriend. Keep 'are A and B connected?' always up to date."
    options: ["Union-find", "BFS/DFS", "Either works", "Neither"]
    answer: 3
    explain: "Union-find can't split groups, and re-running BFS each time is too slow at scale. Fully dynamic connectivity needs heavier structures; in interviews, say so and discuss trade-offs."

template: |
  class DSU:
      def __init__(self, n):
          self.parent = [[list(range(n))]]
          self.size = [1] * n
          self.groups = n

      def find(self, x):
          while [[self.parent[x] != x]]:
              self.parent[x] = self.parent[self.parent[x]]   # compress
              x = self.parent[x]
          return x

      def union(self, a, b):
          ra, rb = self.find(a), self.find(b)
          if ra == rb:
              return [[False]]                 # already connected
          if self.size[ra] < self.size[rb]:
              ra, rb = rb, ra
          self.parent[rb] = [[ra]]              # small under big
          self.size[ra] += self.size[rb]
          self.groups [[-= 1]]
          return True

recall:
  - "Union-find (disjoint set union) tracks groups as connections arrive; each group is a tree whose root names the group."
  - "find(x) follows parent pointers up to the root; two elements are connected exactly when they have the same root."
  - "union(a, b) points one root at the other; if the roots are already equal, the edge closes a cycle."
  - "Union by size: hang the smaller tree under the larger, which caps the height at log₂ n (20 for a million)."
  - "Path compression points nodes closer to the root during find; with both tricks each operation is nearly O(1)."
  - "Keep a group counter: start at n, subtract 1 for every union that actually merges."
  - "Union-find can't remove connections, and it says whether two nodes are connected, not how far apart."
  - "Kruskal's minimum spanning tree: sort edges by cost and keep each edge whose union succeeds."

cards:
  - q: "What problem does union-find solve, and what can't it do?"
    a: "Tracks which elements are connected as connections are added: 'connected?' and 'how many groups?' in nearly O(1).\nIt can't remove connections, and it doesn't know distances."
  - q: "Write find with path compression (iterative)."
    a: "def find(self, x):\n    while self.parent[x] != x:\n        self.parent[x] = self.parent[self.parent[x]]\n        x = self.parent[x]\n    return x"
  - q: "Write union by size, returning whether it merged."
    a: "def union(self, a, b):\n    ra, rb = self.find(a), self.find(b)\n    if ra == rb:\n        return False\n    if self.size[ra] < self.size[rb]:\n        ra, rb = rb, ra\n    self.parent[rb] = ra\n    self.size[ra] += self.size[rb]\n    return True"
  - q: "Why does union by size keep trees shallow? How tall for a million elements?"
    a: "A node gets one level deeper only when its group at least doubles. So height ≤ log₂ n: about 20 for 1,000,000."
  - q: "How do you detect a cycle in an undirected graph with union-find?"
    a: "Add edges one by one. If union(a, b) finds a and b already share a root, that edge closes a cycle."
  - q: "How do you count connected components with union-find?"
    a: "Start groups = n. Each union that actually merges does groups -= 1. At the end, groups is the answer."
  - q: "Union-find or BFS? Give the deciding question."
    a: "Do connections arrive over time while you answer 'connected?' along the way → union-find.\nNeed distances or fewest steps → BFS. Fixed graph, just count groups → either."
  - q: "Kruskal's algorithm in two lines."
    a: "Sort edges by cost. Keep an edge exactly when union(a, b) merges two groups; stop at n − 1 edges."

practice:
  - lc: 1971
    title: Find if Path Exists in Graph
    slug: find-if-path-exists-in-graph
    level: Easy
    hint: "Union every edge, then ask whether source and destination share a root. (BFS works too: try both.)"
    sketch: |
      dsu = DSU(n)                      # the class from 3b
      for a, b in edges:
          dsu.union(a, b)
      return dsu.find(source) == dsu.find(destination)
  - lc: 547
    title: Number of Provinces
    slug: number-of-provinces
    level: Medium
    hint: "isConnected is an adjacency matrix. Union every connected pair (only i < j is needed) and return the group counter."
    sketch: |
      n = len(isConnected)
      dsu = DSU(n)
      for i in range(n):
          for j in range(i + 1, n):
              if isConnected[i][j]:
                  dsu.union(i, j)
      return dsu.groups
  - lc: 684
    title: Redundant Connection
    slug: redundant-connection
    level: Medium
    hint: "Add the edges in order. The first edge whose two ends are already connected is the answer. Nodes are numbered from 1."
    sketch: |
      dsu = DSU(len(edges) + 1)
      for a, b in edges:
          if not dsu.union(a, b):
              return [a, b]
  - lc: 1319
    title: Number of Operations to Make Network Connected
    slug: number-of-operations-to-make-network-connected
    level: Medium
    hint: "Connecting n computers needs at least n − 1 cables. If you have enough, each extra group needs exactly one moved cable: answer = groups − 1."
    sketch: |
      if len(connections) < n - 1:
          return -1
      dsu = DSU(n)
      for a, b in connections:
          dsu.union(a, b)
      return dsu.groups - 1
  - lc: 721
    title: Accounts Merge
    slug: accounts-merge
    level: Medium
    hint: "Nodes are accounts. Two accounts are connected when they share an email: remember the first account that owned each email and union with it. Then collect emails by root."
    sketch: |
      dsu = DSU(len(accounts))
      owner = {}
      for i, acc in enumerate(accounts):
          for email in acc[1:]:
              if email in owner:
                  dsu.union(i, owner[email])
              else:
                  owner[email] = i
      by_root = defaultdict(list)
      for email, i in owner.items():
          by_root[dsu.find(i)].append(email)
      return [[accounts[r][0]] + sorted(emails) for r, emails in by_root.items()]
  - lc: 1579
    title: Remove Max Number of Edges to Keep Graph Fully Traversable
    slug: remove-max-number-of-edges-to-keep-graph-fully-traversable
    level: Hard
    hint: "Two DSUs, one for Alice and one for Bob. Add shared (type 3) edges first, because one of them serves both. Count the edges you actually use; the rest can be removed. Both must end with 1 group."
    sketch: |
      alice, bob = DSU(n + 1), DSU(n + 1)
      used = 0
      for t, a, b in sorted(edges, key=lambda e: -e[0]):   # type 3 first
          if t == 3:
              merged_a = alice.union(a, b)
              merged_b = bob.union(a, b)
              used += merged_a or merged_b
          elif t == 1:
              used += alice.union(a, b)
          else:
              used += bob.union(a, b)
      if alice.groups != 2 or bob.groups != 2:      # node 0 is unused, so 2 = all joined
          return -1
      return len(edges) - used

graphs:
  merge:
    mode: unionfind
    nodes: { A: [10, 10], B: [36, 10], C: [36, 44], D: [10, 44], E: [62, 10], F: [90, 10], G: [90, 44], H: [62, 44] }
    edges: [[A, B], [C, D], [B, C], [A, D], [E, F], [G, H], [F, G], [E, H], [B, D]]
    done: "Nine edges, but only six did anything. The three that joined already-connected nodes closed loops. Notice you never needed to know the path between two nodes, only which group each was in. That is all union-find stores."
---

# Union-Find

<span class="lens-tag">emergence</span><span class="lens-tag">first-principles</span><span class="lens-tag">pattern-recognition</span>

*Stage 4 · Graphs · stop 4 of 4*

::: tip How this page works (about 25 minutes)
You will **guess** first, **merge groups by hand** before you see the structure, **fill in** the code, and finish by **writing down everything you remember**. Then 8 cards go into your review deck, and six LeetCode problems follow.
:::

## 0. Pretest

Answer before reading anything. Guessing wrong is fine: it makes the right answer stick harder when you meet it.

<Checkpoint id="pre1" />
<Checkpoint id="pre2" />
<Checkpoint id="pre3" />

## 1. Play: joins or loops?

Eight servers start unconnected, each in its own group (its own colour). Cables arrive one at a time.

<GraphPlay id="merge" />

## 2. Reflect

<Checkpoint id="reflect" />

## 3. Look through the lenses

### 3a. Emergence: big groups appear suddenly

Each union is a purely local event: two groups become one. Yet the global picture changes in a way no single union hints at. Connect 1,000 people with **random** friendships and watch the largest group (median of 300 simulated runs, using the code below):

```
random friendships:   250   400   500   600   700   1,000
largest group:         10    28    77   298   507     797
```

For a long time, nothing: tiny clusters. Then between 400 and 700 friendships, a **giant group** appears and swallows half the network. No friendship caused it. It emerges once there are enough connections, about one for every two people. Epidemics, power-grid failures and viral content all have this tipping point.

Union-find is how you'd measure it: process connections as they arrive, and after each one you know the group sizes, without ever re-scanning the network.

### 3b. First principles: a group is a tree, its root is its name

Every element stores one thing: a `parent`. Follow parents up and you reach the **root**, which names the group.

```
 groups {A B C D} and {E F}:

     A        E           find(D): D → B → A   root A
    / \       |           find(F): F → E       root E
   B   C      F           different roots → not connected
   |
   D          union(D, F): point E at A  →  one group
```

- **find(x)**: walk up to the root.
- **union(a, b)**: find both roots; if they differ, point one at the other.
- **connected?**: same root.

Done naively, trees can become long chains:

<Checkpoint id="chain" />

Two small rules fix it. **Union by size:** hang the smaller tree under the larger one. **Path compression:** while walking up in find, point nodes closer to the root.

<Checkpoint id="height" />
<Checkpoint id="compress" />

```python
class DSU:
    def __init__(self, n):
        self.parent = list(range(n))   # everyone is their own root
        self.size = [1] * n
        self.groups = n

    def find(self, x):
        while self.parent[x] != x:
            self.parent[x] = self.parent[self.parent[x]]   # path compression
            x = self.parent[x]
        return x

    def union(self, a, b):
        ra, rb = self.find(a), self.find(b)
        if ra == rb:
            return False               # already connected: this edge closes a cycle
        if self.size[ra] < self.size[rb]:
            ra, rb = rb, ra
        self.parent[rb] = ra           # small under big
        self.size[ra] += self.size[rb]
        self.groups -= 1
        return True
```

Now write it yourself. Scroll the code above out of view first.

<FillTemplate />

### 3c. Pattern recognition: union-find or traversal?

Both answer "connected?". They differ in **when the edges arrive** and **what you need to know**:

| situation | tool |
|---|---|
| fixed graph, count groups | either (traversal is simpler) |
| edges arrive over time, questions in between | **union-find** |
| "which edge created the loop?" | **union-find** (`union` returns False) |
| fewest steps, or the actual path | BFS |
| edges get deleted | neither, as is |

The same structure also builds a **minimum spanning tree** (Kruskal's algorithm): sort all edges by cost, and keep each edge whose `union` succeeds. LeetCode 1584 is a good next problem for it.

## 4. Memory hooks

::: info The story
**Company mergers.** When two companies merge, one CEO starts reporting to the other. To know which company you're in, follow your boss's boss upward until you reach someone with no boss.
:::

::: info The picture
A **forest of trees with arrows pointing up**. Each root is the name of a group.
:::

::: info The rhyme
**Find the boss; small joins big. Same boss? It's a loop.**
:::

::: info The numbers
Union by size: height ≤ **log₂ n** (20 for a million). With compression: about **4** steps, practically constant. 1,000 random people: a giant group around **600–700** friendships.
:::

## 5. Spot it: which tool?

<Checkpoint id="d1" />
<Checkpoint id="d2" />
<Checkpoint id="d3" />
<Checkpoint id="d4" />
<Checkpoint id="d5" />

**Use union-find when:** connections arrive over time; "number of groups after each…"; "redundant / extra edge"; "merge accounts / sets that share something"; Kruskal's MST.

**Not when:** you need distances or paths, or connections can be removed.

## 6. Concept in one sentence

> **Union-find keeps every group as a tree pointing at one root, so "connected?" is "same root?" and merging is one pointer change, nearly O(1) each with union by size and path compression.**

## 7. Free recall

Write everything you remember about union-find, then compare with the key points.

<FreeRecall />

## 8. Lock it in

<ReviewDeck />

## 9. Practice on LeetCode

1. **Before you code, write:** what are the elements, what makes two of them join, and what is the question you ask at the end (connected? how many groups? which edge?).
2. **25 minutes without help.** Then log the attempt honestly. Type the DSU class from memory each time: it is short enough to memorise.
3. Problems you couldn't solve alone come back on the [Review](/review) page in 3 days.

<PracticeSet />

::: tip Python toolkit
`list(range(n))` makes everyone their own parent. `True`/`False` count as 1/0, so `used += dsu.union(a, b)` counts successful merges. If elements are strings (emails, names), map them to integers with a dict first, or use `dict.setdefault(x, x)` as the parent table.
:::

## Experiment (≤ 24 hours)

1. Use the DSU above on 1,000 elements. Add random edges (`random.randrange(1000)` twice) until `groups == 1`.
2. **Write your prediction first:** how many random edges until everyone is in one group? 1,000? 2,000? 5,000? Also predict the largest group's size after 500 edges.
3. Run it 20 times and take the median. Then try 10,000 elements: by how much did the number of edges grow?

## Stage 4 complete

That is the end of **Graphs**. Do the Stage 4 mastery check on the [road map](./#stage-4) before moving on.

---

[← Shortest Paths](./shortest-paths) · [Road map](./) · Next stage: [Greedy →](./greedy)
