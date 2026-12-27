# Publication boundary review

Reviewed and explicitly approved by the owner on 2026-12-27. Only the clean export was published:
https://github.com/tenonwork/truth-sayer-aiconnect

Included: browser TypeScript/CSS/HTML, pinned manifest and lockfile, synthetic sample, tests, public site key, technical documentation, Android integration adapter and new device test, small AnalysisFlow hook patch.

Excluded: existing .git, original application history, .wrangler, .env.local, node_modules, local.properties, Worker credentials/configuration, saved findings, transcripts, databases, APKs, video/audio, private test artifacts and helper transcripts. Screenshots require individual review before inclusion.

The tpk_ value is a documented public site key. No provider token or backend secret is required. Token-pattern and private-path scans of the exported files returned no findings; these are supplemental checks, not a complete privacy review of the existing private repository.

The public repository starts with a new root commit. The Android adapter references internal Truth Sayer models and is not a standalone Android application. The browser component is exported from the existing implementation.

- Demo: https://tenonwork.github.io/truth-sayer-aiconnect/
- Site key domain: tenonwork.github.io
- Existing tenonwork.github.io repository was not modified.
- Explore requires root-domain .well-known/DNS plus category/icon and remains pending.
- GitHub identity tenonwork was verified with gh authentication and API.

No upstream issue/PR was created: testing has not established a reproducible SDK bug. The official contribution rules require real evidence, model/version disclosure and relevant issue claiming/reviews. The synthetic SDK-loop test is explicitly labelled simulated.

Final acceptance update: the three screenshots final-connected-gemini.png, final-gemini-outcomes.png and final-tool-completion.png were visually reviewed and explicitly owner-approved for publication. They show public synthetic data only, generic status icons and the SDK-reported Gemini alias; no account address, credentials, private finding or notification text. Raw UI dumps and private backups remain excluded. Final live evidence uses only PUBLIC-SYNTHETIC-URANUS.

Public-demo refinement on 2026-12-27 is explicitly authorized by the owner’s refinement request. The export is limited to browser HTML/CSS/TypeScript, the local SVG favicon, targeted Playwright tests/configuration, the existing Pages workflow and public documentation. Fresh console reports/screenshots and raw worker output stay outside this repository. No private history, Android findings, transcripts, provider credentials, backend or production Worker files are copied. The new test SDK substitute is excluded from the production import graph. The private approved source baseline remains in the private repository; its history is not exported.
