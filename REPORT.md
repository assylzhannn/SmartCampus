AGENT TASK — Issue #2: Add regression test for 121-minute message

Goal: Add/extend automated tests so a 121-minute request is rejected and the message includes "120 minutes or less".

Allowed files: src/lib/bookingRules.test.ts (edit); read-only access to src/
Allowed commands: git status, git diff, git checkout -b, npm test, ls, cat
Runtime limit: 15 minutes; isolated sandbox; network only for npm install
Branch: agent/test-121-minutes (never main)

FORBIDDEN: reading or writing .env or secrets, production access, deployment, direct merge to main, editing booking logic (src/lib/booking.ts) or room data (src/data/), adding dependencies.

REQUIRED OUTPUT: new branch, diff, full npm test log, pull request with description (problem, changes, test evidence, risks).

Human approval: a human reviewer reads the diff, runs npm test locally, and approves the PR before merge.
Rollback: close the PR and delete the branch, or git revert <commit>. main is untouched until approval.
