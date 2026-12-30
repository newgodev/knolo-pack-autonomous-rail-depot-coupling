// Layer 2: Deterministic offline autonomous rail-depot shunting and coupler
// interlock checker. Separate from Layer 1 receipt verification.
// Apache-2.0.
import {
  isPlainObjectSafe,
  safeArrayItem,
  safeArrayLength,
  safeBoolean,
  safeGet,
  safeIsArray,
  safeNonEmptyString,
  safeNonNegInt,
  safeString,
} from './safe-input.mjs';
import { RECEIPT_DISCLAIMER } from './rules.mjs';

const SECTION_ID_RE = /^TS-[0-9]{3}$/;

function pickHighestPrecedence(verdicts, precedenceList) {
  let best = 'APPROVE_SHUNT_COUPLING';
  let bestRank = precedenceList.indexOf(best);
  if (bestRank === -1) bestRank = precedenceList.length;
  for (const v of verdicts) {
    const rank = precedenceList.indexOf(v);
    if (rank !== -1 && rank < bestRank) {
      best = v;
      bestRank = rank;
    }
  }
  return best;
}

export function evaluateRailCouplingCase(assembledPolicy, rawCase) {
  const baseMeta = { layer: 'offline-policy-decision', disclaimer: RECEIPT_DISCLAIMER };

  if (!isPlainObjectSafe(assembledPolicy) || assembledPolicy.complete !== true || !assembledPolicy.policy) {
    const missing = isPlainObjectSafe(assembledPolicy) && safeIsArray(assembledPolicy.missingRuleIds)
      ? assembledPolicy.missingRuleIds : ['unknown-policy-state'];
    return { ...baseMeta, ok: true, verdict: 'ABSTAIN_INCOMPLETE_POLICY', reason: `missing rules: ${missing.join(', ')}`, findings: [] };
  }
  const policy = assembledPolicy.policy;

  if (!isPlainObjectSafe(rawCase)) {
    return { ...baseMeta, ok: false, verdict: 'INVALID_INPUT_REJECTED', reason: 'case-must-be-plain-object', findings: [] };
  }

  const fields = {
    caseId: safeGet(rawCase, 'caseId'),
    shuntMode: safeGet(rawCase, 'shuntMode'),
    axleCounterAgeMs: safeGet(rawCase, 'axleCounterAgeMs'),
    axleCounterHealth: safeGet(rawCase, 'axleCounterHealth'),
    emergencyStopActive: safeGet(rawCase, 'emergencyStopActive'),
    switchPointsLocked: safeGet(rawCase, 'switchPointsLocked'),
    derailerClear: safeGet(rawCase, 'derailerClear'),
    approachSpeedMmS: safeGet(rawCase, 'approachSpeedMmS'),
    brakePipeKpa: safeGet(rawCase, 'brakePipeKpa'),
    couplerAligned: safeGet(rawCase, 'couplerAligned'),
    antiClimbReady: safeGet(rawCase, 'antiClimbReady'),
    dispatcherRouteLocked: safeGet(rawCase, 'dispatcherRouteLocked'),
    routeTokenAgeSec: safeGet(rawCase, 'routeTokenAgeSec'),
    trackSections: safeGet(rawCase, 'trackSections'),
  };

  for (const [k, r] of Object.entries(fields)) {
    if (!r.ok) {
      return { ...baseMeta, ok: false, verdict: 'INVALID_INPUT_REJECTED', reason: `missing-or-throwing-field:${k}`, findings: [] };
    }
  }

  const caseId = safeNonEmptyString(fields.caseId.value);
  const mode = safeString(fields.shuntMode.value);
  const axleAge = safeNonNegInt(fields.axleCounterAgeMs.value);
  const axleHealth = safeString(fields.axleCounterHealth.value);
  const estop = safeBoolean(fields.emergencyStopActive.value);
  const pointsLocked = safeBoolean(fields.switchPointsLocked.value);
  const derailerClear = safeBoolean(fields.derailerClear.value);
  const speedMmS = safeNonNegInt(fields.approachSpeedMmS.value);
  const brakeKpa = safeNonNegInt(fields.brakePipeKpa.value);
  const aligned = safeBoolean(fields.couplerAligned.value);
  const antiClimb = safeBoolean(fields.antiClimbReady.value);
  const routeLocked = safeBoolean(fields.dispatcherRouteLocked.value);
  const tokenAge = safeNonNegInt(fields.routeTokenAgeSec.value);

  if (
    !caseId.ok || !mode.ok || !axleAge.ok || !axleHealth.ok || !estop.ok ||
    !pointsLocked.ok || !derailerClear.ok || !speedMmS.ok || !brakeKpa.ok ||
    !aligned.ok || !antiClimb.ok || !routeLocked.ok || !tokenAge.ok
  ) {
    return { ...baseMeta, ok: false, verdict: 'INVALID_INPUT_REJECTED', reason: 'invalid-top-level-parameters', findings: [] };
  }

  const sectionsLen = safeArrayLength(fields.trackSections.value);
  if (!sectionsLen.ok) {
    return { ...baseMeta, ok: false, verdict: 'INVALID_INPUT_REJECTED', reason: `trackSections:${sectionsLen.reason}`, findings: [] };
  }

  const findings = [];
  const verdicts = [];

  if (!policy.allowedShuntModes.has(mode.value)) {
    verdicts.push('ABSTAIN_INCOMPLETE_TRACK_LOG');
    findings.push({ kind: 'incomplete', detail: `unknown-shuntMode:${mode.value}` });
  }
  if (sectionsLen.length === 0) {
    verdicts.push('ABSTAIN_INCOMPLETE_TRACK_LOG');
    findings.push({ kind: 'incomplete', detail: 'empty-trackSections' });
  }

  const parsed = [];
  const byId = new Map();
  let hasCouplingZone = false;

  for (let i = 0; i < sectionsLen.length; i += 1) {
    const item = safeArrayItem(fields.trackSections.value, i, sectionsLen.length);
    if (!item.ok || !isPlainObjectSafe(item.value)) {
      return { ...baseMeta, ok: false, verdict: 'INVALID_INPUT_REJECTED', reason: `trackSections[${i}]:invalid-object`, findings: [] };
    }
    const rId = safeGet(item.value, 'sectionId');
    const rRole = safeGet(item.value, 'role');
    const rOcc = safeGet(item.value, 'occupancyState');
    if (!rId.ok || !rRole.ok || !rOcc.ok) {
      return { ...baseMeta, ok: false, verdict: 'INVALID_INPUT_REJECTED', reason: `trackSections[${i}]:missing-or-throwing-fields`, findings: [] };
    }
    const sid = safeString(rId.value);
    const role = safeString(rRole.value);
    const occ = safeString(rOcc.value);
    if (!sid.ok || !role.ok || !occ.ok) {
      return { ...baseMeta, ok: false, verdict: 'INVALID_INPUT_REJECTED', reason: `trackSections[${i}]:invalid-field-types`, findings: [] };
    }
    if (!SECTION_ID_RE.test(sid.value)) {
      verdicts.push('ABSTAIN_INCOMPLETE_TRACK_LOG');
      findings.push({ kind: 'incomplete', detail: `invalid-sectionId:${sid.value}` });
    }
    if (!policy.allowedSectionRoles.has(role.value)) {
      verdicts.push('ABSTAIN_INCOMPLETE_TRACK_LOG');
      findings.push({ kind: 'incomplete', detail: `${sid.value}:unknown-role:${role.value}` });
    }
    if (!policy.allowedCircuitStates.has(occ.value)) {
      verdicts.push('ABSTAIN_INCOMPLETE_TRACK_LOG');
      findings.push({ kind: 'incomplete', detail: `${sid.value}:unknown-occupancyState:${occ.value}` });
    }
    if (role.value === 'COUPLING_ZONE') hasCouplingZone = true;

    const row = { sectionId: sid.value, role: role.value, occupancyState: occ.value };
    if (policy.rejectDuplicateSectionConflicts && byId.has(row.sectionId)) {
      const prev = byId.get(row.sectionId);
      if (prev.role !== row.role || prev.occupancyState !== row.occupancyState) {
        verdicts.push('ABSTAIN_AMBIGUOUS_TRACK_LOG');
        findings.push({ kind: 'ambiguous', detail: `conflicting-duplicate-section:${row.sectionId}` });
      }
    } else {
      byId.set(row.sectionId, row);
    }
    parsed.push(row);
  }

  if (sectionsLen.length > 0 && !hasCouplingZone) {
    verdicts.push('ABSTAIN_INCOMPLETE_TRACK_LOG');
    findings.push({ kind: 'incomplete', detail: 'missing-coupling-zone-section' });
  }

  const logVerdict = pickHighestPrecedence(verdicts, policy.verdictPrecedence);
  if (logVerdict.startsWith('ABSTAIN_')) {
    return { ...baseMeta, ok: true, caseId: caseId.value, verdict: logVerdict, reason: `fail-closed on ${findings.length} track-log defect(s)`, findings };
  }

  if (axleAge.value > policy.maxAxleCounterAgeMs || axleHealth.value !== 'OK') {
    return {
      ...baseMeta,
      ok: true,
      caseId: caseId.value,
      verdict: 'ABSTAIN_STALE_AXLE_COUNTER',
      reason: `axleCounterAgeMs=${axleAge.value},health=${axleHealth.value}`,
      findings: [{ kind: 'stale-axle-counter', detail: `age=${axleAge.value}:health=${axleHealth.value}` }],
    };
  }

  // Emergency-stop override (highest deny precedence)
  if (policy.requireEstopClear && estop.value) {
    verdicts.push('DENY_EMERGENCY_STOP_OVERRIDE');
    findings.push({ kind: 'estop', detail: 'emergency-stop-active' });
  }

  // Track-circuit occupancy and point interlock
  for (const s of parsed) {
    if (policy.forbidForeignOccupancy && s.occupancyState === 'OCCUPIED_FOREIGN') {
      verdicts.push('DENY_TRACK_INTERLOCK_FAULT');
      findings.push({ kind: 'interlock', detail: `${s.sectionId}:foreign-occupancy` });
    }
  }
  if (policy.requireSwitchPointsLocked && !pointsLocked.value) {
    verdicts.push('DENY_TRACK_INTERLOCK_FAULT');
    findings.push({ kind: 'interlock', detail: 'switch-points-unlocked' });
  }
  if (policy.requireDerailerClear && !derailerClear.value) {
    verdicts.push('DENY_TRACK_INTERLOCK_FAULT');
    findings.push({ kind: 'interlock', detail: 'derailer-not-clear' });
  }

  // Coupler speed and brake-pipe envelope
  const couplingAlignFail =
    mode.value === 'COUPLE_CONSIST' &&
    ((policy.requireCouplerAligned && !aligned.value) || (policy.requireAntiClimbReady && !antiClimb.value));
  if (speedMmS.value > policy.maxCouplingSpeedMmS || brakeKpa.value < policy.minBrakePipeKpa || couplingAlignFail) {
    verdicts.push('DENY_COUPLER_ENVELOPE_VIOLATION');
    findings.push({
      kind: 'coupler-envelope',
      detail: `speed=${speedMmS.value}:brake=${brakeKpa.value}:aligned=${aligned.value}:antiClimb=${antiClimb.value}`,
    });
  }

  // Yard dispatcher route authority
  if ((policy.requireDispatcherRouteLock && !routeLocked.value) || tokenAge.value > policy.maxRouteTokenAgeSec) {
    verdicts.push('DENY_DISPATCHER_AUTHORITY_INVALID');
    findings.push({ kind: 'dispatcher', detail: `locked=${routeLocked.value}:tokenAge=${tokenAge.value}` });
  }

  const finalVerdict = pickHighestPrecedence(verdicts, policy.verdictPrecedence);
  return {
    ...baseMeta,
    ok: true,
    caseId: caseId.value,
    verdict: finalVerdict,
    reason: findings.length === 0 ? 'shunt-coupling-approved' : `${findings.length} depot coupling violation(s)`,
    findings,
  };
}

export function combineIntegrityAndDecision(receiptCheck, policyDecision) {
  if (!isPlainObjectSafe(receiptCheck) || receiptCheck.ok !== true) {
    return { ok: false, finalVerdict: 'INTEGRITY_REJECTED', receiptCheck, policyDecision: null, disclaimer: RECEIPT_DISCLAIMER };
  }
  return { ok: policyDecision.ok, finalVerdict: policyDecision.verdict, receiptCheck, policyDecision, disclaimer: RECEIPT_DISCLAIMER };
}
