# Line-Ending Diff Records

Recorded around the line-ending normalization (see [REPOSITORY_STRUCTURE.md](../RESTRUCTURE_SUMMARY.md), section 9). Both records compare the working tree with `HEAD` through a throwaway Git index with its own object directory, so the repository's real index and object store were not touched. Nothing here was staged or committed. These records exclude the migration records themselves, which were written afterwards.

Per-file checksums, byte counts and classification are in [line-ending-normalization.csv](line-ending-normalization.csv).

## Before normalization (no .gitattributes; core.autocrlf=true from the Git for Windows system config)

```text
# Diff vs HEAD BEFORE line-ending normalization (no .gitattributes yet)
# Throwaway index (HEAD + all working-tree changes, with .gitattributes/autocrlf applied); repository index untouched.

## Summary
 87 files changed, 5986 insertions(+), 101 deletions(-)

## Status counts
A: 51
M: 1
R: 35

## Name-status (renames with similarity)
A	.gitignore
A	docs/GIT_RECOVERY_REPORT.md
A	docs/migration/move-plan.csv
A	docs/PROJECT_RECOVERY_REPORT.md
A	docs/RECOVERY_IMPLEMENTATION_LOG.md
A	docs/RECOVERY_PLAN.md
A	docs/REPOSITORY_STRUCTURE.md
A	quiz/package-lock.json
A	quiz/package.json
A	quiz/question-banks/day1.json
A	quiz/question-banks/day2.json
A	quiz/question-banks/day3.json
A	quiz/question-banks/day4.json
A	quiz/README.md
A	quiz/runtime/css/quiz.css
A	quiz/runtime/index.html
A	quiz/runtime/js/quiz-engine.js
A	quiz/runtime/leaderboard.html
A	quiz/runtime/quiz.html
A	quiz/server/server.js
A	quiz/start-quiz.bat
A	quiz/tests/recovery.test.js
A	README.md
A	roadmap/TRAINING_PLATFORM_VISION.md
A	tools/quiz/build_quizzes.py
A	tools/wayground/README.md
A	tools/workbook/_build_component_data.ps1
A	tools/workbook/verify_workbook.js
A	workbook/assets/logo_FTOptix_white.svg
A	workbook/component-reference/component-data.js
A	workbook/component-reference/component-reference.html
A	workbook/m00-architecture.html
A	workbook/m01-ide.html
A	workbook/m02-comm-drivers.html
A	workbook/m03-ui.html
A	workbook/m04-dynamic-links.html
A	workbook/m05-oop.html
A	workbook/m06-events.html
A	workbook/m07-data.html
A	workbook/m08-alarms-recipes.html
A	workbook/m09-users.html
A	workbook/m10-deployment.html
A	workbook/m11-localization.html
A	workbook/m12-reports.html
A	workbook/m13-version-control.html
A	workbook/m14-opcua.html
A	workbook/m15-netlogic.html
A	workbook/m16-advanced.html
A	workbook/m17-troubleshooting.html
A	workbook/m18-performance.html
A	workbook/m19-appendix.html
M	.github/workflows/pages.yml
R055	start-training.bat	tools/start-training.bat
R082	m17-troubleshooting.html	workbook/modules/m17-troubleshooting.html
R089	index.html	workbook/index.html
R092	build_onedrive_reader.py	tools/workbook/build_onedrive_reader.py
R096	m11-localization.html	workbook/modules/m11-localization.html
R097	m02-comm-drivers.html	workbook/modules/m02-comm-drivers.html
R097	m10-deployment.html	workbook/modules/m10-deployment.html
R097	m12-reports.html	workbook/modules/m12-reports.html
R097	m13-version-control.html	workbook/modules/m13-version-control.html
R097	m19-appendix.html	workbook/modules/m19-appendix.html
R098	exercises.html	workbook/exercises/exercises.html
R098	m00-architecture.html	workbook/modules/m00-architecture.html
R098	m01-ide.html	workbook/modules/m01-ide.html
R098	m03-ui.html	workbook/modules/m03-ui.html
R098	m04-dynamic-links.html	workbook/modules/m04-dynamic-links.html
R098	m05-oop.html	workbook/modules/m05-oop.html
R098	m06-events.html	workbook/modules/m06-events.html
R098	m07-data.html	workbook/modules/m07-data.html
R098	m08-alarms-recipes.html	workbook/modules/m08-alarms-recipes.html
R098	m09-users.html	workbook/modules/m09-users.html
R098	m14-opcua.html	workbook/modules/m14-opcua.html
R098	m15-netlogic.html	workbook/modules/m15-netlogic.html
R098	m18-performance.html	workbook/modules/m18-performance.html
R099	m16-advanced.html	workbook/modules/m16-advanced.html
R100	AUDIT_REPORT.md	docs/AUDIT_REPORT.md
R100	logo_FTOptix_white.svg	quiz/runtime/img/logo_FTOptix_white.svg
R100	quizzes/ANSWER_KEY.md	tools/wayground/ANSWER_KEY.md
R100	quizzes/day1_basics.xlsx	tools/wayground/day1_basics.xlsx
R100	quizzes/day2.xlsx	tools/wayground/day2.xlsx
R100	quizzes/day3.xlsx	tools/wayground/day3.xlsx
R100	quizzes/day4.xlsx	tools/wayground/day4.xlsx
R100	quizzes/generate_quizzes.py	tools/wayground/generate_quizzes.py
R100	report.css	workbook/assets/report.css
R100	style.css	workbook/assets/style.css
R100	training.css	workbook/assets/training.css

## git diff --cached --check: 15 finding(s)

## Line-ending conversion warnings emitted by git add: 20
```

