# Contributing

Thank you for helping improve the FT Optix Training Platform. This guide is short on purpose: it tells you where things are, what to check before you ask for a review, and where each kind of document belongs.

## Purpose

The platform teaches FactoryTalk Optix with an HTML **workbook** and checks learning with a **quiz** and live leaderboard. Contributors are trainers, developers and reviewers. You do not need to be a developer to improve the workbook or the questions.

Read first: [README.md](README.md) for what the platform is and how to run it, and [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for how the parts fit.

## Repository Structure

| Folder | Holds | Published on GitHub Pages |
| --- | --- | :---: |
| `workbook/` | Course content: modules, exercises, component reference | **Yes** |
| `quiz/` | Quiz server, browser files, question banks, tests | No |
| `tools/` | Optional helpers; `tools/wayground/` is **trainer-only** | No |
| `docs/` | Contributor documentation | No |
| `roadmap/` | Vision and planned work | No |
| `internal/` | Frozen recovery and migration history | No |

Details and "where does a new file go" rules: [docs/REPOSITORY_STRUCTURE.md](docs/REPOSITORY_STRUCTURE.md). What is public and what is trainer-only: [docs/PUBLISHING_AND_CONTENT_VISIBILITY.md](docs/PUBLISHING_AND_CONTENT_VISIBILITY.md).

## Typical Contributions

### Fix a quiz bug

1. Reproduce it with the quiz running (`npm start` in `quiz/`; see [quiz/README.md](quiz/README.md)).
2. Fix it in `quiz/runtime/` (browser) or `quiz/server/` (server).
3. Do not change scoring rules without agreement; they are specified in [docs/QUESTION_BANK_FORMAT.md](docs/QUESTION_BANK_FORMAT.md), section 6.
4. Run the quiz tests. Add a test for the bug when the existing suite can express it.

### Add or change quiz questions

Edit the JSON in `quiz/question-banks/` following [docs/QUESTION_BANK_FORMAT.md](docs/QUESTION_BANK_FORMAT.md). Run the check in its section 8. The tests pin the current question counts, so changing the number of questions needs the expected numbers in `quiz/tests/recovery.test.js` updated in the same change.

### Add a workbook module

The module pages are hand-written HTML in `workbook/modules/`, named `mNN-topic.html`.

1. Copy an existing module as a template, for example `m05-oop.html`: sidebar, breadcrumb, main content, previous and next links, theme toggle. Keep the relative links to `../assets/` and `../index.html`.
2. Link it from the previous and next modules' footers.
3. Add a row for it to `workbook/index.html`.
4. Add a root-level redirect page for it in `workbook/`, copied from an existing one (for example `workbook/m05-oop.html`) with the module's file name replaced wherever it appears. `tools/workbook/verify_workbook.js` currently **requires** a redirect for every module and fails without it, although a brand-new module has no old URL to preserve. Whether to keep that rule is an open point; until it is changed, add the redirect.
5. Run `node tools/workbook/verify_workbook.js`.

### Improve workbook content

Edit the page under `workbook/modules/` (or `workbook/exercises/`). Keep the page structure and the shared styles in `workbook/assets/`. Do not add trainer-only content, answer keys or instructor notes to anything under `workbook/`: the whole folder is public. Open the page in a browser to check it.

### Improve documentation

Place the document by class (see below), keep links relative, and run a link check before you ask for a review.

### Extend quiz capabilities

Larger changes (generated quizzes, analytics, final exams, persistence) are planned in [roadmap/TRAINING_PLATFORM_VISION.md](roadmap/TRAINING_PLATFORM_VISION.md). Please discuss a feature with the maintainers before building it, so it fits the plan. Keep the server free of runtime dependencies unless the maintainers agree otherwise.

## Before Opening a Pull Request

Run these from the repository root and confirm each one.

- [ ] **Quiz tests pass.** `Set-Location quiz; npm ci; npm test`. All tests must pass. They use a dedicated test port and do not touch a running quiz.
- [ ] **The workbook still opens.** `node tools/workbook/verify_workbook.js` reports no broken links, redirects or publishing-boundary problems. Then open `workbook/index.html` in a browser and follow the links you changed.
- [ ] **Question banks validate.** If you touched `quiz/question-banks/`, run the check in [docs/QUESTION_BANK_FORMAT.md](docs/QUESTION_BANK_FORMAT.md), section 8, and play the changed day once in the quiz.
- [ ] **Trainer-only assets stay protected.** Nothing from `tools/wayground/` (answer key, spreadsheets) is copied into or linked from `workbook/`. `verify_workbook.js` checks this for the workbook folder.
- [ ] **No secrets or private data.** No credentials, `.env` files, keys, participant names or exported results in the change.
- [ ] **No stray files.** Do not commit `node_modules`, logs, test output or editor files; `.gitignore` covers them.
- [ ] **Documentation matches.** If you changed behavior, update the document that describes it.
- [ ] **Line endings.** Leave them to [.gitattributes](.gitattributes); do not convert files by hand.

No automated check runs on pull requests yet. The only workflow deploys the workbook to GitHub Pages, so these steps are on you and your reviewer.

### For reviewers

Check that the list above was done, that the diff contains only the intended files, that nothing under `workbook/` is trainer-only, and that scoring behavior did not change unless the pull request says so.

## Documentation Guidelines

Every document belongs to one class. The class decides where it lives. The full map is [docs/README.md](docs/README.md).

| Class | Goes in | Example |
| --- | --- | --- |
| Project documentation: how to use or run a part | `README.md` at the root or beside the component | [quiz/README.md](quiz/README.md) |
| Architecture and design: how the platform and repository work | `docs/` | [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) |
| Specifications of formats | `docs/` | [docs/QUESTION_BANK_FORMAT.md](docs/QUESTION_BANK_FORMAT.md) |
| Roadmap and vision | `roadmap/` | [roadmap/TRAINING_PLATFORM_VISION.md](roadmap/TRAINING_PLATFORM_VISION.md) |
| One-off investigations, migrations, recovery records | `internal/<topic>/` | [internal/recovery/](internal/recovery/README.md) |

- Start a record with its date and scope. Do not edit a record later except to fix a link.
- Link with relative paths, never drive letters or absolute paths.
- State what exists, not what is hoped for. Put plans in the roadmap.
- Keep `docs/` small: a document about something that already happened belongs in `internal/`.
- Add every new document to the map in [docs/README.md](docs/README.md).

## Roadmap

Where the platform is going, and the phases for quizzes, analytics, the final exam and certificates, is in [roadmap/TRAINING_PLATFORM_VISION.md](roadmap/TRAINING_PLATFORM_VISION.md). Check it before proposing a larger change.

## Working Practice

Work on a branch, open a pull request and ask for a review before merging to `main`. Branch protection and required reviewers are not defined yet; they are decided when the repository is created in the ASEM organization.
