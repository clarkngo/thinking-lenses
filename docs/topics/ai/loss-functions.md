---
title: Loss Functions
summary: A model gets good at exactly what its loss measures. Choosing the loss is choosing the question.
lenses: [framing-the-problem, cause-effect, second-order]
order: 101
stage: 1

checkpoints:
  pre1:
    kind: pretest
    q: "During training, a model's average squared error fell from 40 to 10. What does that guarantee?"
    options: ["Its predictions moved closer to the training targets, by that measure, and nothing more", "Users will find it 4× better", "Its accuracy on new data went up"]
    answer: 0
    explain: "A loss measures one thing on one dataset. Whether that thing is what you care about, and whether it holds on new data, are separate questions: this stop and the Overfitting stop."
  pre2:
    kind: pretest
    q: "A cat-vs-dog classifier says 'dog, 99% sure' about a cat. Compared with saying 'dog, 60% sure', its loss should be…"
    options: ["Much bigger: confident mistakes are punished hardest", "The same: both are wrong", "Smaller: at least it was decisive"]
    answer: 0
    explain: "Cross-entropy charges −ln(probability given to the right answer): −ln 0.01 ≈ 4.6 against −ln 0.4 ≈ 0.9."
  pre3:
    kind: pretest
    q: "Why don't models train directly on accuracy?"
    options: ["A tiny weight change almost never changes accuracy, so it gives gradient descent no slope to follow", "Accuracy is too slow to compute", "Accuracy can't be measured on training data"]
    answer: 0
    explain: "Accuracy is a staircase: flat almost everywhere, then a jump. A smooth stand-in like cross-entropy tells every weight which way is better."
  reflect:
    q: "In the game, why did squared error and absolute error choose different guesses for the same data?"
    options:
      - "Squared error grows faster for big misses, so the one far value pulls its guess hard; absolute error lets every value pull equally"
      - "One of them was computed wrongly"
      - "Absolute error ignores the largest value"
    answer: 0
    explain: "The slope of e² is 2e, so a miss of 16 pulls 16 times harder than a miss of 1. The slope of |e| is ±1 for every value, so the guess settles where as many values sit above as below: the median."
  frame:
    q: "A team predicts delivery times with squared error. Customers complain only when a parcel arrives later than promised. What's wrong with the framing?"
    options:
      - "The loss treats early and late misses the same, but only late ones hurt; an asymmetric (quantile) loss matches the real cost"
      - "Nothing: squared error is the standard"
      - "They should switch to accuracy"
    answer: 0
    explain: "Quantile loss at 0.9 charges late misses 9 times more than early ones, so the model learns the time that 90% of parcels beat."
  imbalance:
    q: "1% of transactions are fraud. A model that always answers 'not fraud' scores what accuracy?"
    options: ["99%", "50%", "1%"]
    answer: 0
    explain: "A useless model with a great number. The measure has to match the question: here recall on fraud, or a loss that weights the rare class."
  ce:
    kind: predict
    q: "A 10-class model that knows nothing gives each class probability 0.1. What is its cross-entropy loss, −ln(0.1)? (2 decimals)"
    accept: ["2.30", "2.3", "2.303"]
    explain: "ln 10 ≈ 2.30. A training run whose loss sits at 2.30 hasn't learned anything yet: the number in the Gradient Descent pretest."
  pull:
    q: "Under absolute error, how hard does the 23 pull the guess compared with the 5?"
    options: ["Equally hard: every value pulls with slope ±1", "About 16 times harder", "Not at all"]
    answer: 0
    explain: "That's why the median ignores how far the outlier is, only which side it's on. Huber loss mixes the two: squared near the guess, absolute far away."
  goodhart:
    q: "A recommender is trained to maximise clicks. Six months later users click more but stay on the site less. Which idea explains it?"
    options:
      - "Goodhart's law: when a measure becomes a target, the model finds ways to move the measure that miss the goal"
      - "The model is underfitting"
      - "The learning rate was too high"
    answer: 0
    explain: "Clickbait raises clicks and lowers satisfaction. The second-order effect of a loss is everything else the model is free to sacrifice."
  d1:
    kind: drill
    q: "Predict house prices; the data has a few typos like a 300-million-dollar bungalow."
    options: ["Squared error (MSE)", "Absolute error (MAE)", "Cross-entropy", "Quantile loss"]
    answer: 1
    explain: "Absolute error (or Huber) stops a handful of broken values from dragging every prediction."
  d2:
    kind: drill
    q: "Decide whether an email is spam, with a probability."
    options: ["Squared error (MSE)", "Absolute error (MAE)", "Cross-entropy", "Quantile loss"]
    answer: 2
    explain: "Classification with probabilities: cross-entropy."
  d3:
    kind: drill
    q: "Forecast how many servers to provision so you run short at most 1 day in 20."
    options: ["Squared error (MSE)", "Absolute error (MAE)", "Cross-entropy", "Quantile loss"]
    answer: 3
    explain: "You want the 95th percentile of demand, not the average: quantile loss at 0.95."
  d4:
    kind: drill
    q: "Predict a sensor reading where one error of 10 is far worse than ten errors of 1."
    options: ["Squared error (MSE)", "Absolute error (MAE)", "Cross-entropy", "Quantile loss"]
    answer: 0
    explain: "Squared error charges 100 for the big miss and 10 for the small ones, matching that cost."
  d5:
    kind: drill
    q: "Train a language model to predict the next token out of 100,000."
    options: ["Squared error (MSE)", "Absolute error (MAE)", "Cross-entropy", "Quantile loss"]
    answer: 2
    explain: "Next-token prediction is 100,000-way classification: cross-entropy on the true next token."

