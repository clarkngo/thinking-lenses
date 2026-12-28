---
title: Database Indexes
summary: An index is a sorted copy of some columns that turns a full-table scan into a few page reads. It speeds reads by orders of magnitude, only for queries that match its column order, and every index costs every write.
lenses: [bottlenecks, first-principles, second-order]
order: 203
stage: 2

checkpoints:
  pre1:
    kind: pretest
    q: "A table has 100 million rows. Without an index, how does the database find WHERE email = 'a@b.com'?"
    options: ["It reads every row (a full scan)", "It jumps straight to the row", "It reads half the rows on average, always"]
    answer: 0
    explain: "With nothing sorted, every row could be the match. EXPLAIN shows it as a sequential or full scan."
  pre2:
    kind: pretest
    q: "With a B-tree index on email, about how many index pages must it read to find one row among 100 million?"
    options: ["3 or 4", "About 27", "About 10,000"]
    answer: 0
    explain: "Each B-tree page holds hundreds of keys, so the tree is very shallow: 500³ already exceeds 100 million."
  pre3:
    kind: pretest
    q: "A table with 5 indexes gets one INSERT. How many structures must be updated?"
    options: ["6: the table and every index", "1", "5"]
    answer: 0
    explain: "Indexes speed reads and tax writes. Add the ones your queries need, not one per column."
  reflect:
    q: "What made the index so much faster than the scan?"
    options:
      - "Sorted order plus a wide tree: a few page reads instead of reading 20 GB"
      - "Indexes keep data in memory"
      - "The index compresses the table"
    answer: 0
    explain: "The bottleneck was the amount of data read. The index removes most of it."
  btree:
    q: "Why do databases use B-trees, not binary search trees?"
    options:
      - "Each node is a whole disk page holding hundreds of keys, so the tree is 3–4 levels deep and each level is one read"
      - "B-trees use less memory"
      - "Binary trees can't be sorted"
    answer: 0
    explain: "Bayer and McCreight, 1972. The cost is page reads, so maximise keys per page."
  depth:
    kind: predict
    q: "Each index page holds 500 keys. How many levels does a B-tree need for 100 million rows? (smallest L with 500^L ≥ 10⁸)"
    accept: ["3"]
    explain: "500² = 250,000 is too few; 500³ = 125 million is enough. log₅₀₀(10⁸) ≈ 2.96."
  prefix:
    q: "Index on (country, created_at). Which query can use it fully?"
    options:
      - "WHERE country = 'NZ' AND created_at > '2026-01-01'"
      - "WHERE created_at > '2026-01-01'"
      - "WHERE created_at > '2026-01-01' OR country = 'NZ'"
    answer: 0
    explain: "The leftmost-prefix rule: a composite index is sorted by its first column, then the second within it, like a phone book by surname then first name."
  covering:
    q: "What is a covering index?"
    options:
      - "One that contains every column the query needs, so the database never reads the table rows"
      - "An index on every column"
      - "An index that covers the whole disk"
    answer: 0
    explain: "Index-only scans skip the second lookup per row."
  selective:
    q: "Index on a boolean column is_active, where 95% of rows are true. WHERE is_active = true…"
    options:
      - "Probably scans anyway: the index narrows almost nothing"
      - "Becomes instant"
      - "Errors"
    answer: 0
    explain: "Indexes pay off when they're selective: they rule out most rows."
  d1:
    kind: drill
    q: "A query is slow and EXPLAIN shows 'Seq Scan on orders' with a filter on customer_id."
    options: ["Add an index on customer_id", "Add a cache", "Add RAM", "Shard the table"]
    answer: 0
    explain: "The cheapest fix comes first."
  d2:
    kind: drill
    q: "Inserts got 3× slower after someone added 12 indexes 'just in case'."
    options: ["Drop the ones no query uses", "Add more indexes", "Use a bigger disk", "Cache the inserts"]
    answer: 0
    explain: "Every index costs every write."
  d3:
    kind: drill
    q: "WHERE LOWER(email) = 'a@b.com' ignores the index on email."
    options: ["Index the expression LOWER(email), or store emails lowercased", "Add a second email index", "Use a cache", "Use LIKE"]
    answer: 0
    explain: "A function on the column hides its sorted order. Expression indexes fix it."
  d4:
    kind: drill
    q: "Index on (last_name, first_name). Query: WHERE first_name = 'Ana'."
    options: ["Can't use it efficiently: the leftmost column is missing", "Uses it fully", "Uses it in reverse", "Errors"]
    answer: 0
    explain: "Like finding every 'Ana' in a phone book sorted by surname."
  d5:
    kind: drill
    q: "2,000 inserts a second into a table with 5 indexes. Structure writes per second?"
    accept: ["12000", "12,000"]
    explain: "2,000 × (1 + 5) = 12,000."

