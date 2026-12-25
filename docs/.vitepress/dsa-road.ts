// The DSA road to mastery. A stop "lights up" on the road page as soon as
// docs/topics/dsa/<slug>.md exists, so writing a page is the only step needed.

export interface Stop {
  slug: string
  title: string
  lens: string // the main lens, shown on greyed-out stops as a preview
}

export interface Stage {
  n: number
  title: string
  goal: string
  stops: Stop[]
  check: string[] // the mastery check that ends the stage
}

export const road: Stage[] = [
  {
    n: 1,
    title: 'Foundations',
    goal: 'Predict how code scales before running it.',
    stops: [
      { slug: 'big-o', title: 'Big-O', lens: 'first-principles' },
      { slug: 'arrays-and-strings', title: 'Arrays & Strings', lens: 'cause-effect' },
      { slug: 'hash-maps', title: 'Hash Maps', lens: 'feedback-loops' },
      { slug: 'two-pointers', title: 'Two Pointers', lens: 'pattern-recognition' }
    ],
    check: [
      'Say the Big-O of three snippets of your own code without running them, then time them at n and 4n to check.',
      'Explain in one sentence each: why array access is O(1), why a hash map lookup is O(1) on average, and when it is not.',
      'Solve two-sum (unsorted) in O(n) and two-sum (sorted) in O(1) extra space, each in under 10 minutes.'
    ]
  },
  {
    n: 2,
    title: 'Linear Patterns',
    goal: 'Turn O(n²) scans over sequences into O(n).',
    stops: [
      { slug: 'sliding-window', title: 'Sliding Window', lens: 'pattern-recognition' },
      { slug: 'stacks', title: 'Stacks & Monotonic Stack', lens: 'deconstructing-complexity' },
      { slug: 'linked-lists', title: 'Linked Lists', lens: 'first-principles' },
      { slug: 'binary-search', title: 'Binary Search', lens: 'framing-the-problem' }
    ],
    check: [
      'Name the tell for sliding window, monotonic stack and binary search on the answer.',
      'Explain why a monotonic stack is O(n) even though it has a loop inside a loop.',
      'Solve one medium problem from each stop in under 25 minutes.'
    ]
  },
  {
    n: 3,
    title: 'Recursion & Trees',
    goal: 'Trust the recursion: solve the small case and let it compose.',
    stops: [
      { slug: 'recursion', title: 'Recursion', lens: 'deconstructing-complexity' },
      { slug: 'trees', title: 'Tree DFS & BFS', lens: 'pattern-recognition' },
      { slug: 'heaps', title: 'Heaps & Top-K', lens: 'pareto' },
      { slug: 'backtracking', title: 'Backtracking', lens: 'framing-the-problem' }
    ],
    check: [
      'Write the recursive contract ("given X, returns Y") before writing any tree function.',
      'Explain why top-k with a heap is O(n log k), not O(n log n).',
      'Generate all subsets and all permutations from memory, and state their output sizes.'
    ]
  },
  {
    n: 4,
    title: 'Graphs',
    goal: 'See the graph hiding inside problems that never say "graph".',
    stops: [
      { slug: 'graph-traversal', title: 'Graph Traversal', lens: 'pattern-recognition' },
      { slug: 'topological-sort', title: 'Topological Sort', lens: 'cause-effect' },
      { slug: 'shortest-paths', title: 'Shortest Paths', lens: 'first-principles' },
      { slug: 'union-find', title: 'Union-Find', lens: 'emergence' }
    ],
    check: [
      'For three word problems, say what the nodes and edges are before choosing an algorithm.',
      'Explain why BFS finds shortest paths only when every edge has the same weight.',
      'Detect a cycle in a directed graph and return a valid build order, in under 20 minutes.'
    ]
  },
  {
    n: 5,
    title: 'Optimization',
    goal: 'Know when a local choice is safe and when you must remember the past.',
    stops: [
      { slug: 'greedy', title: 'Greedy', lens: 'second-order' },
      { slug: 'dynamic-programming', title: 'Dynamic Programming', lens: 'first-principles' },
      { slug: 'intervals', title: 'Intervals', lens: 'framing-the-problem' },
      { slug: 'tries', title: 'Tries', lens: 'deconstructing-complexity' }
    ],
    check: [
      'Give one problem where greedy works and a near-identical one where it fails, with the counterexample.',
      'For a DP problem, write the state, the recurrence and the base case before any code.',
      'Convert one top-down memoized solution to bottom-up and reduce its memory.'
    ]
  },
  {
    n: 6,
    title: 'Mastery',
    goal: 'Choose the approach from the constraints, and connect DSA to real systems.',
    stops: [
      { slug: 'amortized-analysis', title: 'Amortized Analysis', lens: 'stocks-and-flows' },
      { slug: 'reading-constraints', title: 'Reading the Constraints', lens: 'framing-the-problem' },
      { slug: 'dsa-in-real-systems', title: 'DSA in Real Systems', lens: 'bottlenecks' }
    ],
    check: [
      'From n alone (10, 10³, 10⁵, 10⁹), say which complexities are acceptable and why.',
      'Explain how a database index, an LRU cache and a rate limiter each map to a data structure.',
      'Do a 45-minute mock interview and narrate the lens you are using at each step.'
    ]
  }
]
