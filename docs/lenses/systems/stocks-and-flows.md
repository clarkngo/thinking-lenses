---
title: Stocks & Flows
order: 2
---

# Stocks & Flows

> A stock is what accumulates (a queue, a backlog, tech debt); flows fill and drain it.

## The question to ask

**What is accumulating here, and which flow is bigger: in or out?**

## In tech

A message queue is a stock. If producers add 1,000 msg/s and consumers handle 900, the queue grows by 100/s forever, no matter how large you make it. Only changing a flow fixes it.

## Action

For any growing number (queue depth, open bugs, memory), name the inflow and outflow and compare their rates.

## Watch out

Treating a stock as a flow: making the bucket bigger instead of fixing the tap.

<AppliedIn lens="stocks-and-flows" />
