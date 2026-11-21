# P0-02 installation ordering

Command: `npm ci`
Expected: dependencies install from the generated lockfile.
Actual: exit 1, EUSAGE: package-lock.json missing.
Cause: the lockfile-generation command was still running when installation started.
Files touched: none by the failed command.
Resolution: wait for lockfile generation to finish, then run npm ci sequentially.
The full output is retained in the development chat tool result.
