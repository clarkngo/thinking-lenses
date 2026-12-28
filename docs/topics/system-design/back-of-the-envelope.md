---
title: Back-of-the-Envelope Estimates
summary: Before drawing boxes, turn users into requests per second, bytes per year and bandwidth. Five multiplications decide whether you need one server or a fleet.
lenses: [first-principles, deconstructing-complexity, testing-not-guessing]
order: 101
stage: 1

checkpoints:
  pre1:
    kind: pretest
    q: "1 million requests a day is roughly how many per second?"
    options: ["About 12", "About 1,000", "About 100"]
    answer: 0
    explain: "A day has 86,400 seconds, about 10⁵. 10⁶ ÷ 10⁵ ≈ 10 (exactly 11.6). Remember this one: it converts every 'per day' in an interview."
  pre2:
    kind: pretest
    q: "A photo app has 10 million daily users. Which is likely bigger: photo views or uploads?"
    options: ["Views, by roughly 100× or more", "Uploads", "About equal"]
    answer: 0
    explain: "Most social apps are read-heavy. The read:write ratio decides where to spend effort: caches and CDNs for reads, durable storage for writes."
  pre3:
    kind: pretest
    q: "Why estimate before designing?"
    options:
      - "The numbers decide the design: 10 requests/s fits one small server; 100,000/s needs caching, sharding and many machines"
      - "Interviewers like arithmetic"
      - "To get exact capacity numbers"
    answer: 0
    explain: "An estimate within 2–3× is enough to choose between designs that differ by 100×."
  reflect:
    q: "Across the game, which single input moved the answers most?"
    options:
      - "The per-user behaviour (views and uploads per day): every number downstream is a multiple of it"
      - "The number of seconds in a day"
      - "The replica count"
    answer: 0
    explain: "Users × actions per user is the root of every estimate. State that assumption out loud; it's the one most worth checking."
  chain:
    q: "What's the usual chain of an estimate?"
    options:
      - "Users → actions per day → per second (÷ 86,400) → peak (× 2–5) → bytes per action → storage per year and bandwidth"
      - "Servers → users → cost"
      - "Start from the database size"
    answer: 0
    explain: "Deconstruct into a chain of simple multiplications, each with a stated assumption."
  qps:
    kind: predict
    q: "100 million requests a day. Average requests per second, to the nearest hundred?"
    accept: ["1200", "1,200", "1100", "1,100", "1157", "1160", "1,157", "1,160"]
    explain: "10⁸ ÷ 86,400 ≈ 1,157. With the shortcut: 10⁸ ÷ 10⁵ = 1,000, close enough to know it's 'about a thousand, so a few servers'."
  units:
    q: "A service sends 500 MB/s. In network terms, that's about…"
    options: ["4 Gbit/s", "500 Mbit/s", "40 Gbit/s"]
    answer: 0
    explain: "Bytes to bits: × 8. 500 × 8 = 4,000 Mbit/s = 4 Gbit/s. Network links are quoted in bits, storage in bytes."
  powers:
    q: "Which reference numbers are worth memorising?"
    options:
      - "1 day ≈ 10⁵ s, 1 year ≈ 3 × 10⁷ s, 1 KB/MB/GB/TB/PB = 10³/10⁶/10⁹/10¹²/10¹⁵ bytes, 1 Gbit/s ≈ 125 MB/s"
      - "Every server's exact price"
      - "None: look them up"
    answer: 0
    explain: "With a dozen anchors you can estimate anything in your head, which is the point."
  sanity:
    q: "Your estimate says a chat app with 1 million users needs 50 PB of storage a year. What do you do?"
    options:
      - "Sanity-check: 50 PB ÷ 1M users = 50 GB per user per year, implausible for chat, so an assumption is off by ~1,000×"
      - "Order the disks"
      - "Round it to 100 PB"
    answer: 0
    explain: "Divide the result back to a per-user figure and ask whether it's believable. It's the cheapest test there is."
  fermi:
    q: "Why do rough estimates often land close despite every input being a guess?"
    options:
      - "Errors in independent guesses tend to partly cancel: some too high, some too low"
      - "Luck"
      - "They don't"
    answer: 0
    explain: "Named after Enrico Fermi's habit of estimating anything from a few known quantities. It works best with several independent factors."
  d1:
    kind: drill
    q: "50 million daily users each send 40 messages a day. Average messages per second?"
    options: ["About 23,000", "About 2,300", "About 230,000"]
    answer: 0
    explain: "2 × 10⁹ a day ÷ 86,400 ≈ 23,000/s, and peak perhaps 70,000/s."
  d2:
    kind: drill
    q: "1 million uploads a day at 2 MB each. Storage for one year, one copy?"
    options: ["About 730 TB", "About 73 TB", "About 7 PB"]
    answer: 0
    explain: "2 TB a day × 365 = 730 TB."
  d3:
    kind: drill
    q: "Average 3,000 requests/s; traffic peaks in the evening. What do you size for?"
    options: ["Peak: roughly 2–5× average, plus headroom", "The average", "The minimum"]
    answer: 0
    explain: "Systems fail at peak, not at average."
  d4:
    kind: drill
    q: "Your design stores 10 KB per user per day for 100M users. Storage per day?"
    options: ["1 TB", "100 GB", "10 TB"]
    answer: 0
    explain: "10⁴ × 10⁸ = 10¹² bytes = 1 TB a day, 365 TB a year."
  d5:
    kind: drill
    q: "Peak egress is 11 Gbit/s. One server has a 10 Gbit/s network card. What follows?"
    options: ["A CDN or many servers: bandwidth alone rules out one machine", "One server is fine", "Compress less"]
    answer: 0
    explain: "Bandwidth is often the first limit for media; it's why images and video are served from CDNs."

