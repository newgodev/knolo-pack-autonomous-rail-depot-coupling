# Autonomous Rail Depot Coupler Speed and Brake-Pipe Envelope

POLICY_PACK: knolo-pack-autonomous-rail-depot-coupling
POLICY_VERSION: 2026.1
RULE_ID: coupler-speed-brake
KEYWORDS: autonomous rail depot coupling policy rule coupler speed brake pipe envelope

**Coupling Envelope Rules**

- `MAX_COUPLING_SPEED_MM_S = 1500`
- `MIN_BRAKE_PIPE_KPA = 480`
- `REQUIRE_COUPLER_ALIGNED = true`
- `REQUIRE_ANTI_CLIMB_READY = true`

1. `approachSpeedMmS` MUST NOT exceed `1500` mm/s (1.5 m/s).
2. `brakePipeKpa` MUST be `>= 480` kPa before coupling or shunting movement.
3. For `shuntMode === 'COUPLE_CONSIST'`, both `couplerAligned` and `antiClimbReady` MUST be `true`.
4. Any envelope violation fails closed with `DENY_COUPLER_ENVELOPE_VIOLATION`.
