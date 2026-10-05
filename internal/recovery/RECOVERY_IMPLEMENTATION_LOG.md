# Priority 1 Recovery Implementation Log

Date: 2026-10-02. Scope: restore the existing two-root application only.

## Authoritative Inputs

Both `D:\FTOptix\docs\training\PROJECT_RECOVERY_REPORT.md` and
`D:\FTOptix\docs\training\RECOVERY_PLAN.md` were read completely before editing.
The current request keeps the workbook and quiz separate and forbids commits,
pushes, persistence, authentication, architecture modernization and redesign.

## Verified Facts Before Changes

- Workbook repository: `D:\FTOptix\docs\training`, branch `main`, HEAD
  `7957d7b`. Existing modified file: `m17-troubleshooting.html`. Existing untracked
  files: both recovery documents, `_build_component_data.ps1`,
  `component-data.js`, and `component-reference.html`.
- Quiz source: `D:\github\optix-training-quiz`, 15 files, no local `.git`,
  `.gitignore`, or `package-lock.json`. No quiz files are in the parent drive's
  Git index; that parent repository has no commits. No separate remote or quiz
  history has been established. A literal clean-clone test is not possible from
  this copy. No repository was initialized and no remote was invented.
- Initial Git discovery from the quiz and from `D:\FTOptix` reported an unsafe
  parent repository. Read-only parent checks used explicit `--git-dir` and
  `--work-tree`; global Git configuration was not changed. The actual nested
  workbook repository was inspected directly.
- `package.json`: `start` is already `node server.js`, dependencies are `{}`.
  The runtime uses only built-in Node modules. The exact npm startup command is
  `npm start`, from the quiz directory.
- Installed runtime: Node `v25.8.1`, npm `11.11.0`, Windows. This is a verified
  compatibility baseline, NOT an upstream-supported Node release. Node 24 LTS
  validation remains Priority 2; no runtime upgrade or support claim is made.
- Inspected the complete server, quiz shell, engine, leaderboard, index,
  package manifest, README and batch launcher. Static resolution already uses
  `__dirname`; no missing runtime directory or dependency was found. The empty
  `assets` directory is unused; the actual logo is under `img`.
- Unchanged Node server passed on dedicated port 18180 from an unrelated working
  directory: index, all four quiz pages, leaderboard, Day 1 JSON, GET scores,
  POST deterministic score (201), and local shutdown (200, exit 0).
- Scores are intentionally in memory. Existing grading, bonus exclusion,
  per-attempt ranking, repeat attempts and API payloads are preservation targets.

## Preservation Baseline

External backup destination:
`C:\Users\AOGNIS~1\AppData\Local\Temp\optix-priority1-20261002-104032`.
This contains complete pre-change copies under `workbook` (41 files, including
the two recovery documents) and `quiz` (15 files), plus `checksums.json` with
per-file SHA-256 values. Git internals are excluded. This local temporary backup
is not a replacement for an owner-approved durable remote or backup destination.
No generators were run. The workbook is read-only throughout this task.

## Reproduced Failures

- `npm ci` in disposable pre-change copy
  `C:\Users\AOGNIS~1\AppData\Local\Temp\optix-clean-copy-5c040906a7f54b54a49c3d482658b970`
  exited 1 (`EUSAGE`): a package lock is required. This is an installation
  contract gap, not a missing runtime package; direct Node startup works.
- The recovery report already reproduced static-only POST 405 / SSE 404 and
  direct-file API failure. Nearby source confirms why these appear successful:
  `submitScore` ignores HTTP status and only logs network exceptions; the
  leaderboard badge is hardcoded to Live. Focused checks will reproduce these
  states against the actual browser scripts before the narrow fix.

## Assumptions and Boundaries

- Intended use remains isolated local development / a trusted classroom LAN,
  not public hosting or an unprotected loopback reverse proxy.
- No known separate remote URL is available. Relocated source-copy testing can
  prove packaging completeness but cannot prove an unestablished remote clone.
- Only Node 25.8.1 compatibility can be claimed from current execution. A
  supported-runtime release gate is deliberately deferred, not silently passed.
- No existing service or real participant score may be reset or stopped by tests.
  Verification must own its server child and use a dedicated nondefault port.

## Proposed Corrections and Discriminating Checks

1. Add a lightweight built-in-Node verification script and npm entry point.
   Check startup, assets/day banks, score POST/GET/SSE, child cleanup and restart
   reset. Use it first against the unchanged server.
2. Generate the zero-dependency npm lockfile and ignore only installation noise.
   Hypothesis: a matching lockfile is sufficient for `npm ci` to work; verify in
   a fresh relocated copy without generating questions or adding packages.
3. Keep default port 8000 and existing routes. Correct only reproduced startup
   failures; test invalid/occupied ports without killing their owners. Make the
   optional Windows launcher use its own directory and the server's printed
   ready URL instead of opening a hardcoded URL before readiness.
