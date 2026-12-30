# Autonomous Rail Depot Coupling Verdict Precedence and Receipt Boundary

POLICY_PACK: knolo-pack-autonomous-rail-depot-coupling
POLICY_VERSION: 2026.1
RULE_ID: depot-boundary
KEYWORDS: autonomous rail depot coupling policy rule precedence receipt integrity boundary

**Deterministic Verdict Precedence**

- `VERDICT_PRECEDENCE = INTEGRITY_REJECTED,ABSTAIN_INCOMPLETE_POLICY,ABSTAIN_INCOMPLETE_TRACK_LOG,ABSTAIN_AMBIGUOUS_TRACK_LOG,ABSTAIN_STALE_AXLE_COUNTER,DENY_EMERGENCY_STOP_OVERRIDE,DENY_TRACK_INTERLOCK_FAULT,DENY_COUPLER_ENVELOPE_VIOLATION,DENY_DISPATCHER_AUTHORITY_INVALID,APPROVE_SHUNT_COUPLING`
- `REQUIRED_RULE_COUNT = 5`

**Receipt Integrity vs Coupling Approval Boundary**

1. Layer 1 (`knolo receipt verify` and `knolo receipt cite`) verifies cryptographic integrity of the pinned `.knolo` Knowledge Image and query replay bundle only.
2. Layer 2 (the deterministic offline depot coupling checker + independent 3,072-state specification oracle) separately evaluates emergency-stop override, track-circuit interlocks, coupler speed/brake envelope, dispatcher route lock, and axle-counter freshness.
3. A receipt is an integrity check; it does not prove an external claim is true.
