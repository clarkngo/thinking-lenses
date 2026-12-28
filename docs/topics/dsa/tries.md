---
title: Tries
summary: A tree of letters where every word is a path, so shared prefixes are stored once and a prefix lookup costs one step per letter.
order: 504
stage: 5
lenses: [deconstructing-complexity, first-principles, pattern-recognition]

checkpoints:
  pre1:
    kind: pretest
    q: "A dictionary holds 100,000 words. Checking each with startswith('pro') takes 100,000 comparisons. How many steps does a trie need to reach the node for 'pro'?"
    options: ["3", "About 17", "100,000"]
    answer: 0
    explain: "3: one step per letter of the prefix, however many words the trie holds. Everything below that node starts with 'pro'."
  pre2:
    kind: pretest
    q: "'car' and 'cart' are both in a trie. How many nodes do they share?"
    accept: ["3", "three"]
    explain: "3: c, a and r. 'cart' adds one node, t. Words with a common prefix share its path."
  pre3:
    kind: pretest
    q: "A Python set of words answers 'is X a word?' in O(1) on average. Can it answer 'does any word start with X?' quickly?"
    options: ["Yes", "No: it has to check the words one by one"]
    answer: 1
    explain: "No. Hashing scatters words with the same prefix to unrelated slots. A trie keeps them together on one path."
  reflect:
    q: "In the game, 'car' was a word but 'ca' only a prefix. What told them apart?"
    options: ["The node for 'car' is marked as a word end; the node for 'ca' isn't", "'car' is longer", "'ca' has two children"]
    answer: 0
    explain: "Both paths exist. Only the end-of-word mark says a word stops there. Forget it and every prefix looks like a word."
  nodes:
    kind: predict
    q: "Insert 'tea', 'ten' and 'ted' into an empty trie. How many nodes are there, not counting the root?"
    accept: ["5", "five"]
    explain: "t and e are shared, then a, n and d branch off: 5 nodes for 9 letters."
  node:
    q: "What does one trie node hold, in the usual Python version?"
    options: ["A dict from letter to child node, plus an end-of-word mark", "A list of all the words below it", "A single letter and a next pointer"]
    answer: 0
    explain: "children = {letter: node} and an end flag. The letter itself lives in the parent's dict key."
  cost:
    q: "Looking up a word of length L in a trie that holds n words costs?"
    options: ["O(L)", "O(n)", "O(L log n)"]
    answer: 0
    explain: "One dict lookup per letter. n doesn't appear at all, which is the point."
  memory:
    q: "Does a trie use less memory than a set of the same words?"
    options: ["Not necessarily: shared prefixes save letters, but every node is its own dict", "Always less", "Always more"]
    answer: 0
    explain: "In Python an empty dict alone is about 64 bytes, far more than one character. A trie wins on prefix questions, not usually on memory."
  wordsearch:
    q: "Find which of 10,000 words appear in a letter grid. Why build a trie of the words?"
    options:
      - "One search over the grid checks all words at once and abandons a path as soon as it isn't any word's prefix"
      - "Tries are faster than sets for exact lookups"
      - "It sorts the words"
    answer: 0
    explain: "Searching once per word repeats the grid walk 10,000 times. With a trie, the walk follows the trie and stops the moment no word continues."
  d1:
    kind: drill
    q: "Suggest completions after each letter the user types, from a dictionary that keeps growing."
    options: ["Trie", "Hash set", "Sort + binary search", "Sliding window"]
    answer: 0
    explain: "Each typed letter moves one step down the trie; new words slot in without re-sorting."
  d2:
    kind: drill
    q: "Is this username already taken?"
    options: ["Trie", "Hash set", "Sort + binary search", "Sliding window"]
    answer: 1
    explain: "An exact-match question: a set, O(1) on average."
  d3:
    kind: drill
    q: "Replace every word in a sentence with its shortest root from a dictionary (e.g. 'cattle' → 'cat')."
    options: ["Trie", "Hash set", "Sort + binary search", "Sliding window"]
    answer: 0
    explain: "Walk each word down the trie of roots and stop at the first end-of-word mark (LeetCode 648)."
  d4:
    kind: drill
    q: "The longest substring of a string with no repeated character."
    options: ["Trie", "Hash set", "Sort + binary search", "Sliding window"]
    answer: 3
    explain: "A contiguous range that grows and shrinks."
  d5:
    kind: drill
    q: "A fixed, sorted word list: how many words come between 'apple' and 'banana'?"
    options: ["Trie", "Hash set", "Sort + binary search", "Sliding window"]
    answer: 2
    explain: "Two binary searches give the two positions; subtract. No need for a tree."

