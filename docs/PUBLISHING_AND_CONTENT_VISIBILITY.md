# Publishing and Content Visibility

What is versioned, what is publicly deployed, what stays trainer-only, and the exact boundary of the GitHub Pages artifact.

## 1. Principle

- **Version everything needed to maintain the platform**, whether or not it is publicly deployed. Being unpublished is never a reason to leave a source file out of Git.
- **Publish only participant-facing workbook content.** The Pages workflow uploads one folder, `workbook/`, and nothing else.

## 2. Versioned versus Deployed

| Content | Versioned in Git | Public on GitHub Pages | Audience |
| --- | :---: | :---: | --- |
| `workbook/` (index, modules, exercises, component reference, assets) | Yes | **Yes** | Participants |
| `quiz/` (server, runtime, question banks, tests, lockfile) | Yes | No | Served by the quiz Node server during an event |
| `tools/wayground/` (`ANSWER_KEY.md`, spreadsheets, generator) | Yes | **No** | **Trainer-only** |
| `tools/` (other build scripts, launchers, `verify_workbook.js`) | Yes | No | Maintainers |
| `docs/` (architecture and repository layout, question-bank format, this document) | Yes | No | Maintainers and collaborators |
| `internal/` (frozen recovery and migration records) | Yes | No | Maintainers; see [internal/recovery/README.md](../internal/recovery/README.md) |
| `roadmap/` | Yes | No | Maintainers and collaborators |
| `.github/workflows/` | Yes | No | Maintainers |
| `.gitignore`, `.gitattributes`, `README.md`, `CONTRIBUTING.md` | Yes | No | Maintainers |

**Not versioned** (see [.gitignore](../.gitignore)): `node_modules` and npm caches; logs; test output; temporary files; IDE caches; OS metadata; credentials and `.env` files; private participant results (`quiz/exports/`, `quiz/results/`); and the generated single-file reader `workbook/modules/training_onedrive_ipad.html`.

Two generated files **are** versioned because they cannot be rebuilt reliably everywhere: `workbook/component-reference/component-data.js` (needs a local Optix Studio Help install) and the Wayground spreadsheets (need `openpyxl`).

## 3. Trainer-Only Material

`tools/wayground/ANSWER_KEY.md` is the instructor answer key. It, the four spreadsheets next to it (which contain the correct answers) and `generate_quizzes.py` are trainer-only:

- versioned in Git and available to repository collaborators;
- **outside** the Pages artifact;
- **not linked** from any public workbook page;
- marked as trainer-only in [tools/wayground/README.md](../tools/wayground/README.md).

The question banks in `quiz/question-banks/` also contain answers and explanations. They are not on Pages, but the quiz server sends them to each participant's browser because grading runs client-side. Treat them as readable by anyone who can open the quiz.

> **Repository visibility matters.** Keeping a file out of Pages does not hide it if the repository itself is public. For the answer key and question banks to stay trainer-only, the ASEM repository must be **private or internal**. The `internal/` folder is likewise only a convention: it is not deployed, but it is as visible as the repository. This is the one decision still required before publishing (section 6).

## 4. GitHub Pages Artifact Boundary

[.github/workflows/pages.yml](../.github/workflows/pages.yml) uploads `path: workbook`. The artifact is therefore exactly the 27 files below the `workbook/` folder:

| Files | Count |
| --- | ---: |
| Modules `modules/m00-...` to `m19-...` | 20 |
| `index.html` | 1 |
| `assets/` (`report.css`, `training.css`, logo) | 3 |
| `component-reference/` (page and data) | 2 |
| `exercises/exercises.html` | 1 |
| **Total** | **27** |

**Confirmation: no answer key, instructor solution file or other trainer-only file enters the Pages artifact.**

- No file under `workbook/` has a name suggesting answers, solutions, instructor or trainer material, and no spreadsheet, archive, key or `.env` file exists there; the artifact contains no dotfiles.
- No public page links to `ANSWER_KEY.md`, the Wayground files or `tools/`.
- Served over HTTP at a project-site path, `ANSWER_KEY.md`, `tools/wayground/ANSWER_KEY.md`, `day1_basics.xlsx` and `server.js` all return 404.

**One thing to be aware of:** the public workbook page `modules/m00-architecture.html` contains a collapsible "Show Solution" block with the worked answer to a licensing-sizing exercise. It is participant-facing, part of the module text, and unchanged. If you consider it trainer-only, it must be removed from that page; this is not a file-level boundary issue. No other public page contains a solution block, and `exercises/exercises.html` contains none.

Enforcement: `tools/workbook/verify_workbook.js` fails if trainer-like file names, spreadsheets, archives or hidden files appear under `workbook/`, if a public page references trainer-only paths, or if the workflow stops publishing only `workbook/`. It is **not yet run by the workflow**; running it in CI before the Pages upload is a recommended follow-up.

## 5. Canonical Workbook URLs

Relative to the site root (for a project site: `https://<owner>.github.io/<repository>/`; this address is inferred from GitHub's naming pattern, not verified against a live deployment):

| Page | URL |
| --- | --- |
| Index | `index.html` |
| Modules | `modules/m00-architecture.html`, `modules/m01-ide.html`, ... `modules/m19-appendix.html` |
| Exercises | `exercises/exercises.html` |
| Component reference | `component-reference/component-reference.html` |

The component reference is published for the first time with this layout: it was previously untracked, so older Pages deployments never contained it.

## 6. Remaining Decisions Before Publishing

1. **Repository visibility.** Private or internal is required for the answer key and question banks to stay trainer-only.
2. **Pages access.** GitHub Pages sites are publicly reachable by default; whether a private repository can restrict Pages depends on the organization's GitHub plan. Confirm this for the ASEM organization if the workbook is not meant to be public.
3. **Old URLs.** The former root-level module URLs (`/m00-architecture.html` ...) and `/exercises.html` are not redirected and return 404; only the URLs in section 5 exist.
4. **The "Show Solution" block in M0.** Keep it as participant material, or remove it.

## 7. How to Verify

From the repository root:

```powershell
node tools/workbook/verify_workbook.js
```

It checks local links and anchors and the Pages boundary, and exits non-zero on any failure.
