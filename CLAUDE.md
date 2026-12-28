# Thinking Lenses

VitePress site at https://clarkngo.github.io/thinking-lenses/ (deployed by `.github/workflows/deploy.yml` on push to `main`).
Analytical and systems thinking "lenses" applied to DSA, AI concepts and system design.

## Adding a topic page (the usual request)

A prompt like "apply second-order thinking to database indexing" means:

1. Create `docs/topics/<area>/<kebab-slug>.md`, where area is `dsa`, `ai` or `system-design`.
2. Follow `TEMPLATE.md` (Kolb cycle: scenario → reflect → lenses → one-sentence concept → experiment).
3. Set `lenses:` in frontmatter to the 2–4 lens ids used (filenames in `docs/lenses/analytical/` and `docs/lenses/systems/`). The lens named in the prompt must be one of them; add others only if they reveal something.
4. Nothing else needs editing: the sidebar, topic lists and each lens page's "Applied in" section are generated.
5. Run `npm run build` to check it builds (dead links fail the build).

### AI and system design pages

New pages in `ai/` and `system-design/` use the interactive format below without the LeetCode parts: tip box · 0 Pretest · 1 Play (`<LabPlay id>`) · 2 Reflect · 3a–3c lenses with checkpoints and a `<FillTemplate />` · 4 Memory hooks · 5 Spot it · 6 Concept in one sentence · 7 `<FreeRecall />` · 8 `<ReviewDeck />` · Experiment · a "Related" line. A page that is a stop on its area's road gets `order` (stage×100 + position) and `stage` in frontmatter, the `*Stage N · <Stage title> · stop k of m*` line under the lens tags, and `[Road map](./)` at the start of its last line. "Next stop on the AI road" or "write AI stage N" works like the DSA road: write the next unwritten stops in road order, using the exact slug. `gradient-descent.md` and `consistent-hashing.md` are the reference examples.

- `labs.<id>` for `<LabPlay id>` (predict, then see): `{mode, rounds, intro?, done?}`. Every round except `embed` has `{q, options, answer, explain}` plus, by mode: `descent` `{rates: [lr, ...]}` (top level `start`, `target?`; loss is x²), `queue` `{lambda, cap?}` (top level `mu`; simulated M/M/1 or M/M/1/cap), `ring` `{scheme: mod|ring, before, after}` (top level `keys`; mod lists names, ring lists `[name, position 0–99]`, repeat a name for virtual nodes). `embed`: top level `{axes, items: [{label, v: [x, y]}]}`, rounds `{query, v, explain}`; the answer is computed by cosine.
  More modes: `loss` (round `values` + `loss: mse|mae`, or `probs` for −ln p), `backprop` (top level `x, w, b, y`; round `grads: [e, p, b, y, z, w, x]` to reveal), `fit` (top level `train`, `valid` points; round `degree` draws the fit, `degrees` gives an error table), `params` (round `configs: [{name, layers, d, vocab, context?}]`, sized by 12·layers·d² + vocab·d), `attention` (top level `d?`, `tokens: [{label, k, v}]`; round `query, qv, scale?, reverse?`, softmax(q·k/√d)). `bpe`: top level `corpus: {word: count}`, rounds `{explain}` only; each round is one merge, options and answer computed. `bigram`: top level `sentences`; round `given` (next-word table) or `chain` (sequence probability). `sample`: top level `context?`, `logits: {token: x}`; round `temps?`, `topP?` or `topK?`. `window`: round `limit` + `parts: [{label, tokens, pin?}]` (oldest unpinned cut first), or `kv: {layers, d, bytes, share?}` + `lengths`. `lora`: round `configs: [{name, layers, d, vocab, r?, mats?, bits?}]` (no `r` = full fine-tune at 16 bytes per parameter). `text`: round `show` (a prompt or trace, block scalar) and `better?` (revealed after). `retrieve`: top level `chunks: [{label, v: [x, y]}]`; round `query, v, k, relevant: [label]` (ranked by cosine; recall and precision shown). `reliability`: round `rows: [{label, p, n, retries?, detect?}]` (task success = per-step success^n). `evalci`: round `rows: [{label, pass, n}]`, `ref?` (Wilson 95% intervals; two rows add a two-proportion p-value). `cost`: round `calls: [{label, requests (per day), tin, tout, pin, pout (per million), cached?, pcache?, share?, tps?, ttft?}]` (monthly = per request × requests × 30; `share` rows add a blended total, `tps` adds time to answer). `abstain`: top level `bins: [{conf, n, correct}]`; round `threshold` or `thresholds` + `penalty` (score = right − penalty × wrong). `psi`: round `labels, baseline, current` (population stability index). `calc`: round `lines: [{label, f, name?, unit?, given?, digits?}]`, each `f` a JavaScript expression evaluated in order using earlier lines' `name`s; `given` lines show before the reveal, the rest show "?" (3 significant figures unless `digits`); or round `samples: [ms, ...]` for a dot strip with mean, p50, p95 and p99; `show` (block scalar) adds a code or trace block above the lines. Quote YAML flow values that contain commas.

## The DSA road

