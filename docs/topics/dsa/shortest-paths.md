---
title: Shortest Paths
summary: When edges cost different amounts, always settle the closest unsettled node next (Dijkstra). It is safe only because costs are never negative.
order: 403
stage: 4
lenses: [first-principles, pattern-recognition, deconstructing-complexity]

checkpoints:
  pre1:
    kind: pretest
    q: "A road map where every road has a length in km. Does BFS find the shortest route in km?"
    options: ["Yes, BFS always finds shortest paths", "No, it finds the route with the fewest roads"]
    answer: 1
    explain: "BFS counts edges. Three 1 km roads beat one 50 km road, but BFS would pick the single road. Different costs need Dijkstra."
  pre2:
    kind: pretest
    q: "Some edges have negative costs (think cashback on a route). Does Dijkstra still work?"
    options: ["Yes", "No, not reliably"]
    answer: 1
    explain: "No. Dijkstra relies on 'a path can only get longer as it grows'. A negative edge breaks that. Section 3a shows the exact failure."
  pre3:
    kind: pretest
    q: "Cheapest flight from A to B using at most 2 stops. What is a 'node' in this search?"
    options: ["A city", "A city plus how many flights you've used", "A flight"]
    answer: 1
    explain: "The same city reached with 1 flight or 3 flights is a different situation: one can still continue, the other can't. The node is the state (city, flights used). Section 3c."
  reflect:
    q: "In the game, why was it safe to make the smallest tentative distance final?"
    options:
      - "Because it was the closest node on the screen"
      - "Any other route to it passes through an unsettled node that is already at least as far, and costs are never negative, so no route can beat it"
      - "Because the graph had no cycles"
    answer: 1
    explain: "Every unfinished route has to leave the settled area through some unsettled node, and all of those are at least as far. Adding non-negative edges can only make it longer."
  negative:
    kind: predict
    q: "Directed edges: S→A costs 2, S→B costs 5, B→A costs −4. Dijkstra settles A first at distance 2. What is the true shortest distance to A?"
    accept: ["1"]
    explain: "1, via S→B→A = 5 − 4. Dijkstra settled A before it ever looked at B, and settled means 'never revisit'. With negative edges, use Bellman-Ford."
  stale:
    q: "The heap still holds (9, X), but X was already reached at distance 6. What should happen when (9, X) is popped?"
    options: ["Process X again with distance 9", "Skip it: it's an out-of-date entry", "Remove it from the heap when 6 was found"]
    answer: 1
    explain: "Python's heapq can't update an entry, so you push a new one and skip old ones when they come out: `if d > dist[u]: continue`. This is called lazy deletion."
  ops:
    q: "Dijkstra with a heap on a road network: 1 million nodes, 4 million edges. Roughly how many basic steps?"
    options: ["About 5 million", "About 100 million", "About 10¹²"]
    answer: 1
    explain: "(V + E) log V ≈ 5,000,000 × 20 = 100 million. Seconds in C, about a minute in plain Python. 10¹² would be V², the cost without a heap on dense input."
  state:
    q: "A grid where you may break through up to k walls. You reach a cell having broken 1 wall, and later again having broken 0. Is the second visit useless?"
    options: ["Yes, the cell is already visited", "No: it has more walls left to break, so it can go places the first visit couldn't"]
    answer: 1
    explain: "Visited must be tracked per state (row, col, walls left), not per cell. Splitting the problem into the right state is the whole trick."
  d1:
    kind: drill
    q: "Fewest moves for a robot on a grid where every move takes 1 second."
    options: ["BFS", "Dijkstra", "Bellman-Ford", "Not a shortest-path problem"]
    answer: 0
    explain: "Equal costs: BFS is simpler and O(V + E)."
  d2:
    kind: drill
    q: "Fastest delivery route where each road has a different travel time."
    options: ["BFS", "Dijkstra", "Bellman-Ford", "Not a shortest-path problem"]
    answer: 1
    explain: "Different, non-negative costs: Dijkstra."
  d3:
    kind: drill
    q: "Find out whether a loop of currency trades makes money, using costs of −log(rate)."
    options: ["BFS", "Dijkstra", "Bellman-Ford", "Not a shortest-path problem"]
    answer: 2
    explain: "Profitable loop = a negative cycle. Bellman-Ford finds one: if an edge still improves after V − 1 rounds, there's a negative cycle."
  d4:
    kind: drill
    q: "A signal leaves one server. Each link has a delay. When has every server received it?"
    options: ["BFS", "Dijkstra", "Bellman-Ford", "Not a shortest-path problem"]
    answer: 1
    explain: "Shortest time to each server with different delays: Dijkstra, then take the largest distance (LeetCode 743)."
  d5:
    kind: drill
    q: "Order the courses so prerequisites come first."
    options: ["BFS", "Dijkstra", "Bellman-Ford", "Not a shortest-path problem"]
    answer: 3
    explain: "An ordering problem: topological sort (stop 2)."

