# Contributing

Thank you for helping improve the FT Optix Training Platform. This guide is short on purpose: it tells you where things are, what to check before you ask for a review, and where each kind of document belongs.

## Purpose

The platform teaches FactoryTalk Optix with an HTML **workbook** and checks learning with a **quiz** and live leaderboard. Contributors are trainers, developers and reviewers. You do not need to be a developer to improve the workbook or the questions.

Read first: [README.md](README.md) for what the platform is and how to run it, and [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for how the parts fit.

## Repository Structure

Folder layout and "where does a new file go" rules: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md), section 4. What is public and what is trainer-only: [docs/PUBLISHING_AND_CONTENT_VISIBILITY.md](docs/PUBLISHING_AND_CONTENT_VISIBILITY.md).

## Typical Contributions

### Fix a quiz bug

1. Reproduce it with the quiz running (`npm start` in `quiz/`; see [quiz/README.md](quiz/README.md)).
2. Fix it in `quiz/runtime/` (browser) or `quiz/server/` (server).
3. Do not change scoring rules without agreement; they are specified in [docs/QUESTION_BANK_FORMAT.md](docs/QUESTION_BANK_FORMAT.md), section 6.
4. Run the quiz tests. Add a test for the bug when the existing suite can express it.

### Add or change quiz questions

Edit the JSON in `quiz/question-banks/` following [docs/QUESTION_BANK_FORMAT.md](docs/QUESTION_BANK_FORMAT.md). Run the check in its section 8. The tests pin the current question counts, so changing the number of questions needs the expected numbers in `quiz/tests/recovery.test.js` updated in the same change.

### Improve the slide course

The supplied CSV is the authority. Its byte-identical tracked snapshot is `course\curriculum.csv`; chapters and topics cannot be added, removed, merged or reordered independently. Repeated topic names are distinct topics. The supplied half-hour durations are curriculum metadata, not a guarantee of actual delivery time.

1. Edit the relevant `course\en\chapters\chNN.html` fragment and matching `course\en\notes\chNN.html`.
2. Keep exactly one `section[data-topic="chNN-tNN"]` per CSV topic, in order. Supply `data-title`, `data-objective`, `data-kind` (`concept` or `practice`) and registered `data-sources`.
3. Use one clear idea per `article.slide`, with sequential `chNN-tNN-sNN` IDs, an `h2`, a concise `p.claim` explanation and a memorable takeaway. Split dense topics rather than shrinking text.
4. Give every `concept` slide exactly one animated scene: `figure[data-scene="CxR"]` (a grid of at most 6 columns by 3 rows). It contains, in order:
   - `ul[data-actors]`: each `li` has a unique `data-id`, a free cell in `data-at="col,row"` and a `data-shape` from `SCENE_SHAPES` in `build_course.py` (for example `device`, `node`, `screen`, `server`, `broker`, `db`, `user`, `cert`). Labels are 1–30 characters; an optional `data-value` is at most 18.
   - Optionally, `ul[data-wires]`: one `li data-from data-to` per connection, with a label of at most 22 characters.
   - `ol[data-steps]`: 2–6 steps of 1–32 words of narration. Each step's `data-act` holds `;`-separated actions: `flow a b [text]`, `set id text`, `link a b`, `unlink a b`, `cut a b`, or `glow`, `ok`, `warn`, `fail`, `dim`, `clear`, `show`, `hide` followed by one or more actor IDs. `flow`, `link`, `unlink` and `cut` need a declared wire, and action text is at most 18 characters.
   - `figcaption`.

   `data-demo` instead turns the figure into one of the interactive simulations (`binding`, `link-mode`, `alias`, `certificate`, `buffer`, `failover`, `entitlement`, `runtime-timer`, `mqtt`), and its steps need no `data-act`. Practice slides may use a plain ordered list, shown as a static step flow. The step text is what screen readers, print and the reader display, so it must explain the mechanism on its own.
