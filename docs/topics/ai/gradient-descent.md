---
title: Gradient Descent
summary: How a model learns. Step downhill on the loss, and choose the step size so the loop settles instead of overshooting.
lenses: [feedback-loops, testing-not-guessing, first-principles]
order: 102
stage: 1

checkpoints:
  pre1:
    kind: pretest
    q: "Training a model, you double the learning rate. What usually happens?"
    options: ["It might learn faster, or the loss might blow up", "It always learns twice as fast", "Nothing: the learning rate only affects memory"]
    answer: 0
    explain: "A bigger step covers more ground until it overshoots the minimum. Past a threshold each step lands further away than the last, and the loss explodes."
  pre2:
    kind: pretest
    q: "The gradient of the loss points in which direction?"
    options: ["Uphill: the direction the loss grows fastest", "Downhill", "Towards the nearest data point"]
    answer: 0
    explain: "That's why the update subtracts it: w ← w − rate × gradient steps the other way, downhill."
  pre3:
    kind: pretest
    q: "Training loss went 2.30, 2.31, 2.31, 2.30 over 1,000 steps. What's the first thing to try?"
    options: ["A larger learning rate", "More layers", "Stop: it has converged"]
    answer: 0
    explain: "A loss that barely moves from its starting value is usually stepping too timidly. (2.30 ≈ ln 10 is the loss of a 10-class model guessing at random.)"
  reflect:
    q: "In the game, why did rate 0.9 zigzag while 0.4 slid straight down?"
    options:
      - "Each 0.9 step jumped past the bottom to the other side, landing a bit closer each time"
      - "0.9 used a different gradient"
      - "The curve changed shape"
    answer: 0
    explain: "x ← x − 0.9 × 2x = −0.8x: the sign flips every step while the size shrinks by 0.8. At 1.1 the factor is −1.2, so it grows: divergence."
  loop:
    q: "Seen as a feedback loop, what kind is gradient descent?"
    options:
      - "Balancing: it measures the gap from the goal (the slope) and acts against it"
      - "Reinforcing: each step makes the next step bigger"
      - "Not a loop: it's a single calculation"
    answer: 0
    explain: "A balancing loop, like a thermostat. Too much gain (learning rate) and a balancing loop overshoots and oscillates, the same way a shower that reacts too strongly swings from cold to scalding."
  factor:
    kind: predict
    q: "For loss x², one step multiplies x by (1 − 2 × rate). Which rate lands exactly on the bottom in one step?"
    accept: ["0.5", ".5", "1/2"]
    explain: "1 − 2 × 0.5 = 0. In general, for a bowl with curvature c the best rate is 1/c, and anything above 2/c diverges."
  ill:
    q: "Loss = x² + 100y². Rates above 0.01 make y diverge. What happens to x at rate 0.0099?"
    options: ["It shrinks by only 2% per step, so it takes about 300 steps", "It converges in one step", "It diverges too"]
    answer: 0
    explain: "The steepest direction caps the rate; the flat direction then crawls. That mismatch (ill-conditioning) is what momentum and Adam were built to ease: they adapt the effective step per direction."
  sgd:
    q: "Why do real models compute the gradient on a mini-batch of, say, 256 examples instead of the whole dataset?"
    options:
      - "A noisy estimate from 256 examples is far cheaper, and many cheap noisy steps beat a few exact ones"
      - "The full gradient can't be computed"
      - "Mini-batches give the exact gradient"
    answer: 0
    explain: "Stochastic gradient descent: on a million examples, one exact step costs as much as about 4,000 mini-batch steps."
  sweep:
    q: "You don't know a good learning rate for a new model. What's the testing-not-guessing move?"
    options:
      - "Try a short run at each of 1e-4, 3e-4, 1e-3, 3e-3, 1e-2 and compare the loss curves"
      - "Use 0.5 because it worked for x²"
      - "Pick the largest rate that doesn't crash and train for a week"
    answer: 0
    explain: "A sweep in steps of about 3× covers several orders of magnitude in a handful of short runs. The curvature of a real loss is unknown, so you measure."
  curves:
    q: "Which signal tells you the rate is too high, before the loss goes to NaN?"
    options: ["The loss jumps up and down instead of falling", "The loss falls slowly but steadily", "Validation loss rises while training loss falls"]
    answer: 0
    explain: "Oscillation is overshooting. Slow steady fall means too small; validation rising while training falls is overfitting, a different problem."
  d1:
    kind: drill
    q: "Loss: 2.30 → 5.1 → 41 → NaN in the first 20 steps."
    options: ["Rate too high", "Rate too low", "About right", "Overfitting, not the rate"]
    answer: 0
    explain: "Each step overshoots further: the factor is bigger than 1 in some direction."
  d2:
    kind: drill
    q: "Loss: 0.90, 0.89, 0.88, 0.87 … still falling at the same slow pace after 5,000 steps."
    options: ["Rate too high", "Rate too low", "About right", "Overfitting, not the rate"]
    answer: 1
    explain: "A steady crawl: like rate 0.05 in the game. Try 3× larger."
  d3:
    kind: drill
    q: "Training loss keeps falling; validation loss bottomed out at epoch 8 and has risen since."
    options: ["Rate too high", "Rate too low", "About right", "Overfitting, not the rate"]
    answer: 3
    explain: "The optimizer is working; the model is memorising the training set. Stop early, add data or regularise."
  d4:
    kind: drill
    q: "Loss drops fast for 500 steps, then keeps falling slowly with small wiggles."
    options: ["Rate too high", "Rate too low", "About right", "Overfitting, not the rate"]
    answer: 2
    explain: "The usual healthy shape. Small wiggles are mini-batch noise; lowering the rate late in training (a schedule) can squeeze out a bit more."
  d5:
    kind: drill
    q: "Loss bounces between 0.9 and 1.4 for thousands of steps with no trend."
    options: ["Rate too high", "Rate too low", "About right", "Overfitting, not the rate"]
    answer: 0
    explain: "It's hopping across the valley like rate 0.9, or worse. Lower the rate (or use a larger batch to cut the noise)."

