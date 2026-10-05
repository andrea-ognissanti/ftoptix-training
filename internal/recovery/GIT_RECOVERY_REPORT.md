# Git Recovery Report: optix-training-quiz

Date: 2026-10-05. Scope: diagnosis only. No repository was initialized, staged, committed, pushed, reset, cleaned, or deleted, no remote was changed, and no application source was modified. All Git commands were read-only; network access was read-only (`ls-remote`, `gh` listing/search, public web pages).

## 1. Summary

- The quiz has **no recoverable Git history**. It was never committed anywhere that was found, locally or on GitHub.
- `D:\.git` is a **valid but empty, Visual Studio-created drive-root repository**: no commits, no refs, no remotes, one staged file (`.gitignore`). It never tracked the quiz and never tracked the workbook.
- The workbook is a separate repository (`andrea-ognissanti/ftoptix-training`) that contains only the workbook and has never contained the quiz.
- Recommended option: **C. Create a new independent repository from the recovered files** (sections 8 and 11). Options A, B and D are not supported by the evidence.

## 2. Verified Facts

### 2.1 Git roots found

| Root | Kind | Branch | Commits | Remote |
| --- | --- | --- | --- | --- |
| `D:\.git` (`core.worktree=D:/`) | Valid, empty; bare=false | `main` (unborn) | 0 | none |
| `D:\FTOptix\docs\training\.git` | Valid | `main` tracking `origin/main` | 9 | `https://github.com/andrea-ognissanti/ftoptix-training.git` |
| `D:\github\optix-training-quiz` | **No `.git`** | n/a | n/a | n/a |
| `D:\github\.git`, `D:\FTOptix\.git`, `D:\FTOptix\docs\.git` | Absent | n/a | n/a | n/a |

- Git discovery from the quiz folder resolves upward to `D:\.git` and fails with `unsafe repository ('D:/' is owned by someone else)`. `D:\` is owned by `BUILTIN\Administrators`; the user's global config has only `safe.directory=D:/FTOptix/docs/training`.
- No `.git` file (gitdir pointer), `.gitmodules`, alternates, linked worktree or submodule exists for either relevant repository. `git worktree list` shows one worktree per repository; `git submodule status` is empty.
- Depth-limited search of `D:\` found 15 `.git` directories in total: the two above plus 13 unrelated project or third-party repositories (for example `D:\github\agents-collection`, `D:\github\common-design-system`, `D:\myProjects\Vista`). `D:\myProjects\RAPortfolioAcademy` has a `.git` with 0 commits. None contains a quiz path (`quiz-engine.js`, `leaderboard.html`, `start-quiz.bat`) in any history.

### 2.2 D:\.git

- `HEAD` is `ref: refs/heads/main`; `refs/` is empty; `rev-list --all` count is 0; no reflog, stash, tags, hooks (non-sample) or alternates.
- `config` is 146 bytes with no remote. `ms-persist.xml` (Visual Studio "pending commit" state) is present, which indicates it was created by Visual Studio.
- Object store: 13 loose objects, **all blobs, no commits or trees**, all dated 2026-03-06 11:54. Every blob is an incremental version of the Visual Studio-generated `D:\.gitignore`.
- The index has one entry, `.gitignore`, whose blob (`231a71a5...`) equals the live `D:\.gitignore`. `git fsck` lists the other 12 blobs as dangling.
- `D:\.gitignore` ignores `/docs`, `/Downloads`, `/FTOptix`, `/Pictures`, `/Studio5000`, `/TEMP` and similar. It contains **no rule for `github` or the quiz**, and no historical version ever did.
- Quiz files are not in the index and are not ignored by these rules. The drive-level status shows them only as part of `?? github/`.

### 2.3 Workbook repository (`D:\FTOptix\docs\training`)

- 9 commits, 2026-05-16 to 2026-06-19, author Andrea Ognissanti: `1c37503` Initial FT Optix training package; `90b3243` GitHub Pages workflow; `7877054` card-grid layout; `df80962` module renumbering; `8e5c136` post-training exercises; `2171c4f` indexing refactor warnings; `9a132e0` index and module 00; `381794b` m00 content; `7957d7b` RAU CPT lessons 9-18 (HEAD).
- Local `main` and `origin/main` are both `7957d7b`; `git ls-remote origin` returns the same hash as the only head. No tags, stashes or submodules.
- No path matching a quiz application file exists in any commit. The only quiz-related tracked paths are the separate Wayground assets under `quizzes/` (`ANSWER_KEY.md`, four `.xlsx`, `generate_quizzes.py`). `quiz-app/` is not tracked (it contains two empty directories, which Git cannot track).
- Pickaxe searches over all history found the quiz only as external references: `start-training.bat` (initial commit) contains `cd /d "D:\github\optix-training-quiz"`, `start "" http://localhost:8000` and `node server.js`; `index.html` contains `file:///D:/github/optix-training-quiz/start-quiz.bat`. `quiz-engine`, `/api/scores` and `EventSource` appear in no commit. `leaderboard` appears only in `index.html` card text (`1c37503`) and in a commit that changed its count (`9a132e0`, not examined further).

