# Project Recovery Report

**Project:** FactoryTalk Optix Training, Prague, May 2026  
**Analysis date:** 2026-10-02  
**Status:** Archaeology completed; recovery implementation not started  
**Companion document:** [RECOVERY_PLAN.md](RECOVERY_PLAN.md)

## 1. Executive Summary

The solution is recoverable without rewriting it. Its two main applications are simpler than the current folder layout suggests:

1. **The workbook is a static, multipage HTML book.** Its independent Git repository is at `D:\FTOptix\docs\training`. It contains the index, 20 numbered modules, exercises, styles, and a GitHub Pages deployment workflow. There is no application build step or database.
2. **The working quiz application is outside that repository**, at `D:\github\optix-training-quiz`. It consists of three HTML pages, vanilla JavaScript, four question-bank JSON files, and a dependency-free Node.js HTTP server. The similarly named `quiz-app` directory inside the workbook contains only empty directories.
3. **Cloning the workbook does not recover the quiz.** None of the external quiz's 15 files are tracked in the workbook repository. The quiz folder has no local Git metadata and its files are also absent from the inspected drive-level Git index. A separate remote quiz repository might exist, but its identity and history were not established from this copy.
4. **The unchanged quiz works when started with its actual Node server.** All four daily quizzes, score submission, live leaderboard updates, day filtering, review, retry, reset, and local shutdown were exercised successfully with synthetic data.
5. **Static hosting is not a substitute for the quiz server.** A static-host reproduction displayed completed quiz results even though score submission returned HTTP 405. The leaderboard still displayed "Live" while its event stream returned HTTP 404. This closely matches an application that appears to load but no longer collects results.
6. **Scores are centralized but not persistent.** The server stores an array in process memory. A controlled restart lost a previously submitted marker score. There is no score database, result file, import endpoint, or persistence configuration to restore.
7. **There is another confirmed clone defect:** the component-reference page and its generated data are local, untracked additions, despite links to that page already being committed.

The first recovery objective should be reproducible packaging and correct startup, not a framework migration. Missing npm packages or a missing database are not the demonstrated cause. The installed Node version is unsupported, and several security and maintainability limitations deserve subsequent work, but they did not prevent the current implementation from running.

## 2. Scope and Evidence

### 2.1 Locations Inspected

| Location | Role | Result |
|---|---|---|
| `D:\FTOptix\docs\training` | Workbook repository | 36 tracked files; 39 existing files including local additions, excluding Git internals |
| `D:\github\optix-training-quiz` | Actual quiz application | 15 source, content, and launcher files; no local Git metadata |
| `training/quiz-app/data` and `training/quiz-app/public` | Apparent embedded quiz skeleton | Both empty; not a recoverable implementation |
| [training.zip](../training.zip) | Earlier workbook archive | 21 files, 16 modules; latest entry dated 2026-04-29 |
| [training (2).zip](../training%20%282%29.zip) | Later workbook archive | 26 files, 20 modules; latest entry dated 2026-05-05 |

Neither ZIP contains the quiz server, quiz JSON banks, leaderboard implementation, or a score store. They are older workbook backups, not complete backups of the two-part solution.

Nearby context includes [Praha_Training_Plan.md](../Praha_Training_Plan.md), [Praha_Training_Format.html](../Praha_Training_Format.html), and [FactoryTalkOptix_TechnicalTraining.pptx](../FactoryTalkOptix_TechnicalTraining.pptx). These are planning/source materials, not runtime services. Unrelated Optix projects elsewhere on the drive were outside this investigation.

### 2.2 Repository State

- Origin: <https://github.com/andrea-ognissanti/ftoptix-training.git>.
- Inspected branch: `main`, tracking `origin/main`.
- Inspected local HEAD: `7957d7b`, dated 2026-06-19, "Training: RAU CPT lessons 9-18 review integration + cleanup".
- Existing modification: [m17-troubleshooting.html](../../workbook/modules/m17-troubleshooting.html).
- Existing untracked files: [component-reference.html](../../workbook/component-reference/component-reference.html), [component-data.js](../../workbook/component-reference/component-data.js), and [_build_component_data.ps1](../../tools/workbook/_build_component_data.ps1).
- These existing changes were preserved. No fetch, checkout, reset, commit, branch creation, dependency installation, or content regeneration was performed.
- The remote's current deployment and latest remote HEAD were not independently checked. "Committed version" below means the inspected local HEAD, not a claim about the live website.

### 2.3 Historical Sequence

| Evidence | Interpretation |
|---|---|
| April 29 archive and original audit | Earlier 16-module workbook existed |
| May 5 archive and updated audit | Workbook had expanded to 20 numbered modules |
| May 15 timestamps on the external quiz files | Consistent with a locally assembled pre-training quiz; timestamps are not Git history |
| May 16 commits | Initial workbook package and GitHub Pages workflow |
| May 18 commit `df80962` | Modules renumbered after OPC-UA moved to the intermediate group |
| May 21 commit `8e5c136` | Post-training exercises added |
| May 29 commits | Further index and architecture content changes |
| June 19 HEAD | Additional course-review integration |

The current checkout is not an untouched May event snapshot. The older [AUDIT_REPORT.md](AUDIT_REPORT.md) also calls `m00` through `m19` "19 modules" and uses pre-renumbering module names. Current filenames and navigation are the stronger source of truth for application structure.