4. Add a score-submission status and an honest SSE connection badge, preserving
   grading/ranking and existing styling. Test accepted/rejected/pending/network
   states and reconnect, including a real browser check.
5. Replace static-only instructions with successfully executed commands and
   explicit runtime, deployment, shutdown, volatile-storage and security caveats.
6. Re-run verification from the working and relocated source roots; compare
   workbook and question-bank SHA-256 values, inspect baseline diffs and Git
   status, and verify that every test-owned listener is gone.

## Implementation and Final Results

### Outcome

The local quiz application and fresh-source-copy installation are restored and
verified. The full remote-checkout completion gate is NOT claimed: this source
copy has no standalone Git metadata or established remote, and no commit/push
was authorized. The workbook and quiz remain separate and no workbook file was
modified. A supported Node release remains an explicit Priority 2 gate rather
than an unverified claim in the runbook.

### Changed Files and Reasons

Seven existing files changed; four files were added:

| File | Change and reason |
| --- | --- |
| `package.json` | Preserve `start: node server.js`; add `npm test` for the recovery rehearsal. Dependencies remain empty. |
| `package-lock.json` (new) | npm-generated lockfile v3 for reproducible `npm ci`; contains only the root package and no third-party packages. |
| `.gitignore` (new) | Ignore `node_modules` and npm debug logs only; no runtime source or bank is ignored. |
| `server.js` | Validate TCP PORT as an integer from 1 to 65535 and report occupied-port/startup errors without stopping another process. Default 8000, bind address, static/API routes, scores and SSE semantics remain unchanged. |
| `start-quiz.bat` | Keep launcher-relative resolution; diagnose missing Node/entry point; print the server's actual ready URL instead of opening port 8000 prematurely; propagate exit status without a trailing pause. |
| `quiz.html` | Add one accessible submission-status paragraph using the existing style. |
| `js/quiz-engine.js` | Check HTTP success and JSON acknowledgement; show pending/accepted/unconfirmed state; ignore old response updates after quiz retry. Grading and payload are unchanged. |
| `leaderboard.html` | Replace the always-Live label with Connecting/Live/Disconnected based on SSE connection events. Ranking, filtering, rendering styles and reconnect interval remain unchanged. |
| `tests/recovery.test.js` (new) | Built-in Node verification of lifecycle, routes, assets, score API, SSE, relocation, volatile restart, startup failures and submission states; no test dependencies. |
| `README.md` | Replace static-only advice with the verified development runbook, URLs, shutdown, compatibility, source-acquisition and volatile-storage limitations. |
| `RECOVERY_IMPLEMENTATION_LOG.md` (new) | Record the pre-change baseline, corrections, tests, preservation evidence and unresolved gates. |

### Failure-to-Fix Evidence

- Before: `npm ci` exited 1 because the lockfile was absent. After: `npm ci`
  exited 0 in the source directory and a new temporary directory containing
  spaces; no third-party dependencies were installed.
- Before: browser interception returning HTTP 405 showed only the calculated
  result, with no submission-status element. After: HTTP 400/405, failed Fetch,
  HTML fallback and missing acknowledgement report an unconfirmed submission.
  Only a successful API acknowledgement reports a recorded score.
- Before: an SSE HTTP 404 still displayed Live. After: the browser displayed
  Disconnected, then Live following reconnection. Actual server shutdown also
  displayed Disconnected.
- Before: the new invalid-port check timed out because `PORT=0` left a server
  running on an unknown ephemeral port while advertising 0. Test teardown
  removed that owned child. After: 0, -1, 65536 and nonnumeric values exit 1
  with a clear error. An occupied test port returns exit 1 without stopping
  the listener owned by the test fixture.
- No dependency, static-path, API-path or missing-runtime-directory defect was
  reproduced; those implementations were not refactored.

### Executed Commands

From `D:\github\optix-training-quiz`:

```powershell
node --version
npm --version
npm ci
npm start
```

Startup was exercised with `PORT=18182`; default port 8000 and another alternate
port 18184 were also exercised through the batch launcher in a relocated
directory. A new shell without PORT uses 8000. The installation command and
the verification command below passed both locally and in a fresh source copy:

```powershell
npm test
```

The lockfile was generated using:
`npm install --package-lock-only --ignore-scripts --no-audit --no-fund`.
This is recorded provenance, not an additional user startup requirement.

### Final Verification Results

