---
title: CDNs & Edge Caching
summary: A CDN caches responses in servers near users, cutting round trips from hundreds of milliseconds to tens and taking most traffic off the origin. The leverage is in cache keys and headers, not hardware.
lenses: [leverage-points, bottlenecks, second-order]
order: 204
stage: 2

checkpoints:
  pre1:
    kind: pretest
    q: "Your servers are in Virginia. A user in Sydney loads a page that needs 4 sequential round trips. Roughly how long is spent just travelling?"
    options: ["About 800 ms", "About 40 ms", "About 4 ms"]
    answer: 0
    explain: "A Sydney–Virginia round trip is about 200 ms; four of them is 800 ms before your server does any work."
  pre2:
    kind: pretest
    q: "A CDN serves 95% of requests from its edge. Origin traffic falls by…"
    options: ["20× (only 5% reach the origin)", "5%", "95×"]
    answer: 0
    explain: "Same maths as any cache: the origin sees the miss rate."
  pre3:
    kind: pretest
    q: "You deploy new JavaScript but some users get the old file for a day. What prevents this best?"
    options: ["Put a content hash in the filename (app.3f9a2c.js) and cache it forever", "Set max-age=0 on everything", "Ask users to refresh"]
    answer: 0
    explain: "A new file gets a new URL, so there's nothing to invalidate. HTML, which points to it, gets a short TTL."
  reflect:
    q: "What gave the biggest wins in the game?"
    options:
      - "Moving the round trips closer, and cache rules (keys and headers) that let the edge actually hit"
      - "Faster origin servers"
      - "Bigger edge disks"
    answer: 0
    explain: "Distance and configuration, not hardware: a leverage point."
  edge:
    q: "What does a CDN edge do on a request?"
    options:
      - "Serves the cached copy if it has a fresh one; otherwise fetches from the origin (or a regional tier), stores it and serves it"
      - "Always forwards to the origin"
      - "Runs your database"
    answer: 0
    explain: "It's cache-aside run by someone else, in hundreds of cities."
  tls:
    q: "Even for uncacheable API calls, why does an edge near the user help?"
    options:
      - "TCP and TLS handshakes finish with the nearby edge, which keeps warm connections to the origin"
      - "It doesn't"
      - "It compresses the database"
    answer: 0
    explain: "The 2–3 handshake round trips become short ones; only one long hop remains."
  key:
    q: "URLs include ?utm_source=… tracking parameters that vary per campaign and user. The CDN hit rate is near zero. Why?"
    options:
      - "The full URL is the cache key, so every variant is a separate entry; strip irrelevant parameters from the key"
      - "The CDN is broken"
      - "The TTL is too long"
    answer: 0
    explain: "Cache-key design is the first thing to check when a CDN's hit rate is low."
  headers:
    kind: predict
    q: "One year in seconds (for max-age on fingerprinted assets)?"
    accept: ["31536000", "31,536,000"]
    explain: "365 × 86,400 = 31,536,000. Often written `Cache-Control: public, max-age=31536000, immutable`."
  private:
    q: "A page shows the signed-in user's name. What header?"
    options: ["Cache-Control: private (or no-store): never cache it at the shared edge", "public, max-age=3600", "No header"]
    answer: 0
    explain: "A shared cache serving one user's page to another is a data leak, not a performance bug."
  d1:
    kind: drill
    q: "European users see 300 ms more latency on static images than US users."
    options: ["Serve images from a CDN", "Faster origin disks", "Compress the database", "Add API servers"]
    answer: 0
    explain: "Distance; static content is the easiest win."
  d2:
    kind: drill
    q: "The CDN hit rate is 8%. Requests carry ?session=… on every image URL."
    options: ["Exclude the parameter from the cache key", "Raise the TTL", "Add edge servers", "Purge the cache"]
    answer: 0
    explain: "Every URL is unique, so nothing is reused."
  d3:
    kind: drill
    q: "Origin egress is 10 Gbit/s. After a CDN with 95% byte hit rate, origin egress?"
    accept: ["0.5", "0.5 gbit/s", "500 mbit/s", "500"]
    explain: "10 × 0.05 = 0.5 Gbit/s."
  d4:
    kind: drill
    q: "A user saw another user's account page."
    options: ["Personalised pages were cached publicly: mark them private/no-store", "Raise the TTL", "Add jitter", "Use a second CDN"]
    answer: 0
    explain: "Shared caches must never store per-user responses."
  d5:
    kind: drill
    q: "You must ship CSS fixes instantly but also want long caching."
    options: ["Fingerprinted filenames with max-age of a year; short TTL on HTML", "max-age=0 everywhere", "Purge every hour", "Disable the CDN"]
    answer: 0
    explain: "New content, new URL."

template: |
  import re

  def is_fingerprinted(path):              # e.g. /static/app.3f9a2c.js
      return re.search(r'\.[0-9a-f]{6,}\.(js|css|png)$', path) is not None

  def cache_control(path):
      if path.startswith('/account/'):
          return '[[private, no-store]]'
      if is_fingerprinted(path):
          return 'public, max-age=[[31536000||31_536_000]], immutable'
      return 'public, max-age=60'

  def origin_load(requests_per_s, edge_hit_rate):
      return [[requests_per_s * (1 - edge_hit_rate)]]

