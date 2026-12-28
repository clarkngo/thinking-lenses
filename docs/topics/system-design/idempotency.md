---
title: Idempotency
summary: An operation is idempotent if doing it twice has the same effect as doing it once. Networks make 'did it happen?' unanswerable, so retries are only safe for operations designed this way.
lenses: [cause-effect, first-principles, second-order]
order: 402
stage: 4

checkpoints:
  pre1:
    kind: pretest
    q: "A client sends 'charge $50', the server charges the card, and the response is lost. The client times out. What does the client know?"
    options: ["Nothing: the charge may or may not have happened", "The charge failed", "The charge succeeded"]
    answer: 0
    explain: "A timeout means 'no answer', not 'no effect'. This is the core problem idempotency solves."
  pre2:
    kind: pretest
    q: "Which is idempotent?"
    options: ["SET balance = 50", "balance = balance + 50", "INSERT a new order row"]
    answer: 0
    explain: "Setting a value twice leaves the same state; adding twice doesn't."
  pre3:
    kind: pretest
    q: "How do payment APIs make 'create charge' safe to retry?"
    options: ["The client sends a unique idempotency key; the server stores the result and returns it for repeats", "They don't retry", "They charge and refund duplicates"]
    answer: 0
    explain: "Stripe's API popularised this as an Idempotency-Key header."
  reflect:
    q: "What actually caused the double charges in the game?"
    options:
      - "A retry of an operation that had already succeeded, with no way for the server to recognise the repeat"
      - "A bug in the card network"
      - "Slow servers"
    answer: 0
    explain: "The cause is the gap between 'effect happened' and 'caller heard about it'."
  generals:
    q: "Why can't better networking remove the problem?"
    options:
      - "Any message, including the acknowledgement, can be lost, so the sender can never be sure the receiver acted"
      - "It can, with fibre"
      - "Only on Wi-Fi"
    answer: 0
    explain: "The Two Generals' problem. Delivery can be 'at most once' or 'at least once'; 'exactly once' effects come from idempotent handling."
  http:
    q: "Which HTTP methods are idempotent by definition?"
    options: ["GET, PUT, DELETE (and HEAD, OPTIONS)", "POST and PATCH", "All of them"]
    answer: 0
    explain: "RFC 9110. POST isn't, which is why creating things needs an idempotency key."
  natural:
    q: "How can you make 'add $50 to the balance' idempotent without a key store?"
    options:
      - "Record each transfer with a unique transfer ID and a unique constraint; apply the balance change only when the insert succeeds"
      - "Add $50 twice and subtract $50"
      - "Retry less"
    answer: 0
    explain: "Turn the action into recording a fact with an identity; the database's uniqueness check rejects the repeat."
  race:
    q: "Two retries with the same key arrive at the same instant. Both check 'seen this key?' and get no. What then?"
    options:
      - "Both charge: the check and the insert must be atomic (insert-if-absent, a unique constraint, or a lock on the key)"
      - "Nothing bad"
      - "The second fails safely"
    answer: 0
    explain: "Check-then-act is a race. Claim the key first, atomically, then do the work."
  storage:
    kind: predict
    q: "1 million payments a day, idempotency records of 200 bytes, kept 24 hours. Storage in MB?"
    accept: ["200", "200 MB", "200mb"]
    explain: "1,000,000 × 200 B = 200 MB: cheap insurance."
  d1:
    kind: drill
    q: "Customers are occasionally charged twice when the mobile network is flaky."
    options: ["Add an idempotency key to the charge request", "Disable retries everywhere", "Faster servers", "Longer timeouts"]
    answer: 0
    explain: "Retries are needed; make them safe."
  d2:
    kind: drill
    q: "A message queue delivers 'send welcome email' at least once."
    options: ["Make the consumer idempotent: record sent message IDs and skip repeats", "Hope it's once", "Use two queues", "Retry more"]
    answer: 0
    explain: "At-least-once delivery means duplicates will happen."
  d3:
    kind: drill
    q: "1 million payments a day, 0.2% time out and are retried, no idempotency. Double charges a day?"
    accept: ["2000", "2,000"]
    explain: "1,000,000 × 0.002 = 2,000 (if the first attempts had succeeded)."
  d4:
    kind: drill
    q: "A client reuses the same idempotency key with a different amount."
    options: ["Reject it: a key must always mean the same request", "Charge the new amount", "Charge both", "Ignore the key"]
    answer: 0
    explain: "Store a hash of the request with the key and refuse mismatches."
  d5:
    kind: drill
    q: "DELETE /orders/42 is retried after a timeout."
    options: ["Safe: deleting twice leaves it deleted (return 404 or 204)", "Deletes two orders", "Needs a key", "Must not be retried"]
    answer: 0
    explain: "Naturally idempotent."

