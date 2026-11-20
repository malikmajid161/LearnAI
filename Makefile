# One command per job, the same for humans and AI helpers (AGENTS.md 9.7).
# Only `lint` and `check-layout` are real today. The test targets are created by task P0-02.

.PHONY: help lint check-layout test-contracts slice

help:
	@echo "make lint            check the repository layout (real)"
	@echo "make test-<module>   run a module's tests (not set up yet, task P0-02)"
	@echo "make test-contracts  validate schemas and lesson files (not set up yet, task P0-02)"
	@echo "make slice           run the vertical slice (not set up yet, task P0-02)"

lint: check-layout

check-layout:
	python3 tools/check_layout.py

test-contracts slice:
	@echo "$@: not set up yet (task P0-02). Nothing was run."; exit 1

test-%:
	@echo "$@: not set up yet (task P0-02). Nothing was run."; exit 1