template: |
  class Trie:
      def __init__(self):
          self.root = {}

      def insert(self, word):
          node = self.root
          for ch in word:
              node = node.[[setdefault(ch, {})]]
          node["$"] = [[True]]                 # end-of-word mark

      def starts_with(self, prefix):
          node = self.root
          for ch in prefix:
              if ch [[not in node]]:
                  return False
              node = [[node[ch] ]]
          return True

recall:
  - "A trie is a tree of letters: each word is a path from the root, and words with a common prefix share it."
  - "A node is a dict {letter: child} plus an end-of-word mark."
  - "Insert: walk the letters, creating missing children; mark the last node as a word end."
  - "Search a word: walk the letters; it's a word only if the path exists AND the last node is marked."
  - "Starts with: walk the letters; true if the path exists. Everything below that node has the prefix."
  - "Costs are O(L) per operation for a string of length L, independent of how many words are stored."
  - "Hash sets can't answer prefix questions; tries trade memory (a dict per node) for that ability."
  - "Tells: prefixes, autocomplete, 'starts with', shortest root, many words searched at once in a grid."

cards:
  - q: "What is a trie?"
    a: "A tree where each edge is a letter and each word is a path from the root. Shared prefixes are stored once."
  - q: "What does a trie node store?"
    a: "Its children ({letter: node}) and whether a word ends here. The letter is the key in the parent's dict."
  - q: "Why does a trie need an end-of-word mark?"
    a: "To tell a word from a prefix: with 'cart' inserted, the path c-a-r exists, but 'car' is a word only if its node is marked."
  - q: "Cost of insert, search and startsWith?"
    a: "O(L) each, L = length of the string. The number of stored words doesn't matter."
  - q: "Why can't a hash set do prefix search fast?"
    a: "Hashing sends words with the same prefix to unrelated slots; you'd have to test every word."
  - q: "Search with '.' wildcards (LeetCode 211): how?"
    a: "DFS down the trie: a letter follows one child, a '.' tries every child. Succeed if you reach the end on a marked node."
  - q: "Word Search II: why a trie?"
    a: "One DFS over the grid follows the trie of all words at once and stops when no word has the current prefix; remove found words to prune."
  - q: "Trie vs sorted list + binary search for prefixes?"
    a: "Both find a prefix range. A sorted list is simpler for a fixed list; a trie handles insertions and letter-by-letter typing without re-sorting."

