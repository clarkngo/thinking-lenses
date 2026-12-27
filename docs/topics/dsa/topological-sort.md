---
title: Topological Sort
summary: Order tasks so every arrow points forward. Repeatedly take a task with nothing left before it; if you run out early, there is a cycle.
order: 402
stage: 4
lenses: [cause-effect, feedback-loops, framing-the-problem]

checkpoints:
  pre1:
    kind: pretest
    q: "You have 8 courses with prerequisites. Is there always an order that lets you take them all?"
    options: ["Yes, always", "Only if no chain of prerequisites loops back on itself", "Only if every course has at most one prerequisite"]
    answer: 1
    explain: "If A needs B, B needs C and C needs A, none of them can ever go first. Any other set of prerequisites has a valid order."
  pre2:
    kind: pretest
    q: "Shirt before tie, socks before shoes, nothing else is constrained. How many valid orders are there for putting on these 4 items?"
    options: ["Exactly 1", "2", "More than 2"]
    answer: 2
    explain: "6. The two pairs are independent, so they can interleave in many ways. A topological order is usually one of many; any of them is correct."
  pre3:
    kind: pretest
    q: "How fast can you find a valid order for V tasks with E 'before' rules?"
    options: ["O(V + E)", "O(V log V)", "O(V²)", "O(V!), you must try orders"]
    answer: 0
    explain: "O(V + E): it is a traversal. Each task is placed once and each rule is crossed off once."
  reflect:
    q: "In the game, which tasks were allowed to go next?"
    options:
      - "Any task next to one already done"
      - "Only tasks whose every prerequisite was already done (the number on them was 0)"
      - "Only the alphabetically first task"
    answer: 1
    explain: "A task can go once nothing is left before it. Doing a task crosses off its outgoing arrows, which can free the tasks after it."
  direction:
    q: "LeetCode 207 gives pairs [a, b] meaning 'to take course a you must first take b'. Which arrow do you add?"
    options: ["a → b", "b → a"]
    answer: 1
    explain: "Arrows point from cause to effect: from what must happen first to what it unlocks. b → a, and indegree[a] += 1. Reversing it still detects cycles but gives the order backwards."
  many:
    kind: predict
    q: "Arrows: A → C and B → C. How many valid orders are there?"
    accept: ["2", "two"]
    explain: "2: A B C and B A C. A and B both start with zero prerequisites, so either can go first."
  leftover:
    kind: predict
    q: "Kahn's algorithm on 6 courses returns an order of only 3. How many courses could never be taken?"
    accept: ["3", "three"]
    explain: "3. They sit on a cycle, or wait behind one, so their prerequisite count never reaches 0. A shorter order is the cycle alarm."
  gray:
    q: "In DFS-based cycle detection, you reach a node that is 'in progress' (still on the current path). What does that mean?"
    options: ["Nothing, skip it", "A cycle: you followed arrows back to a node you haven't finished", "The graph is disconnected"]
    answer: 1
    explain: "A node still on the current path can reach you, and you can reach it: that is a loop. A node already 'done' is safe to skip."
  d1:
    kind: drill
    q: "Compile 500 modules, where each must be compiled after the modules it imports."
    options: ["Topological sort", "Something else"]
    answer: 0
    explain: "'X must come before Y' over many items: topological sort. Build tools such as make do exactly this."
  d2:
    kind: drill
    q: "Find the fewest connecting flights between two airports."
    options: ["Topological sort", "Something else"]
    answer: 1
    explain: "Fewest hops, all equal cost: BFS (stop 1). Flight routes also have cycles, so there is no topological order."
  d3:
    kind: drill
    q: "After a cell changes in a spreadsheet, recompute every formula after all the cells it reads."
    options: ["Topological sort", "Something else"]
    answer: 0
    explain: "Formulas depend on cells: an ordering problem. And the spreadsheet's 'circular reference' error is the cycle check."
  d4:
    kind: drill
    q: "Process A waits for a lock held by B, B waits for C, and so on. Is the system deadlocked?"
    options: ["Topological sort", "Something else"]
    answer: 0
    explain: "Deadlock = a cycle in the 'waits for' graph. Run a topological sort; if it can't place every process, there is a cycle."
  d5:
    kind: drill
    q: "Group 10,000 users into friend circles."
    options: ["Topological sort", "Something else"]
    answer: 1
    explain: "Friendship has no direction and no 'before': it's connected components. Traversal or union-find (stop 4)."

template: |
  def topo_order(n, edges):             # (a, b): a must come before b
      graph = [[] for _ in range(n)]
      indeg = [0] * n
      for a, b in edges:
          graph[a].append(b)
          [[indeg[b] += 1]]
      q = deque(i for i in range(n) if [[indeg[i] == 0]])
      order = []
      while q:
          u = q.popleft()
          order.append(u)
          for v in graph[u]:
              indeg[v] -= 1
              if [[indeg[v] == 0]]:
                  q.append(v)
      return order if [[len(order) == n]] else []

