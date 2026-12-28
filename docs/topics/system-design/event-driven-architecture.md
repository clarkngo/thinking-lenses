---
title: Event-Driven Architecture
summary: In an event-driven system, services publish facts ('order placed') to a log and others react in their own time. It shortens the user's wait and decouples failures, and in exchange everything downstream happens later, at least once, and possibly out of order.
lenses: [delays, stocks-and-flows, second-order]
order: 501
stage: 5

checkpoints:
  pre1:
    kind: pretest
    q: "Placing an order calls email (300 ms), analytics (200 ms) and inventory (100 ms) one after another. If it instead publishes an 'OrderPlaced' event (5 ms) and returns, the user waits…"
    options: ["About 5 ms plus the order write, instead of 600 ms more", "The same", "Longer"]
    answer: 0
    explain: "The other services react to the event afterwards. The user only waits for what they need to see."
  pre2:
    kind: pretest
    q: "Events arrive at 5,000 a second; the consumer handles 4,000. After one hour the backlog is…"
    options: ["3.6 million events", "Zero", "1,000 events"]
    answer: 0
    explain: "The stock grows by the difference: 1,000/s × 3,600 s. Consumer lag is a queue (Stage 1)."
  pre3:
    kind: pretest
    q: "A message broker promises 'at-least-once delivery'. What must consumers handle?"
    options: ["Duplicates: the same event delivered more than once", "Lost events", "Nothing"]
    answer: 0
    explain: "Make consumers idempotent (Stage 4)."
  reflect:
    q: "What did moving to events change, in one word per side?"
    options:
      - "Gained: decoupling (shorter waits, failures contained). Paid: delay (things happen later, at least once, maybe out of order)"
      - "Only gains"
      - "Only costs"
    answer: 0
    explain: "Synchronous calls couple time and availability; events uncouple them, and the delay moves into the system."
  model:
    q: "What is the difference between a command and an event?"
    options:
      - "A command asks one service to do something ('SendEmail'); an event states a fact that happened ('OrderPlaced') for anyone to react to"
      - "No difference"
      - "Events are faster commands"
    answer: 0
    explain: "Producers of events don't know or wait for their consumers. New consumers can be added without changing the producer."
  log:
    q: "Why does a log-based broker (like Kafka) partition a topic?"
    options:
      - "Partitions allow parallel consumers; order is guaranteed only within a partition, so key by the entity whose order matters (order_id)"
      - "To save disk"
      - "For encryption"
    answer: 0
    explain: "12 partitions allow at most 12 consumers in one group to work in parallel."
  lagq:
    kind: predict
    q: "Producers send 5,000 events/s; consumers handle 4,000/s. Backlog after 10 minutes?"
    accept: ["600000", "600,000"]
    explain: "1,000/s × 600 s = 600,000. Add consumers (up to the partition count) or speed them up."
  outbox:
    q: "A service writes the order to its database, then publishes the event. It crashes between the two. What fixes this?"
    options:
      - "The outbox pattern: write the event to an outbox table in the same transaction; a relay publishes it afterwards"
      - "Publish first, then write"
      - "Retry the crash"
    answer: 0
    explain: "The 'dual write' problem. One transaction makes 'order saved' and 'event will be published' succeed or fail together."
  dupes:
    q: "Redelivery rate is 0.1% at 5,000 events a second. Duplicates per day?"
    options: ["432,000", "432", "5"]
    answer: 0
    explain: "0.001 × 5,000 × 86,400. At-least-once is common, so consumers must dedupe."
  d1:
    kind: drill
    q: "Checkout is slow because it waits for email, analytics and loyalty points."
    options: ["Publish OrderPlaced and let them consume it", "Faster email server", "Cache the order", "Retry more"]
    answer: 0
    explain: "None of them affect the user's response."
  d2:
    kind: drill
    q: "'OrderShipped' is sometimes processed before 'OrderPaid'."
    options: ["Events for one order are on different partitions: key by order_id", "Add consumers", "Slow down shipping", "Use a cache"]
    answer: 0
    explain: "Order holds only within a partition."
  d3:
    kind: drill
    q: "Consumer lag grows every evening and recovers overnight."
    options: ["Consumers can't keep up at peak: add consumers or partitions", "A bug", "Duplicates", "Normal; ignore forever"]
    answer: 0
    explain: "A stock that fills when inflow > outflow."
  d4:
    kind: drill
    q: "Customers sometimes get two welcome emails."
    options: ["At-least-once delivery: dedupe on event ID in the consumer", "Exactly-once broker", "Fewer consumers", "Longer timeouts"]
    answer: 0
    explain: "Idempotent consumers."
  d5:
    kind: drill
    q: "Orders are saved but their events are sometimes never published."
    options: ["Use a transactional outbox", "Publish twice", "Add a cache", "Log more"]
    answer: 0
    explain: "The dual write problem."

