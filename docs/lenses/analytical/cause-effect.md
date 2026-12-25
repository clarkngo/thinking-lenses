---
title: Cause & Effect Reasoning
order: 2
---

# Cause & Effect Reasoning

> Understand the chain, not the chaos: trace an outcome back through the steps that produced it.

## The question to ask

**What triggered this, and what are the 3 steps that led from the trigger to the problem?**

## In tech

p99 latency jumped. Trigger: a deploy changed a query. Step 1: the query stopped using an index. Step 2: each request held a DB connection longer. Step 3: the pool ran dry and requests queued. The latency is the *last* link, not the cause.

## Action

For the next bug or incident, write the chain as `trigger → step → step → step → symptom` before touching any code.

## Watch out

Stopping at the first plausible cause. Correlation in a dashboard is a clue, not a chain.

<AppliedIn lens="cause-effect" />
