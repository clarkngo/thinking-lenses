---
title: Backtracking
summary: Build an answer one choice at a time; when a partial answer breaks a rule, undo the last choice and try the next. Count the outputs before you start.
order: 304
stage: 3
lenses: [framing-the-problem, deconstructing-complexity, first-principles]

checkpoints:
  pre1:
    kind: pretest
    q: "How many subsets (including the empty one) does a set of 10 items have?"
    options: ["10", "100", "1,024", "3,628,800"]
    answer: 2
    explain: "2¹⁰ = 1,024. Each item is either in or out: 10 independent yes/no choices."
  pre2:
    kind: pretest
    q: "How many different orderings of 10 items are there?"
    options: ["100", "1,024", "3,628,800", "About 10¹⁸"]
    answer: 2
    explain: "10! = 3,628,800: 10 choices for the first spot, 9 for the second, and so on."
  pre3:
    kind: pretest
    q: "When does backtracking undo a choice?"
    options:
      - "Only at the very end"
      - "After exploring everything below that choice, or as soon as the partial answer breaks a rule"
      - "Never: it copies the whole state instead"
    answer: 1
    explain: "Choose, explore, un-choose. Undoing restores the state so the next option starts clean. Undoing early on a broken rule is pruning."
  reflect:
    q: "In the queens game, why didn't you have to check every complete board?"
    options:
      - "Because the board was small"
      - "Because a partial board that already breaks a rule can't be fixed by adding more queens, so everything below it is skipped"
      - "Because queens can't move"
    answer: 1
    explain: "That's pruning: one failed check removes a whole subtree of boards. It's where almost all of backtracking's speed comes from."
  brute:
    kind: predict
    q: "On a 6×6 board, with one queen per row, how many complete boards would brute force check?"
    accept: ["46656", "46,656", "6^6"]
    explain: "6⁶ = 46,656. Backtracking with pruning visits just 153 partial boards to find all 4 solutions."
  copy:
    q: "The subsets code does out.append(path) instead of out.append(path[:]). What comes out?"
    options:
      - "The same correct subsets"
      - "A list of the same list object repeated, which is empty by the end"
      - "An error"
    answer: 1
    explain: "path is one list that keeps changing. Appending it stores a reference, not a snapshot; after the last pop it's []. Record a copy."
  undo:
    q: "Why does path.pop() come right after the recursive call?"
    options:
      - "To save memory"
      - "To undo this choice, so the next option in the loop starts from the same state as this one did"
      - "Python requires it"
    answer: 1
    explain: "Choose (append), explore (recurse), un-choose (pop). Every sibling choice must see the path exactly as its parent left it."
  budget:
    q: "The constraints say n ≤ 20. Which can you afford to generate?"
    options: ["All subsets (2²⁰ ≈ 1 million)", "All orderings (20! ≈ 2.4 × 10¹⁸)", "Both"]
    answer: 0
    explain: "About a million subsets is fine. 20! would take longer than the age of the universe. Small n in the constraints (≤ 10 for orderings, ≤ 20 for subsets) is the backtracking tell."
  d1:
    kind: drill
    q: "List every valid string of 4 pairs of parentheses."
    options: ["Backtracking", "Dynamic programming", "BFS", "Heap"]
    answer: 0
    explain: "Generate every valid arrangement: build character by character, prune when closing would outnumber opening."
  d2:
    kind: drill
    q: "Count how many ways there are to climb 50 stairs taking 1 or 2 steps."
    options: ["Backtracking", "Dynamic programming", "BFS", "Heap"]
    answer: 1
    explain: "Only the count is asked, and the subproblems repeat: about 20 billion paths, but 51 distinct subproblems. Memo/DP (Stage 5)."
  d3:
    kind: drill
    q: "Fill in a sudoku."
    options: ["Backtracking", "Dynamic programming", "BFS", "Heap"]
    answer: 0
    explain: "Place a digit, check the rules, recurse, undo on a dead end. The classic backtracking puzzle."
  d4:
    kind: drill
    q: "Fewest knight moves between two squares."
    options: ["Backtracking", "Dynamic programming", "BFS", "Heap"]
    answer: 2
    explain: "Fewest steps, equal costs: BFS. Backtracking would explore every path when you only need the shortest."
  d5:
    kind: drill
    q: "List every combination of coins that adds up to exactly 30."
    options: ["Backtracking", "Dynamic programming", "BFS", "Heap"]
    answer: 0
    explain: "'List every …' means the output itself is big: generate with backtracking, pruning when the sum passes 30 (LeetCode 39)."

