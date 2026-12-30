## Lane 3 Showcase Pack Submission: `knolo-pack-autonomous-rail-depot-coupling` (Apache-2.0, Part of #294)

- **Repository:** https://github.com/newgodev/knolo-pack-autonomous-rail-depot-coupling
- **License:** Apache-2.0 (`LICENSE` included; `knolo-box export --license Apache-2.0`, `findings: []`, `overrides: []`, `scopes: ["files"]`, never `--allow-private`)
- **Pinned Knowledge Image:** `proof/autonomous-rail-depot-coupling.knolo` (`9945` bytes, `5` chunks, Knolo V5 `.v5`/`.knolo`, byte-identical deterministic rebuild verified)
- **Pinned `byteSha256`:** `dbb3c34975d79fcafac6f7c4c455a2104530e5fb8c97f295cdd77b98e891fe10`
- **Pinned `stateRoot`:** `sha256-fd6c0e3aff4e0e263cf1b92098ad4631c8f6cd867fee02420b110157392c89b3`
- **Independent Specification Oracle:** `3072` discrete rail-depot coupling states cross-checked (`0` mismatches)
- **Separate Receipts per Search:** `proof/full-policy.receipt.json` (`qr_0761771bdf2f4169ba6c6dd5`) and `proof/partial-policy.receipt.json` (`qr_8b6466e241ff4d3b90175f52`)
- **Pinned Packages:** `@knolo/cli@6.2.14`, `@knolo/box@0.1.4`, `@knolo/core@6.2.8`, `@knolo/mcp@0.2.7`
- **CI Workflow:** `.github/workflows/ci.yml` (Node 20 & Node 22 matrix running `npm ci --ignore-scripts --no-audit --no-fund`, `npm run demo`, `npm test`, and `npm run verify`; live GitHub Actions run URL to be added upon publication)

### What This Pack Demonstrates

Synthetic autonomous rail-depot shunting and coupler interlock, track-circuit occupancy lock, emergency-stop override, dispatcher route authority, and stale axle-counter fail-closed Knowledge Image pack with separated receipt integrity verification, independent 3,072-state specification oracle, and explicit stale-sensor/incomplete/ambiguous track-log fail-closed negative cases.

- Separates Layer 1 (`knolo receipt verify` / `cite` + pinned `.knolo` SHA-256 & `stateRoot`) from Layer 2 (offline autonomous rail-depot coupling checker).
- Includes a completely independent specification oracle (`src/oracle.mjs`, zero shared code with `src/checker.mjs`) exhaustively cross-checking **3,072 discrete rail-depot coupling states** with **0 mismatches**.
- Verifies fail-closed abstention on stale axle counters (`negative-stale-axle-counter-heartbeat`), incomplete track logs missing sections (`negative-incomplete-missing-track-sections`), conflicting duplicate track-section states (`negative-ambiguous-duplicate-section-state`), valid partial-receipt (`limit: 2`) -> `ABSTAIN_INCOMPLETE_POLICY`, tampered receipts/packs (`INTEGRITY_REJECTED`), and full adversarial input guards (incl. stripped `DOMException` on `null` & `Object.prototype` and `Object.freeze(Object.prototype)`).

> **Receipt vs. Claim Boundary:** A receipt is an integrity check; it does not prove an external claim is true.

### Local `knolo receipt verify` Output (`@knolo/cli@6.2.14`)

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

### Local `knolo receipt cite` Output (`@knolo/cli@6.2.14`)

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

### Offline Checker, Independent Oracle & Negative Test Results

- `npm test` (`node --test test.mjs`): **6/6 tests pass (0 fail, 0 skipped)** on Node 22, `Object.freeze(Object.prototype)`, and Real-Node-20 `DOMException` simulation.
- `npm run verify`: `pureAscii: true`, `findingsCount: 0`, `byteIdenticalRebuild: true`, `tamperedReceiptRejected: true`, `tamperedPackRejected: true`, `casesVerified: 8`, `oracleStatesChecked: 3072`.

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

### Entrant, License & AI Disclosure

I (`@newgodev`) am the human entrant, confirm the right to contribute all original synthetic corpus documents, code, and Knowledge Image artifacts under **Apache-2.0**, and stand behind this submission (References #294). Disclosed AI coding and verification assistance was used during development and testing; all builds, `knolo receipt verify`, `knolo receipt cite`, tamper checks, oracle sweeps, and offline tests were run and verified locally. A receipt is an integrity check; it does not prove an external claim is true.
