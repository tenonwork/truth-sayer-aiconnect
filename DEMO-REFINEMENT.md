# Public demo refinement — 2026-12-27

The public browser component now starts with **Explore an investigation / Load public sample**. The optional Android import is a secondary disclosure. The existing dark green/lime identity, official SDK 0.1.27, wallet/account routes, security binding, read-only tools and assessment separation remain in place.

The full Truth Sayer Android application is private. Visitors can explore the synthetic sample without it, then use their own supported AI account for live questions. The sample is not a verified real-world fact-check.

## Consent and interaction verification

- Load public sample selects and previews the synthetic fixture without authorizing evidence or invoking a model.
- Import evidence validates the same structured Android export contract; ordinary text, transcripts and unsupported JSON are rejected.
- Both paths require the explicit checkbox and **Authorize evidence** before questions are enabled. A connected account is also required.
- Replacing the selection resets consent and history. Clearing, disconnecting, and withdrawing authorization abort active work and remove page references. Stop retains the selected investigation for retry.
- No Android source, saved findings, Worker, research pipeline, database, provider integration or production backend was changed.
- `src/evidence.ts` is unchanged. All three actual read-only tool handlers complete in the browser tests through a simulated account transport.
- Earlier real Android Gemini inference remains the live baseline; it was not repeated because connection, tool execution and evidence transport were not changed.

## Automated checks

| Check | Result |
| --- | --- |
| Existing contract and official SDK-loop tests | 6 passed; SDK session simulated |
| New Playwright interactions | 12 passed: 6 cases at desktop and Android viewports |
| TypeScript and Vite production build | Passed |
| Dependency audit | Zero reported production vulnerabilities |
| Real-SDK extension-free smoke check | Passed locally and under a production project-subdirectory preview |
| Favicon in Vite development | 200, image/svg+xml |
| Favicon in production project-subdirectory preview | 200, image/svg+xml |
| Desktop 1440px / Android viewport 412px | Screenshots visually reviewed; no horizontal overflow |

The interaction suite uses a test-only SDK substitute and the production evidence-tool handlers. It covers explicit consent, sample replacement, structured import, unsupported input, clearing, missing accounts, all three tools, sign-out, withdrawal and in-flight cancellation. It makes no live model calls. The substitute is not included in the production bundle.

Run `npm test`, `npx playwright install chromium`, `npm run test:browser`, and `npm run build`. GitHub Pages runs these tests before deployment.

For repeatable real-SDK smoke inspection without account connection or inference:
`node scripts/check-page.mjs URL OUTPUT_DIRECTORY`.
This creates fresh Chromium contexts with extensions disabled and records console warnings/errors, JavaScript errors, failed requests, HTTP errors, favicon resolution and viewport widths. Captures remain local unless individually reviewed for publication.

## Console findings and limits

Before refinement, the live page lacked an explicit icon link and the root fallback `https://tenonwork.github.io/favicon.ico` returned 404. That is a missing application resource. The new page explicitly references `./favicon.svg`, copied by Vite from `public/`, so it stays inside the project subdirectory without changing the separate root-domain site.

Fresh extension-free Chromium sessions showed no Grammarly messages, application JavaScript exceptions, SDK warnings or failed page resources during page load and sample selection. This does not test authenticated wallet transport or provider inference.

The reported `chrome-extension://…/src/css/cheetah.styles.css` / `ERR_FILE_NOT_FOUND`, Grammarly.js / RenderWithStyles and Grammarly experiment/gate telemetry messages identify injected extension resources or extension execution. They are distinct from missing website assets and do not establish an AI Connect SDK failure. Source URLs and stacks determine attribution; do not suppress legitimate errors.

Evidence and question fields request Grammarly opt-out and disable autocomplete. These are advisory hints, not access control. A permitted extension can still read inputs. The page advises disabling writing assistants for sensitive selections. No CSP or TensorPass security changes were made.

The owner then opened the paired Chrome browser with extensions enabled. Grammarly’s desktop-integration element and installed/loaded body attributes were present. On the old deployed page, reload, sample selection, evidence focus and entering a synthetic follow-up question reproduced the favicon 404 plus repeated ERR_FILE_NOT_FOUND entries for chrome-extension://kbfnbcaeplbcioakkpcpgfkobkghlhen/src/css/cheetah.styles.css. No SDK error was observed. These extension-package failures were absent from fresh extension-free Chromium contexts. The supplied Grammarly.js/RenderWithStyles and telemetry/gate messages identify the same extension category but were not separately reproduced during this check. No extension settings were changed.

The previously documented TensorPass 0.2.6 external-Chrome approval crash remains an upstream limitation. The already validated first-party TensorPass Browser route is preserved.

## Publication boundary

Only an explicit list of browser UI, local favicon, tests, test configuration and public documentation files was synchronized into the existing clean public repository. No private Git history, backend, credentials, findings, transcripts, databases or raw helper logs were copied. The public site identifier remains public. The private feature branch is not merged into main.

## Deployment result

- Public application commit: [02f0ae9](https://github.com/tenonwork/truth-sayer-aiconnect/commit/02f0ae9a8de0a3a4c64c1f94fd22941aac2c8bfd).
- [GitHub Pages workflow 52137128027](https://github.com/tenonwork/truth-sayer-aiconnect/actions/runs/52137128027): build and deployment succeeded, including the 6 existing tests, 12 browser cases and TypeScript/Vite build on Linux.
- [Published demo](https://tenonwork.github.io/truth-sayer-aiconnect/): updated introduction and sample-first flow verified after deployment.
- Production favicon: https://tenonwork.github.io/truth-sayer-aiconnect/favicon.svg — 200, image/svg+xml. JavaScript and CSS resolve under the project path.
- Fresh production Chromium checks at 1440px and Android viewport 412px: no console warnings/errors, JavaScript errors, failed requests or HTTP errors; no horizontal overflow. Sample selection leaves consent unchecked and questions disabled.
- Extension-enabled Chrome after deployment: Grammarly installation markers remained present. Sample review, explicit authorization, import-field focus and typing a synthetic question produced no observed console errors or warnings during the check. Questions remained disabled without an account, and clearing removed the selection. Advisory extension opt-out is not a privacy guarantee or a claim to have repaired Grammarly.
- No additional live model inference was performed. Existing real Android first-party Browser inference remains the validated transport baseline.
- GitHub emitted nonblocking deprecation annotations for existing action versions whose Node 20 runtime is being forced to Node 24. These are CI maintenance notices, separate from browser/application/SDK errors; deployment succeeded. Action-version modernization is outside this UI refinement.

