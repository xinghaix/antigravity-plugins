---
name: implement-spec
description: "Implement the result of /to-spec and /to-tickets in code."
---

You have been provided a spec. This spec should have tickets associated with it, describing how to implement the spec.

The issue tracker should have been provided to you. If not, tell the user to run `/setup-matt-pocock-skills`.

The goal is the entire spec implemented on a single **integration branch**, with every ticket resolved the way the issue tracker closes work.

The tickets are not a list of steps. They are a **task graph** with blocking relationships between them. This means there is always a **frontier** of tickets which are ready to be grabbed.

Delegate all hands-on work, including debugging, to subagents, each started with a fresh context window.

Communication to and from subagents should be sparse. Communicate primarily through **context pointers**: to the spec, tickets, research notes, and previous commits. Don't duplicate information already available via pointers.

**Implementer subagents** should be run in the background where possible for maximum concurrency.

## Steps

1. Read the spec and tickets to understand the task graph.

2. (optional) Use an **exploration subagent** to conduct any exploration required by the tickets - relevant codebase files or external documentation. Ensure the exploration subagent can save files - it should save its markdown notes in a directory outside the repo, accessible by all future subagents. This lets **implementer subagents** focus on implementation rather than exploration.

3. Create the integration branch. If the issue tracker closes work through PRs, or the user asks for one, open a draft PR after the first merge in step 5 (a branch with no commits ahead of main can't open one), marked as closing the spec and tickets.

4. Use a fresh **implementer subagent** for each ticket, each in its own worktree on its own branch. Each implementer subagent:
   - confirms its worktree is based on the integration branch before starting, and resets onto it if not;
   - reads and follows [tdd](../tdd/SKILL.md) via `read_file` to build the ticket;
   - merges the integration branch tip into its own branch before reporting done

5. Once an **implementer subagent** completes, merge its work to the integration branch with a **merger subagent**.

6. If this changes the **frontier** of available tickets, kick off more **implementer subagents** to work on the new tickets. This allows for maximum concurrency.

7. Once all tickets are complete, read and follow [code-review](../code-review/SKILL.md) via `read_file` on the integration branch. Fix all issues raised by the code review in a single fresh **implementer subagent**.

8. If a draft PR exists, rewrite its body (keeping the closing references), comment the code review's reports on it and mark it ready for review. Otherwise, resolve each ticket the way the issue tracker closes work, and report the integration branch.

9. Clean up all **implementer subagent** worktrees.

## Antigravity Native Runtime Notes

- **Antigravity 2.43+ Orchestration Modes** (pick the lightest fit for the DAG):
  - **Mode A · Topological Wave Runner (`run_workflow`, recommended for 3+ tickets)**: Read the `run-workflow` skill and execute topological waves deterministically in Python: `phase("Wave N")`, `await with_budget(lambda scope: parallel(wave_tickets, lambda t: agent(..., workspace="share", model="inherit"|"flash_lite"|"flash"|"pro", schema=...)), max_tokens=..., max_agents=..., max_seconds=...)` (check spend with `tokens_used(scope)` — remember `total_tokens` includes `cache_read_tokens`, and never swallow `BudgetExceeded`), run a wave-merger/test turn, then close with stateful `mp-standards-reviewer` + `mp-spec-reviewer` (re-verifying after fixes and releasing via `del`). Pass sparse file-path pointers (`spec.md`, ticket `.md`, `GLOSSARY.md`) in every agent prompt because workflow agents do not share conversation history.
  - **Mode B · Collaborative Board (`swarm`, for cross-worker contract coordination)**: Read `swarm_pane`, spawn workers via `swarm{action:"add", workspace="share", name=...}` (use `fork:"coordinator"` for warm context, `tasks:[...]` for sharded pools, and `swarm{action:"channel"}` + `@#channel` when >8 workers or multi-area so `main` stays quiet), and publish `<appData>/brain/<conversationId>/.system_generated/swarm/plan.json` (`goal`, `tasks`, `threads` — do **not** add a `narrator` when using `swarm_pane` unless the user asks). Enforce `[done]` + `#seq` peer-to-peer handoffs, switch models on quota exhaustion via `swarm{action:"model"}` (never `kill`+re-`add`), and ask UI workers to flag screenshots as `Screenshot: <abs path under worker brain dir> | <caption <=10 words>`.
  - **Mode C · Lightweight Subagents (`invoke_subagent`)**: For 1–2 tickets, launch `invoke_subagent` with `TypeName: "self"`, `Workspace: "share"`, and optional `Model: "inherit" | "flash_lite" | "flash" | "pro"` (or a specific Gemini model such as Gemini Helium on Antigravity 2.43+; no polling needed, reactive wakeup notifies on completion). Use `mp-explorer` before dispatching to inspect hotspots read-only.
- **Visual DAG Waves**: Users can inspect computed topological ticket waves and generate ready-to-run `run_workflow` / `swarm` scripts in `[Mattpocock Skills](sidecar://mattpocock-skills/mp_studio/)`.
