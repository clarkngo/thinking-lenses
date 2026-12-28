---
title: Design a URL Shortener
summary: A full design in the order an interview expects it — requirements, estimates, API, data model, key generation, scaling and failure modes — for a service that turns long links into short ones and redirects billions of clicks.
lenses: [framing-the-problem, first-principles, second-order]
order: 502
stage: 5

checkpoints:
  pre1:
    kind: pretest
    q: "What should you do in the first 5 minutes of a 45-minute design question?"
    options: ["Ask about requirements and scale, and write them down", "Draw the database schema", "Pick a programming language"]
    answer: 0
    explain: "The requirements (read-heavy? custom aliases? analytics? expiry?) decide every later choice."
  pre2:
    kind: pretest
    q: "What's the shortest code, using a–z, A–Z and 0–9 (62 characters), that can name 6 billion URLs?"
    options: ["6 characters", "4 characters", "10 characters"]
    answer: 0
    explain: "62⁵ ≈ 0.9 billion is too few; 62⁶ ≈ 57 billion is enough."
  pre3:
    kind: pretest
    q: "Redirect with 301 (permanent) or 302 (temporary)?"
    options: ["302 if you want to count every click; 301 lets browsers cache it and skip you", "Always 301", "Always 302"]
    answer: 0
    explain: "A requirement (analytics) decides an HTTP detail. This is why requirements come first."
  reflect:
    q: "How did the design come together?"
    options:
      - "Each step's numbers fed the next: traffic → storage → key length → cache size, and requirements settled the open choices"
      - "By picking popular technologies"
      - "By drawing as many boxes as possible"
    answer: 0
    explain: "Estimates turn vague 'scale' into specific decisions."
  reqs:
    q: "Which are functional requirements here?"
    options:
      - "Shorten a URL, redirect a code to its URL, optional custom alias and expiry"
      - "99.9% availability and 50 ms redirects"
      - "Use Kafka"
    answer: 0
    explain: "Non-functional: availability, latency, scale, read:write ratio. Technologies aren't requirements."
  api:
    q: "A minimal API?"
    options:
      - "POST /urls {long_url, alias?, expires?} → {code}; GET /{code} → 302 Location: long_url"
      - "GET /shorten?url=… for creating"
      - "One endpoint that does both"
    answer: 0
    explain: "Creating changes state, so POST; redirects are GETs and the hottest path."
  keys:
    q: "Two ways to generate codes?"
    options:
      - "Encode a unique counter in base62 (no collisions, but guessable and needs a distributed counter), or random codes checked for collisions"
      - "Hash the URL and keep the first 3 characters"
      - "Use the user's name"
    answer: 0
    explain: "Counters are often handed out in blocks (each server takes 1,000 IDs at a time) so there's no single bottleneck."
  len:
    kind: predict
    q: "How many different codes do 7 base62 characters give, in trillions? (one decimal)"
    accept: ["3.5", "3.52"]
    explain: "62⁷ ≈ 3.52 trillion: about 600× the 6 billion we need, so random codes rarely collide."
  failure:
    q: "What happens to redirects if the database is down but the cache is up?"
    options:
      - "Cached (hot) codes still redirect; others fail: the cache is part of availability, so replicate the database too"
      - "Everything works"
      - "Everything fails"
    answer: 0
    explain: "Name failure modes explicitly: database down, cache cold, abuse (spam links), a viral link."
  d1:
    kind: drill
    q: "The interviewer says: 'and we need click analytics per link.'"
    options: ["Use 302 redirects and publish a click event per redirect", "Use 301", "Add a JOIN", "Ignore it"]
    answer: 0
    explain: "Keep the redirect fast; count asynchronously."
  d2:
    kind: drill
    q: "100 million new URLs a month. Writes per second (whole number)?"
    accept: ["39", "38.6", "about 39"]
    explain: "100M ÷ (30 × 86,400) ≈ 38.6."
  d3:
    kind: drill
    q: "A link goes viral: 50,000 redirects a second for one code."
    options: ["It's one hot cache key: serve it from in-process caches and the CDN", "Shard by code", "Add database replicas", "Rate-limit the creator"]
    answer: 0
    explain: "A single hot key, cached at every layer."
  d4:
    kind: drill
    q: "Sequential codes (…a1, …a2) let anyone enumerate every link."
    options: ["Use random codes, or shuffle the counter (e.g. multiply by a large constant mod 62ⁿ)", "Make codes longer", "Use 301", "Hide the API"]
    answer: 0
    explain: "Second-order: the simplest key scheme leaks private links."
  d5:
    kind: drill
    q: "Codes are random 7-character strings, 6 billion stored. Chance a new random code is already taken?"
    options: ["About 0.17%: check and retry", "About 50%", "Zero"]
    answer: 0
    explain: "6e9 ÷ 3.52e12. Rare, so a unique constraint plus a retry is enough."

