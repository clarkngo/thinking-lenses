---
title: Tool Use & Agents
summary: A model asks for a tool, your code runs it, the result goes back in, and the loop repeats. Each step can fail, so long loops need checks, limits and narrow permissions.
lenses: [feedback-loops, second-order, leverage-points]
order: 403
stage: 4

checkpoints:
  pre1:
    kind: pretest
    q: "When an LLM 'uses a tool' (searches the web, queries a database), who actually runs the tool?"
    options: ["Your code: the model only outputs a structured request, like a function name and arguments", "The model runs it inside its weights", "The user"]
    answer: 0
    explain: "Function calling: the model writes {\"name\": \"get_weather\", \"args\": {\"city\": \"Oslo\"}}, your app runs it and sends the result back as text."
  pre2:
    kind: pretest
    q: "An agent gets each step right 95% of the time. Roughly how often does it complete a 10-step task with no mistakes?"
    options: ["About 60%", "About 95%", "About 90%"]
    answer: 0
    explain: "0.95¹⁰ ≈ 0.60. Errors compound across steps."
  pre3:
    kind: pretest
    q: "What makes an LLM system an 'agent' rather than a single call?"
    options: ["It loops: decide, act with a tool, observe the result, decide again, until it judges the goal is met", "It's a bigger model", "It has a name and a personality"]
    answer: 0
    explain: "A feedback loop with the model choosing the next action. ReAct (Yao et al., 2022) interleaves reasoning and actions this way."
  reflect:
    q: "In the game, what lifted the 10-step task from 60% to 97.5%?"
    options:
      - "Checking each step and retrying when it failed: a feedback loop at every step"
      - "A bigger model"
      - "More steps"
    answer: 0
    explain: "A per-step check turns a 5% failure into a 0.25% failure (both tries failing). When the check catches only 80% of failures, the task succeeds 89% of the time: checks are only as good as what they catch."
  loop:
    q: "In the agent loop, what goes back into the model after a tool runs?"
    options: ["The tool's result, appended to the conversation as a new message", "Nothing", "The updated weights"]
    answer: 0
    explain: "The model sees the result as text and decides the next step. That's the observation half of the loop."
  describe:
    q: "An agent keeps calling search_orders when it should call get_order. What's the first fix?"
    options:
      - "Better tool names and descriptions: say what each does, when to use it, and what the arguments mean"
      - "Raise the temperature"
      - "Add more tools"
    answer: 0
    explain: "Tool descriptions are prompts. Fewer, clearly separated tools beat many overlapping ones."
  compound:
    kind: predict
    q: "Per-step success 99%, 50 steps. Whole-task success, as a whole percentage?"
    accept: ["61", "61%", "60", "60%", "60.5"]
    explain: "0.99⁵⁰ ≈ 0.605. Even 99% per step leaves 4 in 10 long tasks with at least one error."
  cost:
    q: "An agent takes 30 steps, each resending a growing context. What happens to cost?"
    options:
      - "It grows roughly with the square of the steps, since every step resends all earlier results"
      - "It's 30 times one call"
      - "It's the same as one call"
    answer: 0
    explain: "The same quadratic growth as a long chat (Context Windows). Summarise or drop old tool results."
  limits:
    q: "Which guardrails belong on every agent loop?"
    options:
      - "A step limit, a budget, tools with the narrowest permissions that work, and human approval for irreversible actions"
      - "A friendly system prompt"
      - "A larger context window"
    answer: 0
    explain: "Loops can run away (balancing loops stop them). Least privilege limits damage from mistakes and prompt injection."
  simplest:
    q: "When is a fixed workflow (step 1 → 2 → 3, coded by you) better than an agent choosing its own steps?"
    options:
      - "When the steps are known in advance: it's cheaper, faster, easier to test and fails less"
      - "Never"
      - "Only for very long tasks"
    answer: 0
    explain: "Use an agent where the path really depends on what's found along the way. Start with the simplest design that works."
  d1:
    kind: drill
    q: "An agent loops forever, calling the same search with slightly different words."
    options: ["Add a step limit and detect repeated calls", "Raise temperature", "Add more tools", "Bigger context"]
    answer: 0
    explain: "Every loop needs a stopping rule outside the model."
  d2:
    kind: drill
    q: "A 25-step agent succeeds only 28% of the time, though each step looks fine when tested alone."
    options: ["Compounding errors: 0.95²⁵ ≈ 28%", "Bad tool descriptions", "Context too short", "Tokenization"]
    answer: 0
    explain: "Shorten the chain, verify steps, or raise per-step reliability."
  d3:
    kind: drill
    q: "An agent with database access ran DELETE on a production table."
    options: ["Too much permission: read-only tools and approval for writes", "Temperature", "Context window", "Tokenization"]
    answer: 0
    explain: "Give tools the least power that does the job; put a human in front of irreversible actions."
  d4:
    kind: drill
    q: "Retrying a failed 'charge card' tool call sometimes charges twice."
    options: ["The tool isn't idempotent: use an idempotency key", "Temperature", "Step limit", "Bad description"]
    answer: 0
    explain: "Retries are only safe when repeating an action has the same effect as doing it once (see Idempotency on the system design road)."
  d5:
    kind: drill
    q: "Every support ticket goes through the same 3 steps: classify, look up the order, draft a reply."
    options: ["A fixed workflow", "A fully autonomous agent", "Fine-tuning", "RLHF"]
    answer: 0
    explain: "Known steps → code them; use the model inside each step."