template: |
  results = {}                       # idempotency key -> stored response

  def charge(key, card, amount):
      if [[key in results]]:
          return [[results[key] ]]          # a retry: same answer, no second charge
      response = payments.charge(card, amount)
      results[key] = [[response]]
      return response

recall:
  - "Idempotent: doing it twice has the same effect as once."
  - "A timeout means 'unknown', not 'failed': the effect may have happened."
  - "No network can guarantee exactly-once delivery (Two Generals); make handling idempotent."
  - "SET x = 5, PUT and DELETE are idempotent; x += 5 and POST aren't."
  - "Idempotency key: client sends a unique key; server stores and replays the result."
  - "Claim the key atomically (unique constraint or insert-if-absent), or concurrent retries race."
  - "Keep keys long enough to cover retries (e.g. 24 h): 1M/day × 200 B = 200 MB."
  - "At-least-once queues need idempotent consumers."

cards:
  - q: "What is idempotency?"
    a: "Repeating an operation has the same effect as doing it once."
  - q: "What does a timeout tell the caller?"
    a: "Nothing about the effect: it may or may not have happened."
  - q: "How does an idempotency key work?"
    a: "Client sends a unique key; server stores the result under it and returns that for repeats."
  - q: "Naturally idempotent operations?"
    a: "SET to a value, PUT, DELETE, reads."
  - q: "Race with idempotency keys?"
    a: "Concurrent retries both pass the check: claim the key atomically first."
  - q: "Why do queue consumers need idempotency?"
    a: "At-least-once delivery sends duplicates."
  - q: "What if a key is reused with a different request?"
    a: "Reject it (compare a stored request hash)."
  - q: "Can networks guarantee exactly-once delivery?"
    a: "No (Two Generals); exactly-once effects come from idempotent handling."

labs:
  idem:
    mode: calc
    intro: "A payments endpoint, a mobile app and an unreliable network."
    done: "The double charges weren't a retry bug or a network bug. They came from the gap between 'it happened' and 'the caller heard', which no network closes. Giving each request an identity lets the server recognise the repeat."
    rounds:
      - q: "What happened here?"
        show: |
          10:00:00.000  app → POST /charges {card, $50}
          10:00:00.800  server: card charged ✓, sending 200 OK
          10:00:01.000  app: timeout (no response yet)
          10:00:01.200  app → POST /charges {card, $50}     (retry)
          10:00:01.900  server: card charged ✓
        options: ["The customer paid twice: the retry repeated a charge that had succeeded", "One charge, one failure", "The server rejected the retry"]
        answer: 0
        explain: "The first response arrived after the client stopped waiting. The server had no way to know the second request was a retry."
      - q: "1 million payments a day; 0.2% hit a timeout after the charge succeeded and are retried. Double charges per day without idempotency?"
        lines:
          - { label: payments per day, f: "1e6", name: n, given: true }
          - { label: share retried after success, f: "0.002", name: p, given: true }
          - { label: double charges per day, f: "n * p" }
        options: ["2,000", "2", "200,000"]
        answer: 0
        explain: "Rare per request, but thousands of angry customers and refunds a day."
      - q: "Add an Idempotency-Key header. Store each key with its response for 24 h, 200 bytes each. Storage?"
        lines:
          - { label: keys per day, f: "1e6", name: n, given: true }
          - { label: bytes per record, f: "200", name: b, given: true }
          - { label: storage, f: "n * b / 1e6", unit: MB }
        options: ["200 MB", "200 GB", "2 MB"]
        answer: 0
        explain: "Tiny compared with the cost of double charges."
      - q: "Which of these is safe to retry without a key?"
        show: |
          a)  UPDATE accounts SET plan = 'pro' WHERE id = 42
          b)  UPDATE accounts SET credits = credits + 100 WHERE id = 42
          c)  INSERT INTO orders (user_id, total) VALUES (42, 99)
        options: ["Only a", "a and b", "All three"]
        answer: 0
        explain: "Setting a value is idempotent; adding and inserting aren't. Give b and c a unique request ID with a unique constraint."
      - q: "Two retries with the same key arrive together. Is this code safe?"
        show: |
          if not store.exists(key):        # both requests see False
              result = charge(card, amount)
              store.put(key, result)
        options: ["No: both pass the check and charge; claim the key atomically first", "Yes", "Only on one server"]
        answer: 0
        explain: "Insert the key with status 'in progress' using a unique constraint; the loser waits for or returns the winner's result."