`docs/topics/dsa/` is an ordered road to mastery. Stages, stops (slugs), main lens per stop and each stage's mastery check live in `docs/.vitepress/dsa-road.ts`; `Road.vue` renders them with `<Road area="dsa" />` on `docs/topics/dsa/index.md`. AI and system design have roads too, in `ai-road.ts` and `system-design-road.ts`.

- "Next stop on the DSA road" or "write stage N" means: write the next unwritten stop(s) in `dsa-road.ts` order, as `docs/topics/dsa/<slug>.md` using that exact slug. The stop lights up on the road automatically.
- Frontmatter: `order: <stage×100 + position>` (e.g. 203) and `stage: <n>`; the stop's main lens must be in `lenses:`.
- Under the title add `*Stage N · <Stage title> · stop k of m*`. End with a "Spot it" section (the tells) and a footer: `[← previous](./prev) · [Road map](./) · Next stop: [Title →](./next)`. Link only to stops that exist (dead links fail the build); the last stop of a stage points to its mastery check: `[road map](./#stage-N)`.
- When a stop is written, update the previous stop's footer to link to it.

### Interactive stop format (active learning)

New DSA stops use the interactive format; `binary-search.md` and the Stage 4 pages are the reference examples. Sections, in order: tip box "How this page works" · 0 Pretest (3 `<Checkpoint>`s, kind `pretest`) · 1 Play (a game before any explanation) · 2 Reflect · 3a–3c one lens each, with checkpoints and one `<FillTemplate />` of the core code · 4 Memory hooks (four `::: info` boxes: story, picture, rhyme, numbers) · 5 Spot it (5 `drill` checkpoints, mixed tools, then the tells) · 6 Concept in one sentence · 7 `<FreeRecall />` · 8 `<ReviewDeck />` · 9 `<PracticeSet />` + Python toolkit tip · Experiment (prediction first) · footer.

All content lives in frontmatter, so a stop is content, not code:

- `checkpoints.<id>`: `{kind?: pretest|predict|check|drill, q, options + answer (0-based) | accept: [...], explain}`. Options are shown in an order seeded by the question text (`shuffle.ts`), in checkpoints and in LabPlay rounds, so the right answer can be written first.
- `template`: code with `[[answer]]` or `[[answer||alternative]]` blanks. A blank's answer must not end in `]` (the parser stops at the first `]]`): write `[[a[k] ]]` with a space, since spaces are ignored when checking.
- `recall`: 8 key points. `cards`: 8 `{q, a}` (they join the spaced-review deck).
- `practice`: 6 LeetCode problems, easy → hard: `{lc, title, slug, level, hint, sketch}`. Test every sketch on the problem's examples before publishing.
- `graphs.<id>` for `<GraphPlay id>`: `{mode: bfs|dfs|topo|dijkstra|unionfind, start?, nodes: {A: [x, y]}, edges: [[A, B, w?]], intro?, done?}` (x 0–100, single-letter node names).
- `trees.<id>` for `<TreePlay id>`: `{mode: pre|in|post|level|returns, tree: {v, val?, c: [child | null, ...]}, intro?, done?}` (null keeps a binary tree's left/right side; `returns` reveals each call's `val`).
- `heaps.<id>` for `<HeapPlay id>`: `{ops: [5, 3, pop, ...], intro?, done?}`. `<QueensGame />` needs no data.
- `arrays.<id>` for `<ArrayPlay id>`: `{mode, intro?, done?}` plus, by mode: `shift` `{cap, items, ops: [{op: insert|append, v, at?}]}`, `twosum` / `pairs` `{nums, target}` (pairs needs sorted nums), `window` `{s}`, `stack` `{nums}` (days until warmer), `reverse` `{items}`.
- `ranks.<id>` for `<RankGame id>`: `{rounds: [n, ...], items: [{label, code?, f}], intro?, done?}`, where `f` is a JavaScript expression in `n` (e.g. `n * Math.log2(n)`, `2 ** n`).
- `plays.<id>` for `<ChoicePlay id>`: `{mode, intro?, done?}` plus, by mode: `coins` `{rounds: [{coins, amount}]}`, `dp` `{coins, n}` (fewest-coins table), `merge` `{intervals}` (sorted by start), `trie` `{words, queries}`, `amortized` `{n, charge}` (doubling array with a bank), `budget` `{budget, cases: [{n, text?}]}` (slowest complexity that fits), `limiter` `{window, limit, times}` (sliding-window-log rate limiter).
- Avoid CSS class names VitePress or another component already uses (`dark`; `cp` is Checkpoint's; `done` only outside SVG nodes).

Progress (deck, practice log, free recall) is stored in the reader's browser via localStorage; `srs.ts` and `practice.ts` hold the schedules.

## Adding a lens

Add `docs/lenses/<analytical|systems>/<id>.md` with `title` and `order` frontmatter, same sections as the others, ending with `<AppliedIn lens="<id>" />`. Add a row to the table in `docs/lenses/index.md`.

## Style

- Explain *why* with concrete numbers; avoid generic self-help phrasing.
- Plain text diagrams in code fences are fine.
- Every experiment asks the reader to write a prediction before running it.
- Credit frameworks by name; write explanations and examples from scratch, never copy a source.
- Scope: thinking tools applied to technical topics. Personal-effectiveness frameworks (goals, energy, communication) belong in a separate project.
