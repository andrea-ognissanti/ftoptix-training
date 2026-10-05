# Repository Structure

How the repository is organized, what each folder is for, and where new files belong. For what is published versus kept internal, see [PUBLISHING_AND_CONTENT_VISIBILITY.md](PUBLISHING_AND_CONTENT_VISIBILITY.md). For the list of all documents, see [README.md](README.md).

## 1. Layout

```text
ftoptix-training/
|-- workbook/        HTML workbook; the only folder published to GitHub Pages
|   |-- index.html
|   |-- modules/         20 canonical module pages (m00 ... m19)
|   |-- m00-... m19-...  legacy redirect pages for the former root-level module URLs
|   |-- exercises/       post-training exercises
|   |-- component-reference/
|   `-- assets/          shared CSS and logo
|-- quiz/            Quiz and leaderboard application (Node, no runtime dependencies)
|   |-- server/          HTTP server: static files, score API, live updates
|   |-- runtime/         browser files served at the site root
|   |-- question-banks/  day1.json ... day4.json, served at /data/dayN.json
|   `-- tests/
|-- tools/           Generators, launchers and checks
|   |-- workbook/        reader builder, component-data generator, verify_workbook.js
|   |-- quiz/            question-bank curation script
|   `-- wayground/       trainer-only: answer key, spreadsheets, generator
|-- docs/            Contributor documentation (see README.md in this folder)
|-- roadmap/         Vision and planned work
|-- internal/        Maintainer-only history (recovery and migration records)
`-- .github/workflows/   GitHub Pages deployment
```

## 2. Folder Responsibilities

| Folder | Holds | Published on Pages | Start here |
| --- | --- | :---: | --- |
| `workbook/` | Training content shown to participants | **Yes** | `workbook/index.html` |
| `quiz/` | Quiz server, browser files, question banks, tests | No | [quiz/README.md](../quiz/README.md) |
| `tools/` | Optional authoring and maintenance helpers | No | [README.md](../README.md#tools) |
| `tools/wayground/` | **Trainer-only** answer key and import spreadsheets | **No** | [tools/wayground/README.md](../tools/wayground/README.md) |
| `docs/` | Documentation a contributor needs | No | [README.md](README.md) |
| `roadmap/` | Platform vision and phases | No | [TRAINING_PLATFORM_VISION.md](../roadmap/TRAINING_PLATFORM_VISION.md) |
| `internal/` | Historical recovery records | No | [internal/recovery/README.md](../internal/recovery/README.md) |

## 3. Where New Files Belong

- **Participant-facing content:** `workbook/`. Keep the published artifact free of answers, solutions files and anything trainer-only.
- **Quiz questions:** `quiz/question-banks/`. The quiz server sends them to participants' browsers, so they are not secret.
- **Trainer-only material** (answer keys, instructor notes): `tools/wayground/` or a new trainer-only folder outside `workbook/`. Versioned, never published.
- **A script that generates or checks content:** `tools/<area>/`. Derive paths from the script's own location, not from a drive letter.
- **Documentation about how things are or how to work with them:** `docs/` (or a README beside the component).
- **Plans and visions:** `roadmap/`.
- **One-off investigation, migration or recovery records:** `internal/<topic>/`, written once and kept.

## 4. Conventions

- **Line endings** are set by [.gitattributes](../.gitattributes): the repository stores LF for text; the working tree uses LF for web, document, data and Python files and CRLF for `.bat` and `.ps1`. `.xlsx` files are binary.
- **Ignored files** are listed in [.gitignore](../.gitignore): dependencies, caches, logs, test output, temporary files, IDE and OS files, credentials and private participant results. Source files are never ignored just because they are not deployed.
- **Relative paths:** documents link to each other with relative paths so the repository works from any checkout location.
- **Generated files that are versioned** because they cannot be rebuilt reliably everywhere: `workbook/component-reference/component-data.js` and the Wayground spreadsheets.

## 5. Checks

Run from the repository root unless noted:

```powershell
node tools/workbook/verify_workbook.js        # workbook links, legacy redirects, Pages boundary
Set-Location quiz; npm ci; npm test           # quiz tests (10)
```

`verify_workbook.js` exits non-zero on any failure and has no dependencies. The quiz tests use a dedicated test port and never touch a running quiz.