5. Add one private `section[data-slide="matching-slide-id"]` per slide: what to explain, an example/question, likely misconceptions, caveats and source context. Account for each CSV semicolon subpoint in public content or these notes.
6. Register precise sources in `course\sources-t1.json`, `sources-t2.json` or `sources-t3.json`. Record the applicable version and use `reviewed-documentation` only for a genuinely read source; inherited pointers remain `curriculum-reference`.
7. Run `build_course.py`, review the generated public and trainer pages (play each changed scene), and run the checks in the root README. The browser tests require every slide to fit 1280x720 and 1920x1080 without scrollbars: split a slide instead of shrinking its text. Commit changed authored and generated files together.

The generator uses standard-library Python and shared page functions, not a separate template framework. Do not hand-edit `workbook\chapters`, the generated catalog and metadata assets (`workbook\assets\course-data.js`), `trainer`, `course\sources.json` or `course\coverage.json`.

`coverage.json` locates each topic/subpoint's slides and notes; a shared topic-level destination does not independently establish semantic coverage. Review the actual prose. Use original explanations and diagrams, not copied training-PDF imagery. Verify release-dependent features against official help and any Optix API example against the NetLogic CheatSheet and the installed product. Documentation review is not an emulator test.

To synchronize an unchanged topic structure from the external master:

```powershell
python .\tools\workbook\build_course.py --sync-csv "..\FTOptix_Course_Tiers_Chapters_Topics.csv"
```

Topic changes are deliberately rejected. Review/remap the affected content, notes and legacy destinations before explicitly updating the snapshot and `course\curriculum-lock.json`; never remove the lock simply to make a failing check pass. IDs are language-independent; English is under `en`. Italian is not implemented yet.

Exercises and the component reference remain hand-authored optional resources. Do not add notes, answers or instructor-only assets anywhere under `workbook`: the whole folder is public.

### Improve documentation

Place the document by class (see below), keep links relative, and run a link check before you ask for a review.

### Extend quiz capabilities

Larger changes (generated quizzes, analytics, final exams, persistence) are planned in [roadmap/TRAINING_PLATFORM_VISION.md](roadmap/TRAINING_PLATFORM_VISION.md). Please discuss a feature with the maintainers before building it, so it fits the plan. Keep the server free of runtime dependencies unless the maintainers agree otherwise.

## Before Opening a Pull Request

Run these from the repository root and confirm each one.

- [ ] **Relevant tests pass.** Run the course generation/unit/browser checks for course changes; run quiz tests if quiz behavior changed. Do not substitute one suite for the other.
- [ ] **The workbook still opens.** Check deterministic output, links and the Pages boundary, then inspect affected slides, private notes, narrow layouts and print. Keep the known missing-answer-key failure visible until the owner resolves it.
- [ ] **Question banks validate.** If you touched `quiz/question-banks/`, run the check in [docs/QUESTION_BANK_FORMAT.md](docs/QUESTION_BANK_FORMAT.md), section 8, and play the changed day once in the quiz.
- [ ] **Trainer-only assets stay protected.** Nothing from `tools/wayground/` (answer key, spreadsheets) is copied into or linked from `workbook/`. `verify_workbook.js` checks this for the workbook folder.
- [ ] **No secrets or private data.** No credentials, `.env` files, keys, participant names or exported results in the change.
- [ ] **No stray files.** Do not commit `node_modules`, logs, test output or editor files; `.gitignore` covers them.
- [ ] **Documentation matches.** If you changed behavior, update the document that describes it.
- [ ] **Line endings.** Leave them to [.gitattributes](.gitattributes); do not convert files by hand.

The Pages workflow runs course checks before uploading only `workbook`. It does not deploy when the existing missing-answer-key gate fails. Pull-request review still requires an editorial/technical read; automated coverage counts do not judge teaching quality.

### For reviewers

Check that the list above was done, that the diff contains only the intended files, that nothing under `workbook/` is trainer-only, and that scoring behavior did not change unless the pull request says so.

## Documentation Guidelines

Every document belongs to one class. The class decides where it lives.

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

## Roadmap

Where the platform is going, and the phases for quizzes, analytics, the final exam and certificates, is in [roadmap/TRAINING_PLATFORM_VISION.md](roadmap/TRAINING_PLATFORM_VISION.md). Check it before proposing a larger change.

## Working Practice

Work on a branch, open a pull request and ask for a review before merging to `main`. Branch protection and required reviewers are not defined yet; they are decided when the repository is created in the ASEM organization.
