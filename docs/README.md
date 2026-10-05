# Documentation Map

Where every document in the repository lives, who it is for, and how to keep the structure sustainable. Start here when looking for documentation.

## 1. Classification

Every document falls into one of four classes. The class decides the folder.

| Class | Purpose | Folder | Kept current? |
| --- | --- | --- | :---: |
| 1. Project documentation | How to use, run and contribute to a part of the platform | `README.md` at the root and beside each component | Yes |
| 2. Architectural documentation | How the repository and the publishing model are designed | `docs/` | Yes |
| 3. Roadmap and vision | Where the platform is going | `roadmap/` | Yes |
| 4. Internal historical records | What happened during recovery and migration, kept as evidence | `internal/recovery/` | **No: frozen** |

Only classes 1 to 3 are written for a future contributor. Class 4 is background and is not needed to work on the platform.

## 2. All Documents

### 1. Project documentation

| Document | Audience | Purpose |
| --- | --- | --- |
| [README.md](../README.md) | Everyone | Platform overview, layout, how to open the workbook, run the quiz and use the tools |
| [CONTRIBUTING.md](../CONTRIBUTING.md) | Trainers, developers, reviewers | Typical contributions, pre-pull-request checklist, documentation placement |
| [quiz/README.md](../quiz/README.md) | Quiz maintainers, trainers | Install, start and shut down the quiz; URLs; troubleshooting; limits such as in-memory scores |
| [tools/wayground/README.md](../tools/wayground/README.md) | Maintainers, trainers | Marks the Wayground folder as **trainer-only** |
| [docs/README.md](README.md) | Everyone | This map |

### 2. Architectural documentation

| Document | Audience | Purpose |
| --- | --- | --- |
| [ARCHITECTURE.md](ARCHITECTURE.md) | Trainers, developers, contributors | Purpose, component architecture, responsibilities, data flow, constraints |
| [QUESTION_BANK_FORMAT.md](QUESTION_BANK_FORMAT.md) | Trainers, developers | Specification of the quiz question banks: fields, answers, scoring, adding questions and days, validation |
| [REPOSITORY_STRUCTURE.md](REPOSITORY_STRUCTURE.md) | Contributors | Folder layout, responsibilities, where new files belong, conventions, checks |
| [PUBLISHING_AND_CONTENT_VISIBILITY.md](PUBLISHING_AND_CONTENT_VISIBILITY.md) | Contributors, maintainers | What is versioned, deployed and trainer-only; the GitHub Pages artifact boundary; canonical URLs and legacy redirects |

### 3. Roadmap and vision

| Document | Audience | Purpose |
| --- | --- | --- |
| [TRAINING_PLATFORM_VISION.md](../roadmap/TRAINING_PLATFORM_VISION.md) | Maintainers, stakeholders | Platform vision, quiz evolution phases, bonus questions, analytics, final exam, version-control policy |

### 4. Internal historical records

All in [internal/recovery/](../internal/recovery/README.md), which indexes them. They are frozen: only their link targets were updated when they moved.

| Document | Date | What it records |
| --- | --- | --- |
| [PROJECT_RECOVERY_REPORT.md](../internal/recovery/PROJECT_RECOVERY_REPORT.md) | 2026-10-02 | Archaeology of the original workbook and quiz: inventory, architecture as found, runbook, findings |
| [RECOVERY_PLAN.md](../internal/recovery/RECOVERY_PLAN.md) | 2026-10-02 | Four-priority recovery plan. Priority 1 was executed; Priorities 2 to 4 remain a source of future work |
| [RECOVERY_IMPLEMENTATION_LOG.md](../internal/recovery/RECOVERY_IMPLEMENTATION_LOG.md) | 2026-10-02 | Priority 1 execution: baseline, changes, test results |
| [GIT_RECOVERY_REPORT.md](../internal/recovery/GIT_RECOVERY_REPORT.md) | 2026-10-05 | Git topology investigation; why the quiz has no recoverable history |
| [RESTRUCTURE_SUMMARY.md](../internal/recovery/RESTRUCTURE_SUMMARY.md) | 2026-10-05 | Move to the single repository: trees, moved files, decisions, verification, line-ending normalization |
| [AUDIT_REPORT.md](../internal/recovery/AUDIT_REPORT.md) | 2026-04-29, updated 2026-05-05 | Content audit of the workbook modules, from before the recovery. Uses pre-renumbering module names |
| [migration/move-plan.csv](../internal/recovery/migration/move-plan.csv) | 2026-10-05 | Per-file before and after checksums of the restructure |
| [migration/line-ending-normalization.csv](../internal/recovery/migration/line-ending-normalization.csv) | 2026-10-05 | Per-file result of the line-ending normalization |
| [migration/line-ending-diff-records.md](../internal/recovery/migration/line-ending-diff-records.md) | 2026-10-05 | Diff against `HEAD` before and after the normalization |

