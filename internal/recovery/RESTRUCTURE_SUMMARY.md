# Repository Structure and Migration Summary

Date: 2026-10-05. Scope: reorganization, publishing boundary and line-ending policy. Functionality, scoring rules, question banks and visual design are unchanged. Nothing was staged, committed or pushed, and no remote repository exists.

Related: [PUBLISHING_AND_CONTENT_VISIBILITY.md](../../docs/PUBLISHING_AND_CONTENT_VISIBILITY.md) (what is versioned, deployed and trainer-only) and [migration/](migration/) (per-file records).

## 1. How the Migration Was Prepared

- The new repository is a **local clone of the workbook repository**, so its 9 commits (`1c37503` ... `7957d7b`) are preserved. Files were moved inside the clone; Git detects 35 of the moves as renames and none as deletions, so file history follows them.
- The quiz had **no Git history** ([GIT_RECOVERY_REPORT.md](GIT_RECOVERY_REPORT.md)); its files were added as new files.
- The two original folders were **not modified** (62 files compared by SHA-256 before and after, in two checks: 0 changed). They remain the rollback source:
  - `D:\FTOptix\docs\training` (workbook repository; keeps its `origin` and uncommitted work)
  - `D:\github\optix-training-quiz` (quiz, no Git)
- The clone's `origin` (a path to the original folder) was **removed in the new repository only**. No remote was added; the ASEM URL is not decided.
- Everything is **uncommitted and unstaged** in `D:\github\ftoptix-training`.
- A full pre-move copy of both folders and the pre-move checksums were kept outside the repositories (`%TEMP%\restructure`); the per-file record is [migration/move-plan.csv](migration/move-plan.csv).

## 2. Old Structure

```text
D:\FTOptix\docs\training\            (workbook repo, origin: andrea-ognissanti/ftoptix-training)
|-- .github/workflows/pages.yml
|-- index.html, exercises.html
|-- m00-architecture.html ... m19-appendix.html   (20 modules)
|-- report.css, training.css, style.css, logo_FTOptix_white.svg
|-- component-reference.html, component-data.js, _build_component_data.ps1   (untracked)
|-- build_onedrive_reader.py, start-training.bat, AUDIT_REPORT.md
|-- PROJECT_RECOVERY_REPORT.md, RECOVERY_PLAN.md                              (untracked)
|-- quizzes/  ANSWER_KEY.md, day1_basics.xlsx ... day4.xlsx, generate_quizzes.py
`-- quiz-app/  data/ public/                                                  (empty, untracked)

D:\github\optix-training-quiz\       (no Git)
|-- server.js, package.json, package-lock.json, .gitignore, start-quiz.bat
|-- index.html, quiz.html, leaderboard.html, css/, js/, img/, assets/ (empty)
|-- data/  day1.json ... day4.json
|-- tests/recovery.test.js
|-- build_quizzes.py, README.md
`-- RECOVERY_IMPLEMENTATION_LOG.md, GIT_RECOVERY_REPORT.md, TRAINING_PLATFORM_VISION.md (draft)
```

## 3. New Structure

```text
ftoptix-training/
|-- .github/workflows/pages.yml
|-- .gitattributes
|-- .gitignore
|-- README.md
|-- docs/
|   |-- AUDIT_REPORT.md
|   |-- GIT_RECOVERY_REPORT.md
|   |-- PROJECT_RECOVERY_REPORT.md
|   |-- PUBLISHING_AND_CONTENT_VISIBILITY.md
|   |-- RECOVERY_IMPLEMENTATION_LOG.md
|   |-- RECOVERY_PLAN.md
|   |-- REPOSITORY_STRUCTURE.md
|   `-- migration/
|       |-- line-ending-diff-records.md
|       |-- line-ending-normalization.csv
|       `-- move-plan.csv
|-- quiz/
|   |-- server/server.js
|   |-- runtime/
|   |   |-- index.html, quiz.html, leaderboard.html
|   |   |-- css/quiz.css
|   |   |-- js/quiz-engine.js
|   |   `-- img/logo_FTOptix_white.svg
|   |-- question-banks/day1.json ... day4.json
|   |-- tests/recovery.test.js
|   |-- package.json, package-lock.json
|   |-- README.md
|   `-- start-quiz.bat
|-- roadmap/TRAINING_PLATFORM_VISION.md
|-- tools/
|   |-- start-training.bat
|   |-- quiz/build_quizzes.py
|   |-- wayground/            (trainer-only)
|   |   |-- ANSWER_KEY.md, day1_basics.xlsx ... day4.xlsx
|   |   |-- generate_quizzes.py
|   |   `-- README.md
|   `-- workbook/build_onedrive_reader.py, _build_component_data.ps1, verify_workbook.js
`-- workbook/                 (the GitHub Pages artifact: 48 files)
    |-- index.html
    |-- m00-architecture.html ... m19-appendix.html   (20 legacy redirect pages)
    |-- modules/m00-architecture.html ... m19-appendix.html   (20 canonical modules)
    |-- assets/report.css, training.css, style.css, logo_FTOptix_white.svg
    |-- exercises/exercises.html
    `-- component-reference/component-reference.html, component-data.js
```

