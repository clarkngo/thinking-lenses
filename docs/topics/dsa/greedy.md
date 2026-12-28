---
title: Greedy
summary: Take the best-looking choice now and never look back. Safe only when you can prove that choice never makes the rest worse.
order: 501
stage: 5
lenses: [second-order, first-principles, testing-not-guessing]

checkpoints:
  pre1:
    kind: pretest
    q: "Coins are 1, 3 and 4. You must pay 6 with as few coins as possible. Does 'always take the biggest coin that fits' work?"
    options: ["Yes", "No"]
    answer: 1
    explain: "No. Biggest first gives 4 + 1 + 1, three coins. 3 + 3 is two. The game starts with coins where it does work."
  pre2:
    kind: pretest
    q: "One meeting room, many requested meetings. To fit in as many meetings as possible, which do you book first?"
    options: ["The shortest meeting", "The one that starts earliest", "The one that ends earliest"]
    answer: 2
    explain: "The one that ends earliest: it leaves the most time for everything else. Shortest and earliest-start both have counterexamples. Section 3b."
  pre3:
    kind: pretest
    q: "A greedy algorithm gives the right answer on all five examples you tried. Is it correct?"
    options: ["Yes, five is plenty", "Not necessarily"]
    answer: 1
    explain: "Not necessarily. With coins 1, 3, 4, biggest-first is right for 1, 2, 3, 4 and 5 and wrong for 6. Section 3c shows how to hunt for the counterexample."
  reflect:
    q: "In the game, why did taking the biggest coin first go wrong in the later rounds?"
    options:
      - "The big coin left an amount that only small coins could pay"
      - "The biggest coin was worth less than the others"
      - "It took too many steps to decide"
    answer: 0
    explain: "4 from 6 leaves 2, which costs two 1s. The choice looked best now, but it decided what was left later. That's the second-order effect."
  later:
    q: "Pay 15 with coins 1, 5 and 11. What does taking 11 first leave you with?"
    options: ["4, which costs four 1s: five coins in total", "4, which costs one coin", "Nothing: 11 is the answer"]
    answer: 0
    explain: "11 + 1 + 1 + 1 + 1 = five coins, while 5 + 5 + 5 is three. The first choice was best locally and worst for what it left behind."
  us:
    q: "Why does biggest-first work for coins 1, 5, 10, 25?"
    options:
      - "Each coin can be swapped for bigger ones without needing more coins, so the biggest coin that fits is always part of some best answer"
      - "Because there are four coins"
      - "It doesn't; it just works on most amounts"
    answer: 0
    explain: "In this coin system, any set of smaller coins that adds up to 25 or more can be replaced by a 25 using no more coins. Checked by brute force: biggest-first is optimal for every amount from 1 to 100."
  exchange:
    q: "Exchange argument for 'earliest end first': some best schedule starts with meeting X instead of E, the meeting that ends earliest. What can you do?"
    options:
      - "Swap X for E: E ends no later than X, so it clashes with nothing X didn't clash with, and the count stays the same"
      - "Nothing: the two schedules are different"
      - "Remove X and add two other meetings"
    answer: 0
    explain: "So some best schedule starts with E. Repeat the argument on what's left, and greedy matches a best schedule at every step."
  shortest:
    kind: predict
    q: "Meetings [1, 10], [9, 12] and [11, 20]. How many fit in one room if you always book the shortest meeting first?"
    accept: ["1", "one"]
    explain: "Just one: [9, 12] is the shortest and clashes with both others. Earliest end first books [1, 10] and [11, 20]: two."
  failcount:
    kind: predict
    q: "Coins 1, 3, 4. Of the amounts 1 to 100, how many does biggest-first get wrong? (A brute-force check counted them.)"
    options: ["0", "About 5", "About 25", "All of them"]
    answer: 2
    explain: "24 of them: 6, 10, 14, 18, … every amount that leaves 2 after the 4s. Five passing examples proved nothing."
  d1:
    kind: drill
    q: "Fewest coins to pay an amount, with any set of coin values."
    options: ["Greedy", "Dynamic programming", "Sort + sweep"]
    answer: 1
    explain: "Biggest-first fails for coin sets like 1, 3, 4. Try every last coin: that's the next stop."
  d2:
    kind: drill
    q: "Can you reach the last index, if each cell says how far you may jump from it?"
    options: ["Greedy", "Dynamic programming", "Sort + sweep"]
    answer: 0
    explain: "Keep the farthest index reachable so far. If you ever stand beyond it, you're stuck. O(n), no table needed."
  d3:
    kind: drill
    q: "Maximum profit from a stock if you may buy and sell as many times as you like."
    options: ["Greedy", "Dynamic programming", "Sort + sweep"]
    answer: 0
    explain: "Take every rising day: the sum of all positive day-to-day changes. No future choice can do better."
  d4:
    kind: drill
    q: "The longest increasing subsequence of an array."
    options: ["Greedy", "Dynamic programming", "Sort + sweep"]
    answer: 1
    explain: "Taking each larger number as soon as you see it fails on [1, 5, 2, 3]. You need the best answer ending at each index: DP."
  d5:
    kind: drill
    q: "Give each child at most one cookie; a child is happy if the cookie is at least their greed. Maximise happy children."
    options: ["Greedy", "Dynamic programming", "Sort + sweep"]
    answer: 0
    explain: "Sort both. Give the smallest cookie that satisfies the least greedy child. A bigger cookie would be wasted on them."