### Content that is not documentation

[tools/wayground/ANSWER_KEY.md](../tools/wayground/ANSWER_KEY.md) is the instructor answer key: trainer-only content, versioned but never published (see [PUBLISHING_AND_CONTENT_VISIBILITY.md](PUBLISHING_AND_CONTENT_VISIBILITY.md)). The workbook pages are training content, not project documentation.

## 3. Where to Start

| You are | Read |
| --- | --- |
| A new contributor | [README.md](../README.md), then [CONTRIBUTING.md](../CONTRIBUTING.md), [ARCHITECTURE.md](ARCHITECTURE.md) and [REPOSITORY_STRUCTURE.md](REPOSITORY_STRUCTURE.md) |
| Running a training event | [quiz/README.md](../quiz/README.md) |
| Editing quiz questions | [QUESTION_BANK_FORMAT.md](QUESTION_BANK_FORMAT.md) |
| Deciding what may be published | [PUBLISHING_AND_CONTENT_VISIBILITY.md](PUBLISHING_AND_CONTENT_VISIBILITY.md) |
| Planning new features | [TRAINING_PLATFORM_VISION.md](../roadmap/TRAINING_PLATFORM_VISION.md) |
| Asking why something is the way it is | [internal/recovery/](../internal/recovery/README.md) |

## 4. Keeping the Structure Sustainable

- **Place a new document by class.** How-to for a component: a `README.md` in that component. Design of the repository or publishing, and format specifications: `docs/`. Plans: `roadmap/`. A one-off investigation or migration: `internal/<topic>/`.
- **Keep `docs/` small.** A document that only describes something that already happened belongs in `internal/`, not `docs/`.
- **Date and status.** Start every record with its date and scope. Do not edit a record afterwards except to fix link targets.
- **Link relatively** and re-run the link check after moving documents. Do not link to drive letters or absolute paths.
- **Do not leave stale statements in live documents.** If a fact depends on a decision still open, say so (see the remaining decisions in [PUBLISHING_AND_CONTENT_VISIBILITY.md](PUBLISHING_AND_CONTENT_VISIBILITY.md)).
- **Internal is a convention, not access control.** `internal/` is versioned and not deployed, but it is as visible as the repository itself.

## 5. Known Gaps

- **Question-bank authoring is manual.** No tool validates a bank; [QUESTION_BANK_FORMAT.md](QUESTION_BANK_FORMAT.md) gives an ad hoc check. A new training day needs code changes, not only a new file.
- **No review or branching rules are defined yet** beyond the checklist in [CONTRIBUTING.md](../CONTRIBUTING.md); they are decided when the repository is created in the ASEM organization.
- **No automated checks run on pull requests.** The tests and `verify_workbook.js` are run by hand.
- Open follow-ups from [RECOVERY_PLAN.md](../internal/recovery/RECOVERY_PLAN.md) (supported Node version, durable scores, authentication, tests in CI) are recorded there, not tracked anywhere else yet.

## 6. Relocations in This Reorganization

| Former location | Current location |
| --- | --- |
| `docs/PROJECT_RECOVERY_REPORT.md` | `internal/recovery/PROJECT_RECOVERY_REPORT.md` |
| `docs/RECOVERY_PLAN.md` | `internal/recovery/RECOVERY_PLAN.md` |
| `docs/RECOVERY_IMPLEMENTATION_LOG.md` | `internal/recovery/RECOVERY_IMPLEMENTATION_LOG.md` |
| `docs/GIT_RECOVERY_REPORT.md` | `internal/recovery/GIT_RECOVERY_REPORT.md` |
| `docs/AUDIT_REPORT.md` | `internal/recovery/AUDIT_REPORT.md` |
| `docs/REPOSITORY_STRUCTURE.md` (full migration summary) | `internal/recovery/RESTRUCTURE_SUMMARY.md`; `docs/REPOSITORY_STRUCTURE.md` is now a short current-state reference |
| `docs/migration/*` | `internal/recovery/migration/*` |

The migration records keep the paths they were written with, so rows in `move-plan.csv` and `line-ending-normalization.csv` that name `docs/...` documents refer to the locations above.
