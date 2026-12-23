---
name: handoff
description: "Compact the current conversation into a handoff document for another agent to pick up."
---

> **Argument hint**: What will the next session be used for?

Write a handoff document summarising the current conversation so a fresh agent can continue the work. Save to the temporary directory of the user's OS (`$TMPDIR`, else `/tmp`; `%TEMP%` on Windows) - not the current workspace.

Start the document with the date and time you wrote it, and tell the next agent that every claim was true then but may have moved on: check any state (branches, PRs, issues) before acting on it.

Include a "suggested skills" section in the document, naming which skills the next agent should load via `read_file` and follow.

Do not duplicate content already captured in other artifacts (specs, plans, ADRs, issues, commits, diffs). Reference them by path or URL instead.

Redact any sensitive information, such as API keys, passwords, or personally identifiable information.

If the user passed arguments, treat them as a description of what the next session will focus on and tailor the doc accordingly.

## Antigravity Native Runtime Notes

- **Context reset & forking mapping**: After writing the handoff file, instruct the user to start a **New Conversation** in Antigravity (equivalent to `/clear`) — or **Fork Conversation** when keeping shared history in a new Git worktree — and point the new session at the generated handoff file. Automated pipelines can also launch tagged follow-up sessions via the `conversations` skill (`product.v1.ConversationService/CreateConversation`).