template: |
  def run_agent(llm, tools, goal, max_steps=10):
      messages = [{"role": "user", "content": goal}]
      for _ in range([[max_steps]]):
          reply = llm(messages, tools=list(tools))
          if reply.tool_call is None:
              return reply.text                      # the model says it's done
          name, args = reply.tool_call
          result = [[tools[name](**args)]]
          messages.append({"role": "tool", "name": name, "content": [[str(result)]]})
      return "stopped: step limit reached"

  def task_success(p_step, steps):
      return [[p_step ** steps]]

recall:
  - "Tool use: the model outputs a structured call; your code runs it and returns the result as text."
  - "An agent is a loop: decide → act → observe → decide, until the model says it's done or a limit stops it."
  - "Errors compound: 95% per step → 60% over 10 steps, 36% over 20; 99% over 50 → 61%."
  - "Checking each step and retrying lifts reliability, but only by as much as the check catches."
  - "Tool names and descriptions are prompts: fewer, clearly separated tools work better."
  - "Every step resends the growing context: cost grows roughly with the square of the steps."
  - "Guardrails: step limit, budget, least-privilege tools, idempotent actions, human approval for irreversible ones."
  - "If the steps are known, code a fixed workflow; use an agent only where the path depends on what's found."

cards:
  - q: "Who runs a tool when an LLM 'calls' it?"
    a: "Your code. The model only outputs the name and arguments; the result goes back as a message."
  - q: "What is the agent loop?"
    a: "Decide → act (tool call) → observe (result appended) → repeat until done or a limit stops it."
  - q: "10 steps at 95% each: task success?"
    a: "0.95¹⁰ ≈ 60%. 20 steps: 36%."
  - q: "What does a per-step check plus one retry do at 95% per step over 10 steps?"
    a: "Lifts success to 97.5% if every failure is caught; 89% if the check catches 80%."
  - q: "Why do agents get expensive?"
    a: "Each step resends the growing context, so total tokens grow roughly with the square of the steps."
  - q: "Essential agent guardrails?"
    a: "Step limit, budget, least-privilege tools, idempotent actions, human approval for irreversible ones."
  - q: "Fixed workflow or agent?"
    a: "Known steps → fixed workflow (cheaper, testable). Path depends on findings → agent."
  - q: "First fix when an agent picks the wrong tool?"
    a: "Clearer tool names and descriptions, and fewer overlapping tools."

labs:
  agent:
    mode: reliability
    intro: "An agent's task succeeds only if every step does. Predict the whole-task success rate for each setup, then see it."
    done: "Long chains multiply small risks. The levers are fewer steps, higher per-step reliability, and checks that catch failures, and the checks only help as much as they actually catch."
    rounds:
      - q: "Each step works 95% of the time. A 10-step task succeeds…"
        rows: [{ label: 10-step agent, p: 0.95, n: 10 }]
        options: ["About 60% of the time", "About 95%", "About 90%"]
        answer: 0
        explain: "0.95¹⁰ = 0.60. Four tasks in ten contain at least one wrong step."
      - q: "Same agent, a 20-step task?"
        rows: [{ label: 10-step agent, p: 0.95, n: 10 }, { label: 20-step agent, p: 0.95, n: 20 }]
        options: ["About 36%", "About 50%", "About 60%"]
        answer: 0
        explain: "0.95²⁰ = 0.36. Doubling the steps squares the success rate."
      - q: "Now each step is checked (say, the code runs its tests) and retried once if it fails. The 10-step task succeeds…"
        rows: [{ label: no checks, p: 0.95, n: 10 }, { label: check + 1 retry, p: 0.95, n: 10, retries: 1 }]
        options: ["About 97.5%", "About 60%", "100%"]
        answer: 0
        explain: "A step now fails only if both tries fail: 0.05² = 0.25%. Over 10 steps: 0.9975¹⁰ ≈ 97.5%."
      - q: "But the check catches only 80% of failures (the rest look fine). Success becomes…"
        rows: [{ label: perfect check, p: 0.95, n: 10, retries: 1, detect: 1 }, { label: check catches 80%, p: 0.95, n: 10, retries: 1, detect: 0.8 }]
        options: ["About 89%", "About 97%", "About 60%"]
        answer: 0
        explain: "Uncaught failures slip through: per step 98.8%, over 10 steps 88.6%. A weak check gives a false sense of safety."
      - q: "A very good agent: 99% per step, on a 50-step task?"
        rows: [{ label: "95%, 10 steps", p: 0.95, n: 10 }, { label: "99%, 50 steps", p: 0.99, n: 50 }]
        options: ["About 61%: no better than the first agent", "About 99%", "About 90%"]
        answer: 0
        explain: "0.99⁵⁰ = 0.61. Longer tasks need much higher per-step reliability just to stay level."
