# Recovery Plan

**Project:** FactoryTalk Optix Training, Prague, May 2026  
**Date:** 2026-10-02  
**Status:** Proposed implementation plan; no recovery changes executed  
**Evidence:** [PROJECT_RECOVERY_REPORT.md](PROJECT_RECOVERY_REPORT.md)

## Objective and Boundaries

Restore a reproducible, understandable training package while preserving the existing workbook and quiz behavior. The current Node application passed its core functional checks unchanged, so a rewrite is not justified by the evidence.

This plan follows four priorities:

1. Restore existing functionality with minimum changes.
2. Modernize dependencies and runtime support.
3. Improve maintainability, durability, and operational safety.
4. Add future capabilities only after the baseline is reliable.

The analysis phase is complete. All implementation items below remain proposed. Do not interpret this document as authorization to move files, initialize repositories, commit existing user changes, regenerate content, or deploy a public service.

### Recovery Baseline

- Workbook: index, 20 modules, exercises, working navigation/themes, optional local component reference.
- Quiz: four daily question banks with 10/20/20/20 scored questions and one bonus each.
- Workflow: name entry, previous/next, finish, answer review, retry, central attempt collection, live daily/all-attempt views, local reset/shutdown.
- Original ranking: percentage descending, then submission timestamp ascending; repeated attempts remain separate rows.
- Original storage: process memory only. Restart persistence and a cumulative per-person ranking are not existing features to "restore".
- No new frontend framework, backend framework, external database service, or container stack is required for this baseline.

## Priority 1: Restore Full Functionality with Minimum Changes

**Outcome:** A fresh checkout contains everything needed and can run the original classroom workflow using documented commands.

### P1-01. Preserve the Recoverable Sources

Protect all existing files before changing packaging:

- The 39-file workbook working copy, including its three untracked catalog files.
- The 15-file external quiz at `D:\github\optix-training-quiz`.
- The existing modification to [m17-troubleshooting.html](../../workbook/modules/m17-troubleshooting.html).
- Existing question JSON, spreadsheets, instructor answer key, and both workbook ZIP archives.

Use the source checksums in the report as a preservation reference. Establish the intended source baseline with the owner before staging or committing anything. Do not replace the current solution with the older ZIPs, and do not run the JSON curation script as a supposed restoration step.

If a separate remote quiz repository exists, recover and compare that history first. The absence of local Git metadata does not prove that no remote exists.

**Acceptance:** The working quiz and all local-only workbook assets have an explicit backup/version-control destination; no existing user change has been discarded.

### P1-02. Repair the Repository Boundary

**Recommended minimum packaging change, subject to approval:** place the existing quiz files under the workbook's currently empty `quiz-app` location while preserving the quiz's internal structure. The server already locates static files relative to itself, so this does not require redesigning its routes or grading logic.

```text
training/
|-- index.html, modules, styles, exercises
|-- component-reference.html + component-data.js
|-- start-training.bat
`-- quiz-app/
    |-- server.js + package.json
    |-- index.html + quiz.html + leaderboard.html
    |-- start-quiz.bat + README.md
    |-- js/ + css/ + img/ + data/
    `-- build_quizzes.py
```

This is a proposed layout, not the current one. Do not move browser files into a new `public` structure during minimum recovery; that would require an additional server change.

An acceptable alternative is two independently versioned repositories with explicit clone instructions and a portable launcher. Choose this if a separate quiz remote or ownership boundary must be retained. Do not leave the second application as an undocumented local prerequisite.

Also version the existing component-reference page, generated data, and generator after reviewing the local additions. The generated catalog can run without the missing Help installation; regeneration is not a prerequisite.

**Publication gate:** update [the Pages workflow](../../.github/workflows/pages.yml) to publish an explicit workbook artifact, not the entire combined repository. Exclude the Node application, private result exports, credentials, and operational storage. Decide explicitly whether instructor answers should be published. GitHub Pages must not be presented as a running quiz backend.

