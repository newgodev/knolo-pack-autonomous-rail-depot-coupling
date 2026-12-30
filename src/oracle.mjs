// Independent autonomous rail-depot shunting & coupler interlock oracle for
// knolo-pack-autonomous-rail-depot-coupling. Shares zero code with src/checker.mjs.
// Apache-2.0.
import assert from 'node:assert/strict';

export function oracleVerdict(s) {
  if (s.axleCounterAgeMs > 500 || s.axleCounterHealth !== 'OK') {
    return 'ABSTAIN_STALE_AXLE_COUNTER';
  }
  if (s.emergencyStopActive) return 'DENY_EMERGENCY_STOP_OVERRIDE';

  const sec = s.trackSections[0];
  if (sec.occupancyState === 'OCCUPIED_FOREIGN' || !s.switchPointsLocked || !s.derailerClear) {
    return 'DENY_TRACK_INTERLOCK_FAULT';
  }

  const couplingNeed = s.shuntMode === 'COUPLE_CONSIST' && (!s.couplerAligned || !s.antiClimbReady);
  if (s.approachSpeedMmS > 1500 || s.brakePipeKpa < 480 || couplingNeed) {
    return 'DENY_COUPLER_ENVELOPE_VIOLATION';
  }

  if (!s.dispatcherRouteLocked || s.routeTokenAgeSec > 120) {
    return 'DENY_DISPATCHER_AUTHORITY_INVALID';
  }

  return 'APPROVE_SHUNT_COUPLING';
}

export function runExhaustiveOracle(assembledPolicy, evaluateFn) {
  let checked = 0;
  let mismatches = 0;

  const modes = ['COUPLE_CONSIST', 'UNCOUPLE_CONSIST', 'STABLING_MOVE'];
  const ages = [500, 501];
  const estops = [false, true];
  const occs = ['CLEAR', 'OCCUPIED_FOREIGN'];
  const points = [false, true];
  const derailers = [false, true];
  const speeds = [1400, 1600];
  const brakes = [480, 450];
  const aligns = [false, true];
  const routeLocks = [false, true];
  const tokenAges = [120, 121];

  // 3 * 2^10 = 3,072 exhaustive discrete rail-depot coupling states
  for (const shuntMode of modes) {
    for (const axleCounterAgeMs of ages) {
      for (const emergencyStopActive of estops) {
        for (const occupancyState of occs) {
          for (const switchPointsLocked of points) {
            for (const derailerClear of derailers) {
              for (const approachSpeedMmS of speeds) {
                for (const brakePipeKpa of brakes) {
                  for (const couplerAligned of aligns) {
                    for (const dispatcherRouteLocked of routeLocks) {
                      for (const routeTokenAgeSec of tokenAges) {
                        const tc = {
                          caseId: `rail-o-${checked}`,
                          depotId: 'DEPOT-SYNTH-NORTH-04',
                          shuntMode,
                          axleCounterAgeMs,
                          axleCounterHealth: 'OK',
                          emergencyStopActive,
                          switchPointsLocked,
                          derailerClear,
                          approachSpeedMmS,
                          brakePipeKpa,
                          couplerAligned,
                          antiClimbReady: true,
                          dispatcherRouteLocked,
                          routeTokenAgeSec,
                          trackSections: [
                            {
                              sectionId: 'TS-101',
                              role: 'COUPLING_ZONE',
                              occupancyState,
                            },
                          ],
                        };
                        const expected = oracleVerdict(tc);
                        const actual = evaluateFn(assembledPolicy, tc).verdict;
                        if (actual !== expected) mismatches += 1;
                        checked += 1;
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    }
  }

  assert.equal(mismatches, 0, `Oracle found ${mismatches} mismatch(es) across ${checked} states`);
  return { statesChecked: checked, mismatches };
}
