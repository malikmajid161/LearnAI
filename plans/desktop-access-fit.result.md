# Desktop entry layout correction

Owner: Majid. PR #18. Building, 30 November 2026.

Reduced header and card padding, capped the entry card width, removed the fixed oversized vertical spacing, and introduced compact spacing for desktop windows under 820 CSS pixels high. Narrow layouts stack with smaller introduction text. All fields and submit controls remain present; content can scroll rather than be hidden at extreme zoom/small sizes. No account behavior changed.

Verification: existing access contrast tests and production build run for this change; native resize walkthrough not yet performed. The Downloads executable is an earlier snapshot and requires a rebuilt artifact for this CSS change.