## 3. Repository Inventory

| Component or Tool | Technology | Build System | Dependencies and Purpose |
|---|---|---|---|
| Workbook | HTML5, CSS, inline JavaScript | None | Browser; local styles and logo |
| Component reference | HTML, JavaScript data array, DOM filtering | Optional PowerShell generation | Browser at runtime; version-specific Optix Help files for regeneration |
| Quiz frontend | HTML, CSS, vanilla JavaScript | None | Browser Fetch, EventSource, Web Storage, DOM APIs |
| Quiz backend | Node.js, CommonJS | None; `npm start` is a launcher | Built-in `http`, `fs`, `path`; zero declared npm dependencies |
| Wayground/Quizizz content tool | Python | Direct script execution | `openpyxl`; generates four spreadsheets and an instructor answer key |
| Web quiz content curator | Python | Direct script execution | Standard-library `json`; rewrites existing question banks |
| OneDrive/iPad reader tool | Python | Direct script execution | Standard-library `re`, `pathlib`; merges module content into one HTML file |
| Desktop launchers | Windows batch | None | Node on PATH; default browser; local paths |
| Workbook deployment | GitHub Actions / GitHub Pages | Uploads static repository contents | Four GitHub Actions; no backend deployment |

There are no React, Vue, Angular, Express, Socket.IO, TypeScript, bundler, .NET project, database migration, Docker Compose, or application service definitions in the inspected solution. C#, SQL, MQTT, OPC-UA, and Docker appearing in lesson content describe training topics, not the implementation of this website.

The generic workspace MSBuild task is not the build system for this solution.

## 4. Folder Map

```text
D:\FTOptix\docs\training\              WORKBOOK GIT REPOSITORY
|-- .git\
|-- .github\workflows\pages.yml        Static Pages deployment
|-- index.html                        Book index, module/resource links
|-- m00-architecture.html
|-- ...                               20 module pages, m00 through m19
|-- m19-appendix.html
|-- exercises.html                    Eight integration exercises
|-- report.css                        Shared visual foundation
|-- training.css                      Book layout and content styles
|-- style.css                         Older stylesheet; not linked by current pages
|-- logo_FTOptix_white.svg
|-- start-training.bat                Refers to external quiz folder
|-- AUDIT_REPORT.md                   Historical content audit
|-- build_onedrive_reader.py          Optional single-file reader generator
|-- component-reference.html          LOCAL, UNTRACKED
|-- component-data.js                 LOCAL, UNTRACKED
|-- _build_component_data.ps1         LOCAL, UNTRACKED
|-- quizzes\                         Wayground/Quizizz content, not web-server data
|   |-- generate_quizzes.py
|   |-- day1_basics.xlsx
|   |-- day2.xlsx
|   |-- day3.xlsx
|   |-- day4.xlsx
|   `-- ANSWER_KEY.md
`-- quiz-app\                        EMPTY LOCAL SKELETON
    |-- data\
    `-- public\

D:\github\optix-training-quiz\         ACTUAL QUIZ APPLICATION
|-- server.js                         Static files + score API + SSE
|-- package.json                      Version 1.0.0; start script; dependencies: {}
|-- index.html                        Day selection and local shutdown control
|-- quiz.html                         Name prompt, questions, results, review
|-- leaderboard.html                  Live statistics, ranking, day tabs, reset
|-- start-quiz.bat                    Starts Node from the launcher's directory
|-- README.md                         Predates the backend; misleading startup advice
|-- build_quizzes.py                  In-place JSON curation script
|-- css\quiz.css
|-- js\quiz-engine.js
|-- data\
|   |-- day1.json
|   |-- day2.json
|   |-- day3.json
|   `-- day4.json
|-- img\logo_FTOptix_white.svg
`-- assets\                          Empty; current logo is under img
```

The requested recovery report and plan are new documentation and are not included in the inventory counts above.

## 5. Architecture

### 5.1 Application Boundaries

```text
                         WORKBOOK: STATIC CONTENT

Workbook Git repository ---- GitHub Pages ----+
            |                                |
            +---- direct local files --------+----> Learner browser
                                                   index -> module -> exercise

                    QUIZ: SEPARATE NODE APPLICATION

Participant browser ----- HTTP, trainer-host:8000 ----> server.js
  HTML / CSS / JS / JSON <----------------------------- fs.readFile
  Client-side grading
  POST /api/scores ----------------------------------> scores[] in RAM
                                                          |
Leaderboard browser <---- SSE init / new-score / reset ----+
  Filters and sorts received attempts
  Computes statistics and table rows

