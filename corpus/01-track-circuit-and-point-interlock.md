# Autonomous Rail Depot Track-Circuit and Switch-Point Interlock Policy

POLICY_PACK: knolo-pack-autonomous-rail-depot-coupling
POLICY_VERSION: 2026.1
RULE_ID: track-circuit-interlock
KEYWORDS: autonomous rail depot coupling policy rule track circuit point interlock occupancy

**Scope**

This synthetic rail-yard interlocking policy governs fictional automated depot
shunting zone `DEPOT-SYNTH-NORTH-04`. All track-section IDs, coupler telemetry,
axle-counter timestamps, and shunting orders are 100% synthetic Apache-2.0
benchmark data.

**Track-Circuit and Point Interlock Rules**

- `ALLOWED_CIRCUIT_STATES = CLEAR,OCCUPIED_OWN,OCCUPIED_FOREIGN`
- `FORBID_FOREIGN_OCCUPANCY = true`
- `REQUIRE_SWITCH_POINTS_LOCKED = true`
- `REQUIRE_DERAILER_CLEAR = true`

1. If any track section reports `occupancyState === 'OCCUPIED_FOREIGN'`, shunting MUST fail closed with `DENY_TRACK_INTERLOCK_FAULT`.
2. `switchPointsLocked` MUST be `true` and `derailerClear` MUST be `true`; otherwise fail closed with `DENY_TRACK_INTERLOCK_FAULT`.
