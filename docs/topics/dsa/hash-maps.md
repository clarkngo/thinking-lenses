---
title: Hash Maps
summary: O(1) lookup from array indexing plus a hash, kept fast by a feedback loop.
order: 103
stage: 1
lenses: [first-principles, feedback-loops, framing-the-problem]

checkpoints:
  pre1:
    kind: pretest
    q: "Among 100,000 numbers, find two that add up to a target. About how many steps does the best approach need?"
    options: ["About 5 billion", "About 100,000", "About 17"]
    answer: 1
    explain: "About 100,000: one pass, with one dictionary lookup per number. Checking every pair is the 5 billion."
  pre2:
    kind: pretest
    q: "Is a dict lookup always O(1)?"
    options: ["Yes, always", "O(1) on average; O(n) in the worst case"]
    answer: 1
    explain: "On average. If many keys land in the same slot, the lookup has to search through them. Section 3a shows when."
  pre3:
    kind: pretest
    q: "A hash table has 16 slots and holds 12 items. What is its load factor (items ÷ slots)?"
    accept: ["0.75", ".75", "3/4", "75%", "75"]
    explain: "0.75. That is exactly where Java's HashMap doubles its size. Section 3b."
  reflect:
    q: "In the game, what question did you answer for each number x?"
    options: ["Which pair adds up to the target?", "Have I already seen target − x?", "Is x bigger than the target?"]
    answer: 1
    explain: "One lookup per number instead of a scan for a partner. That reframing is section 3c."
  bucket:
    kind: predict
    q: "hash('alice') = 8203471923 and the table has 16 slots. Which slot is 'alice' in? (slot = hash mod 16)"
    accept: ["3"]
    explain: "8203471923 mod 16 = 3. Hash, then mod: two arithmetic steps, then an O(1) array read."
  collide:
    q: "A bad hash function sends every key to the same slot. What does a lookup cost now?"
    options: ["O(1)", "O(log n)", "O(n)"]
    answer: 2
    explain: "O(n): the slot holds all n items in a list, and you search it. That's why languages randomise string hashing, so attackers can't pick colliding keys."
  grow:
    q: "What does a hash map do when its load factor passes about 0.75?"
    options: ["Refuses new keys", "Doubles its slots and re-inserts every item", "Sorts its keys"]
    answer: 1
    explain: "It resizes: more slots, so the load factor drops back to about 0.375 and collisions fall again."
  amortized:
    q: "A resize moves every item, which is O(n). Why is insert still O(1) on average?"
    options:
      - "Resizes are rare: the size doubles each time, so all the moves add up to less than 2n"
      - "Items don't actually move"
      - "Resizes run in the background"
    answer: 0
    explain: "Resizes happen at 8, 16, 32, … items. Their moves add up to 8 + 16 + 32 + … < 2n, so each insert pays a constant share. That averaging is called amortized cost (Stage 6)."
  order:
    q: "In two_sum, why look up target − x BEFORE storing x?"
    options:
      - "So x can't pair with itself: with target 10 and a single 5, storing first would return 5 + 5"
      - "It's faster that way"
      - "Dictionaries can't hold a key that is being looked up"
    answer: 0
    explain: "Look, then store. With two real 5s, the second one finds the first: still correct."
  words:
    q: "Count how often each word appears in a book of n words. Best framing?"
    options: ["For each word, scan the whole book and count it", "One pass with a dict: word → count"]
    answer: 1
    explain: "The first is O(n²). The second asks 'what have I seen so far?' once per word: O(n). collections.Counter does it in one line."
  d1:
    kind: drill
    q: "Has this user ID already logged in today?"
    options: ["Hash map / set", "Sort", "Two pointers"]
    answer: 0
    explain: "Membership: a set, O(1) per check."
  d2:
    kind: drill
    q: "Group a list of words so that anagrams end up together."
    options: ["Hash map / set", "Sort", "Two pointers"]
    answer: 0
    explain: "A dict keyed by a signature that anagrams share, such as the sorted letters: 'eat' and 'tea' both map to 'aet'."
  d3:
    kind: drill
    q: "Print the scores from highest to lowest."
    options: ["Hash map / set", "Sort", "Two pointers"]
    answer: 1
    explain: "Hash maps have no useful order. You need order: sort."
  d4:
    kind: drill
    q: "A SORTED array: find two numbers that add up to the target, with O(1) extra memory."
    options: ["Hash map / set", "Sort", "Two pointers"]
    answer: 2
    explain: "The dict needs O(n) memory. Sorted input lets two pointers do it with none: the next stop."
  d5:
    kind: drill
    q: "Find the first character in a string that appears only once."
    options: ["Hash map / set", "Sort", "Two pointers"]
    answer: 0
    explain: "Count every character in one pass, then scan again for the first with count 1. Sorting would lose the original order."

