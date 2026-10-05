# FT Optix Training Platform

One repository for the FactoryTalk Optix training: the **workbook** (source of knowledge) and the **quiz** (live quiz and leaderboard that consumes it). Planned direction: [roadmap/TRAINING_PLATFORM_VISION.md](roadmap/TRAINING_PLATFORM_VISION.md).

> **Status:** prepared locally, not yet committed, pushed or hosted. The intended home is the ASEM organization. This change only reorganized files; behavior, scoring and content are unchanged.

## Repository Layout

```text
ftoptix-training
|-- workbook/     HTML workbook: index, modules/, assets/, exercises/, component-reference/ (published to GitHub Pages)
|-- quiz/         Quiz app: server/, runtime/ (browser files), question-banks/, tests/
|-- docs/         Contributor documentation: map, architecture, question-bank format, repository structure, publishing and visibility
|-- roadmap/      TRAINING_PLATFORM_VISION.md
|-- tools/        Generators, launchers and checks (quiz/, wayground/ trainer-only, workbook/)
|-- internal/     Maintainer-only history: recovery and migration records (frozen)
`-- .github/      GitHub Pages workflow (publishes workbook/ only)
```

The folder layout and where new files belong are in [docs/REPOSITORY_STRUCTURE.md](docs/REPOSITORY_STRUCTURE.md). What is versioned, publicly deployed and trainer-only is in [docs/PUBLISHING_AND_CONTENT_VISIBILITY.md](docs/PUBLISHING_AND_CONTENT_VISIBILITY.md).

## Documentation

All documents are indexed in the [documentation map](docs/README.md), which classifies them as project documentation, architecture, roadmap and internal history.

| Need | Document |
| --- | --- |
| Run the quiz | [quiz/README.md](quiz/README.md) |
| Contribute | [CONTRIBUTING.md](CONTRIBUTING.md) |
| Understand how it works | [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) |
| Edit quiz questions | [docs/QUESTION_BANK_FORMAT.md](docs/QUESTION_BANK_FORMAT.md) |
| Understand the layout | [docs/REPOSITORY_STRUCTURE.md](docs/REPOSITORY_STRUCTURE.md) |
| Know what is published | [docs/PUBLISHING_AND_CONTENT_VISIBILITY.md](docs/PUBLISHING_AND_CONTENT_VISIBILITY.md) |
| See where the platform is going | [roadmap/TRAINING_PLATFORM_VISION.md](roadmap/TRAINING_PLATFORM_VISION.md) |
| Learn how the recovery happened | [internal/recovery/](internal/recovery/README.md) |

## Workbook

A static HTML book; no build step or server is required.

- Open `workbook/index.html` in a browser. It links the 20 modules in `workbook/modules/`, the exercises in `workbook/exercises/` and the component reference in `workbook/component-reference/`.
- GitHub Pages publishes the `workbook/` folder only. The quiz needs a Node server, so **static hosting cannot provide the quiz or its score API**.
- Canonical module URLs are `modules/m00-architecture.html` ... `modules/m19-appendix.html`. The former root-level module URLs (`m00-architecture.html` ...) remain as small relative redirect pages that keep the query string and `#anchor`; see [docs/PUBLISHING_AND_CONTENT_VISIBILITY.md](docs/PUBLISHING_AND_CONTENT_VISIBILITY.md).
- Check links, redirects and the publishing boundary with `node tools/workbook/verify_workbook.js`.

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
| `tools/workbook/verify_workbook.js` | Checks workbook links, the legacy redirects and the Pages boundary (no dependencies) |
| `tools/workbook/build_onedrive_reader.py` | Builds a single-file reader from the modules |
| `tools/workbook/_build_component_data.ps1` | Regenerates the component data; needs a local Optix Studio Help install |
| `tools/wayground/` | **Trainer-only:** Wayground/Quizizz spreadsheets, generator and `ANSWER_KEY.md`; versioned but never published |
| `tools/quiz/build_quizzes.py` | Curation script that **overwrites** the question banks in place; do not run casually |

## Version Control

Everything needed to rebuild and maintain the platform is tracked, including trainer-only sources such as `ANSWER_KEY.md`; dependencies, caches, logs, test output, temporary files, IDE caches, OS files, secrets and private participant results are not. See [.gitignore](.gitignore) and section 8 of the [vision](roadmap/TRAINING_PLATFORM_VISION.md).

Line endings are set by [.gitattributes](.gitattributes): the repository stores LF for text; the working tree uses LF for web, document, data and Python files and CRLF for `.bat` and `.ps1`. The Wayground `.xlsx` files are binary.
