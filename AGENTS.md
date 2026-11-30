# SCSF website

Next.js 16, React 19, TypeScript, Tailwind CSS 4, Sanity Studio 4. Use Bun and keep `bun.lock` consistent. Studio is at `/studio`. The primary checkout is `~/Projects/scsf-prototype`; use the assigned task worktree for implementation.

## Default: pick up the next task

OpenCode is the builder. When asked to pick up the next task, it takes the first eligible `Ready` task in [HANDOFF.md](HANDOFF.md). Use a task ID the user gives you. Work on one task and respect its exact file locks. Codex High coordinates work and reviews releases; it does not implement routine tasks.

Before pickup, fetch `origin` and confirm `origin/main` is an ancestor of `origin/staging`. If the branches diverge, do not start a builder task. Codex High must reconcile and verify the staging baseline first, then record it in `HANDOFF.md`.

1. Mark the task `Active` and record the branch and exact locks in its row. For code work, create `task/<ID>` from the latest `origin/staging` in an isolated worktree.
2. Read the task, locked files, and named references only. Add a lock before editing another file. Stop for a real blocker or required owner action.
3. Fix the root cause. Run the task's focused checks and required repository checks. Verify the result against the actual behavior or artifact.
4. Record the change, commit, exact check commands and results, and blockers in the task row. Commit the handoff update with the task when practical.
5. Fetch the latest `origin/staging`, rebase the task branch onto it, rerun affected checks, and push with `git push origin HEAD:staging`. If branch protection blocks the push, open a PR to `staging` and record its link. Record the staging commit or PR and mark the task `Staged`. Do not promote it to `main`.
6. Clear the active lock and report the result, proof, staging status, and any blocker.

`Done` means a release reviewer has verified and promoted the staged commit to `main`. The reviewer records the production commit and deployment in the same task row. A commit or staging push alone does not make a task Done. `HANDOFF.md` status and evidence updates are always allowed even when a task's app file locks do not list that file.

If staging has moved, integrate its latest head and rerun affected checks. Never overwrite staging or force-push. If a conflict, branch protection, credentials, CI, or deployment blocks the next step, record the exact blocker and stop. Do not poll or wait for external events. Resume when the user asks or the event has completed.

## Roles

- **OpenCode is the builder.** It owns implementation, UI work, and Playwright changes. It completes tasks through staging.
- **Codex High is the coordinator and release reviewer.** It creates scoped Ready rows, unblocks work, reviews staged changes, merges a staging PR when needed, and promotes approved changes from `staging` to `main`. It does not take routine feature work.
- Do not assign work to retired Codex Low.

## Scope and safety

- `HANDOFF.md` is the only task queue and status record. Add requests there. A task is `Ready` only when its goal, exact file locks, and proof are clear. Keep work that needs an owner decision or task breakdown out of the Ready queue.
- Resolve shared design, route, schema, dependency, test-fixture, baseline, and deployment changes with the coordinator before editing them.
- Keep production Sanity checks read-only. Treat other previews as read-only unless you verify their dataset is `staging`. Before a write, confirm the dataset is `staging`. Use disposable `QA TEST ONLY <task ID>` records and clean up only records created by the task. Keep tokens server-side and `.env.local` out of Git.
- Preserve published content, drafts, and stable IDs in migrations. Keep visible site copy, images, and links editable in Sanity. Keep layout reusable and Studio labels aligned with the site. Scope Visual Editing and editor links to authenticated editors.
- Keep the pre-commit hook enabled: `git config --local core.hooksPath .githooks`.

## Token use

- Read the task, its locked files, and named references only. Keep searches and tool output targeted.
- Reuse passing checks for the same code and environment. Run each required check once after a relevant change.
- Stop when CI, deployment, approval, or another external event is pending. Do not poll, sleep, retry for status, or delegate waiting. Resume after the event completes.
- In the final report, give the branch, commit or PR, check results, blocker, and one concrete resume instruction when needed.

## Verification

Run checks that match the task. Do not run the full suite by habit when focused checks prove the change.

- Run `bun run lint` for code changes.
- Run `bun test` for unit tests. `bun run test` adds visual and browser checks. `bun run test:smoke` runs fixture-backed smoke checks alone.
- For visual changes, run `bun run test` on macOS Chromium and review screenshot diffs. Change baselines only for intentional visual changes.
- For Sanity or route changes, run `bun run audit:site-parity <target>` and verify the affected editor flow when applicable. Use staging for writes.
- For UI changes, exercise the affected route and interaction at 375×812, 768×1024, and 1440×900.
- Run `bun run build` when the task affects build-time behavior or requires it.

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
