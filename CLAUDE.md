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

## Adding a lens

Add `docs/lenses/<analytical|systems>/<id>.md` with `title` and `order` frontmatter, same sections as the others, ending with `<AppliedIn lens="<id>" />`. Add a row to the table in `docs/lenses/index.md`.

## Style

- Explain *why* with concrete numbers; avoid generic self-help phrasing.
- Plain text diagrams in code fences are fine.
- Every experiment asks the reader to write a prediction before running it.
- Credit frameworks by name; write explanations and examples from scratch, never copy a source.
- Scope: thinking tools applied to technical topics. Personal-effectiveness frameworks (goals, energy, communication) belong in a separate project.
