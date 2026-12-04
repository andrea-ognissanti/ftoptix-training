# Publishing and Content Visibility

## Publication boundary

The Pages workflow uploads **only `workbook`** after the course checks. It contains the participant catalog, 50 chapter pages, shared static assets, 20 legacy migration pages, optional exercises, the component reference and the generated script-free reader.

| Content | Tracked | Included in Pages |
| --- | --- | --- |
| Participant chapters, catalog and public metadata search | Yes | Yes |
| CSV snapshot, authored fragments, sources and coverage under `course` | Yes | No |
| Authored speaker notes and generated `trainer` companion | Yes | No |
| Quiz, question banks and server | Yes | No |
| Build tools, tests, documentation and Wayground spreadsheets | Yes | No |
| Local `ANSWER_KEY.md`, `internal`, credentials and participant results | No | No |
| Generated `workbook\modules\training_onedrive_ipad.html` reader | No | Yes, after its CI build |

**Outside Pages does not mean confidential.** The repository's existing ignore policy describes it as public. Tracked speaker notes, question banks and spreadsheets are therefore readable by repository visitors. Their exclusion from Pages only keeps them out of participant delivery. Never store secrets or confidential trainer material in tracked files without an appropriate repository/access policy.

## Trainer delivery

Open `trainer\index.html` on the trainer display. It follows the same slide IDs and links to participant slides. Its expandable notes support the spoken explanation, questions, misconceptions and version caveats. Do not copy the companion into `workbook`, embed its text in public scripts, or serve the repository root to participants.

The reader builder consumes only participant fragments. It includes all slides, shows each animated scene as its numbered text steps, embeds CSS, and has no scripts or speaker notes. Printing a chapter also exposes every public slide.

The quiz remains a separate Node application. Its question banks contain answers and are sent to participant browsers because grading is client-side; they are not secret merely because they are not in Pages.

## Routes and local use

| Resource | Path relative to the workbook |
| --- | --- |
| Catalog | `index.html` |
| Chapters | `chapters/ch01.html` through `chapters/ch50.html` |
| Exact slide | `chapters/ch42.html#ch42-t20-s02` |
| Preserved module routes | `modules/m00-architecture.html` through `modules/m19-appendix.html` |
| Reader | `modules/training_onedrive_ipad.html` |
| Exercises | `exercises/exercises.html` |
| Component reference | `component-reference/component-reference.html` |

The course works from local files and beneath a GitHub Pages project subpath. The twenty module landing pages preserve their original fragment anchors and point to relevant new chapters, with multiple destinations where the old grouping combined subjects. The older pre-reorganization root-level `/mNN-...` URLs are outside this migration.

## Checks and release blockers

The workflow runs Python contract/generation tests, deterministic-output checks, Node search/routing/scene tests, Chromium browser checks and the workbook boundary/link validator before upload. The browser checks cover:
- local-file use and project-subpath hosting
- the sticky tier menu, collapsible tiers and metadata search
- the prerequisite dialog and all-slide traversal
- scene playback, controlled simulations and reduced motion
- every slide fitting 1280x720 and 1920x1080 without scrollbars
- small-screen navigation, print and no-JavaScript reading

Public output is checked for notes markup, private paths and copied note paragraphs. Fixture tests use a private sentinel to check the HTML, catalog metadata and reader generation. These checks supplement editorial review; they do not prove a source claim or an Optix runtime example.

The existing `verify_workbook.js` also requires `tools\wayground\ANSWER_KEY.md`. It is absent and git-ignored. **That release gate is deliberately still failing.** The owner must reconcile the local private-asset requirement with CI/publication policy; this implementation neither invents an answer key nor silently bypasses the check. A normal public checkout cannot obtain that private file automatically.

Technical material is original, grounded in official documentation and clearly qualified historical examples. No PDF imagery or bulk extracted slides are redistributed. Source-review status lives in `course\sources.json`; target-specific Optix execution remains unverified. Public examples and browser simulations are not commissioning instructions for live equipment.

From the repository root:

```powershell
python .\tools\workbook\build_course.py --check
python .\tools\workbook\build_onedrive_reader.py
node .\tools\workbook\verify_workbook.js
```

Do not report the final command as passing while the missing-answer-key failure remains. No repository push or publication is implied by building or checking the local course.
