---
title: First Principles Thinking
order: 3
---

# First Principles Thinking

> Rebuild the logic from scratch instead of reasoning by analogy.

## The question to ask

**What do I know to be true here, and what is only convention?**

## In tech

"Why is a hash map O(1)?" From the ground up: an array gives O(1) access by index; a hash function turns a key into an index; collisions are the only thing that can break this, which is why load factor and resizing exist.

## Action

Pick one process or tool you use every week and re-derive why it is built that way, as if you had to invent it.

## Watch out

Re-deriving everything. Use it on the 1–2 assumptions that matter most, not every detail.

<AppliedIn lens="first-principles" />
