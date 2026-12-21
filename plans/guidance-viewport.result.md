# Guidance viewport correction

Owner: Majid. PR #18. 30 November 2026.

Moved suggestions into the single conversation scroll area. Header and bottom composer remain fixed. Replies use readable text, the panel stays inside the viewport and outside the account rail, and new replies scroll smoothly to their beginning rather than hiding the answer above its source/footer. Asking collapses suggestions and input focus avoids page scrolling. Reduced-motion users get immediate scrolling.

Existing guidance tests 3/3 and new viewport test 1/1 pass. Desktop typecheck passes. Initial test found missing Element.scrollTo in the DOM test runtime; a compatible scrollTop fallback was added without changing existing tests. Retrieval, knowledge, scoring and progress persistence were not changed. Full native visual verification pending the rebuilt executable.

Added docs/khuzaima-start-here.md with the actual integration branch, setup, folder ownership, adapter boundaries, pending provider gaps and executable instructions. Split portable upload ahead of installer packaging so native preview downloads become available earlier. CLI confirms build --no-bundle and bundle --bundles options exist. No existing or acceptance tests changed.
