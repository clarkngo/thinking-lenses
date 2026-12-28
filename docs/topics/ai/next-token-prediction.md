---
title: Next-Token Prediction
summary: An LLM is trained on one task, predicting the next token, and generates by repeating it. Most of what it does well and badly follows from that.
lenses: [first-principles, pattern-recognition, second-order]
order: 301
stage: 3

checkpoints:
  pre1:
    kind: pretest
    q: "What is a base LLM (before any chat tuning) trained to do?"
    options: ["Predict the next token of text, over and over", "Answer questions correctly", "Look up facts in a database"]
    answer: 0
    explain: "One objective: given the tokens so far, give a probability for every possible next token. Everything else is built on that."
  pre2:
    kind: pretest
    q: "An LLM writes a 300-token answer. How many times did it run the full network?"
    options: ["About 300: once per token", "Once", "Once per sentence"]
    answer: 0
    explain: "Generation is a loop: predict a distribution, pick a token, append it, predict again. Each new token needs one forward pass."
  pre3:
    kind: pretest
    q: "Why can an LLM state a fluent, confident falsehood?"
    options: ["It was trained to produce likely text, and plausible-sounding is not the same as true", "It is lying on purpose", "Its database has errors"]
    answer: 0
    explain: "The training signal rewards text that looks like its training data. Truth is correlated with that, not guaranteed by it."
  reflect:
    q: "In the game, why did 'the cat sat on the cat sat' beat the real sentence 'the cat sat on the mat'?"
    options:
      - "The model only looked one word back, so every step was locally likely even though the whole was nonsense"
      - "The corpus contained that sentence"
      - "Repetition is always more likely"
    answer: 0
    explain: "Each step (the → cat, cat → sat, …) was common. A model that sees thousands of tokens of context can tell the difference; a bigram model can't."
  objective:
    q: "What loss is a language model trained with?"
    options:
      - "Cross-entropy: −ln of the probability it gave the token that actually came next, averaged over every position"
      - "Squared error between predicted and actual words"
      - "Accuracy of the top guess"
    answer: 0
    explain: "The cross-entropy from the Loss Functions stop. Every token of every document is a training example, so the labels come free with the text: self-supervised learning."
  ppl:
    kind: predict
    q: "A model's average loss is ln 4 ≈ 1.39 per token. On average it's as unsure as choosing uniformly among how many tokens? (perplexity = e^loss)"
    accept: ["4"]
    explain: "Perplexity e^1.39 = 4: as if picking among 4 equally likely options. Lower is better; good models reach single digits on ordinary text."
  autoregress:
    q: "Generation is 'autoregressive'. What does that mean in practice?"
    options:
      - "Each output token is fed back in as input for the next, so early mistakes carry forward"
      - "The model corrects its own errors"
      - "It writes all tokens at once"
    answer: 0
    explain: "Once a token is chosen it's part of the context. A wrong early step (a made-up citation, a bad first line of a proof) is built on, not revisited, unless the model is prompted to check."
  compress:
    q: "Why does predicting the next token well require so much knowledge?"
    options:
      - "To predict the next word of a physics paper, a chess game or a contract, it helps to model physics, chess and contracts"
      - "It doesn't: it's just autocomplete"
      - "Because the vocabulary is large"
    answer: 0
    explain: "The task is simple to state but has no ceiling: lower loss rewards anything that helps predict, including facts, syntax and reasoning patterns."
  chat:
    q: "How does a next-token predictor become a chat assistant?"
    options:
      - "Fine-tuning on conversations formatted with roles, so 'the likely next text' becomes a helpful assistant reply"
      - "A separate chat model is added"
      - "It always was one"
    answer: 0
    explain: "The chat template wraps turns in special tokens; the model still just predicts what comes next. (The Fine-tuning & RLHF stop covers this.)"
  reverse:
    q: "Models trained on 'A is B' often fail to answer 'B is …?' with A (the 'reversal curse'). What does that suggest?"
    options:
      - "They learn left-to-right patterns in the order the text appeared, not symmetric facts"
      - "They have no memory at all"
      - "Their vocabulary lacks A"
    answer: 0
    explain: "Berglund et al. (2023). Next-token training makes 'A → B' likely without making 'B → A' likely."
  d1:
    kind: drill
    q: "A model invents a plausible-looking paper title and DOI."
    options: ["Likely text ≠ true text", "Sampling temperature", "Context window", "Tokenization"]
    answer: 0
    explain: "Citations have a very predictable shape; filling the shape is easy, being right needs the actual fact."
  d2:
    kind: drill
    q: "A model asked to continue 'Q: What is 2+2? A:' in a base model writes '4\\nQ: What is 3+3? A:'."
    options: ["It's continuing the document, not answering", "Sampling temperature", "Context window", "Tokenization"]
    answer: 0
    explain: "A base model predicts what this text looks like next, and quizzes have more questions."
  d3:
    kind: drill
    q: "A model makes an arithmetic slip in step 2 and every later step builds on it."
    options: ["Autoregressive generation", "Too high temperature", "Context window", "Tokenization"]
    answer: 0
    explain: "Generated tokens become context; the model doesn't go back unless asked to check."
  d4:
    kind: drill
    q: "Model A has perplexity 12 on a test set, model B 8. Which predicts that text better?"
    options: ["B", "A", "Can't tell"]
    answer: 0
    explain: "Lower perplexity = higher probability on the real next tokens. (It says nothing about whether outputs are helpful or true.)"
  d5:
    kind: drill
    q: "Asking the model to 'think step by step' improves its answers on maths problems. In next-token terms, why?"
    options: ["It produces intermediate tokens it can then condition on", "It makes the model larger", "It lowers the temperature"]
    answer: 0
    explain: "Each written step becomes context for the next. The model gets more computation (more forward passes) and its own working to read."