template: |
  def two_sum(nums, target):
      seen = [[{}||dict()]]                  # value → index
      for i, x in enumerate(nums):
          if [[target - x]] in seen:
              return [[seen[target - x] ]], i
          seen[x] = [[i]]

recall:
  - "A hash map is an array plus a function: key → hash → mod capacity → slot index."
  - "Lookup, insert and delete are O(1) on average, because the slot is computed, not searched for."
  - "Two keys in the same slot is a collision; the slot then holds a small list that must be searched."
  - "Worst case O(n): every key collides (bad hash, or keys picked by an attacker)."
  - "Load factor = items ÷ slots. Above ~0.75 (Java) or ~2/3 (Python), the map doubles and re-inserts everything."
  - "Resizing is O(n) but rare, so inserts stay O(1) amortized."
  - "Reframe 'find a partner' as 'have I already seen what I need?': look up first, then store."
  - "No order: if you need sorted output, a hash map alone won't give it."

cards:
  - q: "What are the steps of a hash map lookup?"
    a: "Hash the key, take it mod the number of slots to get an index, read that slot of the array, compare keys in it."
  - q: "Average and worst-case cost of a dict lookup, and what causes the worst case?"
    a: "O(1) average, O(n) worst: many keys colliding in one slot (a poor hash function or deliberately chosen keys)."
  - q: "What is the load factor, and what happens when it gets too high?"
    a: "items ÷ slots. Past a threshold (0.75 in Java, about 2/3 in Python) the table doubles its slots and re-inserts everything."
  - q: "Why is the resize described as a balancing feedback loop?"
    a: "More inserts → higher load factor → more collisions → the map resizes → load factor drops. It watches its own crowding and corrects it."
  - q: "Why is insert O(1) amortized even though resizing is O(n)?"
    a: "Sizes double, so resize costs are 8 + 16 + 32 + … < 2n in total: a constant extra per insert."
  - q: "Two Sum in one pass: what do you store, and in which order do you look and store?"
    a: "Store value → index. For each x, first look up target − x, then store x (so x can't pair with itself)."
  - q: "What reframing turns many O(n²) pair problems into O(n)?"
    a: "From 'search for a partner' to 'remember what I have seen, and look up what I need'."
  - q: "Running prefix sums + a hash map solve which kind of problem?"
    a: "Counting subarrays with a given sum: a subarray i..j sums to k exactly when prefix[j] − prefix[i−1] = k, so count earlier prefixes equal to prefix − k (LeetCode 560)."

