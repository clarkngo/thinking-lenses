// The AI road: from how a model learns to running AI features in production.
// A stop lights up as soon as docs/topics/ai/<slug>.md exists.
import type { Stage } from './dsa-road'

export const road: Stage[] = [
  {
    n: 1,
    title: 'How Models Learn',
    goal: 'Explain what training does, and debug it from a loss curve.',
    stops: [
      { slug: 'loss-functions', title: 'Loss Functions', lens: 'framing-the-problem' },
      { slug: 'gradient-descent', title: 'Gradient Descent', lens: 'feedback-loops' },
      { slug: 'backpropagation', title: 'Backpropagation', lens: 'deconstructing-complexity' },
      { slug: 'overfitting', title: 'Overfitting & Validation', lens: 'testing-not-guessing' }
    ],
    check: [
      'Pick a loss for three tasks (house prices, spam or not, ranking search results) and say what each one punishes most.',
      'Given four loss curves, name the problem in each (rate too high, too low, healthy, overfitting) and the first fix to try.',
      'Train a tiny model in NumPy with hand-written gradients, then check one gradient numerically to 4 decimal places.'
    ]
  },
  {
    n: 2,
    title: 'Representations',
    goal: 'Turn text into numbers a model can compute with, and see what a transformer does with them.',
    stops: [
      { slug: 'tokenization', title: 'Tokenization', lens: 'deconstructing-complexity' },
      { slug: 'embeddings', title: 'Embeddings & Similarity Search', lens: 'pattern-recognition' },
      { slug: 'attention', title: 'Attention', lens: 'first-principles' },
      { slug: 'transformers', title: 'Transformers', lens: 'emergence' }
    ],
    check: [
      'Count the tokens in three texts (English, code, another language) with a real tokenizer, predicting each count first.',
      'Compute attention by hand for 3 tokens with 2-dimensional queries, keys and values.',
      'Explain on one page how a sentence becomes tokens, then vectors, then attention, then a next-token prediction.'
    ]
  },
  {
    n: 3,
    title: 'Large Language Models',
    goal: 'Predict how an LLM will behave from how it was built.',
    stops: [
      { slug: 'next-token-prediction', title: 'Next-Token Prediction', lens: 'first-principles' },
      { slug: 'sampling', title: 'Sampling & Temperature', lens: 'cause-effect' },
      { slug: 'context-windows', title: 'Context Windows', lens: 'bottlenecks' },
      { slug: 'fine-tuning', title: 'Fine-tuning & RLHF', lens: 'leverage-points' }
    ],
    check: [
      'Predict how the same prompt answers at temperature 0 and 1, run it 5 times each, and explain the difference.',
      'Estimate the token count and cost of a 50-page document in one request, before checking with a tokenizer.',
      'Explain why a base model and a chat model answer the same prompt differently.'
    ]
  },
  {
    n: 4,
    title: 'Building with LLMs',
    goal: 'Design LLM features that are reliable enough to ship.',
    stops: [
      { slug: 'prompting', title: 'Prompting', lens: 'framing-the-problem' },
      { slug: 'rag', title: 'Retrieval-Augmented Generation', lens: 'deconstructing-complexity' },
      { slug: 'tool-use-and-agents', title: 'Tool Use & Agents', lens: 'feedback-loops' },
      { slug: 'evaluation', title: 'Evaluating LLM Output', lens: 'testing-not-guessing' }
    ],
    check: [
      'Build a RAG question-answerer over 20 of your own documents and write 10 test questions before tuning anything.',
      'Write an evaluation that scores two prompts on those 10 questions, and pick a winner from the numbers.',
      'Sketch an agent loop for a task and name where it can loop forever and how you would stop it.'
    ]
  },
  {
    n: 5,
    title: 'AI in Production',
    goal: 'Keep AI features correct, fast and affordable after launch.',
    stops: [
      { slug: 'inference-cost', title: 'Inference Cost & Latency', lens: 'bottlenecks' },
      { slug: 'hallucinations', title: 'Hallucinations & Guardrails', lens: 'second-order' },
      { slug: 'monitoring-and-drift', title: 'Monitoring & Drift', lens: 'delays' }
    ],
    check: [
      'Estimate the monthly cost and p95 latency of an LLM feature at 10,000 requests a day, then name two ways to halve the cost.',
      'List three ways your RAG feature can give a confident wrong answer, and a check for each.',
      'Explain an AI system end to end in a 45-minute mock design interview, naming the lens behind each decision.'
    ]
  }
]