No database, shared login, shared application router, or workbook-to-quiz
data integration connects these two paths.
```

[start-training.bat](../../tools/start-training.bat) is the main operational connection: it opens the workbook as a local file, opens the quiz URL, and starts the external Node server. The workbook itself does not launch a backend process.

### 5.2 Component Map

| Responsibility | Owning File | Behavior |
|---|---|---|
| Workbook entry/navigation | [index.html](../../workbook/index.html) | Groups modules by level and links to resources |
| Module presentation | Numbered HTML pages | Sidebar anchors, theory, examples, labs, previous/next navigation |
| Workbook styling | [report.css](../../workbook/assets/report.css), [training.css](../../workbook/assets/training.css) | Shared appearance, book layout, responsive/print rules |
| Component lookup | [component-reference.html](../../workbook/component-reference/component-reference.html) | Filters the pre-generated data by search, kind, and category |
| HTTP routing and shared score state | [server.js](../../quiz/server/server.js) | Serves files, accepts attempts, streams score changes |
| Quiz selection | [quiz index](../../quiz/runtime/index.html) | Four daily entry points and leaderboard link |
| Quiz shell | [quiz.html](../../quiz/runtime/quiz.html) | DOM containers and controls consumed by the engine |
| Answers and grading | [quiz-engine.js](../../quiz/runtime/js/quiz-engine.js#L219) | Loads questions, tracks selections, calculates score, submits attempt |
| Ranking and statistics | [leaderboard.html](../../quiz/runtime/leaderboard.html#L303) | Client-side filtering, sorting, statistics, live rendering |
| Question assets | [Day 1](../../quiz/question-banks/day1.json), [Day 2](../../quiz/question-banks/day2.json), [Day 3](../../quiz/question-banks/day3.json), [Day 4](../../quiz/question-banks/day4.json) | Questions, options, answers, explanations, bonus flags |

Links to the external quiz source resolve in the current local directory layout. They will not become valid workbook-repository links merely by cloning that repository.

## 6. Workbook Structure

### 6.1 Module Map

| Module | File | Subject |
|---|---|---|
| M00 | [m00-architecture.html](../../workbook/modules/m00-architecture.html) | Architecture and getting started |
| M01 | [m01-ide.html](../../workbook/modules/m01-ide.html) | IDE and project structure |
| M02 | [m02-comm-drivers.html](../../workbook/modules/m02-comm-drivers.html) | Communication drivers and variables |
| M03 | [m03-ui.html](../../workbook/modules/m03-ui.html) | User interface development |
| M04 | [m04-dynamic-links.html](../../workbook/modules/m04-dynamic-links.html) | Dynamic links and converters |
| M05 | [m05-oop.html](../../workbook/modules/m05-oop.html) | Types, aliases, widgets, reusable objects |
| M06 | [m06-events.html](../../workbook/modules/m06-events.html) | Events, commands, animations |
| M07 | [m07-data.html](../../workbook/modules/m07-data.html) | Data management |
| M08 | [m08-alarms-recipes.html](../../workbook/modules/m08-alarms-recipes.html) | Alarms and recipes |
| M09 | [m09-users.html](../../workbook/modules/m09-users.html) | Users, groups, security |
| M10 | [m10-deployment.html](../../workbook/modules/m10-deployment.html) | Project deployment |
| M11 | [m11-localization.html](../../workbook/modules/m11-localization.html) | Localization |
| M12 | [m12-reports.html](../../workbook/modules/m12-reports.html) | Reports |
| M13 | [m13-version-control.html](../../workbook/modules/m13-version-control.html) | Version control and collaboration |
| M14 | [m14-opcua.html](../../workbook/modules/m14-opcua.html) | OPC-UA client/server |
| M15 | [m15-netlogic.html](../../workbook/modules/m15-netlogic.html) | NetLogic scripting |
| M16 | [m16-advanced.html](../../workbook/modules/m16-advanced.html) | MQTT, REST, Docker, related advanced topics |
| M17 | [m17-troubleshooting.html](../../workbook/modules/m17-troubleshooting.html) | Troubleshooting and diagnostics |
| M18 | [m18-performance.html](../../workbook/modules/m18-performance.html) | Performance and best practices |
| M19 | [m19-appendix.html](../../workbook/modules/m19-appendix.html) | Appendix and deep dives |

The index groups M00-M01 as prerequisites, M02-M13 as base topics, and M14-M19 as intermediate/advanced material. Every module has a `main.main` content region. Footer links form a continuous M00-to-M19 sequence. [exercises.html](../../workbook/exercises/exercises.html) is a separate collection of eight integration exercises.

### 6.2 Interactive Book Behavior

- Each page is an independent document, not a route in a single-page application.
- Sidebars use fragment links into the current module. Relative links connect pages.
- Index sections expand/collapse through inline click handlers. Native `details` elements reveal selected solutions and supplementary content.
- Theme selection uses repeated inline JavaScript and the `theme` localStorage key.
- There is no account system, server-side progress tracking, automatic lab assessment, or persisted workbook completion state.
- Current pages link to the two shared stylesheets, not the older [style.css](../../workbook/assets/style.css).
- The workbook rendered directly from disk with all 20 module links and its logo available.

### 6.3 Component Reference Extension

The local component-reference page reads `window.OPTIX_NODES` from its generated JavaScript file. It currently contains **1,273 entries across 23 categories**. Searching for `Button` displayed 17 entries in the runtime check.

The PowerShell generator extracts descriptions from this hardcoded directory:

```text
C:\Program Files\Rockwell Automation\FactoryTalk Optix\Studio 1.7.4.11\Help\en\Reference
```

That directory does not exist on the inspected machine. This prevents regeneration using the current configured input; it does not stop the already-generated catalog from rendering.

## 7. Quiz Runtime

### 7.1 Participant Flow

```text
index.html
    |
    +-- quiz.html?day=1..4
            |
            +-- Enter name -> sessionStorage[quiz-player]
            +-- GET data/dayN.json
            +-- Select answers; previous/next navigation
            +-- Finish -> grade in the browser
                    |
                    +-- Show percentage, feedback, answer review
                    +-- POST /api/scores
                              |
                              +-- Parse/sanitize -> append attempt to RAM
                              +-- Broadcast new-score over SSE

