---
title: Feedback Loops
order: 1
---

# Feedback Loops

> Outputs that circle back to become inputs. Reinforcing loops amplify; balancing loops stabilise.

## The question to ask

**Does this effect feed back into its own cause? Does it amplify or dampen?**

## In tech

Autoscaling is a **balancing** loop: load up → add servers → load per server down. A retry storm is a **reinforcing** loop: slow responses → timeouts → retries → more load → slower responses.

## Action

Draw the loop for one system you own. Label each arrow `+` (same direction) or `−` (opposite). An even number of `−` means a reinforcing loop.

## Watch out

Missing the loop because its two halves live in different teams' dashboards.

<AppliedIn lens="feedback-loops" />
