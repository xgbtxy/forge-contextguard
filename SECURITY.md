# Security Policy

## Reporting a vulnerability
Please open a private security advisory on this repository (Security tab, "Report a vulnerability"). Do not file public issues for bypasses. Expect an acknowledgement within 7 days.

## Scope
In scope: scanner bypasses (invisible-character or phrase obfuscation that yields ALLOW), policy-gate capability escalation, fail-open behaviour on malformed input.
Out of scope: semantic prompt injection with no hidden characters and no listed phrase (the gate is deterministic and does not claim to detect arbitrary natural-language attacks), host/tenant configuration.

## Design guarantees
- Deterministic and regex-free scanning; same input yields the same receipt.
- Malformed input or evaluator exceptions yield BLOCK (fail-closed).
- No network access, no telemetry; the browser demo runs entirely client-side.