template: |
  import heapq

  def dijkstra(graph, src):             # graph[u] = [(v, w), ...], all w >= 0
      dist = {src: 0}
      heap = [ [[(0, src)]] ]
      while heap:
          d, u = [[heapq.heappop(heap)]]
          if d > dist[u]:
              [[continue]]                    # stale entry
          for v, w in graph[u]:
              nd = [[d + w]]
              if nd < dist.get(v, [[float('inf')||math.inf]]):
                  dist[v] = nd
                  heapq.heappush(heap, [[(nd, v)]])
      return dist

recall:
  - "BFS finds shortest paths only when every edge costs the same; it counts edges."
  - "Dijkstra settles the closest unsettled node next; with non-negative costs, nothing found later can beat it."
  - "Heap version: pop (d, u), skip it if d > dist[u] (stale), otherwise relax every edge and push improvements."
  - "Dijkstra costs O((V + E) log V) with a heap."
  - "Negative edges break Dijkstra; use Bellman-Ford: relax every edge V − 1 times, O(V·E)."
  - "Bellman-Ford with at most k edges: k rounds, copying the distances each round."
  - "When the path's past matters (stops used, walls broken, keys held), make the node a state tuple."
  - "0-1 BFS: when costs are only 0 or 1, use a deque: appendleft for 0, append for 1."

cards:
  - q: "When is BFS enough for shortest paths, and when do you need Dijkstra?"
    a: "BFS: every edge costs the same (it counts edges).\nDijkstra: costs differ but are never negative."
  - q: "Dijkstra's rule in one sentence, and why it is safe."
    a: "Always settle the unsettled node with the smallest known distance.\nSafe because any other route to it goes through a node at least as far, and non-negative costs can't shrink it."
  - q: "Write Dijkstra with heapq."
    a: "dist = {src: 0}\nheap = [(0, src)]\nwhile heap:\n    d, u = heapq.heappop(heap)\n    if d > dist[u]:\n        continue              # stale\n    for v, w in graph[u]:\n        nd = d + w\n        if nd < dist.get(v, float('inf')):\n            dist[v] = nd\n            heapq.heappush(heap, (nd, v))\nreturn dist"
  - q: "Why does Dijkstra's heap contain stale entries, and how do you handle them?"
    a: "heapq can't lower a key, so an improved distance is pushed as a new entry. When an old (larger) one pops, skip it: if d > dist[u]: continue."
  - q: "Time of Dijkstra with a heap? Of Bellman-Ford?"
    a: "Dijkstra: O((V + E) log V).\nBellman-Ford: O(V·E)."
  - q: "Why does a negative edge break Dijkstra? Give a tiny example."
    a: "Dijkstra treats settled nodes as final. S→A 2, S→B 5, B→A −4: A is settled at 2, but S→B→A costs 1."
  - q: "Cheapest flight with at most k stops: which algorithm, and the one trap?"
    a: "Bellman-Ford for k + 1 rounds (k stops = k + 1 flights).\nTrap: copy the distance array each round, so one round can't chain several flights."
  - q: "What is a 'state graph', and when do you need one?"
    a: "Nodes are (place, extra info), e.g. (row, col, walls left) or (city, stops used). Use it when two arrivals at the same place can have different futures."

