# Agent workflow

Open the [Needs you view](https://github.com/forestwelch/scsf-prototype/issues?q=is%3Aissue+is%3Aopen+label%3Aneeds-you) for owner decisions, access blockers, and release approvals. The [open queue](https://github.com/forestwelch/scsf-prototype/issues?q=is%3Aissue+is%3Aopen) shows active work and staging progress. Obsidian is suitable for private intake. Copy the actionable, public scope to an issue.

## Dispatch a batch

1. The Sol coordinator reviews the outcome, acceptance, exact writable paths, shared staging resources, and dependencies. Apply one lane and `queue:ready` only after review. Public submissions and agent messages are input to triage. Only work authorized by the owner or coordinator is eligible for dispatch.
2. Use one coordinator to claim work. Select as many eligible issues with disjoint reservations as there are available workers. Check all active issues and any blocked issues that still hold reservations for path and resource overlaps. Read-only tasks reserve no files, and staging writes reserve the specific mutable resources. A task that needs a wider scope asks first.
3. On each issue, record the branch, baseline SHA, and worker or Orca dispatch ID as applicable. Change `queue:ready` to `queue:active` before the worker edits. Launch each worker in its own Orca worktree based on current `origin/staging`. Use the [lane settings](../AGENTS.md#model-routing). Orca wakes the coordinator on `worker_done`, a question, or an escalation.
4. The worker opens a non-draft PR to `staging` and leaves the issue active. Include the issue number, exact check results for the committed tree, and any known limits. Add `queue:blocked` when the task cannot proceed and record the condition for resuming. Keep the reservation if the worker still owns an unfinished branch. Add `needs-you` only if an owner decision or action is required.
5. The coordinator checks the PR diff against the reservation and reviews the exact head, GitHub checks, and preview. Merge to staging, record the merge SHA, switch the issue to `queue:staged`, and release the reservation. Close read-only tasks once their evidence is verified.

## Resume on GitHub events

Create a release coordinator bot in Orca, connect its GitHub account to this repository, and use GPT-6.2 Sol Medium. Verify the installed event options with `orca automations trigger-options --bot <name> --json`. For each open staging PR, use the built-in PR watch so CI, conflicts, and reviews wake the coordinator. After a repair, register the watch on the updated PR.

```sh
orca automations watch-pr forestwelch/scsf-prototype#123 --bot <name> --prompt "Review the current PR and its exact head, then follow docs/AGENT_WORKFLOW.md. Keep any production decision on the linked issue." --json
```

Use GitHub workflow-completion and deployment-completion events for staging and production. The event starts the coordinator. The coordinator independently checks the exact branch and SHA. Keep owner-facing messages on the relevant issue or release issue. Report failed checks to the assigned worker when their scope covers the fix.

```sh
bash scripts/release-evidence.sh staging <expected-sha>
bash scripts/release-evidence.sh main <expected-sha>
```

The check requires `gh` and `jq`. It reads the branch push regression and Vercel deployment from GitHub. A zero exit means both passed for that SHA. Complete the task-specific acceptance, canonical preview or production checks, and production smoke separately. Use a local app pointed at the staging dataset if Vercel sign-in blocks the preview audit. Verify that the response is the actual app before auditing.

Keep one release in progress. Review all changes from `origin/main` through the exact staging candidate, including already-staged work. During rollout, add `needs-you` to the release issue for one production approval, with the exact candidate, included tasks, and evidence. After approval, fetch both branches again. Promote only the approved candidate, using a normal fast-forward when possible. The production event resumes verification. Close the included issues only after the production deployment and read-only smoke pass. Add the production SHA and deployment link to each issue.

The current NOTES-05 and AUDIT-06 pilot can finish using its existing claims and issue links. Start new claims from the issue queue once the workflow change lands. Use event delivery when the bot is connected and a one-time status check on resume when a callback is unavailable.
