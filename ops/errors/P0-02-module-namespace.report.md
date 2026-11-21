# P0-02 smoke assertions

Command: `npm test`
Expected: all nine empty modules import without an error and expose no exports.
Actual: the empty module namespace was not deeply equal to a plain object;
all smoke assertions failed. Complete output: plans/P0-02.result.md, TypeScript suite.
Cause: ES module namespaces are not ordinary objects. Compare their exported keys.
Files touched: the nine skeleton smoke tests, never the acceptance tests.
Fix attempt 1: assert Object.keys(module) equals an empty array.
