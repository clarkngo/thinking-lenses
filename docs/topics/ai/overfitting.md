---
title: Overfitting & Validation
summary: A model can score perfectly on its training data and fail on everything else. Hold data back, and trust only what it says.
lenses: [testing-not-guessing, pattern-recognition, second-order]
order: 104
stage: 1

checkpoints:
  pre1:
    kind: pretest
    q: "A model gets 100% on the data it was trained on. What does that tell you about new data?"
    options: ["Very little: it may have memorised the examples, noise included", "It will also score about 100%", "It will score exactly 50%"]
    answer: 0
    explain: "Training performance measures memory as much as skill. Only data the model never saw can tell them apart."
  pre2:
    kind: pretest
    q: "Through 10 points you can always draw a polynomial of degree…"
    options: ["9, passing through every point exactly", "3", "100, and no lower"]
    answer: 0
    explain: "10 coefficients, 10 equations: degree 9 hits every point, noise and all. Zero training error, guaranteed."
  pre3:
    kind: pretest
    q: "You tune a model against the validation set 300 times and keep the best. Is its validation score still an honest estimate?"
    options: ["No: you've fitted your choices to the validation set, so it's optimistic", "Yes, the model never trained on it", "Only if the score is below 90%"]
    answer: 0
    explain: "Every choice made by looking at the validation score leaks a little of it into the model. That's why a final test set is touched once."
  reflect:
    q: "In the game, why did degree 9 do worse on validation than degree 3, though it fitted the training points better?"
    options:
      - "It bent to pass through every training point's noise, so between the points it swung wildly"
      - "Degree 9 is too simple"
      - "The validation points were measured differently"
    answer: 0
    explain: "The training points were the true wave plus noise. Degree 3 captured the wave; degree 9 captured the wave and the noise, and the noise doesn't repeat in new data."
  split:
    q: "What are the three splits for?"
    options:
      - "Train: fit the weights. Validation: choose settings and when to stop. Test: one final, untouched estimate"
      - "Three copies of the data for safety"
      - "Train on all three in turn"
    answer: 0
    explain: "A common split is 80/10/10. With little data, k-fold cross-validation reuses every point for validation once."
  gap:
    kind: predict
    q: "Training error 0.02, validation error 0.40. Is the model underfitting or overfitting?"
    accept: ["overfitting", "Overfitting", "overfit"]
    explain: "A big gap between training and validation errors is the signature of overfitting. Both high and close together is underfitting."
  fixes:
    q: "Which of these does NOT reduce overfitting?"
    options: ["Training longer on the same data", "More training data", "Weight decay (L2 regularisation)", "Stopping when validation error starts rising"]
    answer: 0
    explain: "Training longer usually widens the gap. The others limit how closely the model can chase noise, or give it more signal to chase."
  leak:
    q: "You normalise features with the mean and standard deviation of the whole dataset, then split. What's the problem?"
    options:
      - "Validation statistics leaked into training, so validation scores are a little optimistic"
      - "Nothing: normalisation isn't learning"
      - "The model will underfit"
    answer: 0
    explain: "Fit every preprocessing step on the training split only, then apply it to the others. Leakage is overfitting to data you meant to keep blind."
  time:
    q: "You predict next week's sales. Why is a random train/validation split wrong here?"
    options:
      - "The model trains on days after the ones it's validated on: it sees the future"
      - "Random splits are always wrong"
      - "Sales data is too small to split"
    answer: 0
    explain: "Split by time: train on the past, validate on the period right after. Validation must look like how the model will be used."
  d1:
    kind: drill
    q: "Training accuracy 99%, validation accuracy 71%."
    options: ["Underfitting", "Overfitting", "Data leakage", "Looks fine"]
    answer: 1
    explain: "A 28-point gap: memorising rather than generalising."
  d2:
    kind: drill
    q: "Training accuracy 62%, validation 61%, on a task people do at 95%."
    options: ["Underfitting", "Overfitting", "Data leakage", "Looks fine"]
    answer: 0
    explain: "No gap, but both low: the model is too simple or undertrained."
  d3:
    kind: drill
    q: "Fraud model: 99.8% validation accuracy. Then you notice a feature 'chargeback_filed', recorded after fraud is confirmed."
    options: ["Underfitting", "Overfitting", "Data leakage", "Looks fine"]
    answer: 2
    explain: "The feature contains the answer. In production it won't exist yet at prediction time."
  d4:
    kind: drill
    q: "Training 0.92, validation 0.90, test 0.89."
    options: ["Underfitting", "Overfitting", "Data leakage", "Looks fine"]
    answer: 3
    explain: "Small gaps everywhere, decent scores: the estimate is probably honest."
  d5:
    kind: drill
    q: "You tried 300 hyperparameter settings, kept the best validation score (0.95), and the test score is 0.81."
    options: ["Underfitting", "Overfitting", "Data leakage", "Looks fine"]
    answer: 1
    explain: "Overfitting to the validation set through your choices. The test score is the honest one."