template: |
  import math

  def mse(preds, ys):
      return sum([[(p - y) ** 2||(y - p) ** 2]] for p, y in zip(preds, ys)) / len(ys)

  def mae(preds, ys):
      return sum([[abs(p - y)||abs(y - p)]] for p, y in zip(preds, ys)) / len(ys)

  def cross_entropy(p_correct):         # probability given to the right answer
      return [[-math.log(p_correct)]]

recall:
  - "A loss turns 'how wrong' into one number; training moves the weights to make it smaller, so the model learns exactly what the loss rewards."
  - "Squared error is minimised by the mean; it punishes big misses hard and lets outliers dominate."
  - "Absolute error is minimised by the median; every value pulls equally, so outliers barely move it."
  - "Huber loss is squared near zero and absolute far away; quantile loss is asymmetric and targets a percentile."
  - "Cross-entropy for classification: −ln(probability of the right answer). 0.9 → 0.11, 0.1 → 2.30, 0.01 → 4.61."
  - "Random guessing over k classes gives ln k (2.30 for 10): a loss stuck there means nothing was learned."
  - "Accuracy can't be the training loss: it's flat almost everywhere, so there's no gradient to follow."
  - "Goodhart's law: a measure that becomes a target gets gamed, so check what the loss lets the model sacrifice."

cards:
  - q: "Which single guess minimises squared error, and which absolute error?"
    a: "Squared error: the mean. Absolute error: the median."
  - q: "Why is squared error sensitive to outliers?"
    a: "Its slope is 2e, so a miss of 16 pulls 16× harder than a miss of 1. With absolute error every miss pulls with slope ±1."
  - q: "Cross-entropy loss formula, and values for p = 0.9, 0.1, 0.01?"
    a: "−ln p for the probability given to the right answer: 0.11, 2.30, 4.61."
  - q: "Loss of a 10-class model guessing uniformly?"
    a: "ln 10 ≈ 2.30."
  - q: "Why not train on accuracy directly?"
    a: "It's a staircase: tiny weight changes rarely change it, so the gradient is zero almost everywhere."
  - q: "When do you want quantile loss?"
    a: "When over- and under-predicting cost differently, or you need a percentile (e.g. provision for the 95th percentile of demand)."
  - q: "What is Huber loss for?"
    a: "Squared near zero (smooth, precise), absolute for large errors (robust to outliers)."
  - q: "Goodhart's law in ML?"
    a: "When a measure becomes the target, the model moves the measure in ways that miss the goal (clicks up, satisfaction down)."