practice:
  - lc: 1
    title: Two Sum
    slug: two-sum
    level: Easy
    hint: "The game, as code. Look up target − x before you store x."
    sketch: |
      seen = {}
      for i, x in enumerate(nums):
          if target - x in seen:
              return [seen[target - x], i]
          seen[x] = i
  - lc: 242
    title: Valid Anagram
    slug: valid-anagram
    level: Easy
    hint: "Two words are anagrams when every letter appears the same number of times. Count both."
    sketch: |
      return Counter(s) == Counter(t)
  - lc: 49
    title: Group Anagrams
    slug: group-anagrams
    level: Medium
    hint: "Give every word a key that all its anagrams share, then group by that key in a dict of lists."
    sketch: |
      groups = defaultdict(list)
      for w in strs:
          groups["".join(sorted(w))].append(w)
      return list(groups.values())
  - lc: 128
    title: Longest Consecutive Sequence
    slug: longest-consecutive-sequence
    level: Medium
    hint: "Sorting is O(n log n); the problem asks for O(n). Put everything in a set. Only start counting from x when x − 1 is NOT in the set, so each run is walked once."
    sketch: |
      s = set(nums)
      best = 0
      for x in s:
          if x - 1 not in s:
              y = x
              while y + 1 in s:
                  y += 1
              best = max(best, y - x + 1)
      return best
  - lc: 560
    title: Subarray Sum Equals K
    slug: subarray-sum-equals-k
    level: Medium
    hint: "Negative numbers rule out a sliding window. Keep a running sum. A subarray ending here sums to k when an earlier running sum equals total − k: count those in a dict."
    sketch: |
      count = Counter({0: 1})
      total = ans = 0
      for x in nums:
          total += x
          ans += count[total - k]
          count[total] += 1
      return ans
  - lc: 149
    title: Max Points on a Line
    slug: max-points-on-a-line
    level: Hard
    hint: "Fix one point, then group the others by the direction to them. Store the direction as a reduced fraction (dx, dy) divided by their gcd, with a fixed sign, never as a float."
    sketch: |
      if len(points) <= 2:
          return len(points)
      best = 0
      for i, (x1, y1) in enumerate(points):
          slopes = Counter()
          for x2, y2 in points[i + 1:]:
              dx, dy = x2 - x1, y2 - y1
              g = gcd(dx, dy)
              dx, dy = dx // g, dy // g
              if dx < 0 or (dx == 0 and dy < 0):
                  dx, dy = -dx, -dy
              slopes[(dx, dy)] += 1
          best = max(best, max(slopes.values(), default=0) + 1)
      return best

arrays:
  twosum:
    mode: twosum
    nums: [4, 11, 7, 2, 15, 8, 6, 13]
    target: 21
    intro: "Find two numbers that add up to 21 in one pass. For each number x, decide: was its partner (21 − x) already seen? If not, store x in seen as value: index and move on."
    done: "Each number was looked at once, with one dict lookup. Checking pairs would compare each new number with every earlier one; the dict answers 'did I see 21 − x?' in one step instead."
---

# Hash Maps

<span class="lens-tag">first-principles</span><span class="lens-tag">feedback-loops</span><span class="lens-tag">framing-the-problem</span>

*Stage 1 · Foundations · stop 3 of 4*

::: tip How this page works (about 25 minutes)
You will **guess** first, **play one pass of Two Sum** before you see any rules, **fill in** the code, and finish by **writing down everything you remember**. Then 8 cards go into your review deck, and six LeetCode problems follow.
:::

## 0. Pretest

Answer before reading anything. Guessing wrong is fine: it makes the right answer stick harder when you meet it.

<Checkpoint id="pre1" />
<Checkpoint id="pre2" />
<Checkpoint id="pre3" />

## 1. Play: one pass, one lookup each

<ArrayPlay id="twosum" />

## 2. Reflect

<Checkpoint id="reflect" />

## 3. Look through the lenses

### 3a. First principles: an array plus a function

You already know one thing that is O(1): reading `a[i]` from an [array](./arrays-and-strings). A hash map reuses it.

```
key ──hash()──► big integer ──mod capacity──► slot index ──► array[index]
"alice"  →  8203471923  →  8203471923 % 16  →  slot ?
```

<Checkpoint id="bucket" />

A lookup is: hash the key (O(1) for a short key), compute the index (O(1)), read the slot (O(1)).

The only thing that can break this is **two keys landing in the same slot**: a *collision*. Then the slot holds a small list that must be searched.

<Checkpoint id="collide" />

So the honest answer to "is a dict lookup O(1)?" is: **O(1) on average, O(n) in the worst case**.