---

# Tool Use & Agents

<span class="lens-tag">feedback-loops</span><span class="lens-tag">second-order</span><span class="lens-tag">leverage-points</span>

*Stage 4 · Building with LLMs · stop 3 of 4*

::: tip How this page works (about 20 minutes)
You will **guess** first, **predict how often agents finish a task** before you see how they work, **fill in** an agent loop, and finish by **writing down everything you remember**. Then 8 cards go into your [review deck](/review).
:::

## 0. Pretest

Answer before reading anything. Guessing wrong is fine: it makes the right answer stick harder when you meet it.

<Checkpoint id="pre1" />
<Checkpoint id="pre2" />
<Checkpoint id="pre3" />

## 1. Play: does the agent finish?

<LabPlay id="agent" />

## 2. Reflect

<Checkpoint id="reflect" />

## 3. Look through the lenses

### 3a. Feedback loops: decide, act, observe

A model can only produce text. Tool use turns some of that text into actions:

```
you   → model:  goal + tool descriptions (name, purpose, arguments)
model → you:    {"tool": "get_order", "args": {"id": 5521}}        ← decide
you:            run get_order(5521)                                 ← act
you   → model:  "status: shipped 2 May, carrier: DHL"               ← observe
model → you:    next tool call … or a final answer
```

<Checkpoint id="loop" />
<Checkpoint id="describe" />

```python
def run_agent(llm, tools, goal, max_steps=10):
    messages = [{"role": "user", "content": goal}]
    for _ in range(max_steps):
        reply = llm(messages, tools=list(tools))
        if reply.tool_call is None:
            return reply.text                      # the model says it's done
        name, args = reply.tool_call
        result = tools[name](**args)
        messages.append({"role": "tool", "name": name, "content": str(result)})
    return "stopped: step limit reached"

def task_success(p_step, steps):
    return p_step ** steps
```

`llm` stands for any chat API with function calling. Now write it yourself. Scroll the code above out of view first.

<FillTemplate />

### 3b. Second-order thinking: small risks multiply

Each step is a draw with some chance of going wrong, and a wrong step becomes context for the next ([autoregression](./next-token-prediction) at a larger scale):

```
per step    5 steps   10 steps   20 steps   50 steps
  90%        59%       35%        12%         0.5%
  95%        77%       60%        36%         8%
  99%        95%       90%        82%        61%
```

<Checkpoint id="compound" />
<Checkpoint id="cost" />

### 3c. Leverage points: where to intervene

The biggest gains come from changing the structure, not the wording:

<Checkpoint id="limits" />
<Checkpoint id="simplest" />

| Lever | Effect |
|---|---|
| fewer steps (a fixed workflow where possible) | fewer chances to fail, cheaper |
| a check after each step (tests, schema validation) | turns silent failures into retries |
| least-privilege tools, approval for irreversible actions | caps the damage from mistakes and injection |
| step limit and budget | a balancing loop that stops runaways |

## 4. Memory hooks

::: info The story
**A relay race with ten runners.** Each drops the baton one time in twenty. Most races still go wrong somewhere, unless someone at each handover checks the baton.
:::

::: info The picture
**A loop arrow around a robot hand**: think → reach for a tool → look at what came back → think again, with a red STOP sign on the loop.
:::

::: info The rhyme
**Small slips multiply; check every try; and give the hand no more than it needs to apply.**
:::

::: info The numbers
0.95¹⁰ = **60%**, 0.95²⁰ = **36%**, 0.99⁵⁰ = **61%**. Check + retry: **97.5%**, with an 80% check: **89%**.
:::

## 5. Spot it: what's wrong with this agent?

<Checkpoint id="d1" />
<Checkpoint id="d2" />
<Checkpoint id="d3" />
<Checkpoint id="d4" />
<Checkpoint id="d5" />

**The tells:**

- Fails often on long tasks, fine on short ones → compounding; shorten or verify.
- Wrong tool chosen → tool descriptions.
- Runs forever or costs a fortune → no step limit or budget; context growing.
- Did something it shouldn't → permissions, not prompts.

## 6. Concept in one sentence

> **An agent is a loop in which the model chooses a tool call, your code runs it, and the result feeds the next choice, so per-step errors multiply over long tasks, and the levers are fewer steps, checks that catch failures, and tools with only the permissions they need.**

## 7. Free recall

Write everything you remember about tool use and agents, then compare with the key points.

<FreeRecall />

## 8. Lock it in

<ReviewDeck />

## Experiment (≤ 24 hours)

1. Simulate an agent: each step succeeds with probability p (`random.random() < p`); a task needs n steps; optionally retry a failed step once, catching the failure with probability d.
2. **Write your prediction first:** for p = 0.9 and n = 8, the success rate with no retries, with retries and d = 1, and with retries and d = 0.5.
3. Run 10,000 simulated tasks for each and compare with `task_success` and your predictions.

---

[Road map](./) · Related: [Prompting](./prompting) · [Retrieval-Augmented Generation](./rag) · [Evaluating LLM Output](./evaluation) · lens page [Feedback loops](/lenses/systems/feedback-loops)
