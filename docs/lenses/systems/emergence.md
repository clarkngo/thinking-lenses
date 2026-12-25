---
title: Emergence
order: 6
---

# Emergence

> Behaviour of the whole that no single part has or intends.

## The question to ask

**Is this behaviour coming from one part, or from how the parts interact?**

## In tech

No single node in a distributed system decides to cause a thundering herd. It emerges from many caches expiring together and many clients acting sensibly at the same moment.

## Action

When something odd happens across many components, look for synchronisation: shared clocks, shared TTLs, shared deploys.

## Watch out

Hunting for the single faulty component in a problem that only exists in the interaction.

<AppliedIn lens="emergence" />