template: |
  import bisect

  def build_index(rows, col):
      return [[sorted((row[col], i) for i, row in enumerate(rows))]]

  def lookup(index, rows, value):
      k = [[bisect.bisect_left(index, (value, -1))]]
      out = []
      while k < len(index) and [[index[k][0] == value]]:
          row_id = [[index[k][1] ]]
          out.append(rows[row_id])
          k += 1
      return out

recall:
  - "Without an index the database scans every row: 100M × 200 B = 20 GB, about 40 s at 500 MB/s."
  - "An index is a sorted copy of some columns pointing at rows."
  - "B-tree pages hold hundreds of keys, so 100M rows need only 3–4 levels: a few page reads."
  - "Leftmost-prefix rule: (a, b) helps WHERE a and WHERE a AND b, not WHERE b alone."
  - "A covering index has every column the query needs: no table lookup."
  - "Indexes only help selective filters; one on a 95%-true flag barely narrows anything."
  - "Every index is updated on every write: 5 indexes → 6 writes per insert."
  - "Use EXPLAIN first: find the full scan, then add the one index that removes it."

cards:
  - q: "What does a database do with no usable index?"
    a: "A full (sequential) scan of every row."
  - q: "Why are B-trees shallow?"
    a: "Each node is a page holding hundreds of keys: 500³ > 100M, so 3–4 levels."
  - q: "Leftmost-prefix rule?"
    a: "Index (a, b) serves filters on a, or a and b, but not b alone."
  - q: "What is a covering index?"
    a: "An index containing every column a query reads, so the table isn't touched."
  - q: "When does an index not help?"
    a: "When the filter isn't selective (matches most rows) or a function hides the column."
  - q: "Cost of an index?"
    a: "Every insert/update/delete also writes it, plus storage."
  - q: "First tool for a slow query?"
    a: "EXPLAIN (ANALYZE): look for the full scan."
  - q: "Scan vs index for 1 row of 100M?"
    a: "~40 s reading 20 GB vs ~4 page reads (under 1 ms on SSD)."

labs:
  idx:
    mode: calc
    intro: "An orders table with 100 million rows, 200 bytes each, on SSD. Find one customer's orders, then pay for it on writes."
    done: "Reads became 100,000× cheaper because the index removed the data the query didn't need. Every gain had a price: the index only fits queries that match its order, and every write now pays for it."
    rounds:
      - q: "No index: the database reads the whole table at 500 MB/s. How long?"
        lines:
          - { label: rows, f: "100e6", name: n, given: true }
          - { label: bytes per row, f: "200", name: b, given: true }
          - { label: read speed, f: "500e6", name: s, unit: "bytes/s", given: true }
          - { label: table size, f: "n * b / 1e9", unit: GB }
          - { label: full scan, f: "n * b / s", unit: s }
        options: ["About 40 s", "About 0.4 s", "About 4 ms"]
        answer: 0
        explain: "20 GB to find a handful of rows. Run that 100 times a second and nothing else gets done."
      - q: "A B-tree index on customer_id, 500 keys per page. How many levels?"
        lines:
          - { label: rows, f: "100e6", name: n, given: true }
          - { label: keys per page, f: "500", name: f, given: true }
          - { label: "levels: log(n) / log(f), rounded up", f: "Math.ceil(Math.log(n) / Math.log(f))" }
        options: ["3", "27", "100"]
        answer: 0
        explain: "A binary tree would need 27 levels. Wide pages make it 3, and the top levels stay cached in memory."
      - q: "The lookup reads about 4 pages (3 index levels + the row) at 0.1 ms each. How much faster than the scan?"
        lines:
          - { label: page reads, f: "4", name: p, given: true }
          - { label: per page read, f: "0.1", name: t, unit: ms, given: true }
          - { label: indexed lookup, f: "p * t", name: q, unit: ms }
          - { label: speed-up over a 40 s scan, f: "40000 / q", unit: "×" }
        options: ["About 100,000×", "About 10×", "About 2×"]
        answer: 0
        explain: "That's the leverage of reading only what you need."
      - q: "There's an index on (country, created_at). Does this query use it efficiently?"
        show: |
          CREATE INDEX idx_orders ON orders (country, created_at);

          SELECT * FROM orders
          WHERE created_at > '2026-12-01';
        options: ["No: the leftmost column (country) isn't filtered", "Yes, fully", "Yes, but only for December"]
        answer: 0
        explain: "Rows are sorted by country first. Recent orders are scattered across every country's section. Add an index starting with created_at."
      - q: "The table has 5 indexes and takes 2,000 inserts a second. Structure writes per second?"
        lines:
          - { label: inserts per second, f: "2000", name: r, given: true }
          - { label: indexes, f: "5", name: k, given: true }
          - { label: "writes (table + each index)", f: "r * (1 + k)", unit: "/s" }
        options: ["12,000", "2,000", "10,000"]
        answer: 0
        explain: "Reads got faster by moving cost onto writes. Keep the indexes your queries use and drop the rest."
