# Verification — 2026-12-27

Public-entry and favicon refinement: see [current verification](DEMO-REFINEMENT.md). The live-inference procedure below records the earlier interface labels; the current sequence is Load public sample → Review and authorize → Connect account → Ask questions.

**Live Android inference: PASS using TensorPass's first-party Browser.** A real connected Gemini account returned answers and invoked all three read-only evidence tools on TECNO CH7. Only the explicitly approved public synthetic sample was sent.

| Verification | Result |
| --- | --- |
| Official SDK | @tensorpass/aiconnect 0.1.27, pinned |
| Browser build/tests | PASS — TypeScript, Vite 8.4.6, six tests; npm audit zero vulnerabilities |
| Fresh private checkout | PASS — Android APK, instrumentation APK, 29 unit tests; 21 Worker tests |
| Existing device tests | Previously PASS — six targeted TECNO instrumentation tests, including opted-in real-selection local read-only check; not rerun in final session |
| Saved data | Existing installed app preserved; saved database SHA-256 unchanged |
| Existing In-depth | Previously PASS — Android ChooserActivity opened; no recipient selected |
| Selected-finding launch | Previously PASS — original Uranus C1 consent/copy/open; private evidence checked locally, without model inference |
| First-party Browser connection | LIVE PASS — public Pages site approved in TensorPass 0.2.6 on Android 12 |
| Provider/model | SDK-reported Gemini / gemini-helium-high; underlying model weights not independently identified |
| Model-triggered tools | LIVE PASS — list_claims, get_claim_evidence, get_assessment each completed |
| Assessment separation | LIVE PASS — whole assertion unassessed, P1 insufficient_evidence, P2 unassessed; no collective verdict invented |
| Citations/uncertainty | LIVE PASS for citation-empty sample — answer says none exist and retains synthetic/excerpt-only uncertainty |
| Positive URL citations | Automated direction/attribution checks PASS; not exercised in final live sample |
| External Chrome wallet route | Still BLOCKED by wallet 0.2.6 approval crash tracked in #1245 |
| Desktop alternative | Not run; Android first-party route succeeded |
| Public deployment | PASS — workflow link below |

## Live procedure and observed result

On 2026-12-27, approximately 14:49 and 15:00 Africa/Nairobi, the owner-unlocked wallet used its already connected Gemini account. In TensorPass's native Browser tab, open https://tenonwork.github.io/truth-sayer-aiconnect/, choose Load public sample, check consent, Use selected evidence, then Connect your AI and approve the site.

The sample is PUBLIC-SYNTHETIC-URANUS, claim C1. It intentionally contains no source URLs. It is a regression fixture, not a researched finding or independent confirmation.

The final live question was:

> Call list_claims then get_claim_evidence and get_assessment for C1. In under 100 words name each target and its original outcome. State whether citations exist and the key uncertainty. Do not add a verdict.

The actual response separately reported the whole assertion and P2 as unassessed, P1 as insufficient_evidence, no citations, synthetic provenance and excerpt-only scope. It stated that insufficient evidence is not contradiction. All three activity rows changed to completed through the official SDK onToolResult callback. The answer was displayed under AI INTERPRETATION · NOT INDEPENDENT CONFIRMATION. No saved verdict write-back exists.

The first live turn observed calls and a complete answer; the second verified explicit completion statuses in deployed commit eac59ec. Status logging records tool name and success/failure only, without argument/result payloads.

## Automated and prior device evidence

Six browser tests include an official SDK loop using a **simulated** session. That test is distinct from the live Android run. Tests cover selection isolation, malformed/oversized bundles, stale/mismatched targets, unsupported arguments, citation safety/direction and attribution. Earlier real C1 local checks returned three citations without transmitting that private selection to a model.

The Android adapter and hook patch are exported from the existing app; this public repository excludes the full private app/history. The owner-approved private baseline 3582cd7 built from a fresh local clone without copying working-tree source or local.properties. No app reinstall or production Worker deployment occurred during final acceptance.

External Chrome failure remains tracked at https://github.com/tensorpass/aiconnect/issues/1245. No duplicate issue, security-mechanism removal, handshake downgrade or wallet patch was attempted. The documented first-party route succeeded using the same current SDK.

Verification deployment: https://github.com/tenonwork/truth-sayer-aiconnect/actions/runs/52104654349

Earlier device interface capture (before live testing):
![TECNO Chrome interface](screenshots/tecno-chrome-interface.png)

## Approved live device captures

These actual screenshots show only the public synthetic selection and generic connection metadata. Individually reviewed and owner-approved on December 27.

![First-party Browser connected to Gemini](screenshots/final-connected-gemini.png)
![Real model response preserving separate outcomes](screenshots/final-gemini-outcomes.png)
![All three model-triggered tools completed](screenshots/final-tool-completion.png)