template: |
  def estimate(dau, actions_per_user, bytes_each, peak_factor=3, replicas=3):
      per_day = [[dau * actions_per_user]]
      avg_per_s = per_day / [[86_400||86400]]
      peak_per_s = [[avg_per_s * peak_factor]]
      storage_per_year = per_day * bytes_each * 365 * [[replicas]]
      return avg_per_s, peak_per_s, storage_per_year

recall:
  - "Estimate before designing: the numbers choose between designs that differ by 100×."
  - "Chain: users → actions per day → per second (÷ 86,400) → peak (× 2–5) → bytes → storage and bandwidth."
  - "1 day ≈ 10⁵ s: 1 million a day ≈ 12 a second."
  - "Read:write ratio decides where effort goes; social apps are often 100:1 or more."
  - "Storage per year = items per day × size × 365 × replicas."
  - "Bandwidth: bytes per second × 8 = bits per second; 1 Gbit/s ≈ 125 MB/s."
  - "Size for peak, not average."
  - "Sanity-check by dividing back to a per-user figure; state every assumption."

cards:
  - q: "1 million per day ≈ how many per second?"
    a: "About 12 (10⁶ ÷ 86,400; shortcut: 1 day ≈ 10⁵ s)."
  - q: "The estimation chain?"
    a: "Users → actions/day → per second → peak → bytes per action → storage/year and bandwidth."
  - q: "Photo app, 10M DAU, 20 views and 0.1 uploads each: reads and writes per second?"
    a: "About 2,300 reads/s (7,000 peak) and 12 writes/s: 200:1."
  - q: "Storage per year formula?"
    a: "Items per day × bytes each × 365 × replicas."
  - q: "Bytes vs bits for bandwidth?"
    a: "× 8: 500 MB/s = 4 Gbit/s. 1 Gbit/s ≈ 125 MB/s."
  - q: "Size for average or peak?"
    a: "Peak (often 2–5× average), plus headroom."
  - q: "How do you sanity-check an estimate?"
    a: "Divide back to a per-user or per-item figure and ask whether it's believable."
  - q: "Why do Fermi estimates work?"
    a: "Errors in several independent guesses partly cancel, so the product lands within a small factor."