template: |
  import numpy as np

  def choose_degree(x, y, max_degree):
      idx = np.random.permutation(len(x))
      cut = [[int(0.8 * len(x))]]
      tr, va = idx[:cut], idx[cut:]
      best = None
      for d in range(max_degree + 1):
          c = np.polyfit([[x[tr], y[tr] ]], d)                 # fit on training only
          err = np.mean((np.polyval(c, x[va]) - y[va]) ** 2)   # score on held-out data
          if best is None or [[err < best[0] ]]:
              best = (err, d)
      return best[1]

recall:
  - "Overfitting: the model learns the training data's noise, so training error is low and error on new data is high."
  - "Underfitting: too simple to capture the pattern; training and validation errors are both high and close."
  - "Only held-out data measures generalisation: train / validation / test, often 80/10/10, or k-fold cross-validation."
  - "Validation picks settings and when to stop; the test set is touched once, at the end."
  - "With n points, a degree n − 1 polynomial fits them exactly: zero training error says nothing."
  - "Fixes: more data, a simpler model, weight decay (L2), early stopping, dropout, data augmentation."
  - "Leakage: information from validation or the future reaching training (whole-data preprocessing, duplicates, random splits on time series, features recorded after the outcome)."
  - "Many choices against one validation set overfit it too; that's why the final test is separate."

cards:
  - q: "Signature of overfitting vs underfitting?"
    a: "Overfitting: low training error, much higher validation error. Underfitting: both high and close together."
  - q: "What are train, validation and test sets each for?"
    a: "Train fits weights; validation chooses settings and when to stop; test gives one final untouched estimate."
  - q: "10 noisy points: degree 1, 3, 9 polynomial: what happens?"
    a: "Degree 1 underfits (both errors high), degree 3 fits the pattern (both low), degree 9 passes through every point (training 0) and swings wildly between them (validation worst)."
  - q: "Five ways to reduce overfitting?"
    a: "More data, simpler model, weight decay (L2), early stopping, dropout or data augmentation."
  - q: "What is data leakage? Give two examples."
    a: "Held-out or future information reaching training: normalising with whole-dataset statistics; a feature recorded after the outcome; random splits on time series."
  - q: "How should you split time-series data?"
    a: "By time: train on the past, validate on the period right after."
  - q: "Why can a validation score become optimistic without training on it?"
    a: "Tuning many settings against it fits your choices to its noise. Keep a separate test set for the final number."
  - q: "What is k-fold cross-validation for?"
    a: "Small datasets: split into k parts, validate on each part once while training on the rest, and average."

labs:
  fit:
    mode: fit
    train: [[-0.91, -0.41], [-0.74, -0.86], [-0.49, -0.92], [-0.35, -0.91], [-0.1, -0.01], [0.1, -0.06], [0.34, 0.88], [0.5, 0.82], [0.77, 0.82], [0.95, -0.27]]
    valid: [[-0.82, -0.6], [-0.66, -0.83], [-0.48, -1.29], [-0.26, -0.53], [-0.06, -0.15], [0.08, 0.45], [0.32, 1.04], [0.51, 0.8], [0.64, 0.75], [0.86, 0.39]]
    intro: "Twenty noisy measurements of one wave. The model is fitted to the 10 filled points only; the 10 hollow ones are held back to test it. Each round fits a polynomial of a different degree: predict how it does, then see both errors."
    done: "Training error only ever went down as the model got more flexible, reaching 0 at degree 9. Validation error went down, then up. The held-out points were the only honest judge, and they picked degree 3: the true wave, without the noise."
    rounds:
      - q: "Degree 1: a straight line. How will it do?"
        degree: 1
        options: ["It misses the wave: training and validation errors both stay high", "It fits the training points almost exactly", "Training error low, validation error high"]
        answer: 0
        explain: "Training 0.243, validation 0.219: about equal and both high. That's underfitting: a line can't bend into a wave."
      - q: "Degree 3: a cubic, with one bend each way. How will it do?"
        degree: 3
        options: ["Both errors drop a lot, and validation stays close to training", "Training error drops but validation error rises", "No better than the line"]
        answer: 0
        explain: "Training 0.027, validation 0.032: almost ten times lower than the line, with only a small gap. It found the wave."
      - q: "Degree 9: 10 coefficients for 10 training points. How will it do?"
        degree: 9
        options: ["Training error ≈ 0, but validation error far above degree 3", "Both errors even lower than degree 3", "It can't be fitted"]
        answer: 0
        explain: "Training 0.000, validation 0.893: worse than predicting the average (degree 0, 0.575). It threads every training point and swings off the chart near the edges."
      - q: "Over every degree from 0 to 9, which has the lowest validation error?"
        degrees: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]
        options: ["1", "3", "6", "9"]
        answer: 1
        explain: "Degree 3 (0.032). Training error falls at every step, so it can't choose for you; the held-out points can."
