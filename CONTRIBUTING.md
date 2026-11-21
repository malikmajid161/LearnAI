# Contributing

The rules are in `AGENTS.md`. This page is the short version.

1. Work only in the paths you own (`.github/CODEOWNERS` lists them). To change someone else's path, open an issue (change request).
2. Branch from the latest `main`: `feature/<module>-<topic>`; helper branches are `planner/<task-id>` or `build/<lesson>-<part>`. Never push to `main`.
3. Small pull requests. The module's owner approves; `contracts/` and root files need both members.
4. Before you push: `make lint` and the tests for your module (`make test-<module>`). Never push red.
5. No secrets in the repo. Use `.env`; keep `.env.example` current.
6. You must be able to explain every line you merge (`AGENTS.md` section 10).
