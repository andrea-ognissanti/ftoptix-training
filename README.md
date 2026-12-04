# FT Optix Training Platform

One repository for the FactoryTalk Optix training: the **workbook** (source of knowledge) and the **quiz** (live quiz and leaderboard that consumes it). Planned direction: [roadmap/TRAINING_PLATFORM_VISION.md](roadmap/TRAINING_PLATFORM_VISION.md).

The English course follows the supplied CSV: **3 tiers, 50 chapters and 305 topics**. It is instructor-led teaching material, not an exhaustive product manual. Quiz behavior and question banks are independent and have not been realigned to this curriculum.

## Documentation

| Need | Document |
| --- | --- |
| Run the quiz | [quiz/README.md](quiz/README.md) |
| Contribute | [CONTRIBUTING.md](CONTRIBUTING.md) |
| Understand how it works, the repository layout and where new files belong | [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) |
| Edit quiz questions | [docs/QUESTION_BANK_FORMAT.md](docs/QUESTION_BANK_FORMAT.md) |
| Know what is published | [docs/PUBLISHING_AND_CONTENT_VISIBILITY.md](docs/PUBLISHING_AND_CONTENT_VISIBILITY.md) |
| See where the platform is going | [roadmap/TRAINING_PLATFORM_VISION.md](roadmap/TRAINING_PLATFORM_VISION.md) |

## Workbook

A static slide course; no build step, server or internet connection is required to read the committed participant pages.

- Open `workbook\index.html`: the catalog groups the chapters by tier in collapsible sections (the open/closed state is remembered per browser). Each chapter is one row with its data context, tags and prerequisite links; a resources section closes the page. The sticky header keeps the T1/T2/T3 links and the search box on every page.
- Search ranks chapters by their metadata only: number, title, tags, data context, tier, topic names and CSV topic text, not slide bodies. Each result lists its matching topics, linked to their first slide. The query is kept in `?q=`, so a search can be shared or restored with Back.
- Entering a chapter shows a dialog that lists its prerequisite chapters, with a single "I understand" button (chapter 1 has none). Navigate with the topic menu, Previous/Next or the arrow keys. From 1280x720 upwards every slide fits the window without scrollbars.
- Every concept slide has an animated diagram played step by step (Play, previous/next step, restart), with its text always available. Nothing autoplays, and reduced-motion preferences are respected. Nine interactive simulations (entitlements, the runtime evaluation limit, link direction, binding, aliases, certificates, MQTT, store and forward, failover) are controlled teaching models, never connected equipment.
- Open `trainer\index.html` separately for speaker notes. This companion is outside the Pages artifact; **repository visibility still determines who can read its sources**.
- Printing shows every slide. The optional script-free reader includes the whole public course; animated diagrams appear there as their numbered steps.
- GitHub Pages publishes the `workbook/` folder only. The quiz needs a Node server, so **static hosting cannot provide the quiz or its score API**.
- Canonical routes are `chapters/ch01.html` ... `chapters/ch50.html`; slide hashes remain stable. The 20 former module paths retain their anchors as migration landing pages.
- Exercises and the component reference remain separate optional resources.

### Authoring and checks

From the repository root, using Python 3.10+ and Node.js 22+:

```powershell
python .\tools\workbook\build_course.py
python .\tools\workbook\build_course.py --check
python .\tools\workbook\build_onedrive_reader.py
python -m unittest discover -s .\tools\workbook\tests -p "test_*.py"
node --test .\tools\workbook\tests\course.test.js
npm --prefix .\tools\workbook ci
npm --prefix .\tools\workbook run test:browser
node .\tools\workbook\verify_workbook.js
```

If Playwright reports that Chromium is missing, run `npx playwright install chromium` from `tools\workbook`, then repeat the browser check. Browser dependencies are development-only. The managed test server binds only to loopback and stops with the runner.

Edit `course\en\chapters` and matching `course\en\notes`, not generated chapter pages. The CSV snapshot, source registry, identity lock and coverage map live under `course`. See [CONTRIBUTING.md](CONTRIBUTING.md) for the authoring contract.

**Known release gate:** the existing workbook validator requires `tools\wayground\ANSWER_KEY.md`, which is missing and intentionally git-ignored. The check has not been removed or bypassed; Pages deployment remains blocked until the owner resolves that private-asset policy. No answer key is fabricated.

The technical baseline is official Optix 1.8 documentation, with historical assertions qualified. The coverage ledger records source status; it is a traceability map, not proof of target execution. Optix examples have not been executed in a Studio/emulator environment here.

## Quiz

Requires Node.js and npm. Verified on Windows with Node v25.8.1 and npm 11.11.0; no supported Node version has been validated yet (Node 25 is end-of-life). Run from the repository's `quiz` folder in PowerShell:

```powershell
Set-Location '<repository>\quiz'
npm ci
npm start
```

Then open `http://localhost:8000/`. Quiz URLs are `/quiz.html?day=1` to `day=4`; the leaderboard is `/leaderboard.html`.

Verify with:

```powershell
npm test
```

Scores are kept only in server memory and are lost on restart. Details, troubleshooting and limitations: [quiz/README.md](quiz/README.md).

## Tools

Optional authoring helpers; none is needed to read the workbook or run the quiz.

| Tool | Purpose |
| --- | --- |
| `tools/start-training.bat` | Opens the workbook and starts the quiz server (paths verified, not run end-to-end) |
| `tools/workbook/verify_workbook.js` | Checks workbook links and the Pages boundary (no dependencies) |
| `tools/workbook/build_course.py` | Validates the CSV/content contract and scene markup; generates public chapters, the catalog, its search metadata and separate notes |
| `tools/workbook/build_onedrive_reader.py` | Builds a script-free single-file reader containing all public slides |
| `tools/workbook/_build_component_data.ps1` | Regenerates the component data; needs a local Optix Studio Help install |
| `tools/wayground/` | **Trainer-only delivery:** spreadsheets and generator; the local `ANSWER_KEY.md` is git-ignored and never published |
| `tools/quiz/build_quizzes.py` | Curation script that **overwrites** the question banks in place; do not run casually |

## Version Control

Author sources and generated course pages are tracked so a checkout is immediately readable. Dependencies, caches, test output, temporary files, credentials, private participant results, `internal/` and `ANSWER_KEY.md` are not. The optional generated reader is also ignored. See [.gitignore](.gitignore); line endings are set by [.gitattributes](.gitattributes).