leaderboard.html -> GET /api/scores/stream
                    init: replace local score array
                    new-score: append attempt
                    reset: clear local score array
                    then recompute statistics and ranking
```

The implementation is self-paced. It has no hosted room, join PIN, synchronized question controller, countdown, speed bonus, or participant authentication. The live behavior is score broadcasting, not a synchronized Kahoot-style game session. It uses **Server-Sent Events, not WebSockets**.

### 7.2 Daily Question Banks

| Day | JSON Title | Total Questions | Scored | Bonus | Types Present |
|---|---|---:|---:|---:|---|
| 1 | Getting Started & UI Basics | 11 | 10 | 1 | Single-choice, multi-choice, true-false |
| 2 | UI Advanced, Data Logging & Types | 21 | 20 | 1 | Single-choice, multi-choice |
| 3 | NetLogic, REST APIs, OPC UA & MQTT | 21 | 20 | 1 | Single-choice, multi-choice |
| 4 | NetLogic, Recipes & Deployment | 21 | 20 | 1 | Single-choice, multi-choice, true-false |
| **Total** | | **74** | **70** | **4** | |

The Day 2 menu card still says "Data Modeling & Communication", which differs from the JSON title. Day 3's JSON title also includes NetLogic, unlike its menu title. These are content-label inconsistencies, not loading failures.

Each JSON document has a title/description and a `questions` array. A question contains its type, text, optional options, answer, explanation, and optional bonus flag. Single-choice answers are zero-based indices; multi-choice answers are arrays of indices; true-false answers are booleans. Answer keys are delivered to the browser with the questions.

### 7.3 Grading and Attempts

The [grading implementation](../../quiz/runtime/js/quiz-engine.js#L219) awards one point for each correct non-bonus question. Multi-choice requires the exact set of answers, with no partial credit. Unanswered questions are incorrect. Bonus questions appear in progress and review but are excluded from the score denominator.

Percentage is calculated with `Math.round(correct / scoredTotal * 100)`. Feedback thresholds are at 80% and 60%. All four happy-path checks deliberately answered the bonus question incorrectly and still achieved 100% of the scored questions.

The browser submits only `player`, `day`, `score`, and `total`. It does not submit individual answers, elapsed time, question-bank version, participant ID, or attempt ID. Retry resets local answers and navigation but does not delete a previous attempt from the server.

### 7.4 Storage and Lifetimes

| Data | Location | Lifetime |
|---|---|---|
| Workbook theme | Browser localStorage, key `theme` | Browser origin/profile storage |
| Quiz theme | Browser localStorage, key `quiz-theme` | Browser origin/profile storage |
| Quiz display name | Browser sessionStorage, key `quiz-player` | Tab session and origin |
| Current answers and position | JavaScript variables inside the quiz engine | Current page instance; lost on reload |
| Question banks | Four JSON files on disk | Durable content assets, not result storage |
| Submitted attempts | Node process variable `scores` | Until reset, shutdown, crash, or process restart |
| Leaderboard copy | Browser JavaScript array | Replaced by SSE `init` on a new connection |

Example stored attempt shape, using illustrative values:

```json
{
  "player": "Example Participant",
  "day": 1,
  "score": 8,
  "total": 10,
  "percent": 80,
  "timestamp": "2026-10-02T08:00:00.000Z"
}
```

The [server](../../quiz/server/server.js#L109) truncates and removes selected markup characters from the name, parses numeric fields, calculates the percentage again, and adds a server-generated ISO timestamp. It does not verify answers against the question bank.

**Historical scores cannot be reconstructed from this source tree.** No result artifacts were found in the two applications or the inspected ZIPs. External exports, screenshots, backups, or another deployment might contain historical results, but none were established here. Keeping the same Node process running is currently the only way to retain its scores between daily sessions without an external capture.

### 7.5 API Contract

| Method and Path | Access | Behavior |
|---|---|---|
| `GET /` | Any reachable client | Serves the quiz index |
| Static paths | Any reachable client | Reads files relative to the server's own directory |
| `POST /api/scores` | No authentication | Appends an attempt; HTTP 201 on accepted input; HTTP 400 for malformed JSON/missing required fields |
| `GET /api/scores` | No authentication | Returns every in-memory attempt in insertion order |
| `GET /api/scores/stream` | No authentication | SSE connection; immediately sends `init`, then broadcasts `new-score` and `reset` |
| `DELETE /api/scores` | Loopback socket address only | Clears all days and broadcasts `reset`; HTTP 403 otherwise |
| `GET /api/is-admin` | Any reachable client | Returns whether the socket address is considered localhost |
| `POST /api/shutdown` | Loopback socket address only | Responds successfully, then exits after approximately 300 ms |
| `OPTIONS` | Any reachable client | HTTP 204 with permissive CORS headers |

The frontend uses root-relative `/api/...` URLs. There is no configurable API origin. Hosting quiz pages under a subpath or on another origin requires deliberate routing of those root-level endpoints; merely moving the HTML files does not connect them to a backend.

### 7.6 Leaderboard Generation

The server does not generate rankings. [renderTable](../../quiz/runtime/leaderboard.html#L315) runs in each leaderboard browser:

1. Select all attempts or filter by the selected day.
2. Sort by percentage descending.
3. Break ties by server submission timestamp ascending.
4. Render one row per attempt, with medals for the first three rows.

"First to finish" means earlier submission timestamp, not a measured quiz duration. **All Days is a mixed list of attempts, not a cumulative leaderboard per participant.** A participant can occupy multiple rows, including multiple rows for the same day.

[Statistics](../../quiz/runtime/leaderboard.html#L303) remain global when a day tab is selected: distinct display-name strings, total attempt count, rounded mean of attempt percentages, and highest attempt percentage. The average is neither a per-person average nor weighted by each day's question count.

SSE errors close the EventSource and schedule a reconnect after three seconds. Reconnection receives the current full in-memory state. There is no heartbeat, durable event log, explicit event ID, offline submission queue, or shared state between multiple Node processes.

### 7.7 Authentication and Trust

- The participant name prompt is not authentication. There are no accounts, passwords, cookies, sessions on the server, JWTs, OAuth, or FT Optix identity integration.
- [isLocalhost](../../quiz/server/server.js#L29) checks `req.socket.remoteAddress` for loopback addresses. This protects reset/shutdown only; score submission and result retrieval remain public to reachable clients.
- The trainer must use a loopback URL to receive admin controls. Even the trainer's own browser using the machine's LAN address is treated as non-admin.
- An unprotected reverse proxy connecting from loopback could make remote requests appear administrative. The current check is not suitable as public-hosting authentication.
- CORS allows every origin and GET/POST/DELETE/OPTIONS. Browser private-network policies are not an application authorization mechanism.
- The static server serves its source directory. `GET /server.js` returned HTTP 200. Future credentials or persistent score files must not be placed in a publicly served directory.
- Scores are client-asserted and weakly validated. An attempt for day 99 with score 999 and total 1 was accepted with 99,900%. This is an existing integrity weakness, not evidence of dependency breakage.

The existing application is a trusted-classroom prototype, not an authenticated examination or Internet-ready competition service.

## 8. Content Pipelines

```text
generate_quizzes.py -- Python + openpyxl --> 4 XLSX files + ANSWER_KEY.md
                                                   |
                                                   +--> Wayground/Quizizz import

