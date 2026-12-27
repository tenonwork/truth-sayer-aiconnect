# Publication boundary review

Prepared 2026-12-27. Publish only a clean export of this directory plus explicitly copied Android integration source and a short hook patch. Never push the existing application repository or its history.

Included: browser TypeScript/CSS/HTML, pinned manifest and lockfile, synthetic sample, tests, public site key, technical documentation, Android integration adapter and new device test, small AnalysisFlow hook patch.

Excluded: existing .git, original application history, .wrangler, .env.local, node_modules, local.properties, Worker credentials/configuration, saved findings, transcripts, databases, APKs, video/audio, private test artifacts and helper transcripts. Screenshots must be reviewed individually before inclusion; a screenshot of a real finding is not automatically public.

The tpk_ value is a documented public site key. No provider token or backend secret is required by this integration. Basic token-pattern scans of new source and the export are supplemental checks, not a complete privacy review of the existing repository.

The Android source adapter references internal Truth Sayer models and is not a standalone Android application. The browser component is exported from the existing implementation, not developed as an unrelated second app.

Publication target, pending explicit owner approval:
- Repository: tenonwork/truth-sayer-aiconnect
- Demo: https://tenonwork.github.io/truth-sayer-aiconnect/
- Site key domain: tenonwork.github.io

GitHub identity tenonwork was verified through gh authentication and API. The existing tenonwork.github.io repository will not be modified. Explore domain verification expects a root .well-known file or DNS record; project-path hosting alone does not satisfy it. Listing remains optional/pending rather than changing the existing personal site.

No upstream issue/PR is prepared without a reproducible TensorPass SDK bug. The contribution rules require model/version disclosure, prior issue claiming for fixes, two independent human peer reviews on the latest commit, and real-browser evidence. The supplied synthetic SDK-loop test is not live evidence.