recall:
  - "A CDN caches responses at edge servers near users; misses go to the origin."
  - "Distance sets a latency floor: ~200 ms per Sydney–Virginia round trip; an edge cuts it to ~10 ms."
  - "Origin load = requests × edge miss rate: 95% hits → 20× less."
  - "Even uncacheable calls gain: handshakes end at the nearby edge."
  - "The cache key is usually the URL: strip parameters that don't change the response."
  - "Fingerprinted assets: max-age a year + immutable; HTML: short TTL."
  - "Per-user responses: Cache-Control private or no-store."
  - "Configuration (keys, headers) is the leverage point, not hardware."

cards:
  - q: "What does a CDN do?"
    a: "Caches responses at servers near users and fetches from the origin on a miss."
  - q: "Why is a CDN faster for far-away users?"
    a: "Round trips to a nearby edge (~10 ms) instead of the origin (~200 ms across the world)."
  - q: "Origin load behind a CDN?"
    a: "Requests × edge miss rate."
  - q: "Why is a CDN's hit rate often low?"
    a: "Cache keys include varying query parameters or cookies, so nothing is reused."
  - q: "How to cache JS/CSS forever and still deploy instantly?"
    a: "Content hash in the filename, max-age=31536000, immutable; short TTL on HTML."
  - q: "Header for a signed-in user's page?"
    a: "Cache-Control: private (or no-store)."
  - q: "How does an edge speed up uncacheable API calls?"
    a: "TCP/TLS handshakes end at the edge, which keeps warm connections to the origin."
  - q: "One year in seconds?"
    a: "31,536,000."

labs:
  edge:
    mode: calc
    intro: "A news site serves the world from one origin in Virginia. Put a CDN in front of it."
    done: "Nothing on the origin got faster. Latency fell because round trips got shorter, and load fell because the edge answered most requests, as long as the cache keys and headers let it."
    rounds:
      - q: "A Sydney reader's page needs 4 sequential round trips (TCP, TLS, HTML, CSS). From Virginia vs a Sydney edge?"
        lines:
          - { label: round trips, f: "4", name: k, given: true }
          - { label: Sydney ↔ Virginia, f: "200", name: far, unit: ms, given: true }
          - { label: Sydney ↔ Sydney edge, f: "10", name: near, unit: ms, given: true }
          - { label: from the origin, f: "k * far", unit: ms }
          - { label: from the edge, f: "k * near", unit: ms }
        options: ["800 ms → 40 ms", "800 ms → 400 ms", "200 ms → 190 ms"]
        answer: 0
        explain: "Light in fibre covers about 200 km per millisecond. No server tuning beats being 10,000 km closer."
      - q: "50,000 requests a second, 95% served from the edge. What reaches the origin?"
        lines:
          - { label: requests per second, f: "50000", name: r, given: true }
          - { label: edge hit rate, f: "0.95", name: h, given: true }
          - { label: origin requests, f: "r * (1 - h)", unit: "/s" }
        options: ["2,500/s", "47,500/s", "50,000/s"]
        answer: 0
        explain: "A 20× smaller origin, and spikes (a viral story) land on the CDN instead of your servers."
      - q: "Image URLs carry a per-visitor ?ref=… parameter. What does that do to the hit rate?"
        show: |
          GET /img/hero.jpg?ref=a81f   → MISS (new cache key)
          GET /img/hero.jpg?ref=c03d   → MISS (new cache key)
          GET /img/hero.jpg?ref=9e72   → MISS (new cache key)
        options: ["Close to 0%: every URL is a new key; drop ref from the key", "No effect", "Doubles it"]
        answer: 0
        explain: "Same bytes, thousands of cache entries. Normalise the cache key: ignore parameters that don't change the response."
      - q: "Which headers suit these three responses?"
        show: |
          /static/app.3f9a2c.js      (content hash in the name)
          /index.html                (points at the current app.*.js)
          /account/settings          (shows the signed-in user)
        options:
          - "max-age=31536000, immutable · max-age=60 · private, no-store"
          - "max-age=60 on all three"
          - "no-store · max-age=31536000 · public"
        answer: 0
        explain: "Hashed assets never change, so cache them for a year. HTML changes on deploy, so cache it briefly. Personal pages never go in a shared cache."
      - q: "Origin egress was 10 Gbit/s. With a 95% byte hit rate at the edge?"
        lines:
          - { label: egress before, f: "10", name: e, unit: Gbit/s, given: true }
          - { label: byte hit rate, f: "0.95", name: h, given: true }
          - { label: origin egress, f: "e * (1 - h)", unit: Gbit/s }
        options: ["0.5 Gbit/s", "9.5 Gbit/s", "5 Gbit/s"]
        answer: 0
        explain: "Bandwidth from the origin is often the largest cloud bill item; the CDN moves it to cheaper, closer servers."
