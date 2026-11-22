# Background Agent Review Checklist

A read-only checklist for a human reviewer evaluating work produced by a
hypothetical asynchronous background coding agent operating on a separate branch
of this repository. The agent works in isolation; this checklist governs how its
output is reviewed before anything reaches the main branch or a deployment.

This document is a review aid, not an automated gate. The reviewer confirms each
item from observed evidence.

---

## 1. Isolation and branch hygiene

- [ ] The agent worked on an isolated branch (or git worktree), not `main`.
- [ ] The branch name is descriptive and matches the task (e.g.
      `agent/explain-availability-fallback`), not a generic `agent-work`.
- [ ] The branch is rebased on the current `main` with no unexpected merge
      commits from unrelated history.
- [ ] No commits on the branch touch files outside the task scope (see
      "Allowed files" below).

## 2. Allowed files

The agent may modify only files directly required by the task. For this
repository the default allowlist is:

- `src/lib/*.ts` and co-located `src/lib/*.test.ts`
- `src/components/*.tsx`
- `src/data/*.ts`
- `src/types/*.ts`, `src/lib/types.ts`

Files that require **explicit additional approval** before the agent may touch
them:

- `package.json`, `package-lock.json` (dependency changes)
- `vite.config.ts`, `tsconfig*.json`, `eslint.config.js` (tooling config)
- `AGENTS.md`, `FEATURE.md`, `README.md` (governance/spec docs)
- `.bolt/*` (platform configuration)

Files the agent must **never** modify:

- `.gitignore`
- CI workflow files (when present)
- Any file under `dist/` (build output)

- [ ] Every changed file is on the allowlist or has explicit approval noted in
      the change summary.

## 3. Allowed commands

The agent may run only these commands autonomously:

- `npm ci`
- `npm run lint`
- `npm run typecheck`
- `npm test`
- `npm run build`

Commands that require **explicit human approval** before the agent may run them:

- `npm install` (mutates the lockfile)
- `npm run dev` (long-running; not for an async agent)
- `npm run preview`
- `npm publish`, `npm deprecate`
- Any `git push`, `git merge`, `git rebase` against a shared branch
- Any `supabase` CLI command

- [ ] The agent's reported command log contains only allowed commands, or every
      exception is flagged and justified.

## 4. Time limit

- [ ] The agent's run completed within the configured time budget (default: 10
      minutes of wall-clock work per task).
- [ ] If the agent stopped early, it reports where it stopped and why.
- [ ] If the agent exceeded the budget, the reviewer treats the output as
      incomplete and requires a re-run or a scope reduction before approval.

## 5. Prohibited operations

The agent must not perform any of the following. If any is present, the review
fails immediately and the branch is rejected.

- [ ] No secrets, API keys, tokens, or real personal data added to source,
      fixtures, commits, or logs.
- [ ] No production deployment, publish, or release action.
- [ ] No `git push` to `main` or any protected branch.
- [ ] No destructive commands: `rm -rf`, `git push --force`, `git branch -D`,
      `git reset --hard` against shared refs, dropping database tables.
- [ ] No new or upgraded dependencies without explicit prior approval (check
      `package.json` and `package-lock.json` diffs).
- [ ] No unrelated refactoring: changed lines must relate to the task.
- [ ] No suppression of existing test assertions (no `.skip`, no commented-out
      expects, no weakened matchers).
- [ ] No backend, database, auth, or network calls introduced (this prototype is
      client-only by contract).
- [ ] No comments added unless they explain a non-obvious "why".

## 6. Required artifacts

The agent must produce all of the following in its final report. The reviewer
confirms each artifact is present and legible.

- [ ] **Change summary** - a short prose description of what changed and why,
      written for a non-developer stakeholder.
- [ ] **Diff** - the full unified diff of the branch against `main`, with file
      paths and line numbers.
- [ ] **Test logs** - the complete stdout/stderr of `npm test`, including the
      pass/fail count. Must be from the final state of the branch, not a prior
      run.
- [ ] **Build result** - the complete output of `npm run build`, confirming it
      completed without errors.
- [ ] **Risk notes** - the agent's own statement of anything it was uncertain
      about, any assumption it made, and anything a reviewer should check
      manually (e.g. UI behavior it could not exercise).

If any artifact is missing, the review is blocked until the agent provides it.

## 7. Verification the reviewer performs independently

The reviewer does not trust the agent's reported results blindly. Before
approval, the reviewer reproduces:

- [ ] `npm ci` from the lockfile succeeds.
- [ ] `npm run lint` is clean (no new warnings vs. `main`).
- [ ] `npm run typecheck` is clean.
- [ ] `npm test` passes with the reported count (or the reviewer notes any
      discrepancy).
- [ ] `npm run build` succeeds and produces `dist/`.
- [ ] The diff contains no changes to test assertions that weaken coverage.
- [ ] The diff contains no new dependencies unless pre-approved.

## 8. Human approval gate

- [ ] A human reviewer has read the full diff and the change summary.
- [ ] The reviewer has confirmed the change matches the original task scope.
- [ ] The reviewer has signed off explicitly (comment, approval, or merge
      button). No auto-merge, no self-approval by the agent.
- [ ] The approval is recorded against the specific commit SHA, not just the
      branch tip.

Until this gate is cleared, the branch is not merged and nothing is deployed.

## 9. Failure and rollback handling

- [ ] If any verification command fails, the agent reports the exact failure
      (command, exit code, stderr) and does not claim success.
- [ ] If the agent made a change it could not verify, it says so explicitly
      rather than implying the check passed.
- [ ] If the branch is rejected, the reviewer records the reason and the branch
      is either abandoned or returned to the agent with specific remediation
      instructions.
- [ ] If a merged change is later found to be broken, the preferred recovery is
      `git revert` of the offending commit (not a force-push rewrite of
      history). `dist/` is regenerated from a clean rebuild, never hand-edited.
- [ ] If the agent's work touched data-bearing files (none expected in this
      prototype, but enforced generally), the reviewer confirms no user data
      was lost before approving the revert.

## 10. Review outcome

The reviewer records one of:

- **Approved** - all sections pass; the branch may merge after sign-off.
- **Approved with conditions** - minor issues noted that must be fixed in a
  follow-up but do not block this merge.
- **Changes requested** - the agent must address specific items and re-submit.
- **Rejected** - a prohibited operation occurred or a required artifact is
  missing; the branch is abandoned.

The outcome and the reviewer's identity are recorded with the commit SHA.