---

# Idempotency

<span class="lens-tag">cause-effect</span><span class="lens-tag">first-principles</span><span class="lens-tag">second-order</span>

*Stage 4 · Reliability · stop 2 of 4*

::: tip How this page works (about 20 minutes)
You will **guess** first, **investigate double charges** before you see the rules, **fill in** an idempotent charge handler, and finish by **writing down everything you remember**. Then 8 cards go into your [review deck](/review).
:::

## 0. Pretest

Answer before reading anything. Guessing wrong is fine: it makes the right answer stick harder when you meet it.

<Checkpoint id="pre1" />
<Checkpoint id="pre2" />
<Checkpoint id="pre3" />

## 1. Play: why was I charged twice?

<LabPlay id="idem" />

## 2. Reflect

<Checkpoint id="reflect" />

## 3. Look through the lenses

### 3a. Cause and effect: a lost reply, not a lost request

```
request arrives → effect happens → reply lost or late → caller times out → caller retries → effect happens again
```

The retry is correct behaviour on the caller's side. The fix belongs on the receiving side: recognise the repeat.

<Checkpoint id="generals" />

### 3b. First principles: give each request an identity

If the server can tell "the same request again" from "a new request", repeating becomes harmless.

```
client:  POST /charges   Idempotency-Key: 7f3a…   {card, $50}
server:  key new?   → claim it, charge, store response under the key
         key seen?  → return the stored response, charge nothing
```

<Checkpoint id="http" />
<Checkpoint id="natural" />
<Checkpoint id="storage" />

```python
results = {}                       # idempotency key -> stored response

def charge(key, card, amount):
    if key in results:
        return results[key]          # a retry: same answer, no second charge
    response = payments.charge(card, amount)
    results[key] = response
    return response
```

Now write it yourself. Scroll the code above out of view first.

<FillTemplate />

### 3c. Second-order thinking: the key store has its own races

The dictionary version is correct for one thread. With concurrent retries, "check, then charge, then store" lets two requests pass the check. Claim the key atomically before doing the work, decide how long keys live, and reject a key reused with a different body.

<Checkpoint id="race" />

## 4. Memory hooks

::: info The story
**Pressing a lift call button five times.** The lift comes once. That button is idempotent; a vending machine's "buy" button isn't.
:::

::: info The picture
**A cloakroom ticket**: show the same ticket twice and you get the same coat, not two coats.
:::

::: info The rhyme
**No reply isn't 'no'; send a key, so the second try won't double the dough.**
:::

::: info The numbers
1M × 0.2% = **2,000** double charges a day. Keys: **200 MB**. `SET` is safe, `+=` isn't.
:::

## 5. Spot it: safe to retry?

<Checkpoint id="d1" />
<Checkpoint id="d2" />
<Checkpoint id="d3" />
<Checkpoint id="d4" />
<Checkpoint id="d5" />

**The tells:**

- Duplicates on flaky networks → idempotency key.
- At-least-once queue → idempotent consumer.
- `+=`, INSERT, POST in a retry path → give it an identity.
- Check-then-act on the key → race; claim atomically.
- Same key, different payload → reject.

## 6. Concept in one sentence

> **An idempotent operation has the same effect however many times it runs, and since a timeout can't tell you whether the effect happened, give each request a unique key the server claims atomically and replays, so retries become safe.**

## 7. Free recall

Write everything you remember about idempotency, then compare with the key points.

<FreeRecall />

## 8. Lock it in

<ReviewDeck />

## Experiment (≤ 24 hours)

1. Make a fake `payments.charge` that appends to a list, and a client that calls `charge` and "loses" the reply 30% of the time, then retries up to 3 times.
2. **Write your prediction first:** out of 1,000 purchases, how many duplicate charges without keys, and with `charge` above?
3. Run both. Then call `charge` from 2 threads with the same key at once, and see whether you can make it charge twice.

---

[Road map](./) · Related: [Timeouts & Retries](./timeouts-and-retries) · [Consistency Models](./consistency-models) · [Queues & Back-pressure](./queues-and-backpressure) · lens page [Cause & effect](/lenses/analytical/cause-effect)