template: |
  def train(w, data, rate, epochs):
      for _ in range(epochs):
          for x, y in data:
              pred = [[w * x||x * w]]
              grad = [[2 * (pred - y) * x||2 * x * (pred - y)]]    # slope of (pred − y)² in w
              w = w - [[rate * grad||grad * rate]]
      return w

recall:
  - "Training minimises a loss. The gradient points uphill, so each step goes the other way: w ← w − rate × gradient."
  - "It's a balancing feedback loop: the slope measures the gap, the step acts against it."
  - "Too small a rate crawls; too large overshoots and zigzags; past a threshold it diverges."
  - "For a bowl with curvature c: the best rate is 1/c, and above 2/c it diverges. For x², c = 2: best 0.5, diverges above 1."
  - "Real losses curve differently in different directions; the steepest caps the rate and the flattest then crawls. Momentum and Adam ease this."
  - "Stochastic gradient descent uses mini-batches: many cheap, noisy steps beat a few exact ones."
  - "You can't see a real loss surface, so find the rate by testing: a short sweep in steps of about 3×."
  - "Read the loss curve: exploding or bouncing = too high, slow steady fall = too low, validation rising = overfitting."

cards:
  - q: "Gradient descent update rule?"
    a: "w ← w − rate × gradient of the loss. The gradient points uphill, so subtracting it steps downhill."
  - q: "Which feedback loop is gradient descent, and how does it fail?"
    a: "A balancing loop. With too much gain (learning rate) it overshoots and oscillates, or diverges."
  - q: "Loss x², start at 4: what do rates 0.05, 0.4, 0.9 and 1.1 do?"
    a: "0.05 crawls (×0.9 per step); 0.4 slides down fast (×0.2); 0.9 zigzags and shrinks (×−0.8); 1.1 diverges (×−1.2)."
  - q: "Best and maximum learning rate for a bowl with curvature c?"
    a: "Best: 1/c (one step for a perfect bowl). Diverges above 2/c."
  - q: "What is ill-conditioning?"
    a: "Very different curvature in different directions: the steep one caps the rate, so the flat one crawls (x² + 100y² needs ~300 steps)."
  - q: "Why mini-batches (SGD)?"
    a: "A gradient from 256 examples is a cheap, noisy estimate. Many cheap steps beat a few exact full-dataset steps."
  - q: "How do you choose a learning rate for a new model?"
    a: "Short runs over a sweep in ~3× steps (1e-4, 3e-4, 1e-3, …), then compare loss curves."
  - q: "Loss curve diagnosis: bouncing, slow steady fall, validation rising?"
    a: "Bouncing or exploding: rate too high. Slow steady fall: too low. Validation rising while training falls: overfitting."