template: |
  import numpy as np

  def generate(model, tokens, n_new):
      for _ in range(n_new):
          probs = [[model(tokens)]]           # distribution over the vocabulary
          next_id = [[np.argmax(probs)]]        # greedy; Sampling swaps this line
          tokens = tokens + [[[next_id] ]]
      return tokens

  def lm_loss(probs_of_actual_next):        # one probability per position
      return [[-np.mean(np.log(probs_of_actual_next))||np.mean(-np.log(probs_of_actual_next))]]

recall:
  - "An LLM outputs a probability for every token in its vocabulary, given the tokens so far."
  - "Training minimises cross-entropy on the token that actually came next, at every position of every document: labels come free (self-supervised)."
  - "Perplexity = e^loss: the effective number of equally likely choices; lower is better."
  - "Generation is autoregressive: predict, pick, append, repeat; one forward pass per new token."
  - "Generated tokens become context, so early mistakes are built on rather than revisited."
  - "Predicting text well rewards learning whatever helps predict it: facts, syntax, reasoning patterns."
  - "Likely is not true: fluent, confident falsehoods come straight from the objective."
  - "A chat assistant is still a next-token predictor, fine-tuned on role-formatted conversations."

cards:
  - q: "What does an LLM output at each step?"
    a: "A probability for every token in the vocabulary, given all tokens so far."
  - q: "What loss trains a language model?"
    a: "Cross-entropy: −ln p(actual next token), averaged over every position."
  - q: "What is perplexity?"
    a: "e^(average loss): the effective number of equally likely next tokens. Lower is better."
  - q: "What does autoregressive mean?"
    a: "Each generated token is appended to the input for the next prediction: one forward pass per token."
  - q: "Why are pre-training labels free?"
    a: "The next token of real text is the label, so any text is training data (self-supervised)."
  - q: "Why do LLMs produce confident falsehoods?"
    a: "They're trained to produce likely text; plausible and true are correlated, not the same."
  - q: "Why does 'think step by step' help?"
    a: "Intermediate tokens become context to condition on, and the model gets more forward passes."
  - q: "What did the bigram game show?"
    a: "With one word of context every step can be likely while the whole is nonsense; long context is what makes text coherent."

labs:
  bigram:
    mode: bigram
    sentences:
      - the cat sat on the mat
      - the cat ate the fish
      - the dog sat on the rug
      - a dog ate the bone
      - the cat sat on the rug
    intro: "The smallest possible language model: it counts which word follows which in five sentences, and predicts the next word from the last word only. Predict what it says, then see the counts."
    done: "A real LLM does the same job, a probability for the next token, but conditions on thousands of tokens instead of one, using a transformer instead of a count table. That's the difference between 'the cat sat on the cat sat' and coherent text."
    rounds:
      - q: "After 'the', which word does the model think is most likely next?"
        given: the
        options: [cat, mat, dog]
        answer: 0
        explain: "'the' appears 9 times; 3 of them are followed by cat: 33%. Not a certainty, a distribution over six words."
      - q: "After 'sat', how likely is 'on'?"
        given: sat
        options: ["100%", "50%", "33%"]
        answer: 0
        explain: "Every 'sat' in the corpus is followed by 'on'. Some steps are nearly certain, others wide open: that's why loss per token varies so much."
      - q: "How likely is the whole sentence 'the cat sat on the mat'?"
        chain: the cat sat on the mat
        options: ["About 2.5%", "About 33%", "100%: it's in the corpus"]
        answer: 0
        explain: "Multiply the steps: 3/9 × 2/3 × 1 × 1 × 1/9 ≈ 2.5%. A sentence's probability is the product of its next-token probabilities, and its loss is the sum of −ln p."
      - q: "And 'the fish sat on the cat'?"
        chain: the fish sat on the cat
        options: ["0%", "About 1%", "About the same as the last one"]
        answer: 0
        explain: "'fish' was never followed by 'sat', so the count is 0 and the product is 0. Real models never give exactly 0: they generalise from similar words, which is what embeddings are for."
      - q: "Now 'the cat sat on the cat sat'. Compared with 'the cat sat on the mat' (2.5%), it's…"
        chain: the cat sat on the cat sat
        options: ["More likely: about 4.9%", "Less likely", "0%"]
        answer: 0
        explain: "Every step is a common pair, so the nonsense scores higher than the real sentence. One word of context can't see that the sentence went in a circle."