Existing dayN.json <-- build_quizzes.py performs in-place edits
       |
       +--> Node static file serving --> Browser quiz engine

Module HTML + report.css + training.css
       |
       +-- build_onedrive_reader.py --> single-file iPad reader

Local Optix Help Reference
       |
       +-- _build_component_data.ps1 --> component-data.js --> reference page

There is no implemented XLSX-to-web-JSON conversion pipeline.
```

### 8.1 Spreadsheet Quizzes

[generate_quizzes.py](../../tools/wayground/generate_quizzes.py) contains a separate set of questions. Existing workbook contents were checked through their ZIP/XML structures without regeneration:

| Artifact | Questions | Columns |
|---|---:|---:|
| [day1_basics.xlsx](../../tools/wayground/day1_basics.xlsx) | 8 | 11 |
| [day2.xlsx](../../tools/wayground/day2.xlsx) | 15 | 11 |
| [day3.xlsx](../../tools/wayground/day3.xlsx) | 15 | 11 |
| [day4.xlsx](../../tools/wayground/day4.xlsx) | 15 | 11 |
| **Total** | **53** | |

The schema includes question text/type, five options, correct answer, time, image link, and explanation. It supports Multiple Choice, Checkbox, and Fill-in-the-Blank, using one-based option indices. This differs from the web schema and its 70 scored questions. Spreadsheet time limits are not consumed by the web application.

The generator and [ANSWER_KEY.md](../../tools/wayground/ANSWER_KEY.md) retain the older training schedule/module numbering. Do not use these artifacts to overwrite the JSON banks without an explicit content-mapping decision. The generator was not executed, so byte-for-byte reproducibility of existing outputs was not asserted.

### 8.2 Web Quiz Curation

[build_quizzes.py](../../tools/quiz/build_quizzes.py) is not a full generator from an independent master source. It requires existing JSON files at the hardcoded `D:/github/optix-training-quiz/data` path, truncates/selects questions, replaces bonus questions, and supplies ten additional Day 4 questions.

Running it can overwrite subsequent manual content changes. It is not a required startup step, and it cannot reconstruct all missing base questions by itself. It was deliberately not run during archaeology.

### 8.3 OneDrive/iPad Reader

[build_onedrive_reader.py](../../tools/workbook/build_onedrive_reader.py) loads the two shared stylesheets, selects numbered module HTML files, extracts each `main.main`, removes scripts and selected navigation controls, rewrites bare module links into fragment links, and writes a single HTML reader.

Its input root is hardcoded to `D:\FTOptix\docs\training`. The configured output name is `training_onedrive_ipad.html`; that output is absent from the current directory and tracked inventory. The tool does not include the index, exercises, or component-reference page in its module glob. Its built-in collection type annotations require Python 3.9 or newer.

This is an optional reading/export path, not a quiz deployment mechanism. It was not executed and OneDrive/iPad preview behavior was not validated in this investigation.

## 9. Dependency Map and Version Assessment

```text
Workbook runtime  -> Browser
                  -> local HTML + report.css + training.css + SVG
                  -> component-data.js for the optional catalog