practice:
  - lc: 14
    title: Longest Common Prefix
    slug: longest-common-prefix
    level: Easy
    hint: "In trie terms: walk down while there's exactly one child. Simpler: start with the first word and trim it until every word starts with it."
    sketch: |
      prefix = strs[0]
      for s in strs[1:]:
          while not s.startswith(prefix):
              prefix = prefix[:-1]
      return prefix
  - lc: 208
    title: Implement Trie (Prefix Tree)
    slug: implement-trie-prefix-tree
    level: Medium
    hint: "The template, plus search. Share one walk helper between search and startsWith; they differ only in checking the end mark."
    sketch: |
      class Trie:
          def __init__(self):
              self.root = {}

          def insert(self, word):
              node = self.root
              for ch in word:
                  node = node.setdefault(ch, {})
              node["$"] = True

          def _walk(self, s):
              node = self.root
              for ch in s:
                  if ch not in node:
                      return None
                  node = node[ch]
              return node

          def search(self, word):
              node = self._walk(word)
              return node is not None and "$" in node

          def startsWith(self, prefix):
              return self._walk(prefix) is not None
  - lc: 1268
    title: Search Suggestions System
    slug: search-suggestions-system
    level: Medium
    hint: "Insert the products in sorted order and let every node keep the first 3 words that pass through it. Then each typed letter is one step down."
    sketch: |
      trie = {}
      for p in sorted(products):
          node = trie
          for ch in p:
              node = node.setdefault(ch, {})
              node.setdefault("#", [])
              if len(node["#"]) < 3:
                  node["#"].append(p)
      out, node = [], trie
      for ch in searchWord:
          node = node.get(ch, {})
          out.append(node.get("#", []))
      return out
  - lc: 211
    title: Design Add and Search Words Data Structure
    slug: design-add-and-search-words-data-structure
    level: Medium
    hint: "A trie, with search as a DFS: a letter follows one child, a '.' tries every child."
    sketch: |
      class WordDictionary:
          def __init__(self):
              self.root = {}

          def addWord(self, word):
              node = self.root
              for ch in word:
                  node = node.setdefault(ch, {})
              node["$"] = True

          def search(self, word):
              def dfs(node, i):
                  if i == len(word):
                      return "$" in node
                  if word[i] == ".":
                      return any(dfs(child, i + 1) for ch, child in node.items() if ch != "$")
                  return word[i] in node and dfs(node[word[i]], i + 1)
              return dfs(self.root, 0)
  - lc: 648
    title: Replace Words
    slug: replace-words
    level: Medium
    hint: "Trie of the roots. Walk each sentence word down it and stop at the first end mark; if the path breaks first, keep the word."
    sketch: |
      trie = {}
      for root in dictionary:
          node = trie
          for ch in root:
              node = node.setdefault(ch, {})
          node["$"] = True
      def shortest(word):
          node = trie
          for i, ch in enumerate(word):
              if ch not in node:
                  return word
              node = node[ch]
              if "$" in node:
                  return word[:i + 1]
          return word
      return " ".join(shortest(w) for w in sentence.split())
  - lc: 212
    title: Word Search II
    slug: word-search-ii
    level: Hard
    hint: "Backtracking on the grid, guided by a trie of all the words: only step to a neighbour whose letter is a child of the current node. Store the whole word at its end node, and remove branches once they're used up."
    sketch: |
      trie = {}
      for w in words:
          node = trie
          for ch in w:
              node = node.setdefault(ch, {})
          node["$"] = w
      rows, cols = len(board), len(board[0])
      found = []
      def dfs(r, c, parent):
          ch = board[r][c]
          node = parent[ch]
          if "$" in node:
              found.append(node.pop("$"))
          board[r][c] = "#"
          for nr, nc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
              if 0 <= nr < rows and 0 <= nc < cols and board[nr][nc] in node:
                  dfs(nr, nc, node)
          board[r][c] = ch
          if not node:
              parent.pop(ch)
      for r in range(rows):
          for c in range(cols):
              if board[r][c] in trie:
                  dfs(r, c, trie)
      return found

plays:
  trie:
    mode: trie
    words: [car, cart, cat, dog, dot]
    queries: [ca, car, cab, do, dot]
    intro: "Build a trie of five words, one letter at a time: follow the child if it's already there, create it if it isn't. Then look up five strings. Double rings mark the end of a word."
    done: "16 letters became 9 nodes, because 'car', 'cart' and 'cat' share 'ca', and 'dog' and 'dot' share 'do'. Every lookup walked one node per letter, so a dictionary of a million words would answer 'ca' just as fast."
---

# Tries

<span class="lens-tag">deconstructing-complexity</span><span class="lens-tag">first-principles</span><span class="lens-tag">pattern-recognition</span>

*Stage 5 · Optimization · stop 4 of 4*

::: tip How this page works (about 25 minutes)
You will **guess** first, **build a trie letter by letter** before you see any rules, **fill in** the code, and finish by **writing down everything you remember**. Then 8 cards go into your review deck, and six LeetCode problems follow.
:::

## 0. Pretest

Answer before reading anything. Guessing wrong is fine: it makes the right answer stick harder when you meet it.

<Checkpoint id="pre1" />
<Checkpoint id="pre2" />
<Checkpoint id="pre3" />

## 1. Play: build the trie

<ChoicePlay id="trie" />

## 2. Reflect

<Checkpoint id="reflect" />

## 3. Look through the lenses

### 3a. Deconstructing complexity: a word is a path

An autocomplete box over 100,000 words: checking every word with `startswith` is 100,000 comparisons per keystroke. Break the words into their letters instead, and store each **prefix** once:

```
            (root)
           /      \
          c        d
          |        |
          a        o
         / \      / \
        r   t*   g*  t*
        |*
        t*              * = a word ends here
```