template: |
  processed = set()

  def handle(event):
      if [[event['id'] in processed]]:      # at-least-once: duplicates happen
          return
      apply(event)
      processed.add([[event['id'] ]])

  def backlog_after(seconds, produce_rate, consume_rate, start=0):
      return max(0, start + [[(produce_rate - consume_rate) * seconds]])

recall:
  - "Events state facts ('OrderPlaced'); producers don't wait for or know their consumers."
  - "Users wait only for the synchronous part: 600 ms of side effects become a 5 ms publish."
  - "Fewer services in the request path means higher availability (4 in series 99.6% → 2 in series 99.8%)."
  - "Consumer lag is a stock: grows by (produce − consume) × time (1,000/s → 3.6M/hour)."
  - "Order holds only within a partition: key by the entity (order_id)."
  - "At-least-once delivery means duplicates: dedupe on event ID."
  - "Outbox pattern: write the event in the same transaction as the data, publish later."
  - "Cost: everything downstream is eventually consistent, and harder to trace."

cards:
  - q: "Command vs event?"
    a: "Command: asks one service to act. Event: states a fact anyone can react to."
  - q: "How do events cut user latency?"
    a: "Side effects run after the response; the user waits only for the publish."
  - q: "Consumer backlog growth?"
    a: "(produce rate − consume rate) × time."
  - q: "Where is ordering guaranteed in a partitioned log?"
    a: "Within one partition only: key by the entity whose order matters."
  - q: "What does at-least-once delivery require?"
    a: "Idempotent consumers (dedupe on event ID)."
  - q: "What is the outbox pattern?"
    a: "Write the event to an outbox table in the same transaction; a relay publishes it."
  - q: "Max parallel consumers in one group?"
    a: "The number of partitions."
  - q: "Main cost of event-driven design?"
    a: "Delay and eventual consistency downstream, plus harder debugging."

labs:
  events:
    mode: calc
    intro: "An online shop's 'place order' endpoint calls three other services before it replies. Rebuild it around an OrderPlaced event."
    done: "Publishing events took the side effects out of the user's wait and out of the request's availability chain. The delay didn't vanish: it moved into the system, where it shows up as lag, duplicates and ordering, all of which you now have to design for."
    rounds:
      - q: "Today the endpoint calls email (300 ms), analytics (200 ms) and inventory (100 ms) in turn. With an event (5 ms publish), the added wait?"
        lines:
          - { label: email, f: "300", name: a, unit: ms, given: true }
          - { label: analytics, f: "200", name: b, unit: ms, given: true }
          - { label: inventory, f: "100", name: c, unit: ms, given: true }
          - { label: synchronous, f: "a + b + c", unit: ms }
          - { label: publish an event, f: "5", unit: ms }
        options: ["600 ms → 5 ms", "600 ms → 300 ms", "No change"]
        answer: 0
        explain: "Inventory reservation might still need to be synchronous if overselling matters: decide per consumer."
      - q: "Each service is 99.9% available. Synchronously, order + 3 services must all work. With events, only order + the broker. Availability?"
        lines:
          - { label: each, f: "0.999", name: a, given: true }
          - { label: "synchronous (4 in series)", f: "a ** 4 * 100", unit: "%", digits: 4 }
          - { label: "with events (2 in series)", f: "a ** 2 * 100", unit: "%", digits: 4 }
        options: ["99.60% → 99.80%", "99.9% → 99.9%", "99.80% → 99.60%"]
        answer: 0
        explain: "If email is down, orders still succeed; emails go out when it recovers, from the backlog."
      - q: "On sale day, orders produce 5,000 events a second and the email consumer handles 4,000. Backlog after an hour?"
        lines:
          - { label: produced, f: "5000", name: p, unit: "/s", given: true }
          - { label: consumed, f: "4000", name: c, unit: "/s", given: true }
          - { label: backlog after 1 hour, f: "(p - c) * 3600" }
          - { label: "time to drain at night (produce 1,000/s)", f: "(p - c) * 3600 / (4000 - 1000) / 60", unit: min }
        options: ["3.6 million, about 20 minutes to drain later", "Zero", "1,000"]
        answer: 0
        explain: "A stock filling and draining. Fine for emails; for fraud checks, an hour's lag would not be."
      - q: "The broker redelivers 0.1% of events (after consumer restarts or timeouts). At 5,000 a second, duplicates per day?"
        lines:
          - { label: events per second, f: "5000", name: r, given: true }
          - { label: redelivered share, f: "0.001", name: d, given: true }
          - { label: duplicates per day, f: "r * d * 86400" }
        options: ["432,000", "432", "5"]
        answer: 0
        explain: "Every consumer must be idempotent: store processed event IDs, or make the effect naturally idempotent."
      - q: "Shipping sometimes processes OrderShipped before OrderPaid. Why?"
        show: |
          topic orders, 12 partitions, key = event_type

          partition 3:  OrderPaid    {order: 81}   ← consumer A, behind by 2 s
          partition 7:  OrderShipped {order: 81}   ← consumer B, caught up
        options: ["Keyed by event type, so one order's events land on different partitions: key by order_id", "The broker is broken", "Too few consumers"]
        answer: 0
        explain: "Ordering is per partition. Keying by order_id puts all of order 81's events in one partition, in order."
