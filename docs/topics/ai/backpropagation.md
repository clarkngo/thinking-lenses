---
title: Backpropagation
summary: How a network finds the gradient for millions of weights in one backward pass, by chaining small local derivatives.
lenses: [deconstructing-complexity, first-principles, cause-effect]
order: 103
stage: 1

checkpoints:
  pre1:
    kind: pretest
    q: "A model has 1 billion weights. To get the gradient by nudging each weight and re-running the model, how many forward passes per training step?"
    options: ["About 1 billion", "About 1,000", "1"]
    answer: 0
    explain: "One nudge per weight. Backpropagation gets all 1 billion derivatives from one forward and one backward pass instead."
  pre2:
    kind: pretest
    q: "y = 3x and z = y². How fast does z change when x changes, at x = 1?"
    options: ["18", "6", "9"]
    answer: 0
    explain: "Chain rule: dz/dx = dz/dy × dy/dx = 2y × 3 = 2·3·3 = 18. Backpropagation is this, applied node by node."
  pre3:
    kind: pretest
    q: "In c = a + b, if the loss's gradient at c is 5, what is it at a?"
    options: ["5", "0", "Depends on b"]
    answer: 0
    explain: "Addition passes the gradient through unchanged: nudging a by 0.01 nudges c by exactly 0.01."
  reflect:
    q: "In the game, how was ∂L/∂w found without ever looking at the whole formula?"
    options:
      - "Each node multiplied the gradient arriving from its output by its own local derivative, and passed the result back"
      - "By nudging w and re-running the graph"
      - "By solving L = 0 for w"
    answer: 0
    explain: "−6 arrived at the × node; its local derivative with respect to w is the other input, x = 2; so −12. Every node only needs to know itself."
  local:
    q: "Each operation needs one rule for the backward pass. For c = a × b, the gradient at a is…"
    options: ["(gradient at c) × b", "(gradient at c) × a", "The gradient at c, unchanged"]
    answer: 0
    explain: "Multiplication swaps in the other input. That's why in the game ∂L/∂w used x and ∂L/∂x used w."
  relu:
    q: "ReLU outputs max(0, a). In the backward pass, what does it do with the incoming gradient?"
    options: ["Passes it through where a > 0, and blocks it (0) where a ≤ 0", "Always passes it through", "Squares it"]
    answer: 0
    explain: "A switch. Units stuck below zero for every input get no gradient at all and never recover: 'dead ReLUs'."
  cost:
    q: "Roughly how does the cost of the backward pass compare with the forward pass?"
    options: ["About twice the forward pass, whatever the number of weights", "About the number of weights times the forward pass", "Free"]
    answer: 0
    explain: "Each node does a constant amount of extra work. A full training step costs about 3× a forward pass: that's why reverse-mode differentiation made large networks trainable."
  check:
    kind: predict
    q: "Numerical check: L(w) = (2w + 1 − 10)². With h = 0.001, (L(3.001) − L(2.999)) ÷ 0.002 ≈ ? (whole number)"
    accept: ["-12", "−12"]
    explain: "L(3.001) = 8.988004, L(2.999) = 9.012004: difference −0.024 ÷ 0.002 = −12, matching backprop. A gradient check like this catches backward-pass bugs."
  vanish:
    q: "A sigmoid's local derivative is at most 0.25. Through 10 stacked sigmoid layers, the gradient reaching layer 1 is multiplied by at most…"
    options: ["About 10⁻⁶", "About 0.25", "About 2.5"]
    answer: 0
    explain: "0.25¹⁰ ≈ 9.5 × 10⁻⁷: vanishing gradients. ReLU (derivative 1 when active), residual connections and normalisation layers are the fixes deep networks use."
  accumulate:
    q: "In PyTorch you must call optimizer.zero_grad() each step. Why?"
    options:
      - "Gradients are added into .grad, because a value used in two places receives gradient from both"
      - "To free memory"
      - "To reset the learning rate"
    answer: 0
    explain: "Fan-out means summing contributions, so .grad accumulates by design. Forget to zero it and each step adds the previous step's gradient."
  d1:
    kind: drill
    q: "c = a + b, and ∂L/∂c = 5. What is ∂L/∂a?"
    accept: ["5"]
    explain: "Addition passes the gradient through: 5."
  d2:
    kind: drill
    q: "c = a × b with a = 4, b = −2, and ∂L/∂c = 3. What is ∂L/∂a?"
    accept: ["-6", "−6"]
    explain: "3 × b = 3 × (−2) = −6. (And ∂L/∂b = 3 × a = 12.)"
  d3:
    kind: drill
    q: "r = relu(a) with a = −1.5, and ∂L/∂r = 7. What is ∂L/∂a?"
    accept: ["0"]
    explain: "a ≤ 0, so ReLU was off: the gradient is blocked."
  d4:
    kind: drill
    q: "a is used twice: c = a × a, with a = 3 and ∂L/∂c = 1. What is ∂L/∂a?"
    accept: ["6"]
    explain: "Two paths, each contributing 1 × (the other copy, 3): 3 + 3 = 6, the same as d(a²)/da = 2a."
  d5:
    kind: drill
    q: "20 stacked layers each multiply the gradient by at most 0.25. About how much is left at the first layer?"
    options: ["About 10⁻¹²", "About 0.25", "About 5"]
    answer: 0
    explain: "0.25²⁰ ≈ 9 × 10⁻¹³. The early layers barely learn: vanishing gradients."

