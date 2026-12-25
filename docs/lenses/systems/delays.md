---
title: Delays
order: 3
---

# Delays

> Time between a cause and its visible effect. Delays make systems overshoot and oscillate.

## The question to ask

**How long until I see the effect of this change, and am I reacting faster than that?**

## In tech

An autoscaler that adds servers every minute, when new servers take 3 minutes to become healthy, keeps adding servers it cannot see yet. It overshoots, then scales down too far: oscillation.

## Action

For each control you tune (alerts, autoscaling, cache TTLs), write down the delay before its effect shows up.

## Watch out

Correcting again before the previous correction has landed.

<AppliedIn lens="delays" />