labs:
  descent:
    mode: descent
    start: 4
    target: 0.01
    intro: "The loss is x², lowest at x = 0. You start at x = 4 and take 8 steps of gradient descent. Each round uses a different learning rate: predict what happens, then watch it."
    done: "Same loop, same slope, four different behaviours: crawl, glide, zigzag, explode. Only the learning rate changed. On x² you can compute the best rate (0.5); on a real model with millions of weights you can't see the curve, so you find it by trying."
    rounds:
      - q: "Rate 0.05. Where is x after 8 steps?"
        rates: [0.05]
        options: ["Still sliding down slowly, around 1.7", "At the bottom, near 0", "Jumping from side to side", "Flying off past ±10"]
        answer: 0
        explain: "Each step keeps 90% of x (1 − 2 × 0.05 = 0.9): 4 × 0.9⁸ ≈ 1.72. Correct direction, too timid."
      - q: "Rate 0.4. Where is x after 8 steps?"
        rates: [0.4]
        options: ["Still sliding down slowly, around 1.7", "At the bottom, near 0", "Jumping from side to side", "Flying off past ±10"]
        answer: 1
        explain: "Each step keeps 20%: 4 → 0.8 → 0.16 → 0.032 … essentially 0 after 8 steps."
      - q: "Rate 0.9. Where is x after 8 steps?"
        rates: [0.9]
        options: ["Still sliding down slowly, around 1.7", "At the bottom, near 0", "Zigzagging across the bottom, slowly closing in", "Flying off past ±10"]
        answer: 2
        explain: "x × (1 − 1.8) = −0.8x: every step jumps over the bottom to the other side, landing 20% closer. After 8 steps it's at 0.67."
      - q: "Rate 1.1. Where is x after 8 steps?"
        rates: [1.1]
        options: ["Still sliding down slowly, around 1.7", "At the bottom, near 0", "Zigzagging across the bottom, slowly closing in", "Flying off past ±10"]
        answer: 3
        explain: "The factor is −1.2: each jump lands further out than the last. 4 → −4.8 → 5.76 … → 17.2. On a real model this is the loss turning into NaN."
      - q: "Which rate gets x within 0.01 of the bottom in the fewest steps?"
        rates: [0.1, 0.3, 0.5, 0.7, 1.0]
        options: ["0.1", "0.3", "0.5", "0.7", "1.0"]
        answer: 2
        explain: "0.5 makes the factor exactly 0: one step. 0.3 and 0.7 tie at 7 steps (factors 0.4 and −0.4); 1.0 bounces between 4 and −4 forever. The best rate is 1 ÷ the curvature."
---

# Gradient Descent

<span class="lens-tag">feedback-loops</span><span class="lens-tag">testing-not-guessing</span><span class="lens-tag">first-principles</span>

*Stage 1 · How Models Learn · stop 2 of 4*

::: tip How this page works (about 20 minutes)
You will **guess** first, **run gradient descent at five learning rates** before you see any theory, **fill in** a tiny training loop, and finish by **writing down everything you remember**. Then 8 cards go into your [review deck](/review).
:::

## 0. Pretest

Answer before reading anything. Guessing wrong is fine: it makes the right answer stick harder when you meet it.

<Checkpoint id="pre1" />
<Checkpoint id="pre2" />
<Checkpoint id="pre3" />

## 1. Play: roll the ball downhill

<LabPlay id="descent" />

## 2. Reflect

<Checkpoint id="reflect" />

## 3. Look through the lenses

### 3a. Feedback loops: a thermostat for weights

A model has weights, and a **loss** that measures how wrong its predictions are. Training repeats one loop:

```
predict → measure loss → compute the gradient (which way is uphill) → step the other way
   ↑                                                                        │
   └────────────────────────────────────────────────────────────────────────┘
```