template: |
  def max_meetings(meetings):
      count, free_at = 0, float('-inf')
      for start, end in sorted(meetings, key=lambda m: [[m[1] ]]):
          if start >= [[free_at]]:
              count += 1
              free_at = [[end]]
      return [[count]]

recall:
  - "Greedy: at each step take the choice that looks best right now, and never undo it."
  - "It's fast (often a sort plus one pass) but only correct when the local best never makes the rest of the problem worse."
  - "The danger is second-order: a choice also decides what's left. Coins 1, 3, 4 paying 6: 4 first leaves 2 = 1 + 1."
  - "Prove it with an exchange argument: take any best answer and swap in the greedy choice without making it worse."
  - "One room, most meetings: sort by END time, book each meeting that starts after the last booked one ends."
  - "Shortest-first and earliest-start-first both fail for meetings; earliest-end-first is the one with a proof."
  - "Test before trusting: compare greedy with brute force on many small random inputs and look for one counterexample."
  - "If greedy fails, you need to remember several options for the past: dynamic programming."

cards:
  - q: "What makes an algorithm greedy?"
    a: "It makes the locally best choice at each step and never revisits it."
  - q: "Coins 1, 3, 4: why does biggest-first fail on 6?"
    a: "4 leaves 2, which costs 1 + 1: three coins. 3 + 3 is two. The first choice decided what was left."
  - q: "What is an exchange argument?"
    a: "Take any optimal answer that differs from greedy's first choice, swap greedy's choice in, and show the answer is no worse. Then repeat on the rest."
  - q: "Max non-overlapping meetings in one room: the greedy rule?"
    a: "Sort by end time. Book a meeting if it starts at or after the end of the last booked one."
  - q: "Why does earliest END win, not shortest or earliest start?"
    a: "Ending earliest leaves the most room for everything after. Counterexamples: [1, 10], [9, 12], [11, 20] breaks shortest-first; one long early meeting breaks earliest-start."
  - q: "How do you test a greedy idea before trusting it?"
    a: "Write a brute-force solver for tiny inputs and compare on thousands of random cases. One mismatch kills the idea."
  - q: "Jump Game: the greedy?"
    a: "Track the farthest index reachable. For each i up to it, farthest = max(farthest, i + nums[i]). Reachable if farthest ≥ last index."
  - q: "Greedy failed. What next?"
    a: "Dynamic programming: keep the best answer for every smaller subproblem instead of committing to one choice."