template: |
  def subsets(nums):
      out, path = [], []
      def go(start):
          out.append([[path[:]||list(path)||path.copy()]])
          for i in range(start, len(nums)):
              path.[[append(nums[i])]]
              go([[i + 1]])
              [[path.pop()]]
      go(0)
      return out

recall:
  - "Backtracking builds an answer one choice at a time and explores every option below each choice."
  - "The loop: choose, explore (recurse), un-choose. Undoing restores the state for the next option."
  - "Prune: stop as soon as a partial answer breaks a rule; adding more can't fix it."
  - "Frame every problem as: what is a choice, what makes a partial answer invalid, and when is it complete?"
  - "Record a copy of the path (path[:]), never the path itself."
  - "Output sizes: subsets 2ⁿ, orderings n!, combinations of k from n is C(n, k)."
  - "Small limits are the tell: n ≤ 20 for subsets, n ≤ 10 for orderings."
  - "If only a count is needed and subproblems repeat, use memo or DP instead of listing everything."

cards:
  - q: "The three-step loop at the heart of backtracking."
    a: "Choose (add to the path), explore (recurse), un-choose (remove it), then try the next option."
  - q: "Write subsets(nums) with backtracking."
    a: "out, path = [], []\ndef go(start):\n    out.append(path[:])\n    for i in range(start, len(nums)):\n        path.append(nums[i])\n        go(i + 1)\n        path.pop()\ngo(0)\nreturn out"
  - q: "Write permutations(nums) with backtracking."
    a: "out, path, used = [], [], [False] * len(nums)\ndef go():\n    if len(path) == len(nums):\n        out.append(path[:]); return\n    for i, x in enumerate(nums):\n        if not used[i]:\n            used[i] = True; path.append(x)\n            go()\n            path.pop(); used[i] = False\ngo()\nreturn out"
  - q: "Output sizes: subsets, orderings and combinations of n items. Values for n = 10?"
    a: "Subsets 2ⁿ = 1,024.\nOrderings n! = 3,628,800.\nCombinations C(n, k), e.g. C(10, 3) = 120."
  - q: "What is pruning, and why does it matter?"
    a: "Abandoning a partial answer the moment it breaks a rule. One failed check skips its entire subtree, which is where the speed comes from (N-queens 6×6: 46,656 boards → 153 partial boards)."
  - q: "Why out.append(path[:]) and not out.append(path)?"
    a: "path is one list that keeps changing. Without a copy every entry is the same object, empty at the end."
  - q: "The three framing questions for any backtracking problem."
    a: "What is one choice? When is a partial answer invalid (prune)? When is it complete (record)?"
  - q: "Backtracking vs DP: how do you tell?"
    a: "'List every …' → backtracking (the output itself is big).\n'How many …' / 'best …' with repeating subproblems → memo/DP."

