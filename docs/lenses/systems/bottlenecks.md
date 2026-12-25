---
title: Bottlenecks
order: 4
---

# Bottlenecks

> A system moves only as fast as its tightest constraint. Improving anything else changes nothing.

## The question to ask

**Where is work waiting?**

## In tech

A pipeline with stages at 500, 200 and 800 req/s handles 200 req/s. Doubling the 800 stage has zero effect. Fix the 200 stage, and the bottleneck moves to the 500 stage.

## Action

Find where queues build up in one system you use, and spend your next improvement there.

## Watch out

Forgetting that the bottleneck moves once you fix it. Re-measure after every change.

<AppliedIn lens="bottlenecks" />
