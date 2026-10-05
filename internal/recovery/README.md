# Internal Recovery Records

Historical records of how the FT Optix training solution was recovered from two disconnected folders and merged into this repository. They explain how things came to be. **They are not needed to work on the platform**; contributor documentation is in [docs/](../../docs/README.md).

## Status of These Records

- **Frozen.** Each record describes the situation on its date. The text is unchanged; only link targets were updated when the records moved here.
- **Historical paths.** Paths, file names and line numbers in the text describe the layout at the time (for example flat module files such as `m17-troubleshooting.html`, or the old quiz folder). Line anchors such as `#L219` refer to the files as they were then. The trees in [RESTRUCTURE_SUMMARY.md](RESTRUCTURE_SUMMARY.md) show the earlier `docs/` layout, before these records moved here.
- **Renamed target.** `RESTRUCTURE_SUMMARY.md` was written as `docs/REPOSITORY_STRUCTURE.md`. Where a record still says `REPOSITORY_STRUCTURE.md` in the link text, the link points to `RESTRUCTURE_SUMMARY.md`; the current `docs/REPOSITORY_STRUCTURE.md` is a new, shorter document.
- **Link targets were mapped to today's files** where a counterpart exists (for example `m17-troubleshooting.html` now links to `workbook/modules/m17-troubleshooting.html`). Five links point to material that never lived in this repository (`training.zip`, `training (2).zip`, `Praha_Training_Plan.md`, `Praha_Training_Format.html` and `FactoryTalkOptix_TechnicalTraining.pptx`) and remain unresolved.
- **Versioned but not deployed.** `internal/` is excluded from the GitHub Pages artifact but is as visible as the repository itself. The records mention local paths and account names.
- **Nothing here is deleted.** Retaining them keeps the evidence behind the recovery decisions.

## Records in Reading Order

| Record | Date | What it records |
| --- | --- | --- |
| [AUDIT_REPORT.md](AUDIT_REPORT.md) | 2026-04-29, updated 2026-05-05 | Content audit of the workbook modules before the recovery (pre-renumbering module names) |
| [PROJECT_RECOVERY_REPORT.md](PROJECT_RECOVERY_REPORT.md) | 2026-10-02 | Archaeology: what existed, how it worked, what was broken |
| [RECOVERY_PLAN.md](RECOVERY_PLAN.md) | 2026-10-02 | The four-priority plan; Priority 1 executed, Priorities 2 to 4 proposed |
| [RECOVERY_IMPLEMENTATION_LOG.md](RECOVERY_IMPLEMENTATION_LOG.md) | 2026-10-02 | Priority 1: baseline, changes, results |
| [GIT_RECOVERY_REPORT.md](GIT_RECOVERY_REPORT.md) | 2026-10-05 | Git topology; the quiz never had recoverable history |
| [RESTRUCTURE_SUMMARY.md](RESTRUCTURE_SUMMARY.md) | 2026-10-05 | Merge into one repository: old and new trees, moved files, decisions, verification, line endings |
| [migration/move-plan.csv](migration/move-plan.csv) | 2026-10-05 | Per-file before and after checksums of the restructure |
| [migration/line-ending-normalization.csv](migration/line-ending-normalization.csv) | 2026-10-05 | Per-file result of the line-ending normalization (a snapshot at that time) |
| [migration/line-ending-diff-records.md](migration/line-ending-diff-records.md) | 2026-10-05 | Diff against `HEAD` before and after the normalization |

## Still Useful From Here

[RECOVERY_PLAN.md](RECOVERY_PLAN.md) holds the open Priority 2 to 4 items (supported Node version, durable scores, authentication and security, tests in CI). The [roadmap](../../roadmap/TRAINING_PLATFORM_VISION.md) points to it for the prerequisites of the final exam and analytics features.

## Adding a Record

Create `internal/<topic>/` for a new topic, or add to this folder for recovery-related work. Begin with the date and scope, do not edit it later except to fix links, and add it to this table and to the map in [docs/README.md](../../docs/README.md).
