// The system design road: from estimating load to designing whole systems.
// A stop lights up as soon as docs/topics/system-design/<slug>.md exists.
import type { Stage } from './dsa-road'

export const road: Stage[] = [
  {
    n: 1,
    title: 'Foundations',
    goal: 'Estimate what a system needs before drawing any boxes.',
    stops: [
      { slug: 'back-of-the-envelope', title: 'Back-of-the-Envelope Estimates', lens: 'first-principles' },
      { slug: 'latency-and-throughput', title: 'Latency & Throughput', lens: 'bottlenecks' },
      { slug: 'queues-and-backpressure', title: 'Queues & Back-pressure', lens: 'stocks-and-flows' },
      { slug: 'availability', title: 'Availability & SLOs', lens: 'deconstructing-complexity' }
    ],
    check: [
      'Estimate requests per second, storage per year and bandwidth for a photo-sharing app with 10 million daily users, in 10 minutes.',
      'Given a service at 85% utilisation, predict what happens to latency when traffic rises 10%, and say how much headroom you would add.',
      'Compute the availability of three 99.9% services called in series, and of two in parallel.'
    ]
  },
  {
    n: 2,
    title: 'Scaling Reads',
    goal: 'Serve 100× the reads without 100× the database.',
    stops: [
      { slug: 'caching', title: 'Caching', lens: 'pareto' },
      { slug: 'cache-stampede', title: 'Cache Stampede', lens: 'feedback-loops' },
      { slug: 'database-indexes', title: 'Database Indexes', lens: 'bottlenecks' },
      { slug: 'cdns', title: 'CDNs & Edge Caching', lens: 'leverage-points' }
    ],
    check: [
      'For a read-heavy API, estimate the hit rate needed to cut database load by 90%, and choose what to cache.',
      'Explain how a popular key expiring can take a database down, and two ways to prevent it.',
      'Use EXPLAIN on a slow query of your own, add an index, and measure the change.'
    ]
  },
  {
    n: 3,
    title: 'Scaling Data',
    goal: 'Split and copy data across machines without losing it or confusing users.',
    stops: [
      { slug: 'sharding', title: 'Sharding', lens: 'deconstructing-complexity' },
      { slug: 'consistent-hashing', title: 'Consistent Hashing', lens: 'second-order' },
      { slug: 'replication', title: 'Replication & Lag', lens: 'delays' },
      { slug: 'consistency-models', title: 'Consistency Models', lens: 'framing-the-problem' }
    ],
    check: [
      'Choose a shard key for a messaging app and name the hot spot it creates.',
      'Explain what a user sees when they write to the primary and read from a replica 2 seconds behind, and one fix.',
      'For three features (bank balance, like count, profile photo), choose strong or eventual consistency and defend it.'
    ]
  },
  {
    n: 4,
    title: 'Reliability',
    goal: 'Keep working when parts fail, and know when they do.',
    stops: [
      { slug: 'timeouts-and-retries', title: 'Timeouts & Retries', lens: 'feedback-loops' },
      { slug: 'idempotency', title: 'Idempotency', lens: 'cause-effect' },
      { slug: 'cascading-failures', title: 'Cascading Failures', lens: 'emergence' },
      { slug: 'observability', title: 'Observability', lens: 'testing-not-guessing' }
    ],
    check: [
      'Set timeouts and a retry policy for a chain of three services, and show the worst-case total wait.',
      'Make a payment endpoint safe to retry, and explain what happens if the client retries after a timeout.',
      'Pick the three metrics and one alert you would add first to a new service, and say what each would catch.'
    ]
  },
  {
    n: 5,
    title: 'Putting It Together',
    goal: 'Design a system end to end in 45 minutes.',
    stops: [
      { slug: 'event-driven-architecture', title: 'Event-Driven Architecture', lens: 'delays' },
      { slug: 'url-shortener', title: 'Design a URL Shortener', lens: 'framing-the-problem' },
      { slug: 'news-feed', title: 'Design a News Feed', lens: 'pareto' }
    ],
    check: [
      'Design a URL shortener in 45 minutes: requirements, estimates, API, data model, scaling and failure modes.',
      'Design a news feed and explain push vs pull fan-out, including what changes for accounts with millions of followers.',
      'Do a 45-minute mock design interview and narrate the lens you are using at each step.'
    ]
  }
]
