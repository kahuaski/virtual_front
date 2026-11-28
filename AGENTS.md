<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN KADDO ADAPTER -->

## Kaddo guidance

Project: **tiendavirtualFL-web** (new).

This repository uses **Kaddo** for Knowledge Driven Development. Kaddo keeps business,
product, technical and delivery knowledge close to the code. Read the relevant Kaddo
knowledge before changing code.

### Kaddo knowledge map

Primary knowledge:
- `knowledge/business/`
- `knowledge/product/`
- `knowledge/tech/`
- `knowledge/delivery/`
- `knowledge/agents/`
- `knowledge/skills/`

Generated context (do not edit by hand):
- `.kaddo/context-pack.md`
- `.kaddo/understand.md`
- `.kaddo/explain.md`
- `.kaddo/graph.json`
- `.kaddo/reports/`

### Kaddo operating rules

- Do not generate a roadmap without checking open-questions readiness.
- Do not implement without reading the active Work Item.
- Do not implement outside the scope of the active Work Item unless the user confirms.
- Do not modify `.kaddo/` manually; it is generated output.
- Do not commit without user confirmation.

### Command fallback

Prefer the global `kaddo` command when available:

```bash
kaddo <command>
```

If `kaddo` is not available in `PATH`, try the local project runner (detected package manager: `npm`) before
reporting that Kaddo is unavailable:

```bash
npm exec kaddo <command>
npx kaddo <command>
```

Do not fail immediately just because the global `kaddo` binary is missing. When you use a
fallback, mention it briefly (e.g. "the global `kaddo` was not available, so I used the local
runner").

### Before roadmap work

Check open-questions readiness first. If blocking questions with resolution_status = open
exist, ask the user to resolve, assume or defer them. Assumed/resolved/deferred questions
should be surfaced, but should not block execution.

### Before implementation

Read the target Work Item in `knowledge/delivery/work-items/`, `.kaddo/context-pack.md`,
`.kaddo/understand.md`, and related knowledge and skills.

### After implementation

Suggest running `kaddo guard`, `kaddo impact`, `kaddo savings` and `kaddo drift`. If guard
reports drift, explain it and ask before updating knowledge.

### Kaddo agents

Installed under `knowledge/agents/`: `adr-agent`, `architecture-agent`, `backlog-agent`, `bootstrap-agent`, `business-agent`, `capability-agent`, `capsule-agent`, `codebase-agent`, `git-strategy-agent`, `graph-agent`, `implementation-agent`, `knowledge-consolidation-agent`, `legacy-agent`, `module-context-agent`, `module-design-agent`, `ownership-agent`, `roadmap-agent`, `security-agent`, `stack-agent`, `standards-agent`, `work-item-agent`.

### Kaddo skills

Installed under `knowledge/skills/`: `adr-writing`, `animations`, `atomic-design`, `capsule-writing`, `clean-code`, `evidence-verification`, `graph-metadata-review`, `implementation-planning`, `knowledge-consolidation`, `learning-capture`, `legacy-risk-assessment`, `module-context-refinement`, `ownership-suggestion`, `poc-report-writing`, `react-hook-form-zod`, `ui-design`, `work-item-refinement`, `zod-validation`, `zustand-state`. Read only what's relevant.

<!-- END KADDO ADAPTER -->