template: |
  def forward_backward(x, w, b, y):
      z = w * x
      p = z + b
      e = p - y
      L = e ** 2
      # backward, starting from dL/dL = 1
      de = [[2 * e||e * 2]]
      dp = [[de||de * 1]]        # addition passes it through
      dz = dp
      db = dp
      dw = [[dz * x||x * dz]]    # multiplication swaps in the other input
      dx = [[dz * w||w * dz]]
      return L, dw, db

recall:
  - "Backpropagation computes the gradient of the loss with respect to every weight in one backward pass."
  - "Break the model into a graph of small operations; each knows only its own local derivative."
  - "Chain rule: gradient at an input = gradient arriving at the output × the local derivative."
  - "Rules: addition passes the gradient through; multiplication swaps in the other input; square gives 2e; ReLU passes or blocks."
  - "A value used in several places gets the sum of their gradients, which is why frameworks accumulate .grad (zero it each step)."
  - "Cost: backward ≈ 2× forward, so a training step ≈ 3× a forward pass, independent of the number of weights."
  - "Check a backward pass numerically: (L(w + h) − L(w − h)) ÷ 2h."
  - "Small local derivatives multiply: sigmoids (≤ 0.25) make gradients vanish in deep stacks; ReLU and residual connections help."

cards:
  - q: "What does backpropagation compute, and at what cost?"
    a: "The gradient of the loss for every weight, in one backward pass costing about 2× the forward pass."
  - q: "The chain rule, as backprop uses it?"
    a: "Gradient at a node's input = gradient arriving at its output × the node's local derivative."
  - q: "Backward rule for c = a + b?"
    a: "Both a and b receive the gradient at c, unchanged."
  - q: "Backward rule for c = a × b?"
    a: "a receives (gradient at c) × b; b receives (gradient at c) × a."
  - q: "Backward rule for ReLU?"
    a: "Pass the gradient where the input was positive, 0 where it wasn't."
  - q: "Why does PyTorch accumulate gradients (and need zero_grad)?"
    a: "A value used in several places must receive the sum of their gradients, so .grad adds up; you reset it each step."
  - q: "How do you check a backward pass?"
    a: "Numerically: (L(w + h) − L(w − h)) ÷ 2h for a small h, compared with the backprop gradient."
  - q: "What are vanishing gradients?"
    a: "Many local derivatives below 1 multiply to almost 0 (0.25¹⁰ ≈ 10⁻⁶), so early layers barely learn."

labs:
  graph:
    mode: backprop
    x: 2
    w: 3
    b: 1
    y: 10
    intro: "A one-weight model: prediction w·x + b, loss L = (prediction − y)². First the forward pass, then the gradients flow back one node at a time. Predict each value before it appears."
    done: "Every gradient came from a local rule: square gives 2e, addition and subtraction pass it on, multiplication swaps in the other input. A network with a billion weights is the same graph, much bigger, and one backward pass still fills in every gradient."
    rounds:
      - q: "Forward pass: x = 2, w = 3, b = 1, y = 10. What is L?"
        options: ["9", "49", "−3"]
        answer: 0
        explain: "z = 3 × 2 = 6, p = 6 + 1 = 7, e = 7 − 10 = −3, L = (−3)² = 9."
      - q: "The backward pass starts at L = e². What is ∂L/∂e?"
        grads: [e]
        options: ["−6, that is 2e", "9", "−3"]
        answer: 0
        explain: "The derivative of e² is 2e = −6. Negative: making e bigger (less negative) makes L smaller."
      - q: "e = p − y and p = z + b. What is ∂L/∂b?"
        grads: [p, b, y]
        options: ["−6: addition passes the gradient through unchanged", "−3", "1"]
        answer: 0
        explain: "∂e/∂p = 1 and ∂p/∂b = 1, so −6 flows straight through to p and b. y gets +6: subtracting flips the sign."
      - q: "z = w × x, and −6 arrives at z. What is ∂L/∂w?"
        grads: [z, w, x]
        options: ["−6", "−12: the gradient at z times the other input, x = 2", "−18"]
        answer: 1
        explain: "−6 × x = −12. And ∂L/∂x = −6 × w = −18: multiplication swaps in the other input."
      - q: "So if w goes from 3 to 3.001, L changes by about…"
        options: ["−0.012: from 9 to about 8.988", "+0.012", "−12"]
        answer: 0
        explain: "Gradient × nudge = −12 × 0.001. Check: (2 × 3.001 + 1 − 10)² = 8.988004. Gradient descent would therefore increase w."