template: |
  ALPHABET = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'

  def encode(n):
      if n == 0:
          return ALPHABET[0]
      out = []
      while n > 0:
          n, r = [[divmod(n, 62)]]
          out.append([[ALPHABET[r] ]])
      return ''.join([[reversed(out)]])

  def decode(code):
      n = 0
      for ch in code:
          n = n * 62 + [[ALPHABET.index(ch)]]
      return n

recall:
  - "Start with requirements: shorten, redirect, alias, expiry, analytics; then scale and read:write ratio."
  - "100M new URLs/month ≈ 39 writes/s; at 100:1, ≈ 3,900 redirects/s (more at peak)."
  - "5 years × 1.2B/year = 6B URLs × 500 B ≈ 3 TB: fits a small sharded or even single database."
  - "Base62: 6 characters give 57 billion codes; 7 give 3.5 trillion."
  - "Keys: base62 of a counter (handed out in blocks) or random with a collision check."
  - "API: POST /urls → code; GET /{code} → 302 (count clicks) or 301 (cacheable)."
  - "Cache the hot codes: the top 1% (60M × 500 B) is about 30 GB."
  - "Failure modes: database down, cold cache, viral key, abuse, enumerable codes."

cards:
  - q: "First step in a design interview?"
    a: "Clarify functional and non-functional requirements and scale."
  - q: "URL shortener write and read rates for 100M URLs/month?"
    a: "~39 writes/s, ~3,900 reads/s at 100:1."
  - q: "Storage for 6B URLs at 500 B?"
    a: "About 3 TB."
  - q: "Base62 code lengths?"
    a: "6 chars ≈ 57 billion; 7 chars ≈ 3.5 trillion."
  - q: "Two key-generation schemes?"
    a: "Base62 of a counter (handed out in blocks) or random codes with a collision check."
  - q: "301 vs 302 for a shortener?"
    a: "302 to count every click; 301 lets browsers cache and skip you."
  - q: "How to handle a viral link?"
    a: "Cache the hot key in-process and at the CDN."
  - q: "Risk of sequential codes?"
    a: "Anyone can enumerate links; use random or shuffled codes."

labs:
  short:
    mode: calc
    intro: "Design a URL shortener. Requirements agreed: 100 million new links a month, 100 redirects per link created, keep links 5 years, each record about 500 bytes. Work through the estimates the design depends on."
    done: "Each estimate decided something: the write rate said one database can take writes, storage said 3 TB, the key space said 6–7 characters, and the hot set said a modest cache. The remaining choices (301 or 302, counter or random) came from the requirements and their side effects."
    rounds:
      - q: "Writes and redirects per second (average)?"
        lines:
          - { label: new links per month, f: "100e6", name: m, given: true }
          - { label: seconds per month, f: "30 * 86400", name: s, given: true }
          - { label: redirects per link, f: "100", name: r, given: true }
          - { label: writes, f: "m / s", unit: "/s" }
          - { label: redirects, f: "m * r / s", unit: "/s" }
        options: ["About 39 writes/s and 3,900 redirects/s", "About 3,900 writes/s", "About 1 million redirects/s"]
        answer: 0
        explain: "Heavily read-dominated: design the redirect path first. Peak might be 3–5× these."
      - q: "Storage for 5 years of links?"
        lines:
          - { label: links per month, f: "100e6", name: m, given: true }
          - { label: months, f: "12 * 5", name: k, given: true }
          - { label: bytes each, f: "500", name: b, given: true }
          - { label: total links, f: "m * k / 1e9", unit: billion }
          - { label: storage, f: "m * k * b / 1e12", unit: TB }
        options: ["About 3 TB for 6 billion links", "About 3 PB", "About 3 GB"]
        answer: 0
        explain: "Small enough for a handful of shards (or one large database with replicas). No exotic storage needed."
      - q: "Codes use 62 characters. Shortest length that fits 6 billion links?"
        lines:
          - { label: 5 characters, f: "62 ** 5 / 1e9", unit: billion codes }
          - { label: 6 characters, f: "62 ** 6 / 1e9", unit: billion codes }
          - { label: 7 characters, f: "62 ** 7 / 1e9", unit: billion codes }
        options: ["6", "5", "8"]
        answer: 0
        explain: "6 is enough; 7 leaves room for growth and makes random codes rarely collide."
      - q: "With random 7-character codes and 6 billion already used, the chance a new code collides?"
        lines:
          - { label: codes in use, f: "6e9", name: u, given: true }
          - { label: possible codes, f: "62 ** 7", name: c, given: true }
          - { label: chance of collision, f: "u / c * 100", unit: "%" }
        options: ["About 0.17%", "About 17%", "About 50%"]
        answer: 0
        explain: "Insert with a unique constraint and retry on conflict; the retry almost never happens."
      - q: "Cache the hottest 1% of links (they get most clicks). Memory?"
        lines:
          - { label: links, f: "6e9", name: n, given: true }
          - { label: share cached, f: "0.01", name: s, given: true }
          - { label: bytes each, f: "500", name: b, given: true }
          - { label: cache size, f: "n * s * b / 1e9", unit: GB }
        options: ["About 30 GB", "About 3 TB", "About 30 MB"]
        answer: 0
        explain: "A few cache nodes. With a CDN in front, viral links barely reach your servers."