practice:
  - lc: 743
    title: Network Delay Time
    slug: network-delay-time
    level: Medium
    hint: "Shortest time from k to every node, delays differ: Dijkstra. The answer is the largest distance, or -1 if some node is never reached."
    sketch: |
      graph = defaultdict(list)
      for u, v, w in times:
          graph[u].append((v, w))
      dist = {}
      heap = [(0, k)]
      while heap:
          d, u = heapq.heappop(heap)
          if u in dist:            # settled already (this variant settles on pop)
              continue
          dist[u] = d
          for v, w in graph[u]:
              if v not in dist:
                  heapq.heappush(heap, (d + w, v))
      return max(dist.values()) if len(dist) == n else -1
  - lc: 1514
    title: Path with Maximum Probability
    slug: path-with-maximum-probability
    level: Medium
    hint: "Multiply instead of add, maximise instead of minimise. Probabilities are ≤ 1, so a path's probability only shrinks as it grows: Dijkstra's rule still holds. Use a max-heap (push negatives)."
    sketch: |
      graph = defaultdict(list)
      for (a, b), p in zip(edges, succProb):
          graph[a].append((b, p))
          graph[b].append((a, p))
      best = [0.0] * n
      best[start_node] = 1.0
      heap = [(-1.0, start_node)]
      while heap:
          negp, u = heapq.heappop(heap)
          if u == end_node:
              return -negp
          if -negp < best[u]:
              continue
          for v, p in graph[u]:
              cand = -negp * p
              if cand > best[v]:
                  best[v] = cand
                  heapq.heappush(heap, (-cand, v))
      return 0.0
  - lc: 1631
    title: Path With Minimum Effort
    slug: path-with-minimum-effort
    level: Medium
    hint: "A path's cost is its largest single step, not the sum. That cost also never shrinks as the path grows, so Dijkstra works with max(e, step) instead of d + w."
    sketch: |
      R, C = len(heights), len(heights[0])
      effort = [[float('inf')] * C for _ in range(R)]
      effort[0][0] = 0
      heap = [(0, 0, 0)]
      while heap:
          e, r, c = heapq.heappop(heap)
          if (r, c) == (R - 1, C - 1):
              return e
          if e > effort[r][c]:
              continue
          for nr, nc in ((r+1, c), (r-1, c), (r, c+1), (r, c-1)):
              if 0 <= nr < R and 0 <= nc < C:
                  ne = max(e, abs(heights[nr][nc] - heights[r][c]))
                  if ne < effort[nr][nc]:
                      effort[nr][nc] = ne
                      heapq.heappush(heap, (ne, nr, nc))
  - lc: 787
    title: Cheapest Flights Within K Stops
    slug: cheapest-flights-within-k-stops
    level: Medium
    hint: "At most k stops = at most k + 1 flights. Bellman-Ford for k + 1 rounds. Copy the costs each round so one round adds only one flight."
    sketch: |
      cost = [float('inf')] * n
      cost[src] = 0
      for _ in range(k + 1):
          nxt = cost[:]                     # read last round, write this round
          for u, v, w in flights:
              if cost[u] + w < nxt[v]:
                  nxt[v] = cost[u] + w
          cost = nxt
      return cost[dst] if cost[dst] < float('inf') else -1
  - lc: 1293
    title: Shortest Path in a Grid with Obstacles Elimination
    slug: shortest-path-in-a-grid-with-obstacles-elimination
    level: Hard
    hint: "Every move costs 1, so BFS, but the node is (row, col, walls you can still break). Two visits to a cell with different walls left are different nodes."
    sketch: |
      R, C = len(grid), len(grid[0])
      if k >= R + C - 2:                    # enough to walk straight through
          return R + C - 2
      q = deque([(0, 0, k, 0)])
      seen = {(0, 0, k)}
      while q:
          r, c, left, steps = q.popleft()
          if (r, c) == (R - 1, C - 1):
              return steps
          for nr, nc in ((r+1, c), (r-1, c), (r, c+1), (r, c-1)):
              if 0 <= nr < R and 0 <= nc < C:
                  nl = left - grid[nr][nc]
                  if nl >= 0 and (nr, nc, nl) not in seen:
                      seen.add((nr, nc, nl))
                      q.append((nr, nc, nl, steps + 1))
      return -1
  - lc: 1368
    title: Minimum Cost to Make at Least One Valid Path in a Grid
    slug: minimum-cost-to-make-at-least-one-valid-path-in-a-grid
    level: Hard
    hint: "Following a cell's arrow costs 0; any other direction costs 1 (you changed the sign). Costs are only 0 or 1: 0-1 BFS with a deque."
    sketch: |
      R, C = len(grid), len(grid[0])
      dirs = [(0, 1), (0, -1), (1, 0), (-1, 0)]    # signs 1, 2, 3, 4
      dist = [[float('inf')] * C for _ in range(R)]
      dist[0][0] = 0
      dq = deque([(0, 0)])
      while dq:
          r, c = dq.popleft()
          for i, (dr, dc) in enumerate(dirs):
              nr, nc = r + dr, c + dc
              if 0 <= nr < R and 0 <= nc < C:
                  w = 0 if grid[r][c] == i + 1 else 1
                  if dist[r][c] + w < dist[nr][nc]:
                      dist[nr][nc] = dist[r][c] + w
                      if w == 0:
                          dq.appendleft((nr, nc))
                      else:
                          dq.append((nr, nc))
      return dist[R - 1][C - 1]