### 2.4 GitHub

- Authenticated `gh` account `andrea-ognissanti` (scopes include `repo`, `read:org`) lists nine repositories: `ftoptix-training` (public), `training_prague` (public, C# Optix project only), and private `SherlockOptix`, `ILC_V01_ghost_variables`, `ILC_V01_2_OPC_minimal`, `andogn`, `common-design-system`, `SharlockOptix`, `Vista`. **None is a quiz repository.**
- `https://github.com/andrea-ognissanti/optix-training-quiz` is "not found" both unauthenticated and via authenticated `ls-remote`.
- Organizations `ASEM-S-R-L` and `ASEM-ApplicationSoftwareEngineers`: no repository named like `quiz`, and code searches for the quiz title and filenames return nothing. `ASEM-S-R-L` has unrelated private `Training_*` Optix repositories.
- The public `ftoptix-training` page lists only workbook files and `quizzes/`.

### 2.5 Other local copies

- No other copy of `quiz-engine.js`, `leaderboard.html` or `start-quiz.bat` exists on `D:\` outside the recovered folder. No quiz archive exists on `D:\`. The two workbook ZIPs and `quiz-game-start.zip` (2023, unrelated) were name-matched only; their contents were not opened in this task, and the earlier recovery report states the workbook ZIPs contain no quiz server or banks. The OneDrive Documents folder contains no matching files.

### 2.6 Current quiz folder

- 19 files plus this report. File timestamps: original assets 2026-03-30 to 2026-05-15; ten recovery-modified/added files share the mtime 2026-10-02 11:59:16. That clustered mtime is unexplained. The line-level diff against the pre-change backup is still exactly 11 files, +710/-77, as recorded at the end of Priority 1, and the question banks, `css/quiz.css`, `index.html`, `build_quizzes.py` and the logo remain byte-identical to the baseline. Byte-level equality of the ten files with their end-of-Priority-1 state was not re-verified beyond that diff statistic.
- Line endings are CRLF throughout the edited files (every LF is preceded by CR).

### 2.7 Side effect disclosure

`D:\.git\index` has mtime 2026-10-02 10:40:34 because the Priority 1 session ran `git status` against it, and `git status` refreshes index stat data. The index content is one entry whose blob timestamp (2026-03-06) predates that session, so no staging occurred. This task ran every command with `--no-optional-locks`.

## 3. Evidence Behind Each Question

| # | Question | Answer | Evidence |
| --- | --- | --- | --- |
| 1 | Repositories | `D:\.git` (empty) and the workbook repository; 13 unrelated others | 2.1 |
| 2 | Working-tree roots | `D:/` (via `core.worktree`) and `D:/FTOptix/docs/training` | `rev-parse`, config |
| 3 | Remotes | None for `D:\.git`; `origin` for workbook | `remote -v`, config |
| 4 | Branches | Unborn `main`; `main` = `origin/main` = `7957d7b` | `branch -vv` |
| 5 | Is `D:\.git` valid | Yes, but empty | `fsck`, `rev-parse` |
| 6 | Commits involving the quiz in `D:\.git` | None; it has zero commits | `rev-list --all` = 0 |
| 7 | Quiz previously tracked there | No: 13 objects are all `.gitignore` blobs | `cat-file --batch-all-objects` |
| 8 | Workbook and quiz in the same repository | No evidence ever | 2.2, 2.3 |
| 9 | Pointer files to external gitdir/worktree | None | file search, no `.git` files |
| 10 | Nested repositories or submodules | None involving the quiz or workbook | `submodule status`, no `.gitmodules` |

## 4. Conclusions

1. **Quiz history was not recovered because none exists** in any inspected local repository, object store, remote or archive. The only trace of its existence is the workbook's hardcoded external path and launcher references.
2. **`D:\.git` was created intentionally by Visual Studio, but accidentally in effect.** It is a default drive-root repository (March 2026) used only to author `D:\.gitignore`, never committed, and not related to the quiz. It was not meant to version the quiz.
3. **The two projects were never one repository.** The workbook's first commit already launched the quiz from a separate sibling folder, and `ftoptix-training` has never contained quiz application files. This is evidence of separate location and tracking from the start. It is not documentation of intent to keep separate repositories; that remains an owner decision.
4. **The quiz was never pushed**, at least to any repository owned by the authenticated account or its two organizations. A repository under another account cannot be excluded.
5. **The earlier "no independent Git metadata" finding is confirmed**, and the parent-index observation is explained: the drive-root repository sees the quiz only as an untracked directory.

## 5. Risk Assessment

| Risk | Severity | Reason |
| --- | --- | --- |
| Only one copy of the quiz exists (no remote, no history) | **High** | A disk loss or accidental overwrite loses the application; the only backup is the temporary `C:\Users\AOGNIS~1\AppData\Local\Temp\optix-priority1-20261002-104032` copy. |
| Git commands run in the quiz folder resolve to `D:\.git` | Medium | `add`/`commit` there would stage into the drive-root repository. Currently masked by the unsafe-repository refusal. Do not add `safe.directory=D:/` globally. |
| Drive-root `git clean` or `add -A` from `D:\` | Medium | The same masking applies; any other folder lacking its own `.git` is exposed. |
| Dangling/staged state in `D:\.git` surprises Visual Studio | Low | Visual Studio may show a "pending commit" for `.gitignore`. |
| Wrongly assuming the workbook remote contains the quiz | Medium | A fresh clone of `ftoptix-training` yields a workbook that launches a non-existent folder. |
| Publishing the quiz publicly | Medium | `data/*.json` contains answer keys and the static root serves source files. Visibility needs an owner decision. |

## 6. Option Assessment

| Option | Assessment |
| --- | --- |
| A. Extract history from `D:\.git` | **Not possible**: no commits or quiz objects exist. |
| B. Reconnect to an existing remote | **Not possible**: no quiz remote was found; `ftoptix-training` is workbook-only. |
| C. New independent repository, files preserved | **Possible and low risk.** Additive: it creates a `.git` in the quiz folder and leaves `D:\.git` untouched. |
| D. Monorepo with the workbook | Not supported: no history shows they were one project, and the Pages workflow publishes the whole workbook checkout. Possible only as a deliberate design change later (Recovery Plan P1-02). |

## 7. Recommended Target Structure

Two independent repositories, matching the working layout and the workbook's launcher paths:

```text
D:\FTOptix\docs\training\        -> andrea-ognissanti/ftoptix-training   (existing, workbook only)
D:\github\optix-training-quiz\   -> andrea-ognissanti/optix-training-quiz (new)
D:\.git                          -> unchanged for now (decision deferred, section 10)
```

Proposed new repository: owner `andrea-ognissanti`, name `optix-training-quiz`, **private** by default (answer keys in static files), default branch `main`. Name, owner and visibility are owner decisions.

## 8. Exact Safe Recovery Procedure (proposed, NOT executed)

Each step needs owner approval. Stop at any failed check.

1. **Freeze and back up.** Copy the quiz folder and `D:\.git` to a dated directory outside `D:\github` and `D:\.git` (for example under `D:\TEMP` or OneDrive). Record SHA-256 of every file. Re-compare with the Priority 1 checksums (banks unchanged).
2. **Decide** repository name, owner, visibility, and whether to keep `RECOVERY_IMPLEMENTATION_LOG.md` and this report in the repository.
3. **Preserve provenance (recommended variant).** The pre-change files exist as the Priority 1 backup copy (`...\optix-priority1-20261002-104032\quiz`, 15 files, no `.git`). In a temporary copy of that backup run `git init -b main`, add all 15 files, and commit as "Recovered quiz source as found". Then copy only that copy's `.git` directory into `D:\github\optix-training-quiz`. The recovery edits then appear as ordinary working-tree changes and become the second commit "Priority 1 recovery: lockfile, tests, startup, status UI". A simpler single-baseline-commit alternative loses the before/after history and is acceptable if the owner prefers it.
4. **Verify scope before committing.** Run `git status` inside the quiz folder; `git rev-parse --show-toplevel` must print `D:/github/optix-training-quiz`. The tracked set must be exactly the 15 original paths plus `.gitignore`, `package-lock.json`, `tests/recovery.test.js`, `RECOVERY_IMPLEMENTATION_LOG.md` and `GIT_RECOVERY_REPORT.md`. `node_modules` must not appear. Check line-ending warnings (files are CRLF) and decide on `.gitattributes` or `core.autocrlf` before the first commit; do not let Git rewrite the question banks. Confirm the four bank hashes still match.
5. **Create the empty remote** (owner confirms), for example `gh repo create andrea-ognissanti/optix-training-quiz --private` without `--push`, then `git remote add origin https://github.com/andrea-ognissanti/optix-training-quiz.git`.
6. **Push** `main` (owner confirms), then set upstream.
7. **Prove the unresolved clean-clone gate:** clone to a new empty temp directory, run `npm ci` and `npm test`, expect 10 passing tests, and confirm no listener remains. Compare the bank hashes in the clone with the baseline.
8. **Record** the outcome in `RECOVERY_IMPLEMENTATION_LOG.md` and update the README's "Source Acquisition Status" section with the real clone command. Do not touch the workbook repository in this step.

## 9. Rollback Procedure (proposed)

- Before step 5 (nothing published): the only addition is `D:\github\optix-training-quiz\.git`. Rolling back means removing that directory, which restores the current state exactly (`D:\.git` and all files untouched). Deletion must be performed or approved by the owner. If any file changed unexpectedly, restore it from the step 1 backup using the recorded hashes.
- After step 5/6: delete the new GitHub repository (owner action, for example `gh repo delete`) and remove the `.git` directory as above. Nothing in the workbook repository or `D:\.git` is modified by this plan, so no rollback is needed there.
- Never use `git reset --hard`, `git clean` or `git checkout .` in the quiz folder as a rollback; the backup copy is the restore source.

## 10. Unresolved Questions

1. Does the owner want a separate `optix-training-quiz` repository, and what name, owner and visibility?
2. Was the quiz ever pushed to a repository outside the two checked organizations or under a different account (for example a personal or event-specific account)? The authenticated GitHub account cannot see those.
3. Should the answer-bearing question banks be public? The workbook already publishes `quizzes/ANSWER_KEY.md`.
4. Should `RECOVERY_IMPLEMENTATION_LOG.md` and the report be committed or kept local?
5. Should line endings be normalized (CRLF now)? A normalization commit would change every file's bytes.
6. What should happen to `D:\.git`? Options for a later, separate decision: leave it, rename it (not delete) so folders without their own repository stop resolving to it, or commit to using it. Not part of this recovery.
7. The workbook still hardcodes `D:\github\optix-training-quiz` in `start-training.bat` and `index.html` (committed in `1c37503`). Updating those is a workbook change outside this task (recovery-plan item P1-03).
8. Why were ten recovery files re-stamped at 2026-10-02 11:59:16? Contents match the recorded diff statistic, but the cause is unknown.
9. A repository under a non-searched account, or a deleted GitHub repository, cannot be ruled out; GitHub code search is index-based and can lag.

## 11. Recommendation

**Option C: create a new independent repository, preserving the recovered files exactly.** Use the two-commit procedure in section 8 so the pre-recovery quiz and the Priority 1 changes stay distinguishable, make the remote private by default, and finish with a real clone, `npm ci` and `npm test` rehearsal. It is additive, reversible, and leaves `D:\.git`, the workbook repository and all question banks untouched.

Nothing has been executed.