Quiz runtime      -> Browser: DOM + Fetch + EventSource + Web Storage
                  -> Node.js: http + fs + path
                  -> local HTML/CSS/JS/SVG/question JSON
                  -> NO npm runtime packages
                  -> NO database service

Authoring only    -> Python: openpyxl for XLSX generation
                  -> Python standard library for reader/JSON curation
                  -> PowerShell + installed Optix Help for catalog generation

Workbook publish  -> GitHub Actions -> GitHub Pages static artifact
```

| Dependency or Configuration | Observed State | Consequence |
|---|---|---|
| Node.js | `v25.8.1` installed; functional checks passed | Runtime compatibility failure not reproduced, but this release line is unsupported |
| Quiz package | [package.json](../../quiz/package.json), version `1.0.0`, `start: node server.js`, empty dependencies | No npm install is needed to run the current server |
| Node version contract | No `engines`, version-manager file, or documented supported version | Clone setup is not reproducible by version |
| npm lockfile | None | There is no third-party npm dependency tree to restore or audit in this snapshot |
| Python | Pylance-selected interpreter is the Windows `python3.13.exe` alias | Editor environment identified; terminal PATH was not assumed equivalent |
| `openpyxl` | Unresolved by Pylance and absent from the selected interpreter's installed modules | Spreadsheet regeneration prerequisite is missing, not a quiz-runtime dependency |
| Python requirements/lock | None | Authoring dependency versions are undeclared |
| Optix Help input | Hardcoded Studio `1.7.4.11` Reference directory absent | Component regeneration is blocked until an appropriate input is supplied |
| Browser libraries/CDNs | No external runtime library dependency found | Core pages use local assets and browser APIs |
| Automated tests | No committed test suite or test script found | Verification performed using temporary, unsaved checks |

The [official Node release schedule](https://raw.githubusercontent.com/nodejs/Release/main/schedule.json), consulted for this analysis, gives Node 25 an end-of-life date of **2026-06-01**. Node 24 is an LTS line supported until **2028-04-30** and is the recommended candidate for the modernization validation phase. Node 24 compatibility was not tested here. Do not mistake successful operation on Node 25 for a recommendation to continue deploying it.

No third-party npm package obsolescence was found because none are declared. The installed Python generator dependency could not be version-audited because it is missing. GitHub Action versions were inventoried, not automatically upgraded or claimed to be the latest.

## 10. Runtime Runbook

### 10.1 Services, Environment, and Ports

| Item | Existing Contract |
|---|---|
| Workbook service | None for local-file use; optional ordinary static hosting |
| Quiz service | One continuously running Node process |
| Database | None |
| Application environment variable | `PORT`, default `8000` |
| Bind address | Hardcoded `0.0.0.0`, all IPv4 interfaces |
| Protocol | HTTP; no TLS implementation in the source |
| Trainer URL | `http://localhost:8000/` |
| Participant URL | `http://<trainer-lan-ip>:8000/`, not participant localhost |
| Leaderboard URL | Same origin, `/leaderboard.html` |
| Process manager/service | None supplied; the console process must stay running |
| Application secrets | No credential or `.env` requirement found |
| Classroom connectivity | Participants must reach the host; inbound firewall and Wi-Fi client isolation may matter |

FT Optix Studio, Runtime, Logix Echo, UAExpert, PLC connections, MQTT brokers, ODBC databases, and Docker may be needed for individual labs. They are not required to serve the workbook or the quiz.

### 10.2 Original Launch Procedures

[start-training.bat](../../tools/start-training.bat) changes directory to `D:\github\optix-training-quiz`, opens the workbook at a hardcoded path, opens `http://localhost:8000`, and runs `node server.js`.

[start-quiz.bat](../../quiz/start-quiz.bat) correctly changes to its own directory with `%~dp0`, but still opens a fixed port-8000 URL before starting Node. Both launchers can therefore open the browser before the listener is ready. Neither adapts its browser URL to a nondefault `PORT`.

The [quiz README](../../quiz/README.md) says "Zero backend" and recommends direct files, Python's static server, `npx serve`, or Live Server. That describes only an earlier/static use case. Those methods do not implement the current score API or SSE leaderboard.

### 10.3 Correct Existing Startup

These commands document the current implementation; they do not install or change anything:

```powershell
Set-Location 'D:\github\optix-training-quiz'
node --version
node server.js
```

`npm start` from the same directory is an equivalent launcher. No asset compilation or question generation is required. Open the workbook through [index.html](../../workbook/index.html) independently, or serve it through its static host.

First verify that port 8000 is free. If another process owns it, do not stop that process blindly. The server can use another port:

```powershell
$env:PORT = '8001'
node server.js
```

Then open the corresponding port explicitly; the existing batch launchers still open 8000. For a basic API check in another terminal:

```powershell
Invoke-RestMethod 'http://localhost:8000/api/is-admin'
Invoke-RestMethod 'http://localhost:8000/api/scores'
```

An empty JSON array means no scores in this process, not a missing database. Use the trainer's reachable LAN address for participants, and keep the trainer's admin browser on loopback. A real second-device check is still required before a class.

Before closing the process, capture any needed results through `GET /api/scores` into a private external record. No result export UI or restore/import workflow currently exists. Do not assume the next process will reload them.

### 10.4 GitHub Pages Deployment

[pages.yml](../../.github/workflows/pages.yml) runs on pushes to `main` or manual dispatch. It uses:

- `actions/checkout@v4`.
- `actions/configure-pages@v5`.
- `actions/upload-pages-artifact@v3`, with `path: .`.
- `actions/deploy-pages@v4`.

It requires repository contents-read, Pages-write, and ID-token-write permissions and uses the `github-pages` environment. It does not run npm, Python generators, tests, or a Node service. GitHub Pages must be enabled/configured for Actions; repository-side settings and live deployment status were not inspected.

The default repository-derived URL would be `https://andrea-ognissanti.github.io/ftoptix-training/`; this is an inferred address, not a verified live endpoint. Deploying static quiz files there would not create `/api/scores`.

Because the entire checkout is uploaded, adding a backend, private results, or configuration to the workbook repository later requires an explicit artifact-publication boundary. The existing instructor answer key is also within the uploaded tree.

## 11. Broken Functionality Assessment

### 11.1 Confirmed Recovery Problems

