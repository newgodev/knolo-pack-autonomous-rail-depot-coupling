// Deterministic corpus rule parser and query constants for
// knolo-pack-autonomous-rail-depot-coupling.
// Apache-2.0.
import { createHash } from 'node:crypto';
import { safeIsArray } from './safe-input.mjs';

export const PACK_SLUG = 'autonomous-rail-depot-coupling';
export const RECEIPT_DISCLAIMER = 'A receipt is an integrity check; it does not prove an external claim is true.';
export const CANONICAL_QUERY = 'autonomous rail depot coupling policy rule';
export const PARTIAL_QUERY = 'autonomous rail depot coupling policy rule';
export const REQUIRED_RULE_IDS = [
  'axle-counter-freshness',
  'coupler-speed-brake',
  'depot-boundary',
  'estop-dispatcher-auth',
  'track-circuit-interlock',
];

export function sha256Hex(bytes) {
  return createHash('sha256').update(bytes).digest('hex');
}

function parseKv(text, key) {
  const re = new RegExp('`' + key + '\\s*=\\s*([^`\\r\\n]+)`');
  const m = text.match(re);
  return m ? m[1].trim() : null;
}

function parseCsvSet(raw) {
  return new Set((raw || '').split(',').map((s) => s.trim()).filter(Boolean));
}

export function parseRuleChunk(text) {
  if (typeof text !== 'string') throw new Error('Chunk content must be a string');
  const idMatch = text.match(/^RULE_ID:\s*([a-z0-9-]+)\s*$/m);
  const packMatch = text.match(/^POLICY_PACK:\s*([a-z0-9-]+)\s*$/m);
  const verMatch = text.match(/^POLICY_VERSION:\s*([0-9.]+)\s*$/m);
  if (!idMatch || !packMatch || !verMatch) throw new Error('Malformed corpus chunk header');
  const ruleId = idMatch[1];
  const policyPack = packMatch[1];
  const policyVersion = verMatch[1];
  const params = {};

  if (ruleId === 'track-circuit-interlock') {
    params.allowedCircuitStates = parseCsvSet(parseKv(text, 'ALLOWED_CIRCUIT_STATES'));
    params.forbidForeignOccupancy = parseKv(text, 'FORBID_FOREIGN_OCCUPANCY') === 'true';
    params.requireSwitchPointsLocked = parseKv(text, 'REQUIRE_SWITCH_POINTS_LOCKED') === 'true';
    params.requireDerailerClear = parseKv(text, 'REQUIRE_DERAILER_CLEAR') === 'true';
  } else if (ruleId === 'coupler-speed-brake') {
    params.maxCouplingSpeedMmS = Number(parseKv(text, 'MAX_COUPLING_SPEED_MM_S'));
    params.minBrakePipeKpa = Number(parseKv(text, 'MIN_BRAKE_PIPE_KPA'));
    params.requireCouplerAligned = parseKv(text, 'REQUIRE_COUPLER_ALIGNED') === 'true';
    params.requireAntiClimbReady = parseKv(text, 'REQUIRE_ANTI_CLIMB_READY') === 'true';
  } else if (ruleId === 'estop-dispatcher-auth') {
    params.requireEstopClear = parseKv(text, 'REQUIRE_ESTOP_CLEAR') === 'true';
    params.requireDispatcherRouteLock = parseKv(text, 'REQUIRE_YARD_DISPATCHER_ROUTE_LOCK') === 'true';
    params.maxRouteTokenAgeSec = Number(parseKv(text, 'MAX_ROUTE_TOKEN_AGE_SEC'));
  } else if (ruleId === 'axle-counter-freshness') {
    params.allowedShuntModes = parseCsvSet(parseKv(text, 'ALLOWED_SHUNT_MODES'));
    params.allowedSectionRoles = parseCsvSet(parseKv(text, 'ALLOWED_SECTION_ROLES'));
    params.maxAxleCounterAgeMs = Number(parseKv(text, 'MAX_AXLE_COUNTER_AGE_MS'));
    params.rejectDuplicateSectionConflicts = parseKv(text, 'REJECT_DUPLICATE_SECTION_CONFLICTS') === 'true';
  } else if (ruleId === 'depot-boundary') {
    params.verdictPrecedence = (parseKv(text, 'VERDICT_PRECEDENCE') || '').split(',').map((s) => s.trim()).filter(Boolean);
    params.requiredRuleCount = Number(parseKv(text, 'REQUIRED_RULE_COUNT'));
  }
  return { ruleId, policyPack, policyVersion, params };
}

export function assemblePolicyFromChunks(chunkTexts) {
  if (!safeIsArray(chunkTexts)) {
    return { complete: false, retrievedRuleIds: [], missingRuleIds: [...REQUIRED_RULE_IDS], policy: null };
  }
  const byId = new Map();
  for (const text of chunkTexts) {
    const parsed = parseRuleChunk(text);
    byId.set(parsed.ruleId, parsed);
  }
  const retrievedRuleIds = [...byId.keys()].sort();
  const missingRuleIds = REQUIRED_RULE_IDS.filter((id) => !byId.has(id));
  if (missingRuleIds.length > 0) return { complete: false, retrievedRuleIds, missingRuleIds, policy: null };

  return {
    complete: true,
    retrievedRuleIds,
    missingRuleIds: [],
    policy: {
      policyPack: byId.get('track-circuit-interlock').policyPack,
      policyVersion: byId.get('track-circuit-interlock').policyVersion,
      ...byId.get('track-circuit-interlock').params,
      ...byId.get('coupler-speed-brake').params,
      ...byId.get('estop-dispatcher-auth').params,
      ...byId.get('axle-counter-freshness').params,
      verdictPrecedence: byId.get('depot-boundary').params.verdictPrecedence,
    },
  };
}