graphs:
  roads:
    mode: dijkstra
    start: S
    nodes: { S: [8, 32], A: [36, 8], B: [36, 56], C: [64, 8], D: [64, 56], T: [92, 32] }
    edges: [[S, A, 4], [S, B, 1], [B, A, 2], [A, C, 5], [A, D, 3], [B, D, 8], [C, D, 1], [C, T, 3], [D, T, 1]]
    done: "Look at A: the direct road costs 4, but S → B → A costs 3. And T ended at 7 even though some roads into it looked cheap. Each node was settled only when it was the closest one left, which is why its number never changed afterwards."
---

# Shortest Paths

<span class="lens-tag">first-principles</span><span class="lens-tag">pattern-recognition</span><span class="lens-tag">deconstructing-complexity</span>

*Stage 4 · Graphs · stop 3 of 4*

::: tip How this page works (about 30 minutes)
You will **guess** first, **run Dijkstra by hand** before you see the code, **fill in** the code, and finish by **writing down everything you remember**. Then 8 cards go into your review deck, and six LeetCode problems follow.
:::

## 0. Pretest

Answer before reading anything. Guessing wrong is fine: it makes the right answer stick harder when you meet it.

<Checkpoint id="pre1" />
<Checkpoint id="pre2" />
<Checkpoint id="pre3" />

## 1. Play: settle the closest town

Roads now have lengths. You start at S, which is settled at 0. Each number above a town is the shortest distance **found so far** (∞ = no route yet). Tap the town to **settle** next: once settled, its number is final. Pick wisely: a settled number must never turn out wrong.

<GraphPlay id="roads" />

## 2. Reflect

<Checkpoint id="reflect" />

## 3. Look through the lenses

### 3a. First principles: why "closest first" is safe

Take the unsettled town with the smallest known distance, say 3. Could a cleverer route reach it for less than 3? That route would have to leave the settled towns through some unsettled town, and every unsettled town is already **at least 3** away. Roads cost **0 or more**, so continuing from there can only add. No route can beat 3. Settle it.

That argument has one assumption, *roads never cost less than 0*, and it is load-bearing:

```
        S
   2 ↙     ↘ 5
   A  ←−4−−  B
```

<Checkpoint id="negative" />

When you see negative costs, switch to **Bellman-Ford**: relax every edge, V − 1 times. It is slower, O(V·E), but makes no assumption about signs, and a further round that still improves something proves there is a negative cycle.

### 3b. Pattern recognition: the cost decides the algorithm

The four shortest-path tools differ only in what they assume about edge costs. Read the costs, then pick:

| edge costs | algorithm | time |
|---|---|---|
| all equal | BFS | O(V + E) |
| only 0 or 1 | 0-1 BFS (deque: 0 to the front, 1 to the back) | O(V + E) |
| different, never negative | Dijkstra with a heap | O((V + E) log V) |
| can be negative, or "at most k edges" | Bellman-Ford | O(V·E), or O(k·E) |

