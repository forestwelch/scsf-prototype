# SCSF website

The club website uses Next.js 16 App Router, React 19, TypeScript, Tailwind CSS 4, and Sanity Studio 4. Studio is embedded at `/studio`. Use Bun and its lockfile. The active checkout is `~/Projects/scsf-prototype`.

## Shared agent context

OpenCode and Codex use [shared skills](.agents/skills/), the [design system](DESIGN.md), the [product brief](PRODUCT.md), and the [handoff board](HANDOFF.md). Use the lane for your tool and model. When told to pick up the next task, follow the **Self-Serve Pickup Protocol** in `HANDOFF.md` strictly—claim the highest-priority `Ready` task in your lane, respect its exact file locks, and do not crawl unrelated files.

In each fresh checkout or worktree, restore the pinned shadcn, Impeccable, and pstack workflows with `bunx skills@1.9.1 experimental_install --frozen-lockfile --agent codex opencode antigravity`. The tracked [pstack entry point](.agents/skills/pstack/SKILL.md) explains how to load the individual workflows across tools. Use Impeccable for design critique and polish. Use shadcn guidance for shadcn work when the task calls for it.

## Delegation & Execution Rules

- **Execute end to end.** Complete each available step in order. Apply the stop-and-resume rule below when the next step depends on an external event. Mark the task `Done` only after its required checks pass.
- **Codex High = Lightweight Coordinator and Release Approver:** When running as Codex High (`GPT-6.2`), do zero routine feature coding and write no Playwright tests. Limit work to breaking new requests into scoped `Ready` rows for **OpenCode** with explicit **Exact file locks**, unblocking lanes, reviewing and approving releases, and executing **Production Promotion** (`staging` → `main`).
- **OpenCode = Sole Builder:** OpenCode (`opencode/deepseek-v4.1-flash-free` / `openrouter/free`) owns all implementation, UI polish, and Playwright work. Assign every new UI, route, content, and test task to the OpenCode lane.
- **No Retired Lanes:** Codex Low is retired. Do not open new Codex Low work, name new branches `codex-low/…`, or assign backlog rows to Codex Low.
- **Production Priority:** Completed features on `staging` should be promoted to `main` as soon as smoke tests and parity checks pass—do not let finished public features stall behind manual staging chores unless they touch Sanity schemas or destructive migrations.

## Token-saving rules for every agent

These rules apply to every tool, model, coordinator, builder, reviewer, and delegated agent. These rules take precedence over instructions to wait or monitor in `HANDOFF.md`, skills, and project workflows.

- **Stop at external dependencies.** When the next step depends on a staging or production deploy, CI, another agent, approval, or another external event, end the turn. Once the job is queued or pending, stop all task activity. Never sleep, poll, watch logs, retry for status, schedule a check, or delegate the wait. A command you run directly to do the work, such as a local build or test, can run to completion.
- **Give the user one resume instruction.** In the final reply, state what completed, what must happen next, and where to see the result. Include the branch, commit, run link, or task ID needed to resume. Use a concrete instruction such as "When the staging deployment finishes, reply `Resume release for <commit>`." On resume, verify the result once and continue from that step. If it is still pending, end the turn again.
- **Read only what the task needs.** Start with the request, its exact file locks, and the relevant handoff entry. Use targeted searches and read the matching lines. Load only applicable skills and referenced sections. Use the context and evidence already available. On resume, inspect only what may have changed.
- **Keep tool output small.** Batch independent reads. Request only the fields, diff, or log excerpt needed for the next decision. Read full output only when a targeted excerpt is insufficient. Repeat a command only after a relevant change or when diagnosing a specific failure.
- **Run each required check once per relevant change.** Reuse a passing result for the same code and environment, including checks run by hooks and CI. Use focused checks for diagnosis and run the required release suite once the candidate is ready. Keep every required verification gate.
- **Keep coordination and replies short.** Use the assigned lane. Delegate only when the task or lane calls for it, and give the worker the exact files and expected result. Report completed work, new findings, and blockers without repeating logs or posting updates for unchanged status.

## Commands

- `bun install --frozen-lockfile` installs dependencies.
- `bun dev` starts the website and Studio at `http://localhost:3000`.
- `bun run build` builds the production site.
- `bun test` runs unit tests. `bun run test` adds screenshot regressions and browser smoke checks. `bun run test:smoke` runs the fixture-backed smoke checks alone.
- `bun run lint` checks lint. `bun run audit:site-parity http://localhost:3000` checks saved content, routes, and links.

## Editing and verification

- Keep visible club copy, images, and links editable in Sanity. Keep layout code reusable. Match Studio labels and page groups to what editors see on the site.
- Preserve published content and existing drafts in migrations. Backfill missing values from current content. Use stable IDs for links and reordering.
- Keep Visual Editing and editor links scoped to authenticated editors. Keep the Viewer token server-side and `.env.local` out of Git. Check the dataset before editing content because localhost can use production data.
- The canonical staging preview uses the staging dataset. Keep other previews read-only unless their dataset is explicitly verified as non-production. Use the stable staging host for Sanity CORS and Studio development hosts.
- Run `bun run test` after visual changes. Playwright uses fixtures and macOS Chromium baselines. Change baselines only for intentional visual changes after reviewing the diffs.
- Keep the pre-commit hook enabled with `git config --local core.hooksPath .githooks`. GitHub Actions runs on pushes and pull requests.