labs:
  photo:
    mode: calc
    intro: "A photo-sharing app with 10 million daily users. Each round adds a step to the estimate: the givens are shown, you predict the result, then see the working."
    done: "Five steps took '10 million users' to about 7,000 reads a second at peak, 2 PB of storage a year and 11 Gbit/s of egress. That already says: cache reads, put images on a CDN, and plan for petabytes of object storage, before a single box is drawn."
    rounds:
      - q: "Each user views 20 photos a day. Average photo views per second?"
        lines:
          - { label: daily users, f: "10e6", name: users, given: true }
          - { label: views per user per day, f: "20", name: views, given: true }
          - { label: seconds per day, f: "86400", name: day, given: true }
          - { label: average views per second, f: "users * views / day", unit: "/s" }
        options: ["About 2,300", "About 23,000", "About 230"]
        answer: 0
        explain: "2 × 10⁸ views a day ÷ 86,400 ≈ 2,300 a second. Shortcut: 2 × 10⁸ ÷ 10⁵ = 2,000."
      - q: "1 in 10 users uploads a photo each day. What's the read:write ratio?"
        lines:
          - { label: daily users, f: "10e6", name: users, given: true }
          - { label: uploads per user per day, f: "0.1", name: up, given: true }
          - { label: uploads per second, f: "users * up / 86400", name: w, unit: "/s" }
          - { label: views per second, f: "users * 20 / 86400", name: r, unit: "/s" }
          - { label: "reads per write", f: "r / w", unit: ": 1" }
        options: ["200 : 1", "10 : 1", "2 : 1"]
        answer: 0
        explain: "12 writes a second against 2,300 reads. Writes are easy; the design effort goes into serving reads."
      - q: "Photos average 2 MB and are stored 3 times for durability. Storage added per year?"
        lines:
          - { label: uploads per day, f: "10e6 * 0.1", name: perday, given: true }
          - { label: bytes per photo, f: "2e6", name: size, given: true }
          - { label: copies, f: "3", name: copies, given: true }
          - { label: one copy per year, f: "perday * size * 365 / 1e12", name: tb, unit: TB }
          - { label: all copies per year, f: "tb * copies / 1000", unit: PB }
        options: ["About 2 PB", "About 200 TB", "About 20 PB"]
        answer: 0
        explain: "2 TB a day × 365 = 730 TB, × 3 = 2.2 PB a year, growing every year. That means object storage, not a database column."
      - q: "Each view sends a 200 KB resized image, and peak traffic is 3× average. Peak egress?"
        lines:
          - { label: average views per second, f: "10e6 * 20 / 86400", name: r, given: true }
          - { label: bytes per view, f: "200e3", name: b, given: true }
          - { label: peak factor, f: "3", name: pk, given: true }
          - { label: average egress, f: "r * b * 8 / 1e9", name: gbps, unit: "Gbit/s" }
          - { label: peak egress, f: "gbps * pk", unit: "Gbit/s" }
        options: ["About 11 Gbit/s", "About 1 Gbit/s", "About 110 Gbit/s"]
        answer: 0
        explain: "463 MB/s average × 8 = 3.7 Gbit/s, 11 Gbit/s at peak: more than one server's network card. Images belong on a CDN."
      - q: "If you use 'a day ≈ 10⁵ seconds' instead of 86,400, how wrong is 'uploads per second'?"
        lines:
          - { label: uploads per day, f: "1e6", name: n, given: true }
          - { label: exact, f: "n / 86400", name: exact, unit: "/s" }
          - { label: shortcut, f: "n / 1e5", name: quick, unit: "/s" }
          - { label: error, f: "(exact - quick) / exact * 100", unit: "%" }
        options: ["About 14% low: fine for an estimate", "About 50% low", "About 2× too high"]
        answer: 0
        explain: "10 instead of 11.6. Estimates only need to land within a factor of 2–3 to pick a design; mental speed matters more."
---

# Back-of-the-Envelope Estimates

<span class="lens-tag">first-principles</span><span class="lens-tag">deconstructing-complexity</span><span class="lens-tag">testing-not-guessing</span>

*Stage 1 · Foundations · stop 1 of 4*

::: tip How this page works (about 20 minutes)
You will **guess** first, **estimate a photo app's load step by step** before you see the method, **fill in** an estimator, and finish by **writing down everything you remember**. Then 8 cards go into your [review deck](/review).
:::

