---
title: Second-Order Thinking
order: 4
---

# Second-Order Thinking

> Play out the second bounce: ask "and then what?" past the immediate result.

## The question to ask

**If this works exactly as planned, what happens next, and to whom?**

## In tech

Adding retries makes a single request more reliable (first order). When a service is struggling, every client retrying triples its load and finishes it off (second order). That is why retries come with backoff and jitter.

## Action

Before a design decision, write down 2 unintended consequences it might trigger.

## Watch out

Analysis paralysis. Two consequences per decision is enough to catch most surprises.

<AppliedIn lens="second-order" />
