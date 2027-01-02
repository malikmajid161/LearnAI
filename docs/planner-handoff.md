# GitHub handoffs

A Builder starts a task by leaving a new top-level comment on an open issue or PR. Use the owner account. Start at the first character with `/planner ` and describe the scope. Use an issue for a new implementation branch. Use a PR for work on the existing branch. PRs must originate in this repository and be authored by the owner. Forks, edits, reviews and bot messages do not start work.

## One-time setup

1. Review and merge the workflow PR into the default branch. Install the [official GitHub app](https://github.com/apps/claude) for this repository only. Follow the [integration instructions](https://code.claude.com/docs/en/github-actions).
2. In Settings → Secrets and variables → Actions configure exactly one repository secret. Use ANTHROPIC_API_KEY for API billing or CLAUDE_CODE_OAUTH_TOKEN for supported subscription access. Never paste credentials into a comment or a document.
3. Verify Actions permits the two pinned actions. Each accepted request can consume provider quota and runner time. A run can write code. Review work before merging.
4. On #137 comment `/planner Read the voice handoff and reply with your understanding and any blockers. Do not edit files.` Confirm the run in Actions and the response in the thread. Send the implementation request only once the test works.

Requests made before installation are not replayed. For each subsequent handoff, include the destination paths, expected tests and ownership boundaries. Do not include student records. The returning Builder checks PRs and comments independently. A status reply never starts another task.
