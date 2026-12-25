---
title: Pareto (80/20)
order: 8
---

# Pareto (80/20)

> A small share of causes usually drives most of the effect. Find that share first.

## The question to ask

**Which 20% of the inputs explain 80% of the outcome?**

## In tech

Profiling a slow service: one or two functions usually take most of the time. Optimising anything else first is wasted effort. The same holds for which tests flake, which queries cost the most, which users generate most load.

## Action

Before optimising, measure. Rank causes by impact and work only on the top one or two.

## Watch out

Assuming 80/20 without measuring. The split is often 95/5 or 60/40; the point is to find out.

<AppliedIn lens="pareto" />