---

# Event-Driven Architecture

<span class="lens-tag">delays</span><span class="lens-tag">stocks-and-flows</span><span class="lens-tag">second-order</span>

*Stage 5 · Putting It Together · stop 1 of 3*

::: tip How this page works (about 20 minutes)
You will **guess** first, **rebuild a checkout around events** before you see the rules, **fill in** an idempotent consumer, and finish by **writing down everything you remember**. Then 8 cards go into your [review deck](/review).
:::

## 0. Pretest

Answer before reading anything. Guessing wrong is fine: it makes the right answer stick harder when you meet it.

<Checkpoint id="pre1" />
<Checkpoint id="pre2" />
<Checkpoint id="pre3" />

## 1. Play: publish, don't call

<LabPlay id="events" />

## 2. Reflect

<Checkpoint id="reflect" />

## 3. Look through the lenses

### 3a. Delays: move the wait out of the request

```
synchronous    user → order → email → analytics → inventory → reply      (all in series)
event-driven   user → order → publish OrderPlaced → reply
                                   ├─► email      (when it can)
                                   ├─► analytics  (when it can)
                                   └─► inventory  (when it can)
```

<Checkpoint id="model" />
<Checkpoint id="log" />

### 3b. Stocks and flows: the backlog

Each consumer's unread events are a stock. When producers outpace consumers it grows; when they slow down it drains. Consumer lag is the number to watch.

<Checkpoint id="lagq" />

```python
processed = set()

def handle(event):
    if event['id'] in processed:      # at-least-once: duplicates happen
        return
    apply(event)
    processed.add(event['id'])

def backlog_after(seconds, produce_rate, consume_rate, start=0):
    return max(0, start + (produce_rate - consume_rate) * seconds)
```

Now write it yourself. Scroll the code above out of view first.

<FillTemplate />

### 3c. Second-order thinking: what decoupling costs

```
gain                               cost
shorter user waits                 downstream state is eventually consistent
failures contained to consumers    duplicates (at-least-once) → idempotent consumers
add consumers without changes      ordering only within a partition
                                   dual writes → outbox pattern
                                   harder to trace one request → propagate trace IDs
```

<Checkpoint id="outbox" />
<Checkpoint id="dupes" />

## 4. Memory hooks

::: info The story
**A restaurant ticket rail.** The waiter pins the order and goes back to the customer; the grill, the salad station and the bar each take their part when they're ready. If the bar is slow, food still comes out.
:::

::: info The picture
**A noticeboard**: post once, and anyone who cares reads it in their own time.
:::

::: info The rhyme
**Post the fact and walk away; consumers catch up, maybe twice, maybe late, so key it and dedupe the replay.**
:::

::: info The numbers
600 ms → **5 ms**. 99.6% → **99.8%**. 1,000/s gap → **3.6M** an hour. 0.1% redelivery → **432,000** duplicates a day.
:::

## 5. Spot it: events or calls?

<Checkpoint id="d1" />
<Checkpoint id="d2" />
<Checkpoint id="d3" />
<Checkpoint id="d4" />
<Checkpoint id="d5" />

**The tells:**

- The user waits on side effects they don't see → publish an event.
- Out-of-order processing → partition key.
- Growing lag → consumers too slow at peak.
- Duplicates → idempotent consumers.
- Saved data with missing events → outbox.

## 6. Concept in one sentence

> **Event-driven services publish facts to a log that others consume in their own time, which takes side effects out of the user's wait and the request's failure path, in exchange for designing for lag, duplicates, per-partition ordering and dual writes.**

## 7. Free recall

Write everything you remember about event-driven architecture, then compare with the key points.

<FreeRecall />

## 8. Lock it in

<ReviewDeck />

## Experiment (≤ 24 hours)

1. Use Python's `queue.Queue` as a broker: one producer thread putting 500 events a second, one consumer that takes 2.5 ms per event.
2. **Write your prediction first:** the backlog after 10 seconds with one consumer, and with two.
3. Run it, printing `qsize()` every second. Then make the producer resend 1% of events and check that `handle` applies each one only once.

---

[Road map](./) · Related: [Queues & Back-pressure](./queues-and-backpressure) · [Idempotency](./idempotency) · [Consistency Models](./consistency-models) · lens page [Delays](/lenses/systems/delays)
