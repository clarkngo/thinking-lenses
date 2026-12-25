---
title: Leverage Points
order: 5
---

# Leverage Points

> Places where a small change shifts the whole system's behaviour.

## The question to ask

**Am I changing a number, or a rule, a goal or an information flow?**

## In tech

Tuning a timeout value is low leverage. Changing the rule so that clients back off when the server says so (a `Retry-After` header) changes how the entire fleet behaves under load.

## Action

When a fix is just adjusting a number, ask what rule, incentive or feedback signal would make the number matter less.

## Watch out

Chasing big structural changes when a parameter fix is good enough for now.

<AppliedIn lens="leverage-points" />
