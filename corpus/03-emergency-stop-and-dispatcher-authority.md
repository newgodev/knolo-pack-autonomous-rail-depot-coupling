# Autonomous Rail Depot Emergency-Stop Override and Dispatcher Authority

POLICY_PACK: knolo-pack-autonomous-rail-depot-coupling
POLICY_VERSION: 2026.1
RULE_ID: estop-dispatcher-auth
KEYWORDS: autonomous rail depot coupling policy rule emergency stop override dispatcher route

**Emergency-Stop and Dispatcher Rules**

- `REQUIRE_ESTOP_CLEAR = true`
- `REQUIRE_YARD_DISPATCHER_ROUTE_LOCK = true`
- `MAX_ROUTE_TOKEN_AGE_SEC = 120`

1. If `emergencyStopActive === true`, shunting MUST fail closed immediately with `DENY_EMERGENCY_STOP_OVERRIDE` (highest deny precedence).
2. `dispatcherRouteLocked` MUST be `true` and `routeTokenAgeSec <= 120`; otherwise fail closed with `DENY_DISPATCHER_AUTHORITY_INVALID`.