recall:
  - "A topological order lists tasks so every 'must come before' arrow points forward."
  - "It exists only when the graph has no cycle (a DAG: directed acyclic graph)."
  - "Kahn's algorithm: count incoming arrows (indegree); queue every task with 0; take one, cross off its outgoing arrows, queue anything that drops to 0."
  - "If the order ends up shorter than n, the leftover tasks are on or behind a cycle."
  - "Arrows point from prerequisite to what it unlocks; reading [a, b] the wrong way round is the classic bug."
  - "There are usually many valid orders; any one of them is correct."
  - "It costs O(V + E), like any traversal."
  - "DFS alternative: a node reached again while still 'in progress' means a cycle; reversed finish order is a topological order."

cards:
  - q: "What is a topological order, and when does one exist?"
    a: "An order where every 'A before B' arrow points forward.\nIt exists exactly when the directed graph has no cycle (a DAG)."
  - q: "Kahn's algorithm in four steps."
    a: "1. Count incoming arrows (indegree) for every node.\n2. Queue every node with indegree 0.\n3. Pop one, append it to the order, decrement its neighbours' indegree.\n4. Queue any neighbour that drops to 0. Repeat."
  - q: "How does Kahn's algorithm detect a cycle?"
    a: "The order comes out shorter than n. Nodes on or behind a cycle never reach indegree 0."
  - q: "Write Kahn's algorithm for n nodes and edges (a, b) meaning a before b."
    a: "graph = [[] for _ in range(n)]\nindeg = [0] * n\nfor a, b in edges:\n    graph[a].append(b)\n    indeg[b] += 1\nq = deque(i for i in range(n) if indeg[i] == 0)\norder = []\nwhile q:\n    u = q.popleft()\n    order.append(u)\n    for v in graph[u]:\n        indeg[v] -= 1\n        if indeg[v] == 0:\n            q.append(v)\nreturn order if len(order) == n else []"
  - q: "Course Schedule gives [a, b]: 'to take a, first take b'. Which way does the arrow go?"
    a: "b → a (prerequisite → what it unlocks), so indegree[a] += 1."
  - q: "Name three real systems that run a topological sort."
    a: "Build tools (make, Bazel), package managers installing dependencies, spreadsheet recalculation, task schedulers like Airflow (its pipelines are DAGs)."
  - q: "DFS cycle detection in a directed graph: what are the three node states and which one signals a cycle?"
    a: "Unvisited, in progress (on the current path), done.\nReaching an in-progress node = cycle. Reaching a done node is fine."
  - q: "Time and space of a topological sort?"
    a: "O(V + E) time, O(V + E) space for the adjacency list and indegrees."