practice:
  - lc: 455
    title: Assign Cookies
    slug: assign-cookies
    level: Easy
    hint: "Sort both lists. Walk the cookies from smallest; give one to the least greedy unfed child it satisfies."
    sketch: |
      g.sort()
      s.sort()
      child = 0
      for cookie in s:
          if child < len(g) and cookie >= g[child]:
              child += 1
      return child
  - lc: 122
    title: Best Time to Buy and Sell Stock II
    slug: best-time-to-buy-and-sell-stock-ii
    level: Medium
    hint: "Any profitable trade is a sum of single-day rises. Collect every rise."
    sketch: |
      return sum(max(0, b - a) for a, b in zip(prices, prices[1:]))
  - lc: 55
    title: Jump Game
    slug: jump-game
    level: Medium
    hint: "Keep the farthest index you could reach. If i ever passes it, you're stuck."
    sketch: |
      farthest = 0
      for i, jump in enumerate(nums):
          if i > farthest:
              return False
          farthest = max(farthest, i + jump)
      return True
  - lc: 134
    title: Gas Station
    slug: gas-station
    level: Medium
    hint: "If total gas < total cost, no start works. Otherwise, whenever the tank goes negative, no station from the current start up to here can be the start: begin again at the next one."
    sketch: |
      if sum(gas) < sum(cost):
          return -1
      start = tank = 0
      for i in range(len(gas)):
          tank += gas[i] - cost[i]
          if tank < 0:
              start, tank = i + 1, 0
      return start
  - lc: 763
    title: Partition Labels
    slug: partition-labels
    level: Medium
    hint: "Record each letter's last position. Extend the current part to the furthest last position of any letter inside it; cut when you reach it."
    sketch: |
      last = {ch: i for i, ch in enumerate(s)}
      out, start, end = [], 0, 0
      for i, ch in enumerate(s):
          end = max(end, last[ch])
          if i == end:
              out.append(end - start + 1)
              start = i + 1
      return out
  - lc: 135
    title: Candy
    slug: candy
    level: Hard
    hint: "One pass can't see both neighbours. Left to right, fix 'higher than the left neighbour'; right to left, fix 'higher than the right neighbour' with max, so you don't break the first pass."
    sketch: |
      n = len(ratings)
      candy = [1] * n
      for i in range(1, n):
          if ratings[i] > ratings[i - 1]:
              candy[i] = candy[i - 1] + 1
      for i in range(n - 2, -1, -1):
          if ratings[i] > ratings[i + 1]:
              candy[i] = max(candy[i], candy[i + 1] + 1)
      return sum(candy)

plays:
  coins:
    mode: coins
    rounds:
      - { coins: [25, 10, 5, 1], amount: 63 }
      - { coins: [4, 3, 1], amount: 6 }
      - { coins: [11, 5, 1], amount: 15 }
    intro: "Pay each amount exactly, using as few coins as you can. Tap coins one at a time. After each round you'll see the fewest possible, and what 'always take the biggest coin that fits' would have done."
    done: "With US coins, the biggest coin is always safe. With 1, 3, 4 and 1, 5, 11 it isn't: the big coin looks best now but leaves an amount only small coins can pay. Greedy is only right when you can prove the local choice never hurts what's left."
---

# Greedy

<span class="lens-tag">second-order</span><span class="lens-tag">first-principles</span><span class="lens-tag">testing-not-guessing</span>

*Stage 5 · Optimization · stop 1 of 4*

::: tip How this page works (about 25 minutes)
You will **guess** first, **pay with coins** before you see any rules, **fill in** the code, and finish by **writing down everything you remember**. Then 8 cards go into your review deck, and six LeetCode problems follow.
:::

## 0. Pretest

Answer before reading anything. Guessing wrong is fine: it makes the right answer stick harder when you meet it.

<Checkpoint id="pre1" />
<Checkpoint id="pre2" />
<Checkpoint id="pre3" />

## 1. Play: pay with the fewest coins

<ChoicePlay id="coins" />

## 2. Reflect

<Checkpoint id="reflect" />

## 3. Look through the lenses

### 3a. Second-order thinking: a choice also decides what's left

A greedy algorithm makes the choice that looks best **right now** and never revisits it. That's why it's fast: usually one sort and one pass. The first-order effect of taking the biggest coin is good: it pays the most at once. The second-order effect is what it leaves behind.