practice:
  - lc: 78
    title: Subsets
    slug: subsets
    level: Medium
    hint: "Every node of the decision tree is a subset: record the path on entry, then try each later element."
    sketch: |
      out, path = [], []
      def go(start):
          out.append(path[:])
          for i in range(start, len(nums)):
              path.append(nums[i])
              go(i + 1)
              path.pop()
      go(0)
      return out
  - lc: 46
    title: Permutations
    slug: permutations
    level: Medium
    hint: "Each level picks one unused element. Record only when the path is full. Track used positions with a list of booleans."
    sketch: |
      out, path, used = [], [], [False] * len(nums)
      def go():
          if len(path) == len(nums):
              out.append(path[:])
              return
          for i, x in enumerate(nums):
              if not used[i]:
                  used[i] = True
                  path.append(x)
                  go()
                  path.pop()
                  used[i] = False
      go()
      return out
  - lc: 22
    title: Generate Parentheses
    slug: generate-parentheses
    level: Medium
    hint: "Choice: '(' or ')'. Prune: never more than n opens, never more closes than opens so far. Complete at length 2n."
    sketch: |
      out = []
      def go(path, opened, closed):
          if len(path) == 2 * n:
              out.append(path)
              return
          if opened < n:
              go(path + "(", opened + 1, closed)
          if closed < opened:
              go(path + ")", opened, closed + 1)
      go("", 0, 0)
      return out
  - lc: 39
    title: Combination Sum
    slug: combination-sum
    level: Medium
    hint: "Like subsets, but a number may be reused (recurse with i, not i + 1) and you prune when the remaining target would go negative."
    sketch: |
      out, path = [], []
      def go(start, left):
          if left == 0:
              out.append(path[:])
              return
          for i in range(start, len(candidates)):
              c = candidates[i]
              if c <= left:
                  path.append(c)
                  go(i, left - c)          # i, not i + 1: reuse allowed
                  path.pop()
      go(0, target)
      return out
  - lc: 79
    title: Word Search
    slug: word-search
    level: Medium
    hint: "Start a search from every cell. Choose: mark the cell used. Explore: the 4 neighbours for the next letter. Un-choose: restore the letter."
    sketch: |
      R, C = len(board), len(board[0])
      def go(r, c, i):
          if i == len(word):
              return True
          if not (0 <= r < R and 0 <= c < C) or board[r][c] != word[i]:
              return False
          board[r][c] = "#"                       # choose: mark as used
          found = any(go(r + dr, c + dc, i + 1) for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)))
          board[r][c] = word[i]                   # un-choose
          return found
      return any(go(r, c, 0) for r in range(R) for c in range(C))
  - lc: 51
    title: N-Queens
    slug: n-queens
    level: Hard
    hint: "The game you played. One queen per row; prune with three sets: used columns, used r − c diagonals, used r + c diagonals."
    sketch: |
      out, place = [], []
      cols, diag, anti = set(), set(), set()
      def go(r):
          if r == n:
              out.append(["." * c + "Q" + "." * (n - c - 1) for c in place])
              return
          for c in range(n):
              if c in cols or r - c in diag or r + c in anti:
                  continue                              # prune: attacked
              cols.add(c); diag.add(r - c); anti.add(r + c); place.append(c)
              go(r + 1)
              cols.remove(c); diag.remove(r - c); anti.remove(r + c); place.pop()
      go(0)
      return out

trees:
  subsets:
    mode: pre
    tree:
      v: "{}"
      c:
        - v: "1"
          c:
            - v: "12"
              c: [{ v: "123" }]
            - v: "13"
        - v: "2"
          c: [{ v: "23" }]
        - v: "3"
    intro: "The subsets of {1, 2, 3} as a decision tree: each node adds one later number to its parent. Tap the nodes in the order backtracking reaches them: a node, then everything under it, branches left to right."
    done: "{}, 1, 12, 123, 13, 2, 23, 3: all 8 = 2³ subsets, in exactly the order the subsets code records them. Going down is 'choose'; coming back up is 'un-choose'."
---

# Backtracking

<span class="lens-tag">framing-the-problem</span><span class="lens-tag">deconstructing-complexity</span><span class="lens-tag">first-principles</span>

*Stage 3 · Recursion & Trees · stop 4 of 4*

::: tip How this page works (about 30 minutes)
You will **guess** first, **solve a puzzle by trial and undo** before you see the pattern, **fill in** the code, and finish by **writing down everything you remember**. Then 8 cards go into your review deck, and six LeetCode problems follow.
:::

## 0. Pretest

Answer before reading anything. Guessing wrong is fine: it makes the right answer stick harder when you meet it.

<Checkpoint id="pre1" />
<Checkpoint id="pre2" />
<Checkpoint id="pre3" />

## 1. Play: place the queens

A queen attacks along its row, column and both diagonals. Start with 4×4, then try 5×5 and 6×6.

<QueensGame />

## 2. Reflect

<Checkpoint id="reflect" />
<Checkpoint id="brute" />

## 3. Look through the lenses

### 3a. Framing the problem: choice, rule, goal

Every backtracking problem is the same search once you answer three questions:

| | N-queens | subsets | parentheses |
|---|---|---|---|
| **one choice** | a column for this row's queen | include the next number | add `(` or `)` |
| **invalid when** (prune) | the square is attacked | never | more `)` than `(` so far |
| **complete when** (record) | every row has a queen | always (every node is a subset) | length 2n |

Then the code writes itself: **choose, explore, un-choose**.

```python
def backtrack(path):
    if complete(path):
        record(path[:])                # a copy!
        return
    for choice in options(path):
        if valid(path, choice):        # prune here
            path.append(choice)        # choose
            backtrack(path)            # explore
            path.pop()                 # un-choose
```

Here it is walking the subsets of `{1, 2, 3}`:

<TreePlay id="subsets" />