---

# Database Indexes

<span class="lens-tag">bottlenecks</span><span class="lens-tag">first-principles</span><span class="lens-tag">second-order</span>

*Stage 2 · Scaling Reads · stop 3 of 4*

::: tip How this page works (about 20 minutes)
You will **guess** first, **speed up a 100-million-row query** before you see the rules, **fill in** a tiny index, and finish by **writing down everything you remember**. Then 8 cards go into your [review deck](/review).
:::

## 0. Pretest

Answer before reading anything. Guessing wrong is fine: it makes the right answer stick harder when you meet it.

<Checkpoint id="pre1" />
<Checkpoint id="pre2" />
<Checkpoint id="pre3" />

## 1. Play: find one customer in 100 million rows

<LabPlay id="idx" />

## 2. Reflect

<Checkpoint id="reflect" />

## 3. Look through the lenses

### 3a. Bottlenecks: the data you read

A slow query is usually slow because it reads far more data than it returns. An index is a sorted copy of some columns, each entry pointing at its row, so the database can jump to the matches.

```
full scan         read 100,000,000 rows (20 GB)          ~40 s
B-tree lookup     root → branch → leaf → row (~4 pages)  ~0.4 ms
```

<Checkpoint id="selective" />

### 3b. First principles: why a B-tree

The cost unit is a page read (typically 8–16 KB), not a comparison. A B-tree (Bayer and McCreight, 1972) puts hundreds of keys in each page, so the tree is wide and very shallow.

```
                [ 500 keys ]                    level 1  (cached)
         /     |     ...     |     \
     [500]   [500]   ...   [500]   [500]        level 2  (cached)
     / | \                                       
   [ leaf pages: key → row ]                    level 3  → 125 million keys
```

<Checkpoint id="btree" />
<Checkpoint id="depth" />

The same idea in Python, with a sorted list and binary search in place of pages:

```python
import bisect

def build_index(rows, col):
    return sorted((row[col], i) for i, row in enumerate(rows))

def lookup(index, rows, value):
    k = bisect.bisect_left(index, (value, -1))
    out = []
    while k < len(index) and index[k][0] == value:
        row_id = index[k][1]
        out.append(rows[row_id])
        k += 1
    return out
```

Now write it yourself. Scroll the code above out of view first.

<FillTemplate />

### 3c. Second-order thinking: what an index costs and where it fails

A composite index sorts by its first column, then the second within it, like a phone book. Queries must match that order.

<Checkpoint id="prefix" />
<Checkpoint id="covering" />

And every insert, update and delete must also update every index, so read speed is bought with write cost and storage.

## 4. Memory hooks

::: info The story
**A phone book sorted by surname, then first name.** Finding "Ngo, Ana" takes seconds; finding every "Ana" means reading the whole book.
:::

::: info The picture
**A three-storey signpost**: each floor narrows 500 ways, and three floors cover a hundred million doors.
:::

::: info The rhyme
**Sort it once and jump, don't crawl; leftmost first, or not at all; each index taxes the writes for all.**
:::

::: info The numbers
Scan **20 GB ≈ 40 s**. 500 keys/page → **3** levels. 4 reads ≈ **0.4 ms**: **100,000×**. 5 indexes → **6** writes per insert.
:::

## 5. Spot it: index, or not?

<Checkpoint id="d1" />
<Checkpoint id="d2" />
<Checkpoint id="d3" />
<Checkpoint id="d4" />
<Checkpoint id="d5" />

**The tells:**

- EXPLAIN shows a full scan with a selective filter → add an index.
- Filter skips the first column of a composite index → wrong order.
- A function wraps the indexed column → expression index.
- Slow writes, many unused indexes → drop some.
- Filter matches most rows → an index won't help.

## 6. Concept in one sentence

> **An index is a sorted copy of some columns stored in a shallow B-tree, so a query that matches its column order reads a few pages instead of the whole table, at the cost of updating it on every write.**

## 7. Free recall

Write everything you remember about database indexes, then compare with the key points.

<FreeRecall />

## 8. Lock it in

<ReviewDeck />

## Experiment (≤ 24 hours)

1. In SQLite: `CREATE TABLE t(id INTEGER, email TEXT)` and insert a million rows (`executemany` with generated emails).
2. **Write your prediction first:** how much faster `SELECT * FROM t WHERE email = ?` gets after `CREATE INDEX i ON t(email)`.
3. Time it before and after, and run `EXPLAIN QUERY PLAN` both times: the plan should change from `SCAN t` to `SEARCH t USING INDEX i`.

---

[Road map](./) · Related: [Caching](./caching) · [Binary Search](/topics/dsa/binary-search) · [Latency & Throughput](./latency-and-throughput) · lens page [Bottlenecks](/lenses/systems/bottlenecks)