| Verification | Result |
| --- | --- |
| Automated suite | 10 tests passed, 0 failed, 0 skipped; repeated successfully after logical changes and from a clean relocated source copy. |
| Dedicated test port | 18180; startup guard rejects 8000, invalid ports and the configured application PORT before running tests. |
| GET scores / score submission | Empty initial array; deterministic `Recovery verification`, Day 1, 8/10 accepted with HTTP 201, 80%, server timestamp; exact entry read back. |
| SSE | Initial empty state and exact `new-score` payload received on an existing connection. |
| Routes/assets | Index, all four configured day URLs and JSON banks, leaderboard, engine, stylesheet and actual logo loaded; missing file returned 404. |
| Shutdown / restart | Loopback shutdown returned 200 and child exit 0; port freed; relocated restart returned an empty score array as intentionally designed. |
| Submission unit checks | Pending, accepted, HTTP rejection, static-only 405, network failure, HTML fallback, missing acknowledgement and stale retry response behavior passed against the real engine with a minimal DOM fixture. |
| Browser daily workflow | Days 1-4 scored 10/10, 20/20, 20/20 and 20/20; unanswered bonus excluded; review counts 11/21/21/21; retry cleared selections. |
| Separate live leaderboard | Four attempts appeared without page reload; tie ordering followed submission order; Day 1 filtered to one attempt while global attempt count remained four. |
| Browser connection failure | SSE 404 showed Disconnected and recovered to Live; stopped-server state also showed Disconnected. |
| Browser shutdown | Actual index Stop Server action returned the stopped message; npm foreground process exited. |
| Portable batch startup | Passed from an unrelated working directory, with source path containing spaces, on ports 8000 and 18184; shutdown exited 0 and both ports were freed. |
| Diagnostics | No editor errors in edited JavaScript, HTML, package files, README, test or launcher. |
| Runbook checks | Required commands, day URLs, compatibility and storage caveats present; manifest/lock identity consistent. |
| Source preservation | All 41 workbook files, all four banks and all other untargeted original quiz files are byte-identical to pre-change SHA-256 records. |
| Final cleanup | No listeners on 8000, 18180, 18182 or 18184; no recovery Node child process remained. The browser's disconnected page was navigated away to stop reconnect attempts. |

The first runbook-check command hit PowerShell's inability to deserialize the
lockfile's empty root-package key as a normal object; rerunning with
`ConvertFrom-Json -AsHashtable` passed. This was a verification-command issue,
not a package defect. A background browser tab could not pass Playwright's
physical-click visibility check; its day-filter handler was exercised through
DOM click instead. Browser checks are not a real-device/touch certification.

### Question-Bank Preservation

Each final SHA-256 equals its pre-change value. Therefore all questions,
answers, explanations and bonus flags are unchanged, not merely equal in count.

| Bank | Before and after SHA-256 |
| --- | --- |
| `data/day1.json` | `56B61083307CB456807A647716CF5ACEF453923350A3C1FB7D5F86F92A22EC7F` |
| `data/day2.json` | `013918981B22B52CE563CA420CDDBB1745E3D55A1CBA6D3CDDC366728A148B5A` |
| `data/day3.json` | `78DF1070A76BDE7BF59402C0AE0512D640C3CB37C715C7405D792C3CF492947B` |
| `data/day4.json` | `B1FD6F71DCA82834354B666C5EF0D0B589F06E79F4D2316F8E4AF518F3FDFFB3` |

### Git and Diff Review

- Workbook status is exactly the initial status: one pre-existing modified
  module and the same five untracked files. All 41 working files, including
  those local changes and recovery documents, remain byte-identical.
- Quiz status in the parent repository lists 19 untracked files: the original
  15 plus four additions. There is still no independent quiz Git history.
- Ordinary tracked `git diff` is empty for the untracked quiz tree and is not
  evidence of no edits. `git diff --no-index` against the preserved quiz backup
  was used to inspect the actual seven modified originals and four additions.
  The diff is limited to the 11 files listed above; no accidental source edits
  or whitespace-check findings were found.
- No staging, commit, push, branch creation, repository initialization, global
  Git configuration change or workbook/quiz merge was performed.

### Intentionally Deferred / Unverified

- Establish or recover the standalone quiz remote/history and perform a real
  clean-clone rehearsal after the owner approves the source baseline. The
  complete local backup exists, but its temporary directory is not durable
  version control. No workbook publication/versioning work was attempted.
- Validate a supported Node release in Priority 2. Node 25.8.1 passed here but
  is end-of-life; Node 24 compatibility was not tested or declared.
- Real second-device classroom network access, other operating systems and
  physical iPad/Safari interaction were not tested.
- Score durability, stronger authentication/validation, public/static-root
  hardening, API timeouts/offline retry, cumulative ranking, content curation,
  CI, architecture modernization and UI redesign remain outside this change.
- Priorities 2, 3 and 4 were not implemented. The minimal tests were explicitly
  requested as part of this Priority 1 task, not a broader maintainability phase.

Stop state: local recovery verified; all temporary services stopped; no commit
or push. Scores remain intentionally in memory and no persistence was added.