### 3b. First principles: the path is shared, so undo it

There is **one** `path` list for the whole search. Each call adds to it, and the recursive call below sees that change. That's what makes backtracking cheap (no copying at every step), and also the source of its two classic bugs:

<Checkpoint id="undo" />
<Checkpoint id="copy" />

```python
def subsets(nums):
    out, path = [], []
    def go(start):
        out.append(path[:])            # every node is a subset: record a copy
        for i in range(start, len(nums)):
            path.append(nums[i])       # choose
            go(i + 1)                  # explore: only later numbers, no repeats
            path.pop()                 # un-choose
    go(0)
    return out
```

Now write it yourself. Scroll the code above out of view first.

<FillTemplate />

For **orderings** (permutations), every unused element is an option at every level, so track what's used:

```python
def permutations(nums):
    out, path, used = [], [], [False] * len(nums)
    def go():
        if len(path) == len(nums):
            out.append(path[:])
            return
        for i, x in enumerate(nums):
            if not used[i]:
                used[i] = True; path.append(x)
                go()
                path.pop(); used[i] = False
    go()
    return out
```

### 3c. Deconstructing complexity: count the outputs first

Backtracking can't be faster than the number of answers it lists. Count them before writing anything:

| what you list | how many | n = 10 | n = 20 |
|---|---|---|---|
| subsets | 2ⁿ | 1,024 | 1,048,576 |
| orderings | n! | 3,628,800 | 2.4 × 10¹⁸ |
| choose k = 3 | C(n, 3) | 120 | 1,140 |

This is why LeetCode's constraints are a hint: "n ≤ 10" or "n ≤ 20" is the problem telling you exponential output is expected.

<Checkpoint id="budget" />

## 4. Memory hooks

::: info The story
**Exploring a maze with chalk.** Mark each turn you take. At a dead end, walk back to the last junction, rub out the mark and try the next corridor.
:::

::: info The picture
**A decision tree.** Going down a branch is a choice; coming back up is the undo. Pruning snips a branch before you walk it.
:::

::: info The rhyme
**Choose, explore, un-choose.** And: **record a copy, never the path.**
:::

::: info The numbers
Subsets **2ⁿ** (10 → 1,024). Orderings **n!** (10 → 3.6 million). 6×6 queens: **46,656** brute-force boards.
:::

## 5. Spot it: which tool?

<Checkpoint id="d1" />
<Checkpoint id="d2" />
<Checkpoint id="d3" />
<Checkpoint id="d4" />
<Checkpoint id="d5" />

**Use backtracking when:** "list all / generate every / find all combinations, permutations, subsets, arrangements", puzzles with rules (sudoku, N-queens, word search), and small n in the constraints.

**Not when:** only a count or a best value is asked and subproblems repeat (memo/DP), or you need the shortest path (BFS).

## 6. Concept in one sentence

> **Backtracking builds an answer one choice at a time, prunes as soon as a partial answer breaks a rule, and undoes each choice to try the next; it can't beat the size of its output, so count that first.**

## 7. Free recall

Write everything you remember about backtracking, then compare with the key points.

<FreeRecall />

## 8. Lock it in

<ReviewDeck />

## 9. Practice on LeetCode

1. **Before you code, fill in the three rows** from 3a: one choice, invalid when, complete when. Then estimate the output size.
2. **25 minutes without help.** Then log the attempt honestly.
3. Problems you couldn't solve alone come back on the [Review](/review) page in 3 days.

<PracticeSet />

::: tip Python toolkit
`path[:]`, `list(path)` or `path.copy()` to record a snapshot. Strings are immutable, so `go(path + "(")` needs no undo (it makes a new string each call). `itertools.combinations`, `permutations` and `product` exist; use them to check your own output, but interviews want the hand-written version.
:::

## Experiment (≤ 24 hours)

1. Add a counter to your N-queens code that counts every call to `go`.
2. **Write your prediction first:** for n = 8, how many calls with pruning? Compare with 8⁸ = 16,777,216 brute-force boards.
3. Run it for n = 4 to 10 and note how fast the count grows. Then remove the pruning check (place queens anywhere, check only at the end) and run n = 6: how many times more calls?

## Stage 3 complete

That is the end of **Recursion & Trees**. Do the Stage 3 mastery check on the [road map](./#stage-3) before moving on.

---

[← Heaps & Top-K](./heaps) · [Road map](./) · Next stage: [Graph Traversal →](./graph-traversal)
