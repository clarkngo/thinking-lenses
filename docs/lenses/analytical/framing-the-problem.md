---
title: Framing the Problem
order: 6
---

# Framing the Problem

> Define it properly, or you will solve the wrong thing well.

## The question to ask

**What exactly am I being asked to optimise, and under what constraints?**

## In tech

"Design a URL shortener" reads as a hashing problem. Reframed as *"serve billions of reads with tiny latency, from a small number of writes"*, it becomes a caching and read-scaling problem, which is where the real design work is.

## Action

Before solving, rewrite the problem in 2 different ways and pick the clearer one.

## Watch out

Reframing forever to avoid starting. Two framings, then commit.

<AppliedIn lens="framing-the-problem" />