## After normalization (.gitattributes in effect)

```text
# Diff vs HEAD AFTER line-ending normalization (.gitattributes in effect)
# Throwaway index (HEAD + all working-tree changes, with .gitattributes/autocrlf applied); repository index untouched.

## Summary
 88 files changed, 6012 insertions(+), 101 deletions(-)

## Status counts
A: 52
M: 1
R: 35

## Name-status (renames with similarity)
A	.gitattributes
A	.gitignore
A	docs/GIT_RECOVERY_REPORT.md
A	docs/migration/move-plan.csv
A	docs/PROJECT_RECOVERY_REPORT.md
A	docs/RECOVERY_IMPLEMENTATION_LOG.md
A	docs/RECOVERY_PLAN.md
A	docs/REPOSITORY_STRUCTURE.md
A	quiz/package-lock.json
A	quiz/package.json
A	quiz/question-banks/day1.json
A	quiz/question-banks/day2.json
A	quiz/question-banks/day3.json
A	quiz/question-banks/day4.json
A	quiz/README.md
A	quiz/runtime/css/quiz.css
A	quiz/runtime/index.html
A	quiz/runtime/js/quiz-engine.js
A	quiz/runtime/leaderboard.html
A	quiz/runtime/quiz.html
A	quiz/server/server.js
A	quiz/start-quiz.bat
A	quiz/tests/recovery.test.js
A	README.md
A	roadmap/TRAINING_PLATFORM_VISION.md
A	tools/quiz/build_quizzes.py
A	tools/wayground/README.md
A	tools/workbook/_build_component_data.ps1
A	tools/workbook/verify_workbook.js
A	workbook/assets/logo_FTOptix_white.svg
A	workbook/component-reference/component-data.js
A	workbook/component-reference/component-reference.html
A	workbook/m00-architecture.html
A	workbook/m01-ide.html
A	workbook/m02-comm-drivers.html
A	workbook/m03-ui.html
A	workbook/m04-dynamic-links.html
A	workbook/m05-oop.html
A	workbook/m06-events.html
A	workbook/m07-data.html
A	workbook/m08-alarms-recipes.html
A	workbook/m09-users.html
A	workbook/m10-deployment.html
A	workbook/m11-localization.html
A	workbook/m12-reports.html
A	workbook/m13-version-control.html
A	workbook/m14-opcua.html
A	workbook/m15-netlogic.html
A	workbook/m16-advanced.html
A	workbook/m17-troubleshooting.html
A	workbook/m18-performance.html
A	workbook/m19-appendix.html
M	.github/workflows/pages.yml
R055	start-training.bat	tools/start-training.bat
R082	m17-troubleshooting.html	workbook/modules/m17-troubleshooting.html
R089	index.html	workbook/index.html
R092	build_onedrive_reader.py	tools/workbook/build_onedrive_reader.py
R096	m11-localization.html	workbook/modules/m11-localization.html
R097	m02-comm-drivers.html	workbook/modules/m02-comm-drivers.html
R097	m10-deployment.html	workbook/modules/m10-deployment.html
R097	m12-reports.html	workbook/modules/m12-reports.html
R097	m13-version-control.html	workbook/modules/m13-version-control.html
R097	m19-appendix.html	workbook/modules/m19-appendix.html
R098	exercises.html	workbook/exercises/exercises.html
R098	m00-architecture.html	workbook/modules/m00-architecture.html
R098	m01-ide.html	workbook/modules/m01-ide.html
R098	m03-ui.html	workbook/modules/m03-ui.html
R098	m04-dynamic-links.html	workbook/modules/m04-dynamic-links.html
R098	m05-oop.html	workbook/modules/m05-oop.html
R098	m06-events.html	workbook/modules/m06-events.html
R098	m07-data.html	workbook/modules/m07-data.html
R098	m08-alarms-recipes.html	workbook/modules/m08-alarms-recipes.html
R098	m09-users.html	workbook/modules/m09-users.html
R098	m14-opcua.html	workbook/modules/m14-opcua.html
R098	m15-netlogic.html	workbook/modules/m15-netlogic.html
R098	m18-performance.html	workbook/modules/m18-performance.html
R099	m16-advanced.html	workbook/modules/m16-advanced.html
R100	AUDIT_REPORT.md	docs/AUDIT_REPORT.md
R100	logo_FTOptix_white.svg	quiz/runtime/img/logo_FTOptix_white.svg
R100	quizzes/ANSWER_KEY.md	tools/wayground/ANSWER_KEY.md
R100	quizzes/day1_basics.xlsx	tools/wayground/day1_basics.xlsx
R100	quizzes/day2.xlsx	tools/wayground/day2.xlsx
R100	quizzes/day3.xlsx	tools/wayground/day3.xlsx
R100	quizzes/day4.xlsx	tools/wayground/day4.xlsx
R100	quizzes/generate_quizzes.py	tools/wayground/generate_quizzes.py
R100	report.css	workbook/assets/report.css
R100	style.css	workbook/assets/style.css
R100	training.css	workbook/assets/training.css

## git diff --cached --check: 15 finding(s)

## Line-ending conversion warnings emitted by git add: 0
```

Reading the two records: before normalization Git emitted 20 "LF will be replaced by CRLF" conversion warnings; after it, none. Whitespace findings are identical in both (15), all in files copied unchanged from the original folders (deliberate Markdown hard line breaks in two recovery reports, and generated content in the component reference), so they are not caused by line endings.