## 4. Moved Files

Every file with its before/after SHA-256 and a verified change type is in [migration/move-plan.csv](migration/move-plan.csv).

| Old location | New location | Change |
| --- | --- | --- |
| `index.html` | `workbook/index.html` | Links rewritten |
| `m00-...m19-*.html` (20) | `workbook/modules/` | Links rewritten (m17 keeps your uncommitted edit) |
| `exercises.html` | `workbook/exercises/exercises.html` | Links rewritten; content unchanged |
| `report.css`, `training.css`, `style.css`, `logo_FTOptix_white.svg` | `workbook/assets/` | Pure moves |
| `component-reference.html`, `component-data.js` | `workbook/component-reference/` | Links rewritten / line endings only |
| `_build_component_data.ps1`, `build_onedrive_reader.py` | `tools/workbook/` | Paths edited |
| `quizzes/*` | `tools/wayground/` (trainer-only) | Pure moves |
| `start-training.bat` | `tools/start-training.bat` | Hardcoded `D:\` paths replaced by relative ones |
| `AUDIT_REPORT.md` | `docs/` | Pure move |
| Recovery reports and log | `docs/` | Line endings only |
| `server.js` | `quiz/server/server.js` | Static-file roots edited |
| `index.html`, `quiz.html`, `leaderboard.html`, `css/`, `js/`, `img/` | `quiz/runtime/` | Line endings only (logo: byte-identical) |
| `data/day1-4.json` | `quiz/question-banks/` | **Line endings only; parsed JSON deep-equal** |
| `tests/recovery.test.js`, `package*.json`, `start-quiz.bat`, `README.md` | `quiz/` | Paths edited |
| `build_quizzes.py` | `tools/quiz/build_quizzes.py` | `BASE` path edited; not run |
| `.github/workflows/pages.yml` | same | Edited in place: publishes `workbook/` |

New files: `.gitattributes`, `.gitignore`, `README.md`, the roadmap, this document, `PUBLISHING_AND_CONTENT_VISIBILITY.md`, `tools/workbook/verify_workbook.js`, `tools/wayground/README.md`, three migration records and 20 redirect pages. Not carried over: `quiz/.gitignore` (merged into the root file) and the empty `quiz-app/` and `assets/` directories.

Of the 59 mapped files: 23 workbook pages changed links only (plus line endings), 21 changed line endings only, 6 are byte-identical, 9 have path edits.

## 5. Decisions Applied

1. **Module URLs.** Canonical URLs are `modules/m00-...` to `modules/m19-...`. The 20 former root-level URLs remain as small relative redirect pages that keep the query string and `#fragment`, with a `<noscript>` fallback. They duplicate no module content, and no canonical module was altered by them. Details: [PUBLISHING_AND_CONTENT_VISIBILITY.md](../../docs/PUBLISHING_AND_CONTENT_VISIBILITY.md), section 6.
2. **Answer key.** `tools/wayground/ANSWER_KEY.md` stays versioned, is outside the Pages artifact, is linked from no public page, and is documented as trainer-only. No answer key, instructor solution file or trainer-only file enters the Pages artifact (section 8 and the publishing document). Whether the repository itself is private is a remaining decision.
3. **Exercises.** `workbook/examples/exercises.html` moved to `workbook/exercises/exercises.html`; the only link into it (from `index.html`) was updated and the empty `workbook/examples/` directory was removed. Exercise content is unchanged.
4. **Line endings.** Root `.gitattributes` created with the agreed policy (section 9).

Earlier changes required by the layout, none of which changes scoring, questions or design:

- **Workbook links:** 121 references in 23 pages use the new relative paths.
- **Quiz server** serves `runtime/` at the site root and maps `/data/*` to `question-banks/`; all browser URLs are unchanged.
- **Server code is no longer downloadable.** `GET /server.js` and `/package.json` returned 200 before and return 404 now; the tests assert it.
- **Pages artifact** is `workbook/` only.
- **Tools** derive paths from their own location instead of `D:\` paths.

## 6. Remaining Decisions

- **Repository visibility.** The answer key and question banks are trainer-only only if the ASEM repository is private or internal. Pages access control also depends on the organization's plan.
- **Old `/exercises.html` URL** was published before and now returns 404. Redirects were requested for modules only; one more stub would cover it.
- **"Show Solution" block in `modules/m00-architecture.html`** is a participant-facing worked exercise inside a public module, unchanged. Remove it only if it is meant to be trainer-only.
- **Historical documents** in `docs/` (recovery report, plan, log, Git report, audit) describe the pre-restructure paths, so some of their relative links no longer resolve.
- **Dead code left unchanged:** `workbook/index.html` still contains an unbound `launchQuiz()` that references `file:///D:/github/optix-training-quiz/start-quiz.bat`.
- **`TRAINING_PLATFORM_VISION.md` draft** you wrote at 09:44 on 2026-10-05 still exists in the old quiz folder, untouched; its content is merged into `roadmap/TRAINING_PLATFORM_VISION.md`.
- **Wayground trainer-only location.** The answer key lives in `tools/wayground/` next to its generator. A dedicated `trainer/` folder would be clearer; this was not requested and is not done.

## 7. Ignore and Attribute Policy

Versioning follows [PUBLISHING_AND_CONTENT_VISIBILITY.md](../../docs/PUBLISHING_AND_CONTENT_VISIBILITY.md): sources, content, question banks, tests, scripts, workflows, documentation, migration records, roadmaps and trainer-only material are tracked, whether or not they are deployed.

`.gitignore` ignores: `node_modules/`, npm caches and debug logs; Python caches and virtual environments; the generated reader `workbook/modules/training_onedrive_ipad.html`; `*.log`, `logs/`, `tmp/`, `*.tmp`, `*.bak`, `coverage/`, `test-results/`, `playwright-report/`; credentials (`.env` except `.env.example`, `*.pem`, `*.key`, `*.pfx`, `*.p12`, `id_rsa*`, `id_ed25519*`); private result folders `/quiz/exports/` and `/quiz/results/`; IDE caches (`.vs/`, `.idea/`, `.vscode/`); OS files.

Reviewed against the policy with `git check-ignore`: no existing source file is ignored (0 ignored files besides `quiz/node_modules`), every required file stays trackable, and every ignore pattern matches. `component-data.js` and the Wayground spreadsheets are generated but kept tracked because they cannot be rebuilt reliably everywhere. `.vscode/` is ignored wholesale; relax it if shared editor settings are wanted.

`.gitattributes` is the agreed policy plus one marked addition, `*.xlsx binary`: the four spreadsheets are zip containers that contain stray CR and CRLF byte pairs, which a text conversion would corrupt.

## 8. Verification Results

| Check | Result |
| --- | --- |
| `npm ci` in `quiz/` | Succeeded (0 packages, 0 vulnerabilities) |
| Quiz tests (`npm test`) | 10/10 passed before the move, after the move and after line-ending normalization |
| Quiz started with `npm start` | Started on a test port, served all pages, shut down cleanly |
| All four quizzes in a browser | Scored 10/10, 20/20, 20/20 and 20/20 (bonus excluded); review counts 11/21/21/21; retry clears selections; the server recorded exactly the 4 submitted scores |
| Live leaderboard | An already-open page showed all four attempts without reload, in rank order; the Day 3 filter kept the global count of 4; badge Live |
| Workbook over HTTP (as a Pages project site under `/ftoptix-training/`) | Crawl from the index plus all 20 legacy URLs: 44 pages, 4 assets, 48 URLs, 0 non-200 |
| Canonical module links | 20/20 linked from the index; `verify_workbook.js` reports 373 local references (353 original plus 20 from redirect stubs), 0 broken links or anchors |
| Compatibility redirects | 20/20 verified in a browser, with and without `?query#fragment` (query and fragment preserved, canonical title, `<main>` and both stylesheets loaded); 3 re-tested with JavaScript disabled through the `<noscript>` fallback |
| Exercises links | Index to `exercises/exercises.html`, its stylesheets and Home links work; the old `examples/` path returns 404 |
| Component reference | Opened from M19 (1,273 entries) and back |
| `verify_workbook.js` | Passes; **10/10 deliberately broken copies were detected** (missing redirect, answer key in `workbook/`, spreadsheet in `workbook/`, broken link, public link to the answer key, widened Pages path, duplicated module content, absolute redirect target, stale redirect, missing anchor) |
| `ANSWER_KEY.md` | Tracked-eligible and not ignored; **not** in the Pages artifact; returns 404 over HTTP; no public page references it |
| Question banks | Byte-equal to the originals after LF normalization **and** deep-equal as parsed JSON (74 questions, answers, explanations, bonus flags) |
| Workbook content | 23/23 pages equal the originals after reversing the link rewrite (ignoring line endings) |
| Original folders | 62/62 files unchanged; workbook repository status, HEAD and remote identical; quiz folder still has no `.git` |
| Temporary listeners | None on ports 8000 and 18180-18200; no leftover node process |
| `git diff --check` | Real repository: 0 findings. Full change set (throwaway index): 15 findings, identical before and after normalization, all in files copied unchanged (Markdown hard breaks in two reports, generated component files) |
| Secrets | 0 hits across the working tree, spreadsheet contents and all 9 commits for private keys, tokens, credentials and secret-like assignments; no `.env`, key or credential file present. My first history scan was found broken by a planted-secret control (Git parsed `-----BEGIN` as an option) and was rerun with a form proven to detect the planted secrets |
| Tools after normalization | Python scripts compile; the reader tool output is identical to its pre-normalization output; the PowerShell script parses; both `.bat` files are unchanged CRLF |

