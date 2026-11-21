# Development tools

Run `python tools/dev.py <job>` from the repository root. GNU Make is optional;
`make <job>` delegates to the same entry point. Install dependencies first:
`npm ci` and `python -m pip install -e "services/training[dev]"`.

| Job                          | Runs                                                 |
| ---------------------------- | ---------------------------------------------------- |
| help                         | Lists every available job                            |
| lint                         | Layout, ESLint, Prettier and ruff                    |
| typecheck                    | Strict TypeScript checks for all nine workspaces     |
| test                         | All module tests and schema validation               |
| test-contracts               | Validates JSON Schemas and prints the number checked |
| slice                        | Fails explicitly until the Phase 1 slice exists      |
| test-desktop                 | Desktop skeleton tests                               |
| test-player                  | Player skeleton tests                                |
| test-stage                   | Stage skeleton tests                                 |
| test-quiz                    | Quiz skeleton tests                                  |
| test-tools-guide             | Tools guide skeleton tests                           |
| test-progress                | Progress skeleton tests                              |
| test-final-project           | Final project skeleton tests                         |
| test-widgets-sim             | Simulation skeleton tests                            |
| test-widgets-dataset-builder | Dataset builder skeleton tests                       |
| test-training                | Training service health test                         |

Schema validation uses jsonschema from the training service's development extras.
Commands stop on failure and preserve a nonzero exit status. CI runs the same
jobs on Windows and Linux. Skeleton tests only verify the module can be imported;
they do not claim any product features have been implemented.