practice:
  - lc: 997
    title: Find the Town Judge
    slug: find-the-town-judge
    level: Easy
    hint: "Warm-up on in- and out-degrees. trust [a, b] is an arrow a → b. The judge has n − 1 arrows in and 0 out."
    sketch: |
      score = [0] * (n + 1)
      for a, b in trust:
          score[a] -= 1        # out
          score[b] += 1        # in
      for person in range(1, n + 1):
          if score[person] == n - 1:
              return person
      return -1
  - lc: 207
    title: Course Schedule
    slug: course-schedule
    level: Medium
    hint: "Can every course be taken? That's 'is there a topological order', i.e. no cycle. Arrow b → a for each [a, b]. Run Kahn's and check the count."
    sketch: |
      graph = [[] for _ in range(numCourses)]
      indeg = [0] * numCourses
      for a, b in prerequisites:
          graph[b].append(a)
          indeg[a] += 1
      q = deque(i for i in range(numCourses) if indeg[i] == 0)
      taken = 0
      while q:
          u = q.popleft()
          taken += 1
          for v in graph[u]:
              indeg[v] -= 1
              if indeg[v] == 0:
                  q.append(v)
      return taken == numCourses
  - lc: 210
    title: Course Schedule II
    slug: course-schedule-ii
    level: Medium
    hint: "Same as 207, but return the order itself, or [] if the order is shorter than numCourses."
    sketch: |
      # same graph and indegrees as 207, then:
      order = []
      while q:
          u = q.popleft()
          order.append(u)
          for v in graph[u]:
              indeg[v] -= 1
              if indeg[v] == 0:
                  q.append(v)
      return order if len(order) == numCourses else []
  - lc: 2115
    title: Find All Possible Recipes from Given Supplies
    slug: find-all-possible-recipes-from-given-supplies
    level: Medium
    hint: "Arrow from each ingredient to the recipe that needs it; a recipe's indegree is its number of ingredients. Start the queue with the supplies you have."
    sketch: |
      graph = defaultdict(list)
      indeg = {}
      for r, ings in zip(recipes, ingredients):
          indeg[r] = len(ings)
          for ing in ings:
              graph[ing].append(r)
      q = deque(supplies)
      made = []
      while q:
          u = q.popleft()
          for r in graph[u]:
              indeg[r] -= 1
              if indeg[r] == 0:
                  made.append(r)
                  q.append(r)
      return made
  - lc: 802
    title: Find Eventual Safe States
    slug: find-eventual-safe-states
    level: Medium
    hint: "A node is safe if every path from it ends at a terminal node (no outgoing edges). Reverse every arrow and run Kahn's from the terminal nodes: whatever gets placed is safe; nodes on or leading into cycles never are."
    sketch: |
      n = len(graph)
      rev = [[] for _ in range(n)]
      out = [len(graph[u]) for u in range(n)]
      for u in range(n):
          for v in graph[u]:
              rev[v].append(u)
      q = deque(u for u in range(n) if out[u] == 0)
      safe = [False] * n
      while q:
          v = q.popleft()
          safe[v] = True
          for u in rev[v]:
              out[u] -= 1
              if out[u] == 0:
                  q.append(u)
      return [u for u in range(n) if safe[u]]
  - lc: 329
    title: Longest Increasing Path in a Matrix
    slug: longest-increasing-path-in-a-matrix
    level: Hard
    hint: "Hidden DAG: an arrow from each cell to every bigger neighbour (strictly increasing, so no cycles). The longest path is the number of Kahn layers."
    sketch: |
      R, C = len(matrix), len(matrix[0])
      dirs = ((1, 0), (-1, 0), (0, 1), (0, -1))
      indeg = [[0] * C for _ in range(R)]
      for r in range(R):
          for c in range(C):
              for dr, dc in dirs:
                  nr, nc = r + dr, c + dc
                  if 0 <= nr < R and 0 <= nc < C and matrix[nr][nc] < matrix[r][c]:
                      indeg[r][c] += 1
      q = deque((r, c) for r in range(R) for c in range(C) if indeg[r][c] == 0)
      layers = 0
      while q:
          layers += 1
          for _ in range(len(q)):
              r, c = q.popleft()
              for dr, dc in dirs:
                  nr, nc = r + dr, c + dc
                  if 0 <= nr < R and 0 <= nc < C and matrix[nr][nc] > matrix[r][c]:
                      indeg[nr][nc] -= 1
                      if indeg[nr][nc] == 0:
                          q.append((nr, nc))
      return layers

graphs:
  build:
    mode: topo
    nodes: { A: [10, 12], B: [10, 50], C: [38, 12], D: [38, 50], E: [64, 24], F: [64, 60], G: [90, 42] }
    edges: [[A, C], [B, C], [B, D], [C, E], [D, E], [D, F], [E, G], [F, G]]
    intro: "Seven build steps. An arrow X → Y means X must finish before Y. Tap the steps in a valid order. The number on a step is how many prerequisites it still waits on."
    done: "Every step you could tap had a 0 on it. Doing a step crossed off its outgoing arrows and freed whatever was waiting only on it. That is Kahn's algorithm, and you just ran it."
  loop:
    mode: topo
    nodes: { A: [10, 30], B: [36, 10], C: [64, 10], D: [50, 46], E: [88, 46] }
    edges: [[A, B], [B, C], [C, D], [D, B], [D, E]]
    intro: "Same rules, different project. Tap the steps in a valid order."
---

# Topological Sort

<span class="lens-tag">cause-effect</span><span class="lens-tag">feedback-loops</span><span class="lens-tag">framing-the-problem</span>

*Stage 4 · Graphs · stop 2 of 4*

::: tip How this page works (about 25 minutes)
You will **guess** first, **schedule a build by hand** before you see the algorithm, **fill in** the code, and finish by **writing down everything you remember**. Then 8 cards go into your review deck, and six LeetCode problems follow.
:::

## 0. Pretest

Answer before reading anything. Guessing wrong is fine: it makes the right answer stick harder when you meet it.

<Checkpoint id="pre1" />
<Checkpoint id="pre2" />
<Checkpoint id="pre3" />

## 1. Play: schedule the build

<GraphPlay id="build" />

Now a second project. Try to finish it.

<GraphPlay id="loop" />

## 2. Reflect

<Checkpoint id="reflect" />

## 3. Look through the lenses

### 3a. Cause and effect: arrows point from "first" to "unlocks"

A **directed** graph has one-way edges. Here an arrow `X → Y` means *X must happen before Y*: X is a cause, Y an effect. A **topological order** lists every node so that all arrows point forward.

Getting the direction right is the classic bug, because problems phrase it both ways:

<Checkpoint id="direction" />

