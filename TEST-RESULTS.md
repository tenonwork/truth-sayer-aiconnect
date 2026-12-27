# Verification — 2026-12-27

**Live-account inference: BLOCKED in external Chrome by the TensorPass wallet approval crash (#1245).** The interface and tools are implemented; no live model answer is claimed. Gemini account setup completed, but the crash locked the wallet and a subsequent unlock was not completed.

| Verification | Result |
| --- | --- |
| SDK | Official @tensorpass/aiconnect 0.1.27 installed and pinned |
| Browser build | PASS — TypeScript, Vite 8.4.6 |
| Browser tests | PASS — 6 tests, including official SDK loop with simulated session |
| npm audit | PASS — 0 vulnerabilities |
| Existing Android build/unit tests | PASS — 29 unit tests |
| TECNO CH7 tests | PASS — 6 targeted instrumentation tests, including explicitly opted-in real-selection read-only check |
| Cross-runtime contract | PASS — Android-created synthetic bundle parsed by TypeScript contract |
| Existing Worker regressions | PASS — 21 tests, no deployment changes |
| Saved data | Database hash unchanged after updates and tests |
| Real saved finding UI | PASS — opened original finding and claim-specific consent |
| Android-to-Chrome | PASS — explicitly consented selection copied; static local page opened |
| Missing-wallet fallback | PASS — official SDK opened Google Play |
| Wallet | Official TensorPass 0.2.6 installed from Google Play |
| SDK in actual Chrome | PASS — noWallet state and Android route observed |
| Connected wallet and real answer | BLOCKED in external Chrome — TensorPass 0.2.6 crashes after site approval; Gemini account was connected |
| Live model-triggered evidence tools | PENDING |
| Existing In-depth | PASS — original Android ChooserActivity opened with AI-app targets; no receiving app selected |
| Public hosting | PASS — HTTP 200; GitHub Pages workflow succeeded |

Tests reject stale/mismatched proposition assessments, unknown tool names, out-of-selection IDs, unexpected arguments, malformed/oversized bundles and unsafe citations. They preserve original verdicts, citation direction, attribution and uncertainty. The synthetic fixture deliberately leaves a separate proposition unassessed.

External Chrome approval reproduced the proprietary Android wallet crash already tracked at https://github.com/tensorpass/aiconnect/issues/1245. Device: Android 12, TECNO CH7; Chrome 159.0.8154.112; wallet 0.2.6, versionCode 2006; SDK 0.1.27. No private finding or question had been sent when it crashed. A duplicate issue was not filed. The documented TensorPass built-in browser is a separate transport still being checked.

![Actual TECNO Chrome interface before account connection](screenshots/tecno-chrome-interface.png)

The screenshot shows the actual device browser interface, not a live AI answer.

Workflow evidence:
https://github.com/tenonwork/truth-sayer-aiconnect/actions/runs/52097195156

The Android adapter and hook patch are exported from the existing application. Building the full Android app requires its private baseline; this repository does not include that app or its history.
