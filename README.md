# Knolo Autonomous Rail Depot Shunting & Coupler Interlock Pack

`knolo-pack-autonomous-rail-depot-coupling` is a standalone, offline-reproducible **Apache-2.0** Knolo Knowledge Image showcase pack (References `HiveForensics-AI/knolo-core#294`, Lane 3).

Synthetic autonomous rail-depot shunting and coupler interlock, track-circuit occupancy lock, emergency-stop override, dispatcher route authority, and stale axle-counter fail-closed Knowledge Image pack with separated receipt integrity verification, independent 3,072-state specification oracle, and explicit stale-sensor/incomplete/ambiguous track-log fail-closed negative cases.

> **Integrity vs. Claim Notice:** A receipt is an integrity check; it does not prove an external claim is true.

## Key Properties

- Separates Layer 1 (`knolo receipt verify` / `cite` + pinned `.knolo` V5 Knowledge Image SHA-256 & `stateRoot`) from Layer 2 (offline autonomous rail-depot coupling checker).
- Includes a completely independent specification oracle (`src/oracle.mjs`, zero shared code with `src/checker.mjs`) exhaustively cross-checking **3,072 discrete rail-depot coupling states** with **0 mismatches**.
- Enforces emergency-stop override (highest deny precedence), foreign track-circuit occupancy lock, switch-point & derailer interlocks, coupler speed (<= 1500 mm/s) and brake-pipe pressure (>= 480 kPa) envelope, dispatcher route lock (<= 120s token age), stale axle-counter fail-closed (`negative-stale-axle-counter-heartbeat`), incomplete track log (`negative-incomplete-missing-track-sections`), and conflicting duplicate section states (`negative-ambiguous-duplicate-section-state`).
- Captures a **separate Knolo receipt per search** (`proof/full-policy.receipt.json` vs `proof/partial-policy.receipt.json`) proving that a valid partial receipt (`limit: 2`) still abstains (`ABSTAIN_INCOMPLETE_POLICY`).
- **100% Pure ASCII** and **zero `Object.prototype` mutation** (verified under `Object.freeze(Object.prototype)` and Real-Node-20 `DOMException` simulation).
- **Zero network / zero live LLM dependency**: builds, mounts via `@knolo/mcp@0.2.7` stdio, exports redacted receipts via `@knolo/cli@6.2.14`, verifies, cites, and runs all offline checker + oracle tests cleanly on Node 20 and Node 22.
- **Zero secrets and zero private scopes**: built with `@knolo/box@0.1.4` (`files` scope only, `--license Apache-2.0`, `findings: []`, `overrides: []`, never passing `--allow-private`) and validated with `@knolo/core@6.2.8` `checkKnowledgePublishV5`.

## Pinned Knowledge Image (`Apache-2.0`)

| Property | Value |
| --- | --- |
| Repository | `https://github.com/newgodev/knolo-pack-autonomous-rail-depot-coupling` |
| License | `Apache-2.0` |
| Image Path | `proof/autonomous-rail-depot-coupling.knolo` |
| Format | Knolo V5 Knowledge Image (`.v5` / `.knolo`) |
| `byteSha256` | `dbb3c34975d79fcafac6f7c4c455a2104530e5fb8c97f295cdd77b98e891fe10` |
| `stateRoot` | `sha256-fd6c0e3aff4e0e263cf1b92098ad4631c8f6cd867fee02420b110157392c89b3` |
| Size / Chunks | `9945` bytes / `5` atomic chunks (`scopes: ["files"]`) |
| Independent Oracle | `3072` discrete states cross-checked, `0` mismatches |
| Pinned Tooling | `@knolo/cli@6.2.14`, `@knolo/box@0.1.4`, `@knolo/core@6.2.8`, `@knolo/mcp@0.2.7` |
| Full-Policy Receipt (`limit: 8`) | `qr_0761771bdf2f4169ba6c6dd5` (`proof/full-policy.receipt.json`) |
| Partial-Policy Receipt (`limit: 2`) | `qr_8b6466e241ff4d3b90175f52` (`proof/partial-policy.receipt.json`, triggers `ABSTAIN_INCOMPLETE_POLICY`) |
| Publish Audit | `findings: []`, `overrides: []`, `allowPrivateUsed: false` |

## Synthetic Corpus (`corpus/`)

All depot IDs, track-section states, axle-counter heartbeats, and shunting orders in this repository are 100% synthetic benchmark data created for this Apache-2.0 pack.

| File | `RULE_ID` | Summary |
| --- | --- | --- |
| `corpus/01-track-circuit-and-point-interlock.md` | `track-circuit-interlock` | Foreign track-circuit occupancy block, switch-point lock, and derailer clearance checks. |
| `corpus/02-coupler-speed-and-brake-envelope.md` | `coupler-speed-brake` | Approach speed <= 1500 mm/s, brake-pipe pressure >= 480 kPa, and coupler alignment + anti-climb readiness for coupling. |
| `corpus/03-emergency-stop-and-dispatcher-authority.md` | `estop-dispatcher-auth` | Emergency-stop override (highest deny precedence), yard dispatcher route lock, and <= 120s token freshness. |
| `corpus/04-axle-counter-and-sensor-freshness.md` | `axle-counter-freshness` | Fail-closed abstention on stale axle counters (> 500 ms or non-OK health), missing track sections, and conflicting duplicates. |
| `corpus/05-depot-precedence-and-receipt-boundary.md` | `depot-boundary` | Deterministic verdict precedence and Layer 1 receipt integrity vs Layer 2 coupling approval boundary. |

