# Truth Sayer · TensorPass AI Connect

Optional follow-up investigation for the existing Truth Sayer Android fact-checker. Select a saved claim or topic, review and copy its evidence, open this page in a supported browser, connect your AI account, paste the bundle and ask follow-up questions.

This directory is the browser component of that integration. It is also the publication boundary: private application history, findings, credentials and media must never be exported with it.

## Data and assessment boundaries

- Official `@tensorpass/aiconnect` **0.1.27**, pinned with an npm lockfile.
- Browser-local `ToolSource`: `list_claims`, `get_claim_evidence`, `get_assessment`. No server evidence endpoint or database.
- A copied snapshot contains selected claim quotations, exact proposition targets, original assessments, supporting/counter evidence, citations and limitations. It contains no full transcript or provider credentials.
- Original saved assessments and new AI interpretation remain separate. An answer is not independent confirmation. There is no write-back path.
- Whole-assertion assessments never substitute for atomic proposition assessments. Missing assessments remain missing.
- Explicit Android copy consent and browser import consent. Plain static URL; evidence never enters URL parameters or fragments.
- Evidence and conversation are held in JavaScript memory. Reload or Clear removes the page's references; this is not a guarantee against browser/extension/keyboard retention.
- Clipboard exposure is explicitly disclosed. Clear the Android clipboard after import.
- Your selected account provider receives conversation and tool results. Web sign-ins can route requests through TensorPass/OpenRouter gateways; review their policies. Wallet credentials remain under the official wallet/SDK's control.
- `freeAnswers: false` prevents automatic free-model routing of private findings. No analytics, remote evidence fetching or service worker is added.

## Reproduce

Node.js 26+, npm, and an AI Wallet/TensorPass account are needed for live inference.

```sh
npm ci
cp .env.example .env.local
npm test
npm run build
npm run dev
```

The included `tpk_` key is public and issued for `tenonwork.github.io`; it also works on localhost. For your own host run the documented command, sign in and approve:

```sh
npx @tensorpass/aiconnect site-key your-domain.example
```

Set `VITE_TENSORPASS_SITE_KEY` and rebuild. Never put provider tokens in Vite variables.

For Android USB testing, run `adb reverse tcp:5179 tcp:5179`, then enter `http://127.0.0.1:5179/` in Truth Sayer's copy consent dialog. Keep Vite bound to loopback. The production build uses relative assets and can be served from a GitHub Pages project path.

## Android and wallet

Chrome on Android uses the SDK's `handOverToApp()` from the **Use TensorPass on Android** button. Install TensorPass through the official store link and approve the site/account. If Chrome requests local network access, allow it for this site. Return to the original Chrome tab. Paste the evidence after any browser switch; the app sends no evidence in its navigation link.

**Verified on TECNO CH7 / Android 12:** use TensorPass 0.2.6's built-in **Browser** tab, open the public page, load the public sample (or explicitly consent to a selected bundle), and connect the already configured account. A real Gemini response and successful completion of all three evidence tools were observed on December 27. SDK-reported model: `gemini-helium-high`. The synthetic sample's separate outcomes and uncertainty were retained; no citations were fabricated. See [test results](TEST-RESULTS.md) for scope and reproduction.

The external-Chrome route still crashes after wallet approval, matching [upstream #1245](https://github.com/tensorpass/aiconnect/issues/1245). The first-party Browser succeeded with SDK 0.1.27 without weakening binding or downgrading the handshake. Desktop inference and positive-URL citation handling were not live-tested.

The page also exposes the official SDK's web-account sign-ins. These are alternatives, not proof that the Android wallet transport was tested. No subscription purchase is required by this integration and none is automated.

Offline saved findings remain in Android. Network/authentication failures, cancellation and a two-minute timeout leave original assessments untouched. Import validates a 256 KiB limit, identifiers, exact quotations, verdict enum, source URLs and duplicate rows. Tool calls reject unknown names, out-of-selection identifiers and extra arguments.

## Sample and tests

`src/sample.json` is a deliberately synthetic Uranus compound-claim regression fixture, unrelated to private saved findings. One proposition has a synthetic insufficient-evidence assessment; another is unassessed. It demonstrates why a compound assertion must not receive an invented collective verdict. Do not present it as real fact-checking.

`npm test` includes validation, citation direction/attribution, selection isolation and an actual SDK tool loop driven by a **simulated** account session. It does not establish a live wallet connection. See the integration report for actual device outcomes.

## Official references

- https://tensorpass.app/docs/quickstart/javascript
- https://tensorpass.app/docs/reference/core/messages
- https://tensorpass.app/docs/phones
- https://tensorpass.app/docs/quickstart/site-key
- https://github.com/tensorpass/aiconnect/blob/main/CONTRIBUTING.md

No upstream issue or PR is justified solely by building this integration. TensorPass requires reproducible real evidence for bug reports, issue claiming before fixes, and exact AI-model disclosure.

## AI assistance

- OpenAI GPT-6 (Codex): implementation, integration, tests and documentation. This session does not expose a more precise model version; verify the exact runtime identifier before any upstream issue/PR.
- deeprelay/deepseek-v4.1-flash-1214: independent contract/privacy review; official documentation access was unavailable in its session. Lead verified installed declarations and official docs separately.
- deeprelay/glm-5.4: independent source review (results recorded in the integration report).

Neither helper edits the implementation or delegates recursively.