## 0. Pretest

Answer before reading anything. Guessing wrong is fine: it makes the right answer stick harder when you meet it.

<Checkpoint id="pre1" />
<Checkpoint id="pre2" />
<Checkpoint id="pre3" />

## 1. Play: how big is it?

<LabPlay id="photo" />

## 2. Reflect

<Checkpoint id="reflect" />

## 3. Look through the lenses

### 3a. First principles: a dozen anchors

Every estimate is built from a few numbers you can carry in your head:

```
time       1 day = 86,400 s ≈ 10⁵ s          1 year ≈ 3 × 10⁷ s
rates      1 million / day ≈ 12 / s          1 billion / day ≈ 12,000 / s
sizes      KB 10³ · MB 10⁶ · GB 10⁹ · TB 10¹² · PB 10¹⁵ bytes
network    1 Gbit/s ≈ 125 MB/s               bytes × 8 = bits
peak       usually 2–5 × average
```

<Checkpoint id="powers" />
<Checkpoint id="units" />

### 3b. Deconstructing complexity: one chain of multiplications

A vague question ("how big is it?") becomes a chain where each link is one stated assumption:

```
users/day × actions/user = actions/day  ÷ 86,400 = per second  × peak factor = peak per second
actions/day × bytes/action × 365 × replicas = storage per year
per second × bytes/response × 8 = bandwidth in bits per second
```

<Checkpoint id="chain" />
<Checkpoint id="qps" />

```python
def estimate(dau, actions_per_user, bytes_each, peak_factor=3, replicas=3):
    per_day = dau * actions_per_user
    avg_per_s = per_day / 86_400
    peak_per_s = avg_per_s * peak_factor
    storage_per_year = per_day * bytes_each * 365 * replicas
    return avg_per_s, peak_per_s, storage_per_year
```

Now write it yourself. Scroll the code above out of view first.

<FillTemplate />

### 3c. Testing, not guessing: check the estimate itself

An estimate is a hypothesis. Test it cheaply before trusting it:

<Checkpoint id="sanity" />
<Checkpoint id="fermi" />

## 4. Memory hooks

::: info The story
**Packing for a road trip by arithmetic.** Four people, five days, three meals: 60 meals before you pick a single restaurant. You don't need the exact menu to know you'll need a bigger car.
:::

::: info The picture
**An envelope with five lines of arithmetic on the back**, each line one multiplication, and a circled answer at the bottom: "CDN!"
:::

::: info The rhyme
**Users times actions, over a day; times peak and bytes, then the design has its say.**
:::

::: info The numbers
10M users → **2,300** views/s (**7,000** peak), **12** uploads/s (**200:1**), **2.2 PB**/yr, **11 Gbit/s** peak. 1M/day ≈ **12/s**.
:::

## 5. Spot it: estimate fast

<Checkpoint id="d1" />
<Checkpoint id="d2" />
<Checkpoint id="d3" />
<Checkpoint id="d4" />
<Checkpoint id="d5" />

**The tells:**

- "How many servers / how much storage / will it fit?" → run the chain.
- A result that feels off → divide back to per-user and sanity-check.
- Media-heavy → bandwidth is likely the first limit.

## 6. Concept in one sentence

> **A back-of-the-envelope estimate turns daily users into per-second load, peak load, storage per year and bandwidth through a short chain of stated assumptions, accurate enough within a few times to choose a design before drawing it.**

## 7. Free recall

Write everything you remember about estimation, then compare with the key points.

<FreeRecall />

## 8. Lock it in

<ReviewDeck />

## Experiment (≤ 24 hours)

1. Pick an app you use daily (a messaging app, a music service). Guess its daily users from public reports.
2. **Write your prediction first:** its peak requests per second and its storage growth per year, with each assumption written down.
3. Run your chain through `estimate`. Then search for any published number (engineering blogs often share some) and see how many times off you were.

---

[Road map](./) · Related: [Latency & Throughput](./latency-and-throughput) · [Queues & Back-pressure](./queues-and-backpressure) · lens page [First principles](/lenses/analytical/first-principles)