labs:
  loss:
    mode: loss
    intro: "Each round gives a set of values and a loss. Predict the best single guess or the size of the loss, then see the penalties."
    done: "Same data, different loss, different answer: the mean for squared error, the median for absolute error. And cross-entropy barely charges confident right answers but charges confident wrong ones heavily. The loss is the question you ask the model."
    rounds:
      - q: "Delivery times in days: 2, 3, 3, 4, 5, and 23 (stuck in customs). One quote must serve all six. Which guess makes the total squared error smallest?"
        values: [2, 3, 3, 4, 5, 23]
        loss: mse
        options: ["3.5, the middle value", "6.7, the average", "23, to cover the worst case"]
        answer: 1
        explain: "The mean, 6.67. Any other guess raises the total. But look where it sits: above five of the six deliveries."
      - q: "Same six values, but the loss is now absolute error. Which guess is best?"
        values: [2, 3, 3, 4, 5, 23]
        loss: mae
        options: ["3.5, the middle value", "6.7, the average", "13, halfway between 3 and 23"]
        answer: 0
        explain: "The median. In fact any guess from 3 to 4 totals 24, because moving within that range gains on three values and loses on three. 23 still makes up 81% of the total, but moving the guess changes its penalty by the same 1 per day as any other value: a big share, not a big pull."
      - q: "Back to squared error with the guess at 6.67. What share of the total loss comes from the single 23?"
        values: [2, 3, 3, 4, 5, 23]
        loss: mse
        options: ["About 17%: one value of six", "About half", "About 80%"]
        answer: 2
        explain: "267 of 325: 82%. One outlier owns the loss, so it owns the gradient too, and training bends the model towards it."
      - q: "A classifier gives the right answer a probability of 0.01: confident and wrong. Cross-entropy is −ln p. About how big is the loss?"
        probs: [0.9, 0.5, 0.1, 0.01]
        options: ["About 0.01", "About 1", "About 4.6"]
        answer: 2
        explain: "−ln 0.01 = 4.61, 44 times the loss for a 90%-sure right answer (0.11). Confident mistakes dominate training."
      - q: "A 10-class model that hasn't learned anything gives every class 0.1. What's its loss?"
        probs: [0.1]
        options: ["About 2.3", "About 0.1", "About 10"]
        answer: 0
        explain: "−ln 0.1 = ln 10 ≈ 2.30. That's the starting line: a run that stays there hasn't learned."
---

# Loss Functions

<span class="lens-tag">framing-the-problem</span><span class="lens-tag">cause-effect</span><span class="lens-tag">second-order</span>

*Stage 1 · How Models Learn · stop 1 of 4*

::: tip How this page works (about 20 minutes)
You will **guess** first, **pick the best guess under different losses** before you see any rules, **fill in** three loss functions, and finish by **writing down everything you remember**. Then 8 cards go into your [review deck](/review).
:::

## 0. Pretest

Answer before reading anything. Guessing wrong is fine: it makes the right answer stick harder when you meet it.

<Checkpoint id="pre1" />
<Checkpoint id="pre2" />
<Checkpoint id="pre3" />

## 1. Play: one guess, three losses

<LabPlay id="loss" />

## 2. Reflect

<Checkpoint id="reflect" />

## 3. Look through the lenses

### 3a. Framing the problem: the loss is the question

A model never sees your goal. It sees one number per prediction, the **loss**, and training changes the weights to make the average loss smaller. Whatever the loss rewards, the model learns; whatever it ignores, the model is free to get wrong.

| Loss | Formula per prediction | Best single guess | Use when |
|---|---|---|---|
| squared error (MSE) | (guess − value)² | mean | big misses are much worse than small ones |
| absolute error (MAE) | \|guess − value\| | median | data has outliers or junk values |
| Huber | squared near 0, absolute beyond δ | in between | you want both |
| quantile at q | under-predictions × q, over-predictions × (1 − q) | the q-th percentile | the two directions cost differently |
| cross-entropy | −ln(probability of the right answer) | the true frequencies | classification |

