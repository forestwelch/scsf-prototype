---
name: pstack
description: Select and load the shared pstack engineering workflows for nontrivial SCSF work in OpenCode, Codex, or Antigravity.
---

# Pstack for SCSF

Load the workflows that help with the requested change. For bugs, use
`principle-fix-root-causes`. For verification, use `principle-prove-it-works`.

If a workflow is missing, restore the pinned local skills:

```sh
bunx skills@1.9.1 experimental_install --frozen-lockfile --agent codex opencode antigravity
```