The order is rarely unique. Anything not connected by a chain of arrows can go in either order:

<Checkpoint id="many" />

### 3b. Framing the problem: peel off what has nothing before it

You can't sort these with `sorted()`: two tasks with no arrow between them aren't "less" or "more" than each other. Reframe it: **what can I do right now?** Anything with zero unfinished prerequisites. Do it, cross off its arrows, ask again. This is **Kahn's algorithm**:

```
indegree:   A0  B0  C2  D1  E2  F1  G2
take A  →   C1
take B  →   C0  D0                      queue: C D
take C  →   E1
take D  →   E0  F0                      queue: E F
take E  →   G1
take F  →   G0                          queue: G
take G      order: A B C D E F G
```

```python
from collections import deque

def topo_order(n, edges):             # (a, b): a must come before b
    graph = [[] for _ in range(n)]
    indeg = [0] * n
    for a, b in edges:
        graph[a].append(b)
        indeg[b] += 1                  # one more thing b waits on
    q = deque(i for i in range(n) if indeg[i] == 0)
    order = []
    while q:
        u = q.popleft()
        order.append(u)
        for v in graph[u]:
            indeg[v] -= 1              # cross off the arrow u → v
            if indeg[v] == 0:
                q.append(v)
    return order if len(order) == n else []   # shorter → cycle
```

It is a BFS where a node joins the queue only when its **last** arrow in is crossed off. Every node is queued once and every arrow crossed off once: **O(V + E)**.

Now write it yourself. Scroll the code above out of view first.

<FillTemplate />

### 3c. Feedback loops: a cycle is a loop with no way in

In the second game, B waits on D, D waits on C, C waits on B. Each one's prerequisite count stays at 1 forever, so Kahn's algorithm stops early. The leftover nodes are the evidence.

<Checkpoint id="leftover" />

You've met this loop before: Python's "circular import" error, a spreadsheet's "circular reference" warning, a package manager refusing two packages that require each other, a deadlock where processes wait on each other in a circle. Each of them is a topological sort that couldn't finish.

The DFS version detects the same thing differently. Mark each node **in progress** while you explore below it, and **done** when you return. Reaching an in-progress node again means you've followed arrows in a circle:

<Checkpoint id="gray" />

(DFS also produces an order: list nodes as they finish, then reverse the list. Kahn's is easier to get right under pressure, so practise that first.)

## 4. Memory hooks

::: info The story
**Getting dressed.** Socks before shoes, shirt before tie. At any moment you can put on anything with nothing left before it.
:::

::: info The picture
Write the **number of arrows in** on every node. **Peel off the zeros**, cross off their arrows, repeat.
:::

::: info The rhyme
**Nothing before it? Then do it.** And: **order too short → a loop.**
:::

::: info The numbers
**O(V + E).** `len(order) < n` means a cycle. 4 clothes, 2 rules → **6** valid orders.
:::

## 5. Spot it: which tool?

<Checkpoint id="d1" />
<Checkpoint id="d2" />
<Checkpoint id="d3" />
<Checkpoint id="d4" />
<Checkpoint id="d5" />

**Use topological sort when:** "prerequisites", "depends on", "must come before", "build order", "can all tasks finish?", "is there a deadlock / circular dependency?"

**Not when:** edges have no direction, or you need shortest distances (unless the graph is a DAG and you want the longest path, like LeetCode 329).

## 6. Concept in one sentence

> **A topological sort orders tasks so every "before" arrow points forward, by repeatedly taking a task with nothing left before it; if you run out before placing every task, there is a cycle.**

## 7. Free recall

Write everything you remember about topological sort, then compare with the key points.

<FreeRecall />

## 8. Lock it in

<ReviewDeck />

## 9. Practice on LeetCode

1. **Before you code, write:** what is a node, which way do the arrows go, and what does a cycle mean in this problem?
2. **25 minutes without help.** Then log the attempt honestly.
3. Problems you couldn't solve alone come back on the [Review](/review) page in 3 days.

<PracticeSet />

::: tip Python toolkit
`collections.defaultdict(list)` for graphs keyed by strings (2115). `deque(i for i in range(n) if indeg[i] == 0)` seeds the queue in one line. `for _ in range(len(q))` processes one layer: useful when the answer is the number of layers (329).
:::

## Experiment (≤ 24 hours)

1. Take a real `requirements.txt` or `package.json` you use and draw the dependency arrows for 6–8 packages.
2. **Write your prediction first:** which packages can be installed first, and how many valid install orders are there: 1, a few, or many?
3. Run `topo_order` on it. Then add one arrow that creates a cycle, predict exactly which packages will be missing from the output, and run it again.

---

[← Graph Traversal](./graph-traversal) · [Road map](./) · Next stop: [Shortest Paths →](./shortest-paths)
