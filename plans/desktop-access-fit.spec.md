# Desktop entry layout fit

Status: owner-authorized screenshot correction, 30 November 2026. Owner: Majid. PR #18.

Screenshot shows the desktop sign-in card extending beneath the window with oversized header/vertical whitespace. Correct presentation only in apps/desktop/src/features/access/access.css: constrained two-column width, smaller header/card spacing, content-sized typography, short-height desktop mode and single-column narrow mode. Keep all fields, labels, roles and submit actions; retain normal scrolling at small sizes and zoom. No authentication/storage feature changes. Existing tests remain unchanged.

Verify existing access contrast checks and production build. Full native resized-window review remains required; the old Downloads executable is not updated merely by source edits.