### Not Verified

- **GitHub Pages deployment** was not run; the artifact boundary was verified locally.
- `tools/start-training.bat` was checked for path resolution only (it opens a browser); `start-quiz.bat` was run in the previous session and `npm start` again now.
- `_build_component_data.ps1` was not run (needs an Optix Studio 1.7.4.11 Help install) and `build_quizzes.py` was not run (it overwrites the banks).
- Verified on Windows with Node v25.8.1 only; no supported Node version has been validated.
- Browser checks used DOM-driven events and a background tab, not physical pointer input or real devices; two quiz waits timed out in the background tab and were confirmed from the server's records instead.
- Earlier throwaway-index checks left 52 unreachable loose objects in the new repository's object store (harmless); this session's checks used a separate object directory and the count did not change.

## 9. Line-Ending Normalization

Policy ([.gitattributes](../../.gitattributes)): `* text=auto`; `.html .css .js .json .md .csv .yml .yaml .py` use LF; `.ps1` and `.bat` use CRLF; images, PDF, ICO and ZIP are binary; `.xlsx` added as binary.

Before normalization, recorded: the diff against `HEAD`, the per-file checksum and line-ending inventory, the four question-bank checksums and the workbook source checksums ([migration/line-ending-diff-records.md](migration/line-ending-diff-records.md), [migration/line-ending-normalization.csv](migration/line-ending-normalization.csv)). The CSV is a snapshot taken at normalization time; documents edited afterwards are not re-hashed in it.

Method: a byte-exact converter changed only CRLF pairs to LF in files the policy marks LF, refused any file that was not purely CRLF, and checked that each conversion round-trips. Nothing was staged and Git was not used to rewrite files.

| Result | Files |
| --- | ---: |
| Converted CRLF to LF (line endings only) | 58 |
| Already LF (the 20 redirect pages and files written as LF) | 22 |
| `.bat` and `.ps1`, kept as CRLF | 3 |
| Binary `.xlsx`, untouched | 4 |
| `.svg`, `.gitignore`, `.gitattributes` (`text=auto`, no eol rule), untouched | 4 |
| **Total files in the tree** | **91** |

The first pass converted 57 files; the publishing document was saved with CRLF afterwards and converted in a second pass.

Line-ending-only versus content changes:

- All policy-exempt files (`.bat`, `.ps1`, `.xlsx`, `.svg`, `.gitignore`) are byte-identical to their pre-normalization snapshot.
- The question banks are byte-equal to the originals after LF normalization and deep-equal as parsed JSON.
- 23/23 workbook pages equal the originals once the link rewrite is reversed, with line endings ignored.
- No CR byte remains in any LF-policy file.
- Git conversion warnings fell from 20 to 0.

Windows scripts: normalization left both `.bat` files and the `.ps1` byte-for-byte unchanged and still CRLF; `npm start`, the quiz tests, the Python tools and the reader output behave as before.

Renames: 11 files are `R100` pure moves (the three stylesheets, `AUDIT_REPORT.md`, the logo copy, `ANSWER_KEY.md`, the four spreadsheets and the generator); 24 renames carry edits (link rewrites or path edits). Full change set against `HEAD`: 91 files, 35 renames, 55 added, 1 modified, 0 deleted.

## 10. Next Steps (not executed)

1. Review the working tree and the decisions in section 6, especially repository visibility.
2. Stage and commit (suggested: one commit for the restructure so Git records the renames), create the ASEM repository, add it as `origin` and push. None of this has been done.
3. Optional follow-ups: run `tools/workbook/verify_workbook.js` in the Pages workflow before the upload step; redirect `/exercises.html`.
4. Rollback: delete `D:\github\ftoptix-training`; both original folders are untouched.