**Acceptance:** A fresh checkout includes the selected source layout and all runtime assets. Workbook links resolve, including the four previously broken component-reference references. No untracked runtime file is needed.

### P1-03. Repair Startup and Operating Instructions

Limit launcher changes to paths, port handling, readiness, and understandable failure messages:

- Resolve locations relative to the launcher, not the original absolute drive paths.
- Use the actual configured `PORT` for the browser URL. Retain 8000 as the default.
- Detect a missing Node executable or missing application entry point clearly.
- Avoid opening the browser before the score API is ready, or explicitly instruct the user to reload after startup.
- Do not terminate an unrelated process when a port is occupied.
- Document one Node process for the shared event, rather than one server per participant.

Replace the external quiz README's static-only guidance with the verified `node server.js` / `npm start` procedure. Explain that no npm install, database startup, or content generation is required for the current application.

Keep workbook reading and quiz hosting distinct. The workbook can remain a static site or local files. Participants need the trainer's LAN URL for the quiz; `localhost` on their device is the wrong computer. The trainer should use loopback for admin controls.

The unused workbook launch function should not be treated as functional integration. An explicit link to a configured quiz host is preferable to attempting to start a batch file from a webpage, if a workbook-to-quiz link is required.

**Acceptance:** The package starts from a different directory, including a path with spaces, and a nondefault port works without manually editing application source.

### P1-04. Make Backend Failures Visible

After the source baseline and packaging are protected, make only the narrow changes needed to remove the misleading successful-looking states:

- In [submitScore](../../quiz/runtime/js/quiz-engine.js#L257), check HTTP status and distinguish a locally calculated result from a centrally accepted submission.
- Show a clear failed/pending submission state when the backend is unavailable or rejects the request. Do not display a claim that a score has been recorded unless it was accepted.
- Make the leaderboard's Live/Disconnected state reflect the EventSource connection.
- Preserve existing question content, grading, bonus behavior, and ranking rules.

This is not an offline queue, authentication redesign, or scoring rewrite. Those require separate contracts and tests.

**Acceptance:** Static-only hosting, a stopped server, and a non-successful score POST produce an honest user-visible failure state. The healthy Node workflow continues to pass.

### P1-05. Rehearse the Original Event Workflow

Run an isolated rehearsal before using real participant data:

| Check | Required Result |
|---|---|
| Workbook | All 20 modules, exercises, catalog, and local links available from a clean checkout |
| Day 1-4 loading | 11/21/21/21 questions with 10/20/20/20 scored |
| Grading | Single/multi/true-false, unanswered inputs, exact-set matching, bonus exclusion verified |
| Participant flow | Name, navigation, review, retry, and submission work |
| Central result | Accepted POST appears on another browser's leaderboard without refresh |
| Ranking | Day filtering, repeated attempts, ties, and global statistics match the preserved rules |
| Connection loss | Disconnection is visible and reconnect restores the current state |
| Admin access | Loopback can reset/stop; a non-loopback participant cannot |
| Portability | Relocated checkout and an unused nondefault port work |
| Classroom network | At least one real second device can reach the host; rehearse with intended Wi-Fi and firewall settings |
| State lifetime | Restart behavior is explicitly demonstrated and understood |

Capture needed results privately through `GET /api/scores` before shutdown. There is no current import endpoint; an external capture is a record, not an implemented restore feature. Do not place real participant exports in a publicly published repository.

**Priority 1 completion gate:** The original behavior is reproducible from the chosen checkout model without undocumented folders or services. No unrelated refactor or question-bank rewrite is included.

**Operational caveats:** Node 25 is suitable only as the already-observed isolated reproduction baseline, not the recommended runtime for another event. Complete the supported-runtime gate in Priority 2 before operational reuse. Do not publish the current service on the Internet or expose it through an unprotected loopback proxy.

If restart-persistent results are mandatory for minimum recovery, explicitly promote the durability work from Priority 3 into Priority 1. Do not silently add a database while describing the work as restoration of an existing store.

## Priority 2: Modernize Dependencies

**Outcome:** The recovered behavior runs on supported, declared tooling without unnecessary new runtime packages.

| ID | Action | Verification |
|---|---|---|
| P2-01 | Validate the same application on a current patched Node 24 LTS release; declare the supported runtime | Repeat the Priority 1 checks, including SSE, reset, shutdown, and numeric grading |
| P2-02 | Document and isolate Python authoring tooling; pin a tested `openpyxl` version | Regenerate spreadsheets only in a disposable copy; check 8/15/15/15 questions, 11-column schema, and answer-key consistency |
| P2-03 | Document the reader's Python minimum and test its output independently | All 20 modules included; links, duplicated fragment IDs, CSS, and intended tablet preview checked |
| P2-04 | Make the catalog generator's Help input explicit and version-aware | Verify the selected Optix documentation version; do not silently replace the catalog with content for a different product release |
| P2-05 | Review GitHub Actions against supported upstream versions and the restricted artifact boundary | Workbook deployment succeeds without publishing backend/private artifacts |
| P2-06 | Verify the intended browser baseline, especially real iPad/Safari | Navigation, themes, storage access, Fetch, EventSource, input controls, and layouts operate correctly |

Keep the zero-dependency Node runtime unless a concrete requirement justifies a package. No npm package replacement is currently necessary. Introduce lockfiles when a package installation workflow is actually introduced; do not add an installation/build step just to serve existing HTML and JavaScript.

Do not upgrade the FT Optix versions discussed in lesson content as a side effect of upgrading Node or Python. Technical content revision is a separate review task.

**Completion gate:** Runtime support and authoring prerequisites are explicit, the baseline checks pass, and modernization has not changed the event's behavior or question answers unintentionally.

## Priority 3: Improve Maintainability

**Outcome:** Future changes are testable, results can be retained when required, and the security/ownership boundaries are clear.

### P3-01. Commit Focused Regression Checks

- Server checks for static routes, score payload handling, administrator restrictions, SSE initialization/update/reset, and lifecycle behavior.
- Grading checks for all supported question types, no-answer cases, exact-set multi-choice, and bonus exclusion.
- Browser checks for submission acknowledgement, connection state, day filters, review/retry, and multiple clients.
- Workbook checks for local files, fragment targets, module ordering, and missing published artifacts.
- Question-bank schema checks and content-count checks that do not overwrite canonical files.

Use lightweight tooling appropriate to the existing plain-JavaScript application. Prefer Node's built-in test facilities for server/pure-logic checks and a small browser suite where DOM/network integration is necessary. Keep test servers on isolated ports and use synthetic data.

Add these checks to CI before changing shared behavior. Tests that document an existing limitation must be updated deliberately when that limitation is fixed.

### P3-02. Define Content Ownership

- Choose an authoritative authoring source for each event and explain the relationship between spreadsheet and web questions.
- Reconcile obsolete module numbering and Day 2/3 menu labels.
- Add stable question identifiers and a question-bank version before relying on historical comparisons or analytics.
- Replace in-place truncation/curation with an explicit, validated generation or migration workflow when a real content pipeline is needed.
- Parameterize optional tool paths and separate generated outputs from private operating data.

Do not automatically convert the 53 spreadsheet questions into the 70-question scored web set. Their schemas, question types, schedules, and content differ.

### P3-03. Add Durability If Required

Agree on event lifecycle, retention, repeat-attempt policy, participant identifiers, and backup/recovery expectations before implementation.

A small single-host event can use a deliberately designed file-backed store or SQLite; there is no evidence that an external database service is required. Choose a proven storage mechanism after those constraints are settled.

Required properties of any added persistence:

- Private storage outside the static/public directory.
- Defined schema/version and server-generated timestamps/attempt identifiers.
- Clear handling of writes, interruption, restart, backup, export, and restore.
- Event separation so one training does not mix with the next.
- Tests proving restart retention and a restore rehearsal.
- Clear treatment of existing repeated attempts and display-name collisions.

No store can recreate historical scores that were never retained. Do not import old percentages as new submissions and imply that their new timestamps preserve the original tie-breaking order.

### P3-04. Strengthen Security and Integrity

For any deployment beyond the original trusted classroom, treat these as prerequisites rather than cosmetic improvements:

- Real trainer authorization before reset/shutdown, especially behind a reverse proxy.
- Deliberate origin/CORS policy, TLS where appropriate, and a documented network boundary.
- A restricted public asset directory or allowlist; no source, secrets, or result database published accidentally.
- Validation of payload shape, day range, integer values, score bounds, expected question totals, name length, and request size.
- A defined participant/attempt identity and repeat-submission policy; rate/abuse protection appropriate to the audience.

If the quiz becomes a secure assessment, move grading authority to the server and design when answer keys become visible. This is a deliberate API/content contract change, not just a check that `score <= total`.

**Public-hosting gate:** Do not expose the existing loopback-based admin check unchanged. A proxy can change the apparent request source and invalidate that trust model.

### P3-05. Reduce Duplication Only After Tests

Potential small, targeted refactors include shared theme handling, explicit event arguments instead of the workbook's implicit global event, isolated grading/ranking functions, and a single documented configuration contract for launchers and server.

Preserve current page URLs and public behavior unless a change is approved. Do not introduce an SPA, general-purpose plugin framework, multi-service architecture, or broad styling rewrite to solve local duplication.

**Completion gate:** A maintainer can run tests, add questions safely, explain where state lives, and recover an event without undocumented machine-specific knowledge.

## Priority 4: Add Future Enhancements

**Outcome:** New capabilities serve a defined training need without obscuring the recovered baseline.

| Enhancement | Decision or Prerequisite |
|---|---|
| Host-controlled sessions and join PINs | Event/session model, authenticated trainer, explicit participant lifecycle |
| Synchronized questions and timers | Agree timing rules, late-join behavior, reconnection, and grading fairness |
| Cumulative event leaderboard | Define best/latest/all attempts, weighting across days, and tie rules; do not relabel the current All Days table |
| QR-code joining | Stable participant URL and verified classroom network reachability |
| Durable exports and trainer dashboard | Private persistence, authorization, privacy/retention policy |
| Per-question analytics | Versioned question IDs and retained answer-level submissions with appropriate disclosure |
| Improved question authoring | Canonical source, schema validation, previews, and explicit publishing workflow |
| Workbook progress, bookmarks, notes | Decide local-only versus account-backed storage and export expectations |
| Offline workbook/tablet package | Validate the existing reader path first; offline reading does not replace the live quiz API |
| Accessibility and localization improvements | Target device/browser matrix, keyboard/touch checks, and reviewed translations |

Avoid adding all of these at once. Select one enhancement against a concrete training scenario and add acceptance checks before implementation.

## Decisions Before Implementation

1. Confirm the chosen repository model and whether a separate quiz remote/history exists.
2. Confirm classroom LAN versus Internet hosting.
3. Confirm whether durable scores are a minimum recovery requirement.
4. Confirm the authoritative question bank and whether original May content must remain an immutable event version.
5. Confirm self-paced versus host-controlled play and repeated-attempt/ranking policy.

The default recommendation is to preserve the current simple architecture, fix clone/startup completeness first, validate a supported Node runtime, and then add durability and stronger operational controls only against agreed requirements.

## Handoff State

Completed during archaeology: source inventory, ownership/data-flow reconstruction, API and browser baseline checks, static-host and committed-file reproductions, dependency assessment, restart-storage verification, and these two documents.

Not executed: repository consolidation, launcher or README changes, dependency upgrades, generator runs, new tests committed to the application, persistence, authentication changes, refactoring, public deployment, or historical-score import. Temporary verification servers were stopped and synthetic results were discarded.