### 3b. Feedback loops: how it stays fast as it grows

The average number of items per slot is the **load factor**: `items / slots`. As you insert, it climbs, and so do collisions. The map watches it and corrects:

```
more inserts → load factor rises → more collisions → slower lookups
      ▲                                                     │
      └── load factor drops ◄── re-insert all items ◄── slots double when load factor > 0.75
```

That is a **balancing loop**. Java's `HashMap` resizes at 0.75; Python's `dict` resizes when it is about two-thirds full.

<Checkpoint id="grow" />
<Checkpoint id="amortized" />

### 3c. Framing the problem: change the question

Two candidates get the same interview problem: *return two numbers that add up to the target.*

- Candidate A frames it as *"find a pair"*, which suggests checking pairs: O(n²), about 5 billion checks on 100,000 numbers.
- Candidate B reframes it as *"for each number x, have I already seen target − x?"*, which is a lookup question, and lookups are what hash maps are for.

```python
def two_sum(nums, target):
    seen = {}                      # value → index
    for i, x in enumerate(nums):
        if target - x in seen:
            return seen[target - x], i
        seen[x] = i
```

<Checkpoint id="order" />

Now write it yourself. Scroll the code above out of view first.

<FillTemplate />

Many O(n²) problems become O(n) with the same move: **turn "search for a partner" into "remember what I have seen"**.

<Checkpoint id="words" />

## 4. Memory hooks

::: info The story
**The coat check.** Your ticket number says exactly which hook your coat is on, so fetching it takes one step however many coats there are. When two coats share a hook, the attendant has to look through both. When the hooks get crowded, the club adds a second rack.
:::

::: info The picture
**key → hash → mod → slot.** Four boxes and three arrows. Everything else is handling the case where two keys end up in the same box.
:::

::: info The rhyme
**Don't search for a partner: remember who you've met.** And: **look, then store.**
:::

::: info The numbers
Load factor **0.75** in Java, about **2/3** in Python. Resizes double, so the total moved is under **2n**. 100,000 numbers: **100,000** lookups instead of **~5 billion** pairs.
:::

## 5. Spot it: which tool?

<Checkpoint id="d1" />
<Checkpoint id="d2" />
<Checkpoint id="d3" />
<Checkpoint id="d4" />
<Checkpoint id="d5" />

**The tells:**

- "Have I seen this before?", "count how many", "group by" → hash map or set.
- Looking for a pair or complement → store what you have seen, look up what you need.
- Sums of subarrays with negative numbers → running sum + hash map.
- You need items in sorted order → a hash map won't help; it has no order.

## 6. Concept in one sentence

> **A hash map turns a key into an array index, so lookups are O(1) on average as long as keys spread out evenly and the table resizes before it gets crowded.**

## 7. Free recall

Write everything you remember about hash maps, then compare with the key points.

<FreeRecall />

## 8. Lock it in

<ReviewDeck />

## 9. Practice on LeetCode

1. **Before you code, write:** what the key is, what the value is, and the question you'll ask the map for each item.
2. **25 minutes without help.** Then log the attempt honestly.
3. Problems you couldn't solve alone come back on the [Review](/review) page in 3 days.

<PracticeSet />

::: tip Python toolkit
`dict`, `set`, `collections.Counter` (counts, and `c[k]` is 0 for a missing key), `collections.defaultdict(list)` for grouping. Keys must be hashable: use a tuple or a string, not a list. `math.gcd` for fractions as keys.
:::

## Experiment (≤ 24 hours)

Build a tiny hash map in about 25 lines: a list of 8 slots (each a list of `(key, value)` pairs), `put` and `get`, and **no resizing**.

1. Insert 10,000 random string keys and measure the average length of a slot's list.
2. **Write your prediction first.**
3. Add resizing (double the slots and re-insert when load factor > 0.75) and measure again. What is the average length now, and how many resizes happened?

---

[← Arrays & Strings](./arrays-and-strings) · [Road map](./) · Next stop: [Two Pointers →](./two-pointers)