## Architecture: Layer 1 (Receipt Integrity) vs. Layer 2 (Offline Policy Checker & Oracle)

1. **Layer 1 (`src/knolo-harness.mjs`):** Verifies the `.knolo` image's pinned `byteSha256` and `stateRoot`, executes `knolo receipt verify` and `knolo receipt cite` via `@knolo/cli@6.2.14`, and decodes cited chunks using fatal UTF-8 validation. Any tampered image byte, tampered receipt digest, or mismatched pin fails closed (`INTEGRITY_REJECTED`).
2. **Layer 2 (`src/checker.mjs`, `src/oracle.mjs`, `src/safe-input.mjs`):** Independently parses cited rules (`src/rules.mjs`), evaluates synthetic depot shunting orders deterministically, and exhaustively cross-checks `3072` discrete states against a zero-shared-code specification oracle (`src/oracle.mjs`).
3. **Partial-Retrieval Proof:** Querying with `limit: 2` (`proof/partial-policy.receipt.json`, distinct `receiptId: qr_8b6466e241ff4d3b90175f52`) yields a cryptographically valid Knolo receipt (`verify.ok === true`), yet Layer 2 returns **`ABSTAIN_INCOMPLETE_POLICY`** because required rules `axle-counter-freshness, coupler-speed-brake, estop-dispatcher-auth` were omitted. A receipt is an integrity check; it does not prove an external claim is true.

## Quickstart & Offline Verification

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm run demo
npm test
npm run verify
```

## Recorded `knolo receipt verify` and `knolo receipt cite` Output (`@knolo/cli@6.2.14`)

```sh
node node_modules/@knolo/cli/bin/knolo.mjs receipt verify proof/full-policy.receipt.json --pack proof/autonomous-rail-depot-coupling.knolo
```

```json
{
  "ok": true,
  "version": "knolo-receipt-bundle-v1",
  "type": "openclaw-knolo-query-v1",
  "receiptId": "qr_0761771bdf2f4169ba6c6dd5",
  "byteSha256": "dbb3c34975d79fcafac6f7c4c455a2104530e5fb8c97f295cdd77b98e891fe10",
  "stateRoot": "sha256-fd6c0e3aff4e0e263cf1b92098ad4631c8f6cd867fee02420b110157392c89b3",
  "principal": "box:reader",
  "redactedCaller": true,
  "integrity": "record-and-replay",
  "decision": "allow"
}
```

```sh
node node_modules/@knolo/cli/bin/knolo.mjs receipt cite proof/full-policy.receipt.json --pack proof/autonomous-rail-depot-coupling.knolo
```

```json
{
  "version": "knolo-verified-answer-v1",
  "bundleSha256": "sha256-13216392439ac43935668772a3e38b4e399b35fe5bb4f36db20784a6e6e4259d",
  "pack": {
    "byteSha256": "dbb3c34975d79fcafac6f7c4c455a2104530e5fb8c97f295cdd77b98e891fe10",
    "stateRoot": "sha256-fd6c0e3aff4e0e263cf1b92098ad4631c8f6cd867fee02420b110157392c89b3"
  }
}
```

## Synthetic Case Evaluation Summary (Layer 2 Offline Checker)

| Case ID | Expected Verdict | Actual Verdict | Layer 1 Receipt OK | Findings |
| --- | --- | --- | --- | ---: |
| `approved-low-speed-depot-couple` | `APPROVE_SHUNT_COUPLING` | `APPROVE_SHUNT_COUPLING` | `True` | 0 |
| `deny-coupler-speed-exceeded` | `DENY_COUPLER_ENVELOPE_VIOLATION` | `DENY_COUPLER_ENVELOPE_VIOLATION` | `True` | 1 |
| `deny-emergency-stop-override-active` | `DENY_EMERGENCY_STOP_OVERRIDE` | `DENY_EMERGENCY_STOP_OVERRIDE` | `True` | 1 |
| `deny-expired-dispatcher-route-token` | `DENY_DISPATCHER_AUTHORITY_INVALID` | `DENY_DISPATCHER_AUTHORITY_INVALID` | `True` | 1 |
| `deny-foreign-track-circuit-occupied` | `DENY_TRACK_INTERLOCK_FAULT` | `DENY_TRACK_INTERLOCK_FAULT` | `True` | 1 |
| `negative-ambiguous-duplicate-section-state` | `ABSTAIN_AMBIGUOUS_TRACK_LOG` | `ABSTAIN_AMBIGUOUS_TRACK_LOG` | `True` | 1 |
| `negative-incomplete-missing-track-sections` | `ABSTAIN_INCOMPLETE_TRACK_LOG` | `ABSTAIN_INCOMPLETE_TRACK_LOG` | `True` | 1 |
| `negative-stale-axle-counter-heartbeat` | `ABSTAIN_STALE_AXLE_COUNTER` | `ABSTAIN_STALE_AXLE_COUNTER` | `True` | 1 |

## License, Entrant & AI Disclosure

- **License:** Apache License 2.0 (see [`LICENSE`](LICENSE)).
- **Entrant & Disclosure:** Human entrant `@newgodev` confirms authorship/right to contribute all original synthetic corpus documents, code, and Knowledge Image artifacts in this repository under Apache-2.0 and stands behind this submission. Disclosed AI coding and verification assistance was used during development and testing; all Knowledge Image builds, receipt verifications, citations, tamper checks, oracle sweeps, and offline checker runs were executed and verified locally.
- **Boundary Statement:** A receipt is an integrity check; it does not prove an external claim is true.