<Checkpoint id="frame" />
<Checkpoint id="imbalance" />

### 3b. Cause and effect: how each loss pulls

Gradient descent follows the slope of the loss, so the slope is the force each data point exerts on the model:

```
squared error   slope 2e     a miss of 16 pulls 16× harder than a miss of 1
absolute error  slope ±1     every miss pulls equally; only the side matters
cross-entropy   slope grows as p → 0: confident mistakes pull hardest
```

<Checkpoint id="pull" />

Cross-entropy, in numbers:

```
p (right answer)   0.9    0.5    0.1    0.01
−ln p              0.11   0.69   2.30   4.61
```

<Checkpoint id="ce" />

```python
import math

def mse(preds, ys):
    return sum((p - y) ** 2 for p, y in zip(preds, ys)) / len(ys)

def mae(preds, ys):
    return sum(abs(p - y) for p, y in zip(preds, ys)) / len(ys)

def cross_entropy(p_correct):         # probability given to the right answer
    return -math.log(p_correct)
```

Now write it yourself. Scroll the code above out of view first.

<FillTemplate />

### 3c. Second-order thinking: what the loss lets the model sacrifice

A loss is a proxy for what you care about, and a strong optimiser exploits every gap between the two. That's Goodhart's law (Charles Goodhart; the "becomes a target" phrasing is Marilyn Strathern's): when a measure becomes a target, it stops being a good measure.

<Checkpoint id="goodhart" />

The practical habit: before training, list what the loss does *not* measure (fairness across groups, calibration, latency, user satisfaction) and track those separately.

## 4. Memory hooks

::: info The story
**Quoting a delivery date.** Promise the average and you're late for most customers whenever one parcel gets stuck in customs. Promise the median and the stuck parcel doesn't change your quote at all.
:::

::: info The picture
**Strings pulling a bead on a line.** With squared error, each string pulls harder the longer it is; with absolute error every string pulls equally, so the bead stops where half pull each way.
:::

::: info The rhyme
**Square it, and the outlier rules; absolute, and the middle rules.**
:::

::: info The numbers
Mean **6.7** vs median **3.5**. The outlier's share: **82%**. −ln p: **0.11, 2.30, 4.61** for 0.9, 0.1, 0.01. Random over 10 classes: **2.30**.
:::

## 5. Spot it: which loss?

<Checkpoint id="d1" />
<Checkpoint id="d2" />
<Checkpoint id="d3" />
<Checkpoint id="d4" />
<Checkpoint id="d5" />

**The tells:**

- Outliers or junk in the targets → absolute error or Huber.
- Big errors truly much worse → squared error.
- Probabilities over classes → cross-entropy.
- "Don't run short", "promise a time we'll meet" → quantile loss.
- A great score that users don't feel → the loss is the wrong question.

## 6. Concept in one sentence

> **A loss function turns each prediction's error into a number, and since training minimises exactly that number, choosing the loss (mean-seeking, median-seeking, percentile-seeking or probability-scoring) is choosing what the model will be good at.**

## 7. Free recall

Write everything you remember about loss functions, then compare with the key points.

<FreeRecall />

## 8. Lock it in

<ReviewDeck />

## Experiment (≤ 24 hours)

1. With NumPy, take the delivery times `[2, 3, 3, 4, 5, 23]` and try every guess c from 0 to 25 in steps of 0.1.
2. **Write your prediction first:** the best c under squared error, absolute error, and quantile loss at 0.9 (under-predictions cost 0.9 per day, over-predictions 0.1).
3. Compute all three curves of total loss against c and find each minimum. Then change 23 to 230: which of the three best guesses move?

---

[Road map](./) · Related: [Gradient Descent](./gradient-descent) · [Overfitting & Validation](./overfitting) · lens page [Framing the problem](/lenses/analytical/framing-the-problem)
