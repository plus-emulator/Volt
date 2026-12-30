---
name: running-worker-rounds
description: Splits Volt 2 work over many parallel worker agents in their own worktrees, briefs them, reviews what they return and merges it into one linear history. Use when the owner asks for subagents, workers, a swarm, parallel work or faster progress, when several independent tasks or review findings are open, and when a worker's branch has to be reviewed and merged.
---

# Running a round of workers

One orchestrator plans, briefs, reviews and merges. Workers implement. Reviewers only read. The owner's standing order: the orchestrator runs on the model he picks for the thread, workers on Claude Opus 5.6, reviewers on Claude Fable 5.2 (`anthropic/claude-fable-5-2`), never on Mythos, and at least ten workers are busy while open work exists.

The orchestrator answers for everything that reaches `next`. A worker's report is a claim: read the diff and see the result before you merge it.

## Start a worker

1. Give each worker one branch, one worktree, one dev-server port, two players and one range of room and furniture ids. `scripts/prepare-worker.sh <branch> <port> <first player id>` creates the worktree, the players and the server. Keep a table of branch, worker id, port, players and task in the round's brief.
2. Split by files, not by feature names. Two workers that edit the same file cost a merge conflict; name in each brief which folders belong to others.
3. Continue an idle worker with its id when the next task is near its last one; it keeps what it learned. Start a fresh worker for an unrelated area.
4. Write the shared rules of a round once, in one brief file, and point every task at it. The task itself names only what differs.

## What a brief holds

A worker sees only its brief. It needs:

- The kind of task (coding, refactoring, reviewing, measuring) and the result that counts as done, as something it can observe.
- Its worktree, port, players and id range, and the files it owns.
- What to read first: `AGENTS.md`, the decision records that touch the area, the report or finding it fixes.
- Decisions already made, so it does not reopen them, and limits: first-room growth, behaviour that must not change, files of other workers.
- The check that proves the work, with its pass mark: a sequence in the hotel, a number before and after, zero differing pixels.
- The form of the final message, under 500 words: what works and how it was seen, numbers, what was left and why, what was not checked, faults outside the task.

Tell workers to commit on their branch, one commit per subject, and never to push or merge. A worker rebases only when you name the commit to rebase onto. A decision that code cannot express goes to `docs/decisions/draft-<branch>.md`; the orchestrator numbers it.

A finding from a review is a claim. The worker reproduces or measures it first, and reports "not a fault" with what it saw when it does not hold.

## Review before merging

Load `reviewing-volt-code` and read the whole diff of the branch, not the report.

- Does the diff do what the task asked, and only that? Send back unrelated edits.
- Did a limit get met by joining lines, shortening names or moving a few lines out? Send it back for a real split.
- Is there a new helper, setting or wrapper with one caller, a second way to do something that a shared part does, or state in the wrong package?
- Open the result in the hotel yourself for anything players see, at desktop and at phone size.
- For a speed or size claim, rerun the one number that matters.

Send a fault back to the same worker with the file, the line and what you saw. Fix it yourself only when that is quicker than explaining it.

## Merge

History on `next` is linear, and every commit on it passes `pnpm check`.

1. Tag the branch tip `before-merge/<branch>`, then rebase the worker's commits onto the current integration branch in its worktree. A worker that is still working keeps its branch; take its finished commits with `git cherry-pick` instead.
2. After a rebase: `pnpm install --offline`, `pnpm generate:protocol`, `pnpm generate:messages`, then `pnpm check`.
3. Resolve a conflict by understanding both sides. Files that many branches extend (`packet-schema.json`, `apply-packet.ts`, `hotel-world.ts`, `hotel-controls.ts`, `glossary.md`) usually need both additions. When a branch conflicts in more than a handful of files, tag the integration commit and have its worker rebase onto the tag; it knows its change best.
4. Two workers sometimes build the same part twice, such as two loaders for window art. Keep one, convert the other's callers, and say which you kept.
5. Number draft decisions in merge order and fix links to them.
6. Fast-forward the integration branch, restart the client, and run the round's key checks once on the combined result.
7. Before a push, scan the outgoing diff for binary files, data URLs, secrets and art made from Habbo's files. Push to `next` only when the owner has asked for pushes, and wait for the GitHub check.

## Keep the round honest

- Save each reviewer's full report to a file before you hand its findings out; workers cannot see the orchestrator's conversation.
- When a worker refuses or stalls, read its reason. Re-brief with the missing context, hand the task to a fresh worker, or do it yourself.
- Many workers share one machine: at most two browser sessions each, every started process stopped by its PID, no shared service restarted, timings compared only by alternating rounds.
- Tell the owner what each merged branch changed for players, what was measured, and what nobody checked.
- Show the owner a picture of each window as soon as a worker finishes it, before the merge too, and say whether the play link has it. Ask for these pictures in every brief, and show only our client in them. Keep the comparison with the official window as a second file for the review.
