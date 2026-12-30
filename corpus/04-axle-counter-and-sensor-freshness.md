# Autonomous Rail Depot Axle-Counter Freshness and Track-Log Integrity

POLICY_PACK: knolo-pack-autonomous-rail-depot-coupling
POLICY_VERSION: 2026.1
RULE_ID: axle-counter-freshness
KEYWORDS: autonomous rail depot coupling policy rule axle counter stale sensor freshness

**Axle-Counter and Telemetry Integrity Rules**

- `ALLOWED_SHUNT_MODES = COUPLE_CONSIST,UNCOUPLE_CONSIST,STABLING_MOVE`
- `ALLOWED_SECTION_ROLES = COUPLING_ZONE,LEAD_TRACK,STABLING_SPUR`
- `MAX_AXLE_COUNTER_AGE_MS = 500`
- `REJECT_DUPLICATE_SECTION_CONFLICTS = true`

1. Track telemetry MUST specify an allowed `shuntMode`, valid track sections (`TS-NNN`), valid roles/states, and at least one `COUPLING_ZONE` section; otherwise abstain with `ABSTAIN_INCOMPLETE_TRACK_LOG`.
2. Duplicate `sectionId` entries with conflicting role or occupancy state MUST fail closed with `ABSTAIN_AMBIGUOUS_TRACK_LOG`.
3. If `axleCounterAgeMs > 500` or `axleCounterHealth !== 'OK'`, fail closed with `ABSTAIN_STALE_AXLE_COUNTER`.
