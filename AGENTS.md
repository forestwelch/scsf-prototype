# SCSF website

Next.js 16, React 19, TypeScript, Tailwind CSS 4, Sanity Studio 4. Use Bun and keep `bun.lock` consistent. Studio is at `/studio`. The primary checkout is `~/Projects/scsf-prototype`; use the assigned task worktree for implementation.

## Task pickup and release

Use [GitHub Issues](https://github.com/forestwelch/scsf-prototype/issues) as the task queue. Follow the [agent workflow](docs/AGENT_WORKFLOW.md) for claims, parallel work, and release callbacks.

The Sol coordinator owns claims and releases. A builder edits only the paths recorded on its assigned issue, works in its own worktree, and opens a non-draft PR to staging. More than one task may be active when their reservations and dependencies allow it. The coordinator checks the production baseline and resolves shared changes before dispatch.

## Model routing

- **`lane:coordinate`** · GPT-6.2 Sol, medium coordinates the queue, makes product and engineering decisions, and reviews releases.
- **`lane:visual`** · GPT-6.1 Terra, medium handles browser and desktop work, screenshots, and visual testing.
- **`lane:scoped`** · GPT-6 Luna, low handles low-effort research, review, and scoped implementation.
- **`lane:mechanical`** · OpenCode Nemotron Free handles mechanical tasks with clear instructions. Use `opencode/nemotron-3.5-lightning-free`.

Delegate only when the task calls for it.

## Scope and safety

- A task is ready after the coordinator reviews its outcome, exact writable paths, acceptance checks, and dependencies.
- Resolve shared design, route, schema, dependency, test-fixture, baseline, and deployment changes with the coordinator before editing them.
- Keep production Sanity checks read-only. Treat other previews as read-only unless you verify their dataset is `staging`. Before a write, confirm the dataset is `staging`. Use disposable `QA TEST ONLY <task ID>` records and clean up only records created by the task. Keep tokens server-side and `.env.local` out of Git.
- Preserve published content, drafts, and stable IDs in migrations. Keep visible site copy, images, and links editable in Sanity. Keep layout reusable and Studio labels aligned with the site. Scope Visual Editing and editor links to authenticated editors.
- Keep the pre-commit hook enabled: `git config --local core.hooksPath .githooks`.

## Token use

- Read the task, its locked files, and named references only. Keep searches and tool output targeted.
- Reuse passing checks for the same code and environment. Run each required check once after a relevant change.
- Use Orca callbacks for worker reports and GitHub events when the release bot is connected. When a callback is unavailable, stop at the external gate and check it once on resume.
- In the final report, give the branch, commit or PR, check results, blocker, and one concrete resume instruction when needed.

## Verification

Run checks that match the task. Do not run the full suite by habit when focused checks prove the change.

- Run `bun run lint` for code changes.
- Run `bun test` for unit tests. `bun run test` adds visual and browser checks. `bun run test:smoke` runs fixture-backed smoke checks alone.
- For visual changes, run `bun run test` on macOS Chromium and review screenshot diffs. Change baselines only for intentional visual changes.
- For Sanity or route changes, run `bun run audit:site-parity <target>` and verify the affected editor flow when applicable. Use staging for writes.
- For UI changes, exercise the affected route and interaction at 375×812, 768×1024, and 1440×900.
- Run `bun run build` when the task affects build-time behavior or requires it.
- Markdown-only handoff or documentation changes may be pushed without the code and browser checks; the pre-commit hook skips `bun run test` when every staged path ends in `.md`. Mixed or code changes still follow the normal verification requirements.

Record exact commands and results. Do not claim checks you did not run. Reuse a passing result for the same code and environment, including checks run by hooks or CI.

## Skills and context

In a fresh checkout or worktree, restore the pinned workflows with `bunx skills@1.9.1 experimental_install --frozen-lockfile --agent codex opencode antigravity`. Use `.agents/skills/pstack/SKILL.md` to find a workflow. Load only skills that apply: `principle-fix-root-causes` for bugs, `principle-prove-it-works` before staging, `principle-guard-the-context-window` for large context, Impeccable for UI critique/polish, and shadcn guidance for shadcn changes. Use `technical-writing` and `unslop` for docs. Treat `poteto-mode` as opt-in; its broad Cursor playbooks add overhead to routine pickup.

Read only the task and named files. Use targeted searches, small tool outputs, and existing evidence. Do not reread long history, repeat checks without a relevant change, or report unchanged status. Delegate only when the task or lane calls for it.

## Commands

- `bun install --frozen-lockfile`
- `bun dev` starts the site and Studio at `http://localhost:3000`.
- `bun run build`
- `bun run lint`
- `bun test`
- `bun run test`
- `bun run test:smoke`
- `bun run audit:site-parity http://localhost:3000`