Dijkstra is BFS with the queue swapped for a **min-heap** keyed by distance: "oldest first" becomes "closest first".

```python
import heapq

def dijkstra(graph, src):             # graph[u] = [(v, w), ...], all w >= 0
    dist = {src: 0}
    heap = [(0, src)]
    while heap:
        d, u = heapq.heappop(heap)    # closest unsettled
        if d > dist[u]:
            continue                  # stale entry, already settled closer
        for v, w in graph[u]:
            nd = d + w
            if nd < dist.get(v, float('inf')):
                dist[v] = nd          # relax: found a better route
                heapq.heappush(heap, (nd, v))
    return dist
```

<Checkpoint id="stale" />
<Checkpoint id="ops" />

Now write it yourself. Scroll the code above out of view first.

<FillTemplate />

### 3c. Deconstructing complexity: when the place isn't enough

Some problems add a rule that depends on the path so far: *at most k stops*, *break at most k walls*, *collect all keys*. Then two arrivals at the same place aren't equivalent, and "visited" per place gives wrong answers.

Split it: the node becomes a **state**, `(place, the extra thing that matters)`, and the algorithm runs unchanged on states.

<Checkpoint id="state" />

The cost is size: a 40 × 40 grid with up to 1,600 walls to break has up to 40 × 40 × 1,601 ≈ 2.6 million states. Most problems keep the extra dimension small, and LeetCode 1293 caps it with a shortcut (enough walls → walk straight).

## 4. Memory hooks

::: info The story
**Water poured at S** spreads along pipes of different lengths. It reaches towns in order of distance, and once water arrives at a town, that arrival time is final.
:::

::: info The picture
The heap is a **to-do list sorted by distance**. The top is always safe to settle; old entries further down are skipped when they surface.
:::

::: info The rhyme
**Closest first, it can't get worse**, as long as no road costs less than nothing.
:::

::: info The numbers
Dijkstra **O((V + E) log V)**: 1M nodes, 4M roads ≈ **100 million** steps. Bellman-Ford **V − 1** rounds.
:::

## 5. Spot it: which tool?

<Checkpoint id="d1" />
<Checkpoint id="d2" />
<Checkpoint id="d3" />
<Checkpoint id="d4" />
<Checkpoint id="d5" />

**Read the costs:** all equal → BFS. 0/1 → deque. Non-negative → Dijkstra. Negative or "at most k edges" → Bellman-Ford. History matters → state tuple.

## 6. Concept in one sentence

> **When edges cost different amounts, always settle the closest unsettled node next; that is safe only because costs are never negative, and the edge costs decide which shortest-path algorithm you use.**

## 7. Free recall

Write everything you remember about shortest paths, then compare with the key points.

<FreeRecall />

## 8. Lock it in

<ReviewDeck />

## 9. Practice on LeetCode

1. **Before you code, write:** what is a node (or state), what does an edge cost, and which row of the table in 3b that puts you in.
2. **25 minutes without help.** Then log the attempt honestly.
3. Problems you couldn't solve alone come back on the [Review](/review) page in 3 days.

<PracticeSet />

::: tip Python toolkit
`heapq` is a min-heap of tuples: `(dist, node)` sorts by distance first. For a max-heap, push negatives. `float('inf')` (or `math.inf`) for "no route yet". `dist = [inf] * n` beats a dict when nodes are `0..n-1`.
:::

## Experiment (≤ 24 hours)

1. Build the 3-node graph from 3a (directed: S→A 2, S→B 5, B→A −4).
2. **Write your prediction first:** what does the `dijkstra` from 3b return for A? Now change it to the "settle on pop" style used in the LeetCode 743 sketch (`if u in dist: continue`, set `dist[u]` when popped). What does that return?
3. Run both. One of them happens to get it right here. Explain why that still doesn't make it safe with negative edges (hint: count how many times a node can be re-processed).

---

[← Topological Sort](./topological-sort) · [Road map](./) · Next stop: [Union-Find →](./union-find)