---

# Overfitting & Validation

<span class="lens-tag">testing-not-guessing</span><span class="lens-tag">pattern-recognition</span><span class="lens-tag">second-order</span>

*Stage 1 · How Models Learn · stop 4 of 4*

::: tip How this page works (about 20 minutes)
You will **guess** first, **fit curves of rising complexity** before you see any rules, **fill in** a held-out model selection, and finish by **writing down everything you remember**. Then 8 cards go into your [review deck](/review).
:::

## 0. Pretest

Answer before reading anything. Guessing wrong is fine: it makes the right answer stick harder when you meet it.

<Checkpoint id="pre1" />
<Checkpoint id="pre2" />
<Checkpoint id="pre3" />

## 1. Play: fit the wave

<LabPlay id="fit" />

## 2. Reflect

<Checkpoint id="reflect" />

## 3. Look through the lenses

### 3a. Testing, not guessing: hold data back

Training error answers "how well does the model remember?" You want "how well will it do on data it hasn't seen?" The only way to measure that is to keep some data out of training and score on it:

```
all data ──▶ train (≈80%)       fit the weights
         ├─▶ validation (≈10%)  choose degree, rate, when to stop
         └─▶ test (≈10%)        one final number, looked at once
```

<Checkpoint id="split" />

```python
import numpy as np

def choose_degree(x, y, max_degree):
    idx = np.random.permutation(len(x))
    cut = int(0.8 * len(x))
    tr, va = idx[:cut], idx[cut:]
    best = None
    for d in range(max_degree + 1):
        c = np.polyfit(x[tr], y[tr], d)                 # fit on training only
        err = np.mean((np.polyval(c, x[va]) - y[va]) ** 2)   # score on held-out data
        if best is None or err < best[0]:
            best = (err, d)
    return best[1]
```

Now write it yourself. Scroll the code above out of view first.

<FillTemplate />

### 3b. Pattern recognition: read the two curves

Plot training and validation error against model complexity (or training time) and the diagnosis is in the shape:

```
error
  │ ╲                          ╱  validation
  │  ╲                     ╱
  │   ╲______________╱
  │    ╲___
  │        ╲______________________ training
  └──────────────────────────────▶ complexity
   underfit     just right      overfit
```

<Checkpoint id="gap" />
<Checkpoint id="fixes" />

### 3c. Second-order thinking: the ways a test set stops being blind

Held-out data only protects you while it stays held out. It leaks in quieter ways than training on it:

<Checkpoint id="leak" />
<Checkpoint id="time" />

The last leak is you: every time you look at the validation score and change something, the model fits the validation set a little. That's why the test set exists, and why it's looked at once.

## 4. Memory hooks

::: info The story
**A student with last year's exam.** Memorise the answers and you score 100% on that paper and fail the real one. The teacher keeps the real exam locked away for exactly this reason.
:::

::: info The picture
**A curve threading every dot and swinging wildly between them**, next to a smooth wave that misses each dot a little.
:::

::: info The rhyme
**Score it on what it never saw; training scores are memory, not law.**
:::

::: info The numbers
Degree 1: **0.24 / 0.22**. Degree 3: **0.03 / 0.03**. Degree 9: **0.00 / 0.89**. Splits **80/10/10**.
:::

## 5. Spot it: what's going on?

<Checkpoint id="d1" />
<Checkpoint id="d2" />
<Checkpoint id="d3" />
<Checkpoint id="d4" />
<Checkpoint id="d5" />

**The tells:**

- Training great, validation much worse → overfitting.
- Both mediocre and close → underfitting.
- Validation suspiciously good → look for leakage.
- Validation fine, test much worse → you tuned to the validation set.

## 6. Concept in one sentence

> **A model that fits its training data perfectly may only have memorised it, so generalisation is measured on held-out data that never influenced training, with a final test set kept blind until the end.**

## 7. Free recall

Write everything you remember about overfitting and validation, then compare with the key points.

<FreeRecall />

## 8. Lock it in

<ReviewDeck />

## Experiment (≤ 24 hours)

1. Generate 15 points of `np.sin(np.pi * x)` plus noise (standard deviation 0.2) for training and 100 more for validation.
2. **Write your prediction first:** which degree from 0 to 14 gives the lowest validation error? Then: if you use 150 training points instead of 15, does the best degree go up, down or stay?
3. Fit every degree with `np.polyfit`, print both errors, and check both predictions.

## Stage 1 complete

That is the end of **How Models Learn**: a loss to measure, gradient descent to improve it, backpropagation to compute the slope, and validation to check it generalises. Do the Stage 1 mastery check on the [road map](./#stage-1) before moving on.

---

[Road map](./) · Related: [Loss Functions](./loss-functions) · [Gradient Descent](./gradient-descent) · lens page [Testing, not guessing](/lenses/analytical/testing-not-guessing)