---

# CDNs & Edge Caching

<span class="lens-tag">leverage-points</span><span class="lens-tag">bottlenecks</span><span class="lens-tag">second-order</span>

*Stage 2 · Scaling Reads · stop 4 of 4*

::: tip How this page works (about 20 minutes)
You will **guess** first, **put a CDN in front of a global site** before you see the rules, **fill in** cache headers, and finish by **writing down everything you remember**. Then 8 cards go into your [review deck](/review).
:::

## 0. Pretest

Answer before reading anything. Guessing wrong is fine: it makes the right answer stick harder when you meet it.

<Checkpoint id="pre1" />
<Checkpoint id="pre2" />
<Checkpoint id="pre3" />

## 1. Play: serve Sydney from Virginia

<LabPlay id="edge" />

## 2. Reflect

<Checkpoint id="reflect" />

## 3. Look through the lenses

### 3a. Bottlenecks: distance

A content delivery network (CDN) runs cache servers in hundreds of cities. A request goes to the nearest one, which answers from its cache or fetches from your origin.

```
without CDN   Sydney ──────── 200 ms per round trip ──────── Virginia origin
with CDN      Sydney ── 10 ms ── Sydney edge ══ warm connection ══ origin (on a miss)
```

<Checkpoint id="edge" />
<Checkpoint id="tls" />

### 3b. Leverage points: keys and headers

The CDN does what your headers and cache keys tell it. Small configuration changes move the hit rate from 8% to 95%.

```
Cache-Control: public, max-age=31536000, immutable    fingerprinted assets
Cache-Control: public, max-age=60                     HTML, listings
Cache-Control: private, no-store                      anything per user
```

<Checkpoint id="key" />
<Checkpoint id="headers" />

```python
import re

def is_fingerprinted(path):              # e.g. /static/app.3f9a2c.js
    return re.search(r'\.[0-9a-f]{6,}\.(js|css|png)$', path) is not None

def cache_control(path):
    if path.startswith('/account/'):
        return 'private, no-store'
    if is_fingerprinted(path):
        return 'public, max-age=31536000, immutable'
    return 'public, max-age=60'

def origin_load(requests_per_s, edge_hit_rate):
    return requests_per_s * (1 - edge_hit_rate)
```

Now write it yourself. Scroll the code above out of view first.

<FillTemplate />

### 3c. Second-order thinking: a shared cache shares mistakes

The edge serves the same stored response to everyone who asks for the same key. That's the point, and also the danger: cache a personalised page publicly and the next visitor gets someone else's account. And a long TTL on HTML means a deploy takes that long to reach everyone.

<Checkpoint id="private" />

## 4. Memory hooks

::: info The story
**A bakery chain bakes in one city and keeps fresh loaves in a shop on every corner.** Customers walk 2 minutes instead of driving 2 hours, and the central bakery only bakes what the shops run out of.
:::

::: info The picture
**A world map with your one server glowing in Virginia**, and hundreds of small lights in other cities copying it.
:::

::: info The rhyme
**Near beats fast; hash the name and cache it to last; keep private pages out of the cast.**
:::

::: info The numbers
4 × 200 ms = **800 ms** → 4 × 10 = **40 ms**. 95% hits → **2,500** of 50,000/s. One year = **31,536,000** s. 10 Gbit/s → **0.5**.
:::

## 5. Spot it: CDN fix or not?

<Checkpoint id="d1" />
<Checkpoint id="d2" />
<Checkpoint id="d3" />
<Checkpoint id="d4" />
<Checkpoint id="d5" />

**The tells:**

- Far-away users slow on static content → CDN.
- Low edge hit rate → inspect cache keys (query strings, cookies).
- Stale assets after deploys → fingerprint filenames.
- Personal data leaking → private/no-store.
- Huge egress bill → edge caching.

## 6. Concept in one sentence

> **A CDN caches responses in servers near users, so round trips shrink from hundreds of milliseconds to tens and the origin sees only the misses, and whether it works is decided by cache keys and Cache-Control headers.**

## 7. Free recall

Write everything you remember about CDNs, then compare with the key points.

<FreeRecall />

## 8. Lock it in

<ReviewDeck />

## Experiment (≤ 24 hours)

1. Pick a large site and run `curl -sI https://<site>/` and the same for one of its images or scripts.
2. **Write your prediction first:** which response has a long `max-age`, which a short one, and whether you'll see a cache-status header such as `x-cache: HIT` or `cf-cache-status`.
3. Check the headers, run the request twice, and see whether the second shows a hit or a higher `age`.

## Stage 2 complete

That's the end of **Scaling Reads**: cache the hot few, stop the stampede, index the query, and move content to the edge. Do the Stage 2 mastery check on the [road map](./#stage-2) before moving on.

---

[Road map](./) · Related: [Caching](./caching) · [Latency & Throughput](./latency-and-throughput) · [Cache Stampede](./cache-stampede) · lens page [Leverage points](/lenses/systems/leverage-points)