---

# Next-Token Prediction

<span class="lens-tag">first-principles</span><span class="lens-tag">pattern-recognition</span><span class="lens-tag">second-order</span>

*Stage 3 · Large Language Models · stop 1 of 4*

::: tip How this page works (about 20 minutes)
You will **guess** first, **run the smallest language model by hand** before you see how LLMs work, **fill in** a generation loop, and finish by **writing down everything you remember**. Then 8 cards go into your [review deck](/review).
:::

## 0. Pretest

Answer before reading anything. Guessing wrong is fine: it makes the right answer stick harder when you meet it.

<Checkpoint id="pre1" />
<Checkpoint id="pre2" />
<Checkpoint id="pre3" />

## 1. Play: a one-word-memory language model

<LabPlay id="bigram" />

## 2. Reflect

<Checkpoint id="reflect" />

## 3. Look through the lenses

### 3a. First principles: one task, one loss, one loop

Stage 2 built the machine: [tokens](./tokenization) in, a stack of [transformer](./transformers) blocks, and at the end a score for every token in the vocabulary. Softmax turns the scores into probabilities. That's the whole output:

```
"The capital of France is"  →  model  →  " Paris" 0.92 · " a" 0.02 · " the" 0.01 · … (100,000 tokens)
```

**Training** compares that distribution with the token that actually came next, using [cross-entropy](./loss-functions), at every position of trillions of tokens of text. No one labels anything: the text is its own answer key.

<Checkpoint id="objective" />
<Checkpoint id="ppl" />

**Generation** runs the same model in a loop:

```python
import numpy as np

def generate(model, tokens, n_new):
    for _ in range(n_new):
        probs = model(tokens)           # distribution over the vocabulary
        next_id = np.argmax(probs)        # greedy; Sampling swaps this line
        tokens = tokens + [next_id]
    return tokens

def lm_loss(probs_of_actual_next):        # one probability per position
    return -np.mean(np.log(probs_of_actual_next))
```

<Checkpoint id="autoregress" />

Now write it yourself. Scroll the code above out of view first.

<FillTemplate />

### 3b. Pattern recognition: prediction needs a model of the world

The bigram game is next-token prediction with one word of memory, and it produces fluent loops. Give the predictor thousands of tokens of context and billions of parameters, and the cheapest way to lower its loss is to learn what text is *about*.

<Checkpoint id="compress" />
<Checkpoint id="chat" />

### 3c. Second-order thinking: what the objective doesn't promise

"Predict likely text" has consequences you can predict:

| Consequence | Because |
|---|---|
| confident, fluent falsehoods | likely ≠ true; there's no "I'm not sure" in the loss unless training adds it |
| early mistakes carried forward | generated tokens become input |
| "A is B" learned, "B is A" not | patterns learned in the direction the text runs |
| step-by-step reasoning helps | written steps become context, and each token buys another forward pass |

<Checkpoint id="reverse" />

## 4. Memory hooks

::: info The story
**The world's best autocomplete.** It has read more text than anyone alive and is very good at guessing your next word. It has never been told which of those words were true.
:::

::: info The picture
**A conveyor belt that feeds its own output back into its input**, one token per turn.
:::

::: info The rhyme
**Predict, pick, append, repeat; likely's not true, however neat.**
:::

::: info The numbers
the → cat **33%**. "the cat sat on the mat" **2.5%**, the loop **4.9%**. Perplexity = **e^loss**: ln 4 → **4** choices.
:::

## 5. Spot it: what next-token prediction explains

<Checkpoint id="d1" />
<Checkpoint id="d2" />
<Checkpoint id="d3" />
<Checkpoint id="d4" />
<Checkpoint id="d5" />

**The tells:**

- Plausible but wrong specifics (names, numbers, citations) → likely ≠ true.
- A base model "continuing" instead of answering → it's completing a document.
- An error that snowballs → autoregression.
- Something improves when the model writes more first → more context and more forward passes.

## 6. Concept in one sentence

> **An LLM is trained to give a probability for the next token by minimising cross-entropy on real text, and it generates by predicting, picking and appending one token at a time, so it produces likely text, which is often but not necessarily true.**

## 7. Free recall

Write everything you remember about next-token prediction, then compare with the key points.

<FreeRecall />

## 8. Lock it in

<ReviewDeck />

## Experiment (≤ 24 hours)

1. Build a bigram model on a book from Project Gutenberg: count word pairs with `collections.Counter`, then generate 30 words by always taking the most likely next word.
2. **Write your prediction first:** how many words until the output repeats itself in a loop?
3. Run it. Then condition on the last two words instead of one (a trigram model). How long does it take to loop now, and how much of the output is copied straight from the book?

---

[Road map](./) · Related: [Loss Functions](./loss-functions) · [Transformers](./transformers) · [Sampling & Temperature](./sampling) · lens page [First principles](/lenses/analytical/first-principles)