---

# Backpropagation

<span class="lens-tag">deconstructing-complexity</span><span class="lens-tag">first-principles</span><span class="lens-tag">cause-effect</span>

*Stage 1 · How Models Learn · stop 3 of 4*

::: tip How this page works (about 25 minutes)
You will **guess** first, **push gradients back through a small graph** before you see the rules, **fill in** a forward and backward pass, and finish by **writing down everything you remember**. Then 8 cards go into your [review deck](/review).
:::

## 0. Pretest

Answer before reading anything. Guessing wrong is fine: it makes the right answer stick harder when you meet it.

<Checkpoint id="pre1" />
<Checkpoint id="pre2" />
<Checkpoint id="pre3" />

## 1. Play: run the graph backwards

<LabPlay id="graph" />

## 2. Reflect

<Checkpoint id="reflect" />

## 3. Look through the lenses

### 3a. Deconstructing complexity: a graph of tiny steps

[Gradient descent](./gradient-descent) needs the slope of the loss for every weight. A network's loss is a huge formula, but it's built from small operations, each simple to differentiate on its own:

```
forward  →   x, w ─(×)─ z ─(+ b)─ p ─(− y)─ e ─(²)─ L
backward ←   each node: gradient in from the right × its local derivative
```

<Checkpoint id="local" />

The whole method is four rules you can write on a sticky note:

| Operation | Gradient passed to each input |
|---|---|
| c = a + b | the gradient at c, unchanged |
| c = a × b | gradient at c × the *other* input |
| c = a² | gradient at c × 2a |
| c = relu(a) | gradient at c if a > 0, else 0 |

<Checkpoint id="relu" />

### 3b. First principles: why one pass is enough

The chain rule says a change in w ripples forward through z, p, e and L, multiplying by each local derivative on the way. Going **backwards** shares that work: the gradient at p is computed once, then reused for both z and b. That's why backprop (popularised by Rumelhart, Hinton & Williams, 1986) costs a small constant times the forward pass, however many weights there are.

<Checkpoint id="cost" />

```python
def forward_backward(x, w, b, y):
    z = w * x
    p = z + b
    e = p - y
    L = e ** 2
    # backward, starting from dL/dL = 1
    de = 2 * e
    dp = de        # addition passes it through
    dz = dp
    db = dp
    dw = dz * x    # multiplication swaps in the other input
    dx = dz * w
    return L, dw, db
```

Now write it yourself. Scroll the code above out of view first.

<FillTemplate />

<Checkpoint id="check" />

### 3c. Cause and effect: gradients that vanish or pile up

Gradients are products of local derivatives along a path, so whatever those factors are gets compounded.

<Checkpoint id="vanish" />

And when one value feeds several places, its gradient is the **sum** of what comes back along each path:

<Checkpoint id="accumulate" />

## 4. Memory hooks

::: info The story
**A relay of blame.** The loss shouts "too high by this much" to the last node; each node passes the message back, scaled by how much it influenced the result, until every weight knows its share.
:::

::: info The picture
**A row of boxes**, values written above flowing right, gradients written below in orange flowing left.
:::

::: info The rhyme
**Add passes it on, multiply swaps the other one in.**
:::

::: info The numbers
L = **9**, ∂L/∂e = **−6**, ∂L/∂b = **−6**, ∂L/∂w = **−12**, ∂L/∂x = **−18**. Backward ≈ **2×** forward. **0.25¹⁰ ≈ 10⁻⁶**.
:::

## 5. Spot it: push the gradient back

<Checkpoint id="d1" />
<Checkpoint id="d2" />
<Checkpoint id="d3" />
<Checkpoint id="d4" />
<Checkpoint id="d5" />

**The tells:**

- An addition node → copy the gradient to every input.
- A multiplication node → multiply by the other input.
- A value used twice → add the gradients from both uses.
- Loss stuck while early layers barely change → suspect vanishing gradients.

## 6. Concept in one sentence

> **Backpropagation breaks a model into small operations and passes the loss's gradient backwards through them, each multiplying by its own local derivative, so one backward pass gives the slope for every weight.**

## 7. Free recall

Write everything you remember about backpropagation, then compare with the key points.

<FreeRecall />

## 8. Lock it in

<ReviewDeck />

## Experiment (≤ 24 hours)

1. Extend `forward_backward` to two weights: prediction = w2 · relu(w1 · x) + b, with loss (prediction − y)².
2. **Write your prediction first:** for x = 2, w1 = −1, w2 = 3, b = 1, y = 10, what are ∂L/∂w1 and ∂L/∂w2? (Hint: look at the sign of w1 · x.)
3. Check both with the numerical formula (L(w + h) − L(w − h)) ÷ 2h, and with PyTorch's `loss.backward()` if you have it installed.

---

[Road map](./) · Related: [Gradient Descent](./gradient-descent) · [Loss Functions](./loss-functions) · lens page [Deconstructing complexity](/lenses/analytical/deconstructing-complexity)