```
coins 1, 3, 4 — pay 6

take 4 (best now)   → leaves 2 → 1 + 1      → 3 coins
take 3              → leaves 3 → 3          → 2 coins
```

<Checkpoint id="later" />

So the question for any greedy idea is never "is this choice good?" It's **"can this choice ever make the rest of the problem worse?"**

<Checkpoint id="us" />

### 3b. First principles: prove it with an exchange argument

One meeting room, a list of requested meetings, and you want to book as many as possible. Three greedy rules suggest themselves: shortest first, earliest start first, earliest end first. Only one is right.

<Checkpoint id="shortest" />

The proof for **earliest end first** is an *exchange argument*: start from any best schedule and show that swapping in the greedy choice doesn't make it worse.

<Checkpoint id="exchange" />

```python
def max_meetings(meetings):
    count, free_at = 0, float('-inf')
    for start, end in sorted(meetings, key=lambda m: m[1]):   # earliest end first
        if start >= free_at:
            count += 1
            free_at = end
    return count
```

O(n log n) for the sort, then one pass. Now write it yourself. Scroll the code above out of view first.

<FillTemplate />

### 3c. Testing, not guessing: hunt for the counterexample

Greedy ideas are easy to believe and easy to get wrong. Before trusting one, compare it with a brute-force solver on many small inputs:

```python
import random
for _ in range(10_000):
    case = random_small_input()
    assert greedy(case) == brute_force(case), case    # one failure is enough
```

<Checkpoint id="failcount" />

Brute force is too slow for real inputs, but on tiny ones it's the truth. A few seconds of random testing either finds the counterexample or gives you real confidence.

## 4. Memory hooks

::: info The story
**The hungry traveller** who eats everything at the first restaurant, then finds the only food for 50 miles costs double. Every meal was the best one available at the time.
:::

::: info The picture
**A one-way door.** Greedy walks through the best-looking door and it locks behind it. Before you go through, prove no better route needed the other door.
:::

::: info The rhyme
**Best now must not be worse later.** And: **end earliest, fit the most.**
:::

::: info The numbers
Coins 1, 3, 4: biggest-first is wrong for **24** of the amounts 1–100, starting at **6**. US coins: wrong for **0**.
:::

## 5. Spot it: greedy or not?

<Checkpoint id="d1" />
<Checkpoint id="d2" />
<Checkpoint id="d3" />
<Checkpoint id="d4" />
<Checkpoint id="d5" />

**The tells:**

- "Maximum number of …", "minimum number of …" with a natural order (by end time, by size, by deadline) → try greedy, then try to break it.
- The best choice now can't limit later choices → greedy.
- A choice now changes which options exist later (coins, subsequences, knapsack) → dynamic programming.

## 6. Concept in one sentence

> **Greedy takes the best-looking choice at every step and never looks back, which is correct only when you can show that choice never makes the rest of the problem worse.**

## 7. Free recall

Write everything you remember about greedy algorithms, then compare with the key points.

<FreeRecall />

## 8. Lock it in

<ReviewDeck />

## 9. Practice on LeetCode

1. **Before you code, write:** the greedy rule in one sentence, and one input that might break it.
2. **25 minutes without help.** Then log the attempt honestly.
3. Problems you couldn't solve alone come back on the [Review](/review) page in 3 days.

<PracticeSet />

::: tip Python toolkit
`sorted(items, key=lambda x: x[1])` to sort by a field. `zip(a, a[1:])` for neighbouring pairs. `float('-inf')` as "nothing booked yet". `random` for counterexample hunts.
:::

## Experiment (≤ 24 hours)

1. Write `greedy_coins(coins, amount)` (biggest first) and a brute-force `fewest_coins` that tries every combination.
2. **Write your prediction first:** for the coins 1, 7, 10, what's the smallest amount where greedy is wrong?
3. Run both for every amount from 1 to 100. Were you right? Then find a three-coin set of your own where greedy fails before 10.

---

[← Union-Find](./union-find) · [Road map](./) · Next stop: [Dynamic Programming →](./dynamic-programming)