<Checkpoint id="nodes" />

Every word is a path from the root. Everything below the node for "ca" starts with "ca". Two parts make a node:

<Checkpoint id="node" />

```python
class Trie:
    def __init__(self):
        self.root = {}

    def insert(self, word):
        node = self.root
        for ch in word:
            node = node.setdefault(ch, {})   # follow, or create and follow
        node["$"] = True                     # end-of-word mark

    def starts_with(self, prefix):
        node = self.root
        for ch in prefix:
            if ch not in node:
                return False
            node = node[ch]
        return True
```

Now write it yourself. Scroll the code above out of view first.

<FillTemplate />

### 3b. First principles: the cost is the length of the word

A trie lookup is one dict step per letter. Nothing in it depends on how many words are stored.

<Checkpoint id="cost" />

| Question | Hash set | Sorted list | Trie |
|---|---|---|---|
| Is "car" a word? | O(L) average | O(L log n) | O(L) |
| Does any word start with "ca"? | O(n · L): check all | O(L log n): binary search | O(L) |
| Add a word | O(L) | O(n): shift to keep it sorted | O(L) |
| Memory | low | low | high: a dict per node |

<Checkpoint id="memory" />

### 3c. Pattern recognition: when prefixes are the question

| Tell | Trie use |
|---|---|
| "starts with", autocomplete, suggestions per keystroke | walk to the prefix node, list what's below |
| shortest root / longest prefix of a word in a dictionary | walk the word down, stop at the first (or last) end mark |
| wildcards like "b.d" | DFS: a letter follows one child, "." tries every child |
| many words searched at once in a grid or text | one search guided by the trie, pruned when no word continues |

<Checkpoint id="wordsearch" />

## 4. Memory hooks

::: info The story
**Searching your phone contacts.** Type "c" and only names starting with C remain; type "a" and only "Ca…" names remain. Each letter is one step, however many contacts you have.
:::

::: info The picture
**A family tree of words**, where words that share a beginning share ancestors. Double rings mark where a real word ends.
:::

::: info The rhyme
**Path for the prefix, mark for the word.**
:::

::: info The numbers
car, cart, cat, dog, dot: **16** letters, **9** nodes. A prefix lookup: **L** steps, whether the trie holds 5 words or **100,000**.
:::

## 5. Spot it: which tool?

<Checkpoint id="d1" />
<Checkpoint id="d2" />
<Checkpoint id="d3" />
<Checkpoint id="d4" />
<Checkpoint id="d5" />

**The tells:**

- "Prefix", "starts with", autocomplete, a dictionary of words → trie.
- Exact matches only → a hash set is simpler.
- A fixed sorted list and range questions → binary search.

## 6. Concept in one sentence

> **A trie stores words as paths of letters, so words that share a prefix share nodes and any prefix lookup takes one step per letter, however many words are stored.**

## 7. Free recall

Write everything you remember about tries, then compare with the key points.

<FreeRecall />

## 8. Lock it in

<ReviewDeck />

## 9. Practice on LeetCode

1. **Before you code, write:** what each node stores, where the end mark goes, and what the walk does on a missing letter.
2. **25 minutes without help.** Then log the attempt honestly.
3. Problems you couldn't solve alone come back on the [Review](/review) page in 3 days.

<PracticeSet />

::: tip Python toolkit
`node.setdefault(ch, {})` follows or creates in one call. A nested dict is the whole trie; use a key like `"$"` (not a letter) for the end mark, or store the word itself there. `str.startswith` and `bisect` for the sorted-list alternative.
:::

## Experiment (≤ 24 hours)

1. Load a word list (e.g. `/usr/share/dict/words` on macOS or Linux) into a set, a sorted list and your trie.
2. **Write your prediction first:** for 1,000 random 3-letter prefixes, rank the three by the time to count the words with each prefix, and guess the trie's memory compared with the set's.
3. Measure the times, and memory with `tracemalloc`. Which surprised you?

## Stage 5 complete

That is the end of **Optimization**. Do the Stage 5 mastery check on the [road map](./#stage-5) before moving on.

---

[← Intervals](./intervals) · [Road map](./) · Next stage: [Amortized Analysis →](./amortized-analysis)