That's a **balancing** feedback loop: it senses the gap (the slope) and acts against it, like a thermostat. Balancing loops have one classic failure: too much gain. A shower you turn hard every time it's slightly cold swings from freezing to scalding. Here the gain is the **learning rate**.

<Checkpoint id="loop" />

### 3b. First principles: why 0.5 was perfect

For loss x², the slope is 2x, so one step is:

```
x ← x − rate × 2x  =  x × (1 − 2·rate)
```

Everything in the game follows from that factor:

| rate | factor per step | behaviour |
|---|---|---|
| 0.05 | 0.9 | crawls |
| 0.4 | 0.2 | glides down |
| 0.5 | 0 | there in one step |
| 0.9 | −0.8 | zigzags, shrinking |
| 1.1 | −1.2 | zigzags, growing: diverges |

<Checkpoint id="factor" />

Real losses are bowls with different curvature in each direction, and the steepest direction sets the speed limit for all of them:

<Checkpoint id="ill" />

```python
def train(w, data, rate, epochs):
    for _ in range(epochs):
        for x, y in data:
            pred = w * x
            grad = 2 * (pred - y) * x    # slope of (pred − y)² in w
            w = w - rate * grad
    return w
```

This updates after every single example: stochastic gradient descent with a batch of one. Real training averages the gradient over a mini-batch.

<Checkpoint id="sgd" />

Now write it yourself. Scroll the code above out of view first.

<FillTemplate />

### 3c. Testing, not guessing: you can't see the bowl

With two weights you could draw the loss surface. With 100 million you can't, and the curvature is unknown, so the best rate can't be computed. It's found by experiment, and the loss curve is the instrument.

<Checkpoint id="sweep" />
<Checkpoint id="curves" />

Common starting points, to sweep around rather than trust: Adam's default rate in PyTorch is 0.001; classic SGD with momentum on image models often starts at 0.1.

## 4. Memory hooks

::: info The story
**A shower with a laggy tap.** Turn it a little each time and you wait forever for warm water; yank it and you swing from ice to scalding. The learning rate is how hard you turn.
:::

::: info The picture
**A ball on a U-shaped curve**, making four trips: a slow slide, a smooth glide, a narrowing zigzag, and a zigzag flying out of the bowl.
:::

::: info The rhyme
**Slope says uphill, so step the other way; step too far and you'll bounce all day.**
:::

::: info The numbers
Factor **1 − 2·rate**. Best rate **1/curvature** (0.5 for x²), diverges above **2/curvature** (1.0). Sweep in steps of **3×**.
:::

## 5. Spot it: read the loss curve

<Checkpoint id="d1" />
<Checkpoint id="d2" />
<Checkpoint id="d3" />
<Checkpoint id="d4" />
<Checkpoint id="d5" />

**The tells:**

- Loss explodes or turns into NaN → rate too high.
- Loss bounces with no trend → too high, or batches too noisy.
- Loss falls at a steady crawl → too low.
- Training falls while validation rises → not the optimizer: overfitting.

## 6. Concept in one sentence

> **Gradient descent is a balancing feedback loop that steps each weight against the slope of the loss, and the learning rate is its gain: too low crawls, too high overshoots, and the right value is found by testing.**

## 7. Free recall

Write everything you remember about gradient descent, then compare with the key points.

<FreeRecall />

## 8. Lock it in

<ReviewDeck />

## Experiment (≤ 24 hours)

1. Copy the `train` function above. Use two examples of y = 3x, `data = [(2, 6), (3, 9)]`, start from w = 0 and train for 20 epochs.
2. **Write your prediction first:** which of the rates 0.01, 0.05, 0.1 and 0.2 will reach w ≈ 3, which fastest, and which will blow up?
3. Run all four and print w after each epoch. Then work out why: each example multiplies the error (w − 3) by (1 − 2 · rate · x²). Multiply the two factors for one epoch and compare with 1.

---

[Road map](./) · Related: [Loss Functions](./loss-functions) · [Backpropagation](./backpropagation) · [Embeddings & Similarity Search](./embeddings) · lens pages [Feedback loops](/lenses/systems/feedback-loops) and [Testing, not guessing](/lenses/analytical/testing-not-guessing)