| ID | Impact | Finding | Evidence / Interpretation |
|---|---|---|---|
| R01 | Critical to a complete clone | Actual quiz is outside the workbook repository and untracked in the inspected local repositories | Workbook Git inventory, external application inventory, explicit parent-index check |
| R02 | High | Documented static startup cannot supply score collection or SSE | Static-host test: POST 405, stream 404, UI still appears operational |
| R03 | High | Combined launcher depends on original absolute drive paths | [start-training.bat](../../tools/start-training.bat) cannot locate a differently placed clone automatically |
| R04 | Medium | Committed workbook links target an untracked page | Four broken link occurrences: index, M07, and twice in M19 |
| R05 | High diagnostic impact | Score submission does not check HTTP success; stream failures do not change the Live badge | [submitScore](../../quiz/runtime/js/quiz-engine.js#L257) and static-host reproduction |
| R06 | Medium | Node 25 is EOL and no supported runtime version is declared | Official schedule; installed version; package metadata; no incompatibility reproduced |
| R07 | Authoring only | `openpyxl` and the configured Optix Help directory are unavailable | Selected-interpreter inventory and path existence check; neither blocks existing quiz execution |
| R08 | Low / content maintenance | Spreadsheet schedule, historical audit, menu labels, and web JSON have diverged | Different question totals, schemas, module numbering, and Day 2/3 labels |

### 11.2 Existing Limits, Not Clone Regressions

- **Volatile results:** restart/reset loses scores. This was confirmed, not caused by a newly missing database service.
- **No assessment integrity:** client-supplied scores, public answer keys, duplicate attempts, name collisions, weak range validation, and no authenticated participant identity.
- **Limited admin boundary:** loopback-only checks and permissive CORS are unsuitable for an unprotected public/reverse-proxied deployment.
- **Broad static root:** source files are downloadable; future private storage must be kept out of it.
- **No durable or multi-process coordination:** separate Node instances have separate scores and SSE clients.
- **No automated recovery gates:** there are no committed tests, health endpoint, result backup workflow, or backend CI/deployment definition.
- **Fragile optional generators:** hardcoded paths; the JSON curator overwrites existing files rather than rebuilding a canonical dataset safely.

The workbook also contains an unused [launchQuiz function](../../workbook/index.html#L294) targeting localhost and an absolute file-protocol batch path. No HTML binding to that function was found in either the working or committed workbook. It is not an active integrated launch feature, and a static webpage should not be relied on to execute a local batch file.

### 11.3 Root-Cause Conclusion and Confidence

**High confidence:** the inspected workbook clone is incomplete as a two-application package; its deployment workflow and older quiz README do not describe the necessary runtime. These failure modes were reproduced while the unmodified real server passed its core workflow checks.

**Not established:** which exact URL, command, browser, firewall rule, or deployment triggered the user's original failure. No failing command/log from that cloned environment was supplied. Missing Node on another machine, port conflicts, and LAN policy remain environment-specific possibilities, not confirmed defects on this machine.

## 12. Verification Results

### 12.1 Executed Checks

All mutable API checks used synthetic names on an isolated server at port 18080. No pre-existing score service was reset or stopped. A temporary, unsaved, loopback-only server on 18081 served the working files, `git show HEAD` contents, and static-only quiz files for comparison. Both verification services were stopped after use.

| Check | Result |
|---|---|
| Unchanged Node server startup | Passed on Node `v25.8.1`; alternate `PORT` honored |
| Four JSON question banks | 74 questions parsed; supported types and valid answer indices/booleans verified |
| Four browser quiz completions | HTTP 201 each; scores 10/10, 20/20, 20/20, 20/20; wrong bonus answers excluded |
| Review and retry | Day 4 review had 21 items, one wrong bonus; retry returned to question 1 with no selections |
| SSE initialization and updates | Existing attempts loaded; a new attempt appeared without refreshing the leaderboard |
| Duplicate and daily view | Same-name Day 1 attempt accepted; Day 1 showed 100% and 50% rows in that order |
| Statistics | Five attempts, four names, 90% mean; statistics remained global on the Day 1 tab |
| Reconnect | Reload received all five attempts through SSE initialization |
| Reset | HTTP 200; live leaderboard returned to zero attempts |
| Invalid input | Malformed JSON and missing fields returned 400; impossible day/score range was incorrectly accepted |
| Non-loopback administration | Requests via this machine's two non-loopback IPv4 addresses reported admin false and reset 403 |
| Shutdown and restart | Local shutdown returned 200 and exited; restart returned an empty score array, losing the synthetic marker |
| Static-only quiz hosting | Completion still displayed with POST 405; leaderboard stream 404 while badge stayed Live |
| Working workbook links | 23 HTML files, 352 local references, no missing files/anchors or duplicate IDs |
| Committed workbook links | 22 HTML files, 342 local references, four missing component-reference links; module chain intact |
| JavaScript syntax | Server, engine, generated catalog, and inline scripts in audited HTML parsed successfully |
| Spreadsheet artifacts | 8/15/15/15 questions and 11 columns confirmed using .NET ZIP/XML readers |
| Component catalog | 1,273 entries, 23 categories; Button search returned 17 rows |
| Direct-file workbook | Index, 20 module links, and logo rendered |
| Direct-file quiz nuance | Integrated browser allowed question loading; API resolved to `file:///D:/api/scores` and failed to fetch |

Direct-file JSON restrictions differ between browser environments. This investigation does not claim that question fetching fails in every browser. Regardless, file access does not provide the central HTTP API, so it is not a supported replacement for full quiz hosting.

### 12.2 Limits of Verification

- Browser workflow checks used DOM-driven events in VS Code's integrated browser, not an exhaustive physical pointer or mobile-device interaction test.
- A same-machine non-loopback request is not proof that a participant can connect through the actual classroom Wi-Fi/firewall.
- Public GitHub Pages availability, external documentation links, HTTPS/proxy operation, Internet hosting, load/capacity, and real iPad/Safari behavior were not verified.
- Node 24, generator execution, OneDrive export, and spreadsheet re-import into Wayground were not tested or installed.
- Question-bank structural correctness was checked; the technical truth of every Optix answer was not independently re-audited.
- The security observations are material design risks, not a comprehensive penetration test or package vulnerability certification.

### 12.3 Source Preservation Baseline

The following aggregate SHA-256 values cover existing files only, excluding Git internals and the two new recovery documents. The digest is calculated over sorted relative-path/per-file-SHA-256 records separated by LF.

| Source Set | Files | Aggregate SHA-256 |
|---|---:|---|
| Workbook working copy | 39 | `4F8ABA920FB8374E1B14B8FCB5351D1FEB7AC79DEA69646A3F528E69943D123A` |
| External quiz | 15 | `65C212B17571D5C46656B4FA6F8B33BA7D6F8543ACCC637C3E700A07760B9FB7` |

These provide a concrete baseline for checking that documentation work has not changed application, content, or configuration files.

## 13. Recovery Strategy

1. **Preserve the complete local solution first.** Protect the external quiz, the untracked catalog files, and the user's modified troubleshooting module. The workbook Git history alone is insufficient.
2. **Make a clone reproducible with the smallest packaging changes.** Prefer retaining both implementations and placing the unchanged quiz structure under a versioned application directory, or explicitly documenting a separately versioned quiz repository if that is the chosen ownership model.
3. **Run the right runtime.** Keep the workbook static and the quiz on one Node origin that owns both its files and `/api/...`. Repair path/startup documentation and make failures visible before considering a new framework.
4. **Preserve existing semantics during restoration.** Four independent daily quizzes, client grading, bonus exclusion, per-attempt rankings, and currently volatile storage are the baseline. Persistence and cumulative rankings are new contracts unless explicitly promoted into recovery scope.
5. **Move to a supported runtime and reproducible authoring dependencies.** Validate the baseline on Node 24 LTS before operational reuse. Treat optional generators separately from runtime prerequisites.
6. **Add durable results, stronger identity/security, tests, and content ownership deliberately.** Do not deploy publicly or behind an unprotected loopback proxy using the current admin check.

The ordered actions, acceptance gates, and future options are in [RECOVERY_PLAN.md](RECOVERY_PLAN.md). No code rewrite, refactor, modernization, content regeneration, or recovery implementation has been performed by this report.

## 14. Decisions Still Needed

- Should the restored event run only on a trusted classroom LAN, or be reachable over the Internet?
- Is the existing self-paced format sufficient, or is synchronized host-controlled play a new requirement?
- Must results survive restart as part of minimum recovery, and are any historical result exports available outside the inspected locations?
- Should repeated attempts remain visible, or should a best/latest attempt rule be introduced?
- Which question bank is authoritative for future events: web JSON, Wayground spreadsheets, or a new shared authoring source?
- Is there a separate remote quiz repository whose history should be recovered before establishing a new version-control baseline?

These decisions affect subsequent implementation, but do not prevent the existing local application from being understood or run.