---

# Design a URL Shortener

<span class="lens-tag">framing-the-problem</span><span class="lens-tag">first-principles</span><span class="lens-tag">second-order</span>

*Stage 5 · Putting It Together · stop 2 of 3*

::: tip How this page works (about 25 minutes)
You will **guess** first, **work the estimates for a whole design** before you see it, **fill in** base62 encoding, and finish by **writing down everything you remember**. Then 8 cards go into your [review deck](/review).
:::

## 0. Pretest

Answer before reading anything. Guessing wrong is fine: it makes the right answer stick harder when you meet it.

<Checkpoint id="pre1" />
<Checkpoint id="pre2" />
<Checkpoint id="pre3" />

## 1. Play: the numbers behind the design

<LabPlay id="short" />

## 2. Reflect

<Checkpoint id="reflect" />

## 3. Look through the lenses

### 3a. Framing the problem: requirements first

A 45-minute design has a shape. Spend the first minutes here, because each answer removes options later:

```
 0–5   requirements      shorten, redirect, alias?, expiry?, analytics?  ·  scale, read:write, latency
 5–10  estimates         39 writes/s, 3,900 redirects/s, 3 TB, 6–7 char codes
10–15  API               POST /urls → code     GET /{code} → 302
15–25  data model + keys urls(code PK, long_url, owner, created, expires)  ·  counter or random
25–35  scale             cache hot codes, CDN, replicas, shard by code if needed
35–45  failures          DB down, cold cache, viral link, abuse, enumeration
```

<Checkpoint id="reqs" />
<Checkpoint id="api" />

### 3b. First principles: the key

Everything rests on mapping a short code to a long URL. A code is a number written in base 62:

```python
ALPHABET = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'

def encode(n):
    if n == 0:
        return ALPHABET[0]
    out = []
    while n > 0:
        n, r = divmod(n, 62)
        out.append(ALPHABET[r])
    return ''.join(reversed(out))

def decode(code):
    n = 0
    for ch in code:
        n = n * 62 + ALPHABET.index(ch)
    return n
```

<Checkpoint id="keys" />
<Checkpoint id="len" />

Now write it yourself. Scroll the code above out of view first.

<FillTemplate />

The architecture that follows from the numbers:

```
client ─► CDN ─► load balancer ─► stateless app servers ─► cache (hot codes)
                                         │                      │ miss
                                         └─► ID blocks          └─► database (+ replicas)
                                         └─► click events ─► analytics consumer
```

### 3c. Second-order thinking: the choices behind the choices

Every simple choice has a consequence the interviewer will ask about: 301 hides clicks, sequential codes are enumerable, a hot link is one cache key, and the cache becomes part of availability.

<Checkpoint id="failure" />

## 4. Memory hooks

::: info The story
**A cloakroom.** You hand over a long coat and get a 6-character ticket. Thousands of people come back for their coats for every one who drops one off, so the attendants keep the most-collected coats nearest the counter.
:::

::: info The picture
**A funnel of numbers**: 100M a month → 39/s and 3,900/s → 6B links, 3 TB → 6–7 characters → 30 GB cache.
:::

::: info The rhyme
**Ask first, then count; the key's a number in base sixty-two; cache the hot, and redirect with a 302.**
:::

::: info The numbers
**39** writes/s, **3,900** redirects/s. **6B** links, **3 TB**. 62⁶ ≈ **57B**, 62⁷ ≈ **3.5T**. Collision **0.17%**. Cache **30 GB**.
:::

## 5. Spot it: in the interview

<Checkpoint id="d1" />
<Checkpoint id="d2" />
<Checkpoint id="d3" />
<Checkpoint id="d4" />
<Checkpoint id="d5" />

**The tells:**

- A new requirement appears → revisit the choice it affects (analytics → 302).
- "How many?" → an estimate before any box.
- Hot single key → cache layers and CDN.
- Sequential IDs exposed → enumeration risk.
- "What if X fails?" → name what still works.

## 6. Concept in one sentence

> **Design a URL shortener by fixing requirements first, letting estimates set the scale (39 writes and 3,900 redirects a second, 3 TB, 6–7 base62 characters), then building the read path around caching and naming each failure mode and its fix.**

## 7. Free recall

Write everything you remember about the URL shortener design, then compare with the key points.

<FreeRecall />

## 8. Lock it in

<ReviewDeck />

## Experiment (≤ 45 minutes)

1. Set a 45-minute timer and design it on paper using the schedule in 3a, saying out loud which lens you're using at each step.
2. **Write your prediction first:** which step will run over time.
3. Then build the core in 30 lines: `encode`, a dict as the database, and `shorten(url)` / `resolve(code)`. Check that `decode(encode(n)) == n` for 10,000 random `n`.

---

[Road map](./) · Related: [Back-of-the-Envelope Estimates](./back-of-the-envelope) · [Caching](./caching) · [CDNs & Edge Caching](./cdns) · [Sharding](./sharding) · lens page [Framing the problem](/lenses/analytical/framing-the-problem)