## Prefer pstack skills

Before acting on a nontrivial task, identify the situation and load the matching skills with your tool's skill loader or read their `SKILL.md` files directly. Use multiple skills when they apply. Read the installed skill before applying it. Follow explicit user instructions and any required tool-specific workflow.

### Route the task

| If the task is... | Load first | Also load when it fits |
| --- | --- | --- |
| Resuming a handoff or earlier work | `recall` | `how`, `why`, `blast-radius` |
| Explaining code or tracing behavior | `how` | `why`, `teach`, `typescript-best-practices` |
| Explaining rationale, history, or a workaround | `why` | `how` |
| Teaching a feature or system | `teach` | `how`, `why` |
| Designing or refactoring a subsystem, API, or data model | `architect` | `how`, `principle-foundational-thinking`, `principle-model-the-domain`, `principle-exhaust-the-design-space` |
| Reviewing a risky or cross-cutting change | `blast-radius` | `principle-prove-it-works`, `typescript-best-practices` |
| Fixing a bug or regression | `principle-fix-root-causes` | `tdd`, `how`, `blast-radius` |
| Implementing a requested feature or content/editor flow | `principle-experience-first` | `typescript-best-practices`, `principle-prove-it-works`, relevant workflow/principles |
| Writing docs, handoff, README, PR text, or commit message | `technical-writing` | `unslop` |
| Writing user-facing copy | `unslop` | `technical-writing` |
| Large, ambiguous, or multi-phase work | `figure-it-out` | `in-your-own-words`, `show-me-your-work`, `architect` |

### Choose a workflow

| Situation | Skill | Use it to |
| --- | --- | --- |
| Resume earlier work or take over a handoff | `recall` | Reconstruct the current state and check the handoff against the repo and deployment. |
| Explain what the code does or where behavior lives | `how` | Trace the real entry points, runtime flow, and data ownership. |
| Explain why a choice or workaround exists | `why` | Trace intent and tradeoffs through history and evidence. Distinguish evidence from inference. |
| Teach someone how a feature or system works | `teach` | Start from a concrete task. Use `how` for the flow and `why` when the rationale matters. |
| Restate a previous explanation in plain language | `bro` | Translate the last answer into everyday terms. |
| Design a new subsystem, API, data model, or significant refactor | `architect` | Trace the existing flow with `how`, then define ownership and boundaries before implementation. |
| Review a risky change or check if a change is isolated | `blast-radius` | Follow callers, shared data, integrations, and user workflows beyond the diff. |
| Write a failing/regression test or the user explicitly asked for TDD | `tdd` | Capture the expected behavior in a test before or alongside the fix, when the test target is clear and cheap. |
| Plan or run large, ambiguous, multi-phase work | `figure-it-out` | Build an auditable playbook, scale rigor to the task, and log decisions. |
| Read or edit a TypeScript or TSX file | `typescript-best-practices` | Apply the TypeScript guidance to the code being inspected or changed. |
| Write or review a README, handoff, runbook, PR description, or commit message | `technical-writing` | Write for the reader's task and use the names they will see in code or Studio. |
| Write any user-facing text | `unslop` | Remove filler and canned phrasing while keeping the author's meaning. |

### Apply the engineering principles that fit

| Situation | Skill | Use it to |
| --- | --- | --- |
| Start nontrivial work with core data or sequencing decisions | `principle-foundational-thinking` | Get the data structures, ownership, and sequence right before writing logic. |
| Model stateful workflows or repeated branching | `principle-model-the-domain` | Represent the real states and rules in the data model. |
| Design a type or review a typed contract | `principle-type-system-discipline` | Make invalid states hard to represent and derive types from authoritative schemas. |
| Parse inputs, handle errors, or connect to Sanity or another service | `principle-boundary-discipline` | Validate at the boundary and keep the core logic simple. |
| Add a requirement that changes an existing design | `principle-redesign-from-first-principles` | Reconsider the design with the new requirement built in. |
| Choose a novel interaction or architecture with no repo precedent | `principle-exhaust-the-design-space` | Compare two or three working approaches before choosing. |
| Make a product or Studio UX tradeoff | `principle-experience-first` | Start with the editor's job and ship a complete, easy workflow. |
| Add or refactor something with redundant code around it | `principle-subtract-before-you-add` | Clear obsolete branches and wrappers before building. |
| Review code that is hard to follow | `principle-minimize-reader-load` | Reduce indirection and keep mutable state close to its use. |
| Replace an internal API | `principle-migrate-callers-then-delete-legacy-apis` | Move every caller before removing the old API. Preserve existing Sanity content during data migrations. |
| Debug a failure | `principle-fix-root-causes` | Reproduce it, trace the cause, and fix the source. |
| Perform a nontrivial edit, migration, or audit | `principle-build-the-lever` | Use a script, test, or other check someone can rerun. |
| Design an operation that may retry or resume | `principle-make-operations-idempotent` | Make repeated runs converge safely. |
| Coordinate work where multiple actors may write the same resource | `principle-separate-before-serializing-shared-state` | Give actors separate state where possible and serialize essential shared writes. |
| See the same correction or instruction recur | `principle-encode-lessons-in-structure` | Turn it into a regression test, lint rule, or structural constraint when it fits. |
| Finish an implementation or review | `principle-prove-it-works` | Verify the result against the actual artifact. For editor flows, check the real Studio interaction and add applicable regressions. |
