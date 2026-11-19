# Diagnosis for error <id>

Writer: Planner only.

- Class (exactly one): implementation bug | contract violation | test is wrong | spec unclear | environment or dependency | cross-module
- Escalate to human owner: yes | no (always yes for contract violation and cross-module)
- Attempt number: 1 | 2 (after 2 failed attempts, stop and escalate)

## Cause
<what is actually wrong and the evidence from the report>

## Fix plan
1. <ordered step, with file>

## Proof the fix works
```
<failing command re-run>
make test-<module>
make test-contracts
```
