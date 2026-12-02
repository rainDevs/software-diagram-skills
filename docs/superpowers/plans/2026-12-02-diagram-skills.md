# Software Diagram Agent Skills Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A public GitHub repo of four self-contained Agent Skills (`system-analysis`,
`flowchart-drawio`, `data-flow-diagram-drawio`, `deployment-diagram-drawio`) that turn the three
draw.io prompts into skills any `SKILL.md`-reading agent can use.

**Architecture:** Each skill is one folder under `skills/` with a short `SKILL.md` and its own
`references/` and `scripts/`. Files the three diagram skills share are authored once in
`shared/` and copied into each skill by `tools/sync-shared.mjs`; a test fails if a copy drifts.
The rules files are the prompts' sections 2-6 copied verbatim; a test enforces that.
Beyond the spec's layout, the repo gains dev-only folders that no installer copies (they hold no
`SKILL.md`): `shared/`, `tools/`, `tests/`, `examples/`, plus `package.json`.

**Tech Stack:** Markdown skills; Node.js >= 18 ESM scripts using only `node:` built-ins
(`node:fs`, `node:zlib`, `node:path`, `node:test`, `node:assert`); no npm dependencies.

**Spec:** `docs/superpowers/specs/2026-12-02-diagram-skills-design.md` (read it before any task).

## Global Constraints

- Page: US Letter portrait, `pageWidth="850" pageHeight="1100"`; drawing area x 50-800, y 50-1050; header cell at x 50, y 50, 750 x 26; nothing else above y 90.
- Skill folder name == frontmatter `name`; `description` 1-1024 characters; `SKILL.md` at most 200 lines.
- No file inside a skill links or refers outside its own folder (no `../`).
- No personal data anywhere in the repo: no author name, email, `C:\Users\...` or `/Users/...` paths, local project names.
- Scripts: `.mjs`, Node >= 18, `node:` built-ins only, work on Windows, macOS and Linux.
- Draw.io MCP: package `@drawio/mcp`, setup command uses `@drawio/mcp@latest`; never use `open_drawio_xml` for the final file.
- Output paths in a user's project: `docs/system-model.md`, `docs/diagrams/flowchart.drawio`, `docs/diagrams/data-flow-diagram.drawio`, `docs/diagrams/deployment-diagram.drawio`.
- Licence MIT, copyright holder `[COPYRIGHT HOLDER]` placeholder.
- Commit messages end with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- Run all tests with `node --test tests/` from the repo root.

## Review Focus

1. **A project with no sign-in, no roles, or several servers** - the skill must still draw (adapt), never invent sign-in/roles/servers, and list in its report the parts it laid out without an exact rule. Pinned by the `examples/sample-cli` trial in Task 9.
2. **An output `.drawio` (or `docs/system-model.md`) already exists, possibly hand-edited** - the skill must tell the user and ask before replacing a diagram; it updates the system model instead of overwriting it. Pinned in `shared/references/build-and-verify.md` (Task 4) and `system-analysis` SKILL.md (Task 5); exercised in Task 6 step "re-run".
3. **A `.drawio` the user re-saved in draw.io (compressed `<diagram>` content)** - the checker must still check it, not crash or pass it silently. Pinned by test `checks compressed diagram content` (Task 2).
4. **The agent's MCP config already lists other servers** (e.g. an existing `opencode.json`/`opencode.jsonc`) - the setup must merge, never overwrite. Pinned in `shared/references/drawio-mcp-setup.md` (Task 4) with explicit merge steps.
5. **Nested cells (deployment diagram: artifacts inside environments inside devices)** - the checker must use absolute coordinates, or it passes shapes that leave the page. Pinned by test `uses absolute coordinates for nested cells` (Task 2).

---

### Task 1: Repository scaffold and prompt fixes

**Files:**
- Move: `FLOWCHART_PROMPT.md`, `DATA_FLOW_DIAGRAM_PROMPT.md`, `DEPLOYMENT_DIAGRAM_PROMPT.md` -> `prompts/`
- Create: `LICENSE`, `.gitignore`, `package.json`
- Modify: `prompts/FLOWCHART_PROMPT.md`, `prompts/DATA_FLOW_DIAGRAM_PROMPT.md`

**Interfaces:**
- Produces: `prompts/*.md` (fixed) - the verbatim source for Tasks 6-8; `package.json` with `"type": "module"`, `"private": true`, `"engines": {"node": ">=18"}`, `"scripts": {"test": "node --test tests/", "sync": "node tools/sync-shared.mjs"}`.

- [ ] **Step 1:** `git init` in the repo root (the folder is not a git repo yet). `.gitignore`: `node_modules/`, `.DS_Store`, `Thumbs.db`.
- [ ] **Step 2:** `git mv` is not available before the first commit, so move the three prompt files with the shell into `prompts/`.
- [ ] **Step 3: Apply the three fixes from spec 7.3, editing text in place only:**
  - `prompts/DATA_FLOW_DIAGRAM_PROMPT.md` section 3: `entity or process starts at y 140` -> `entity or process starts at y 130 or below`.
  - `prompts/FLOWCHART_PROMPT.md` section 2 table, Arrow label row: `30 x 14 (Yes/No)` -> `24 x 14 (Yes/No)`.
  - `prompts/FLOWCHART_PROMPT.md` section 5, the bullet starting `- Arrow labels: "Yes"/"No" sit 6 units from the diamond point` becomes:
    `- Arrow labels: "Yes"/"No" sit beside the diamond point the arrow leaves, as the "Yes"/"No" rule below places them; fan-out labels sit just above the branch they lead to. Labels never cover a line or a shape.` (wrapped to the file's ~100-column style).
- [ ] **Step 4: Verify:** `Select-String -Path prompts\*.md -Pattern "y 140 \(so|30 x 14|6 units from the diamond"` returns nothing; `Select-String -Path prompts\*.md -Pattern "y 130 or below|24 x 14 \(Yes/No\)"` returns 2 lines.
- [ ] **Step 5:** `LICENSE`: standard MIT text, `Copyright (c) 2026 [COPYRIGHT HOLDER]`.
- [ ] **Step 6: Commit** `chore: scaffold repo, move prompts, fix prompt contradictions` (include `docs/`).

---

### Task 2: `check-drawio.mjs` (the layout checker)

**Files:**
- Create: `shared/scripts/check-drawio.mjs`
- Test: `tests/check-drawio.test.mjs`

**Interfaces:**
- Produces:
  - `export function checkDrawio(xml: string, type: 'flowchart'|'dfd'|'deployment'): { pages: number, errors: string[] }`
  - CLI: `node check-drawio.mjs <file.drawio> <flowchart|dfd|deployment>`; prints each error as `<page name>: <cell id>: <message>` then `OK: <n> page(s) checked` (exit 0) or `FAILED: <k> problem(s)` (exit 1). Usage error / unreadable file: message to stderr, exit 2.
  - The CLI runs only when the file is the entry script (`import.meta.url` vs `process.argv[1]` via `pathToFileURL`), so tests can import it.

**Rules it checks (per `<diagram>` page):**
1. `mxGraphModel` has `pageWidth="850"` and `pageHeight="1100"`.
2. Every vertex's absolute box (x, y, x+w, y+h) and every edge `<Array as="points">` point lies inside x 50-800, y 50-1050. Absolute = own geometry + all ancestors' x/y (ancestors via `parent`, stopping at cells `0`/`1`).
3. A header cell exists: style starts with `text;`, value equals the page name, geometry exactly x 50, y 50, w 750, h 26. No other vertex's absolute top is < 90.
4. All `id`s unique within the page; every edge has `source` and `target` naming a cell on that page.
5. Grid (only `dfd` and `deployment`): non-text vertices (style not starting with `text;`) have x, y, width, height multiples of 10, except a `shape=note` cell of exactly 11 x 14 (artifact icon). `flowchart` has no grid check (shapes are placed by centre).
6. Fonts: every `fontSize=` in a style is >= 9 for `flowchart`, >= 10 for `dfd` and `deployment`.
7. A `<diagram>` whose content is text instead of `<mxGraphModel>` is compressed: decode it (base64 -> `inflateRawSync` -> `decodeURIComponent`) and check the result.

Parsing: regex over the document (`<diagram ...>...</diagram>`, `<mxCell .../>` and `<mxCell ...>...</mxCell>` with their `<mxGeometry>` and `<mxPoint>`s); unescape `&lt; &gt; &quot; &amp;` in attribute values. Add the comment `// shortcut: regex parsing, assumes draw.io's own XML layout (no UserObject wrappers); upgrade to a real XML parser if users report misreads`.

- [ ] **Step 1: Write the failing tests** in `tests/check-drawio.test.mjs`. Use a helper `page(name, cellsXml, {w=850,h=1100}={})` that returns an `<mxfile>` with one diagram, cells 0 and 1, and a correct header cell `h`. Tests (each asserts `errors.length` and that a message contains the given word):
  - `passes a minimal valid page` (dfd; header + `rounded=0` vertex at 380,130,130,90) -> 0 errors, `pages === 1`.
  - `rejects wrong page size` (w 827) -> 1 error containing `pageWidth`.
  - `rejects a shape outside the drawing area` (x 40) -> contains `outside`.
  - `rejects an edge bend point outside the drawing area` (point y 1060) -> contains `outside`.
  - `rejects a missing or misplaced header` (header at y 60) -> contains `header`.
  - `rejects a shape above y 90` (vertex y 80) -> contains `above y 90`.
  - `rejects duplicate ids` -> contains `duplicate`.
  - `rejects an edge with a missing target` -> contains `target`.
  - `applies the grid to dfd shapes but not labels` (rounded rect x 105 -> 1 error `multiple of 10`; `text;` cell x 254 -> no error).
  - `uses absolute coordinates for nested cells` (deployment: parent x 50 w 750; child x 20 -> ok; child x 760 w 40 -> `outside`).
  - `exempts the 11 x 14 artifact icon from the grid` (deployment, `shape=note;` x 4 y 5 w 11 h 14 inside an artifact) -> 0 errors.
  - `has no grid for flowcharts` (flowchart vertex x 245) -> 0 errors.
  - `enforces minimum font per type` (flowchart `fontSize=9` ok, `fontSize=8` error; dfd `fontSize=9` error `font`).
  - `checks compressed diagram content` (compress a page with a shape at x 40 using `deflateRawSync(encodeURIComponent(xml))` -> base64) -> contains `outside`.
  - `CLI exits 1 on problems and 0 when clean` (spawn `node shared/scripts/check-drawio.mjs <tmpfile> dfd` with `node:child_process` `spawnSync`; assert `status`).
- [ ] **Step 2:** `node --test tests/check-drawio.test.mjs` -> FAIL (module not found).
- [ ] **Step 3:** Implement `checkDrawio` and the CLI in `shared/scripts/check-drawio.mjs` (header comment: purpose, usage line).
- [ ] **Step 4:** `node --test tests/check-drawio.test.mjs` -> all PASS.
- [ ] **Step 5: Commit** `feat: add draw.io layout checker`.

---

### Task 3: `viewer-url.mjs` (render link)

**Files:**
- Create: `shared/scripts/viewer-url.mjs`
- Test: `tests/viewer-url.test.mjs`

**Interfaces:**
- Produces:
  - `export function viewerUrl(pageXml: string): string` - `pageXml` is one `<mxfile>` holding exactly one `<diagram>`. Returns `https://viewer.diagrams.net/?highlight=0000ff&nav=1&lightbox=1#R` + `encodeURIComponent(base64(deflateRawSync(encodeURIComponent(pageXml))))` (the same encoding as draw.io's `Graph.compress`).
  - `export function splitPages(fileXml: string): {name: string, xml: string}[]` - one single-diagram `<mxfile>` per page.
  - CLI: `node viewer-url.mjs <file.drawio> [page name or 0-based index]` prints `<page name>\t<url>` per page (or just the one page). Exit 2 on usage error or unknown page.

- [ ] **Step 1: Write the failing tests:** `round-trips the payload` (decode the part after `#R`: `decodeURIComponent` -> base64 -> `inflateRawSync` -> `decodeURIComponent` equals input); `splits a two-page file` (names and count 2, each `xml` contains exactly one `<diagram`); `selects a page by name and by index` (CLI via `spawnSync`, stdout has 1 line).
- [ ] **Step 2:** Run -> FAIL.
- [ ] **Step 3:** Implement in `shared/scripts/viewer-url.mjs`.
- [ ] **Step 4:** Run -> PASS.
- [ ] **Step 5: Verify in the real viewer:** write a 1-page test file with a rectangle labelled `hello`, run the CLI, open the URL in the browser tool; the rectangle and `hello` are visible. If the viewer shows an error, try the payload without the inner `encodeURIComponent`, keep whichever renders, and update the round-trip test to match.
- [ ] **Step 6: Commit** `feat: add draw.io viewer URL script`.

---

### Task 4: Shared references, sync tool and repo-wide skill checks

**Files:**
- Create: `shared/references/drawio-mcp-setup.md`, `shared/references/build-and-verify.md`, `tools/sync-shared.mjs`
- Test: `tests/repo.test.mjs`

**Interfaces:**
- Consumes: `shared/scripts/check-drawio.mjs` (Task 2), `shared/scripts/viewer-url.mjs` (Task 3).
- Produces:
  - `node tools/sync-shared.mjs` copies every file under `shared/` to the same relative path in `skills/flowchart-drawio/`, `skills/data-flow-diagram-drawio/`, `skills/deployment-diagram-drawio/` (creating folders; skipping a skill folder that does not exist yet). `--check` copies nothing and exits 1 listing each missing or different copy.
  - `tests/repo.test.mjs` - the checks later tasks must keep green (below).

- [ ] **Step 1: Confirm the agent facts the spec left open** (web-fetch agent, current official docs only). Record each answer with its URL in the commit message body:
  - Codex: does `codex mcp add <name> -- <command...>` exist? Else the `~/.codex/config.toml` `[mcp_servers.drawio]` entry (`command = "npx"`, `args = ["-y", "@drawio/mcp@latest"]`).
  - Codex user/project skills folders; OpenCode skills folders and its MCP config file names/locations (`opencode.json` / `opencode.jsonc`, global and project).
  - The `skills` CLI install command (`npx skills add <owner>/<repo>`) and that it finds skills under `skills/`.
- [ ] **Step 2: Write `shared/references/drawio-mcp-setup.md`** following spec 7.4 steps 1-5 exactly, with the commands confirmed in Step 1. Must also say:
  - Merge rule for JSON/TOML configs: read the file, add only the `drawio` entry, keep every other key and comment; if the file has comments the agent cannot keep (JSONC) or the parse fails, show the user the entry to paste instead of writing.
  - If a `drawio` entry already exists but the tools are not available, do not add another: tell the user to restart the agent or check that entry.
  - The ask text from spec 7.4 step 3, word for word.
- [ ] **Step 3: Write `shared/references/build-and-verify.md`** (spec 7.5), sections:
  - **Before writing:** if the output file already exists, tell the user and ask before replacing it (it may hold hand edits); offer a new name (`<name>-2.drawio`) as the alternative.
  - **With the MCP:** skeleton file (one `<diagram name>` per page, cells 0 and 1, `pageWidth="850" pageHeight="1100"`), `set_page` per page with a bare `<mxGraphModel>`, read back with `list_pages`/`get_page`, compare page names/order, size, cell count, every edge's source/target.
  - **Without the MCP:** write the whole uncompressed XML file.
  - **Check:** `node <this skill's folder>/scripts/check-drawio.mjs <file> <type>`; fix every FAILED line and re-run until OK. If `node` is missing, say the check was skipped.
  - **Render:** `node <this skill's folder>/scripts/viewer-url.mjs <file>`; with a browser tool open each URL and look for labels on lines, overflowing text, crossing lines; fix and re-render. Without one, give the user the URLs and list the checklist items verified only from numbers.
  - Note that the skill folder path is wherever the agent loaded `SKILL.md` from.
- [ ] **Step 4: Write the failing tests** in `tests/repo.test.mjs`:
  - `shared files are in sync` - `spawnSync('node', ['tools/sync-shared.mjs', '--check'])` status 0.
  - `every skill has valid frontmatter` - for each folder in `skills/`: `SKILL.md` exists, starts with `---`, `name:` equals folder name, `description:` 1-1024 chars, file <= 200 lines.
  - `skills only link inside their own folder` - no `../` in any skill file; every `references/...` or `scripts/...` path mentioned in a skill's files exists in that skill.
  - `no personal data in the repo` - every text file tracked by git (`git ls-files`), except `tests/repo.test.mjs` and `docs/superpowers/`, has no match for `/[A-Z]:\\Users\\|\/Users\/[a-z]|\/home\/[a-z]/i` (local home paths) or for an email address other than `@example.com`. Never put the author's real name or email in this test.
- [ ] **Step 5:** Run `node --test tests/repo.test.mjs` -> `shared files are in sync` FAILS (no sync tool yet); the others pass vacuously (no skills yet).
- [ ] **Step 6:** Implement `tools/sync-shared.mjs`. Run `node --test tests/` -> PASS.
- [ ] **Step 7: Commit** `feat: add shared MCP setup and build references, sync tool, repo checks`.

---

### Task 5: `system-analysis` skill and the sample project

**Files:**
- Create: `skills/system-analysis/SKILL.md`, `skills/system-analysis/references/system-model-template.md`
- Create: `examples/sample-app/` (a small, non-running-required web app, see Step 1)
- Create (by running the skill): `examples/sample-app/docs/system-model.md`

**Interfaces:**
- Produces: the `docs/system-model.md` section headings, exactly, that Tasks 6-8 read:
  `## 1. System`, `## 2. Roles and outside systems`, `## 3. Permissions`, `## 4. Modules`, `## 5. Sign-in rules`, `## 6. Data stores`, `## 7. Deployment`, `## 8. Physical setup`, `## 9. Open questions`.
- Produces: `examples/sample-app/` used by Tasks 6-8.

- [ ] **Step 1: Write the sample project** `examples/sample-app/` ("Corner Shop Orders", Node/Express + MySQL): `README.md` (one PC is the server running Docker; staff use phones on the shop Wi-Fi; admin uses the server's browser), `docker-compose.yml` (app on 443 with TLS, mysql 8 on 3306 internal), `package.json`, `src/routes/auth.js` (login, lockout after 5 failed attempts for 15 min, 30-min session timeout), `src/routes/orders.js` (staff+admin: list, create with validation messages, update status), `src/routes/products.js` (admin: add/edit/archive), `src/routes/users.js` (admin: add/delete, cannot delete own account or last admin), `src/middleware/requireRole.js`, `db/migrations/001_init.sql` (tables `users`, `products`, `customers`, `orders`, `order_items`, `sessions`, `login_attempts`, `order_items` ON DELETE CASCADE). Code must be plausible and consistent; it does not have to run.
- [ ] **Step 2: Write `references/system-model-template.md`** with the nine headings above and, under each, the fields from spec 7.2 as a fill-in skeleton, including: tables numbered D1..; a "Left out of diagrams" list for technical tables; `path:line` source after each fact; module codes of 2-3 capitals.
- [ ] **Step 3: Write `SKILL.md`.** Frontmatter:
  `name: system-analysis`
  `description: Analyse a software project's code (routes, permissions, validation, models, migrations, config, deployment files) and write docs/system-model.md - roles, permissions, modules and their actions, sign-in rules, data stores, deployment and open questions, each fact cited to its source file. Use before drawing flowcharts, data flow diagrams or deployment diagrams, or when asked to document a system's architecture, modules, roles or tables.`
  Body: what to read (spec 7.2 list); fill the template; never record a feature, check, message or table the code does not have; ask the user the Physical setup questions (which machine is the server, which devices users use, how they connect) and record answers, or leave them under Open questions; if `docs/system-model.md` exists, update it and say what changed; finish by listing open questions and asking the user to review the file.
- [ ] **Step 4: Trial:** follow the skill on `examples/sample-app` (answer physical-setup questions from its README). Verify the result has all nine headings, the lockout and timeout rules, `order_items` grouped with `orders`, `sessions`/`login_attempts` under "Left out of diagrams", and a `path:line` after facts. Fix the skill text if any is missing, re-run.
- [ ] **Step 5:** `node --test tests/` -> PASS.
- [ ] **Step 6: Commit** `feat: add system-analysis skill and sample app`.

---

### Task 6: `flowchart-drawio` skill

**Files:**
- Create: `skills/flowchart-drawio/SKILL.md`, `skills/flowchart-drawio/references/rules.md`
- Create (by sync): `skills/flowchart-drawio/references/{drawio-mcp-setup,build-and-verify}.md`, `skills/flowchart-drawio/scripts/{check-drawio,viewer-url}.mjs`
- Create: `tests/rules-verbatim.test.mjs`
- Create (by running the skill): `examples/sample-app/docs/diagrams/flowchart.drawio`

**Interfaces:**
- Consumes: system model headings (Task 5); shared files via `node tools/sync-shared.mjs` (Task 4); checker type `flowchart`.
- Produces: `tests/rules-verbatim.test.mjs` with `const CASES = [{skill, prompt}]`, extended by Tasks 7 and 8.

- [ ] **Step 1: Write the failing test** `tests/rules-verbatim.test.mjs`: for each case, take the prompt's lines from the `====` line directly above the section `2.` title up to, but not including, the `====` line directly above `7. HOW TO BUILD IT`; replace `this prompt` with `these rules`; assert `references/rules.md` contains it exactly. Second assertion: the skill's `SKILL.md` contains every `[ ]` line of the prompt's section 8 verbatim.
- [ ] **Step 2:** Run -> FAIL (files missing).
- [ ] **Step 3: Write `references/rules.md`:** a 3-line preface (`{{...}}` values come from `docs/system-model.md` or the facts gathered; these rules are the source of every number), then the verbatim block, then a section `## Projects these layouts do not cover` with the spec 7.3 "adapt" paragraph, flowchart example: no sign-in -> Start goes to the main menu (Select Module); no roles -> drop "Role allowed?" and its error branch.
- [ ] **Step 4: Write `SKILL.md`** in spec 7.3 order. Frontmatter:
  `name: flowchart-drawio`
  `description: Draw a print-ready system flowchart of a software project as a draw.io (.drawio) file - a system-flow sheet (sign-in, menu, modules) plus one sheet per module with its actions, checks, database steps and errors - on US Letter pages with exact layout rules. Use when asked for a flowchart, system flowchart, program flow or process flow of an app.`
  Inputs list = the prompt's section 1 fields (roles, modules with codes, per-action inputs/checks/tables/errors, sign-in rules, table names), mapped to system-model headings 2-6. Then: MCP setup -> `references/drawio-mcp-setup.md`; build -> `references/rules.md` + `references/build-and-verify.md` with type `flowchart`, output `docs/diagrams/flowchart.drawio`; the section 8 checklist verbatim; report = section 8 Report line + numbers-only checks + parts laid out without an exact rule + MCP restart notice if added.
- [ ] **Step 5:** `node tools/sync-shared.mjs`; `node --test tests/` -> PASS.
- [ ] **Step 6: Trial:** follow the skill on `examples/sample-app` (MCP present or not, whichever this agent has). Checker `OK`; render every page in the viewer and check the section 8 list by eye. Fix rules-preface/SKILL.md wording (never the verbatim block) for anything the skill failed to make clear; re-run.
- [ ] **Step 7: Re-run** the skill once more on the same project: it must say the file exists and ask before replacing it.
- [ ] **Step 8: Commit** `feat: add flowchart-drawio skill`.

---

### Task 7: `data-flow-diagram-drawio` skill

Same steps as Task 6, with:
- Files under `skills/data-flow-diagram-drawio/`; add `{skill: 'data-flow-diagram-drawio', prompt: 'prompts/DATA_FLOW_DIAGRAM_PROMPT.md'}` to `CASES` first (test fails), then write the files.
- `description: Draw a print-ready Gane-Sarson data flow diagram (DFD) of a software project as a draw.io (.drawio) file - a Level 0 context diagram plus Level 1 pages per user role showing processes, data stores and every labelled data flow - on US Letter pages with exact layout rules. Use when asked for a DFD, data flow diagram, context diagram or Level 0/Level 1 diagram of an app.`
- Inputs = prompt section 1 (entities, D# stores, processes with in/out/reads/writes, permissions), mapped to model headings 2-4 and 6.
- Adapt example: no roles -> one entity "User", one Level 1 page; outside systems still become entities.
- Checker type `dfd`; output `docs/diagrams/data-flow-diagram.drawio`. Trial: Level 0 + Level 1 Admin and Staff on the sample app; the `orders` delete flow shows "Delete order items".
- Commit `feat: add data-flow-diagram-drawio skill`.

---

### Task 8: `deployment-diagram-drawio` skill

Same steps as Task 6, with:
- Files under `skills/deployment-diagram-drawio/`; add its case to `CASES` first.
- `description: Draw a print-ready UML deployment diagram of a software project as a draw.io (.drawio) file - devices, execution environments, deployed artifacts and labelled communication paths with protocols and ports, plus notes on requirements - on one US Letter page with exact layout rules. Use when asked for a deployment diagram, infrastructure or hosting diagram of an app.`
- Inputs = prompt section 1; physical setup from model heading 8, and if it is missing or under Open questions, ask the user those questions before drawing (never guess).
- Adapt example: several servers or cloud -> the prompt's own section 4 guidance (servers top, network middle, clients bottom, evenly spread, 40 apart).
- Checker type `deployment`; output `docs/diagrams/deployment-diagram.drawio`. Trial: server PC (Docker: app + MySQL), Wi-Fi router, staff phones (x n), admin browser on the server; HTTPS 443 and TCP 3306 localhost labels; notes present.
- Commit `feat: add deployment-diagram-drawio skill`.

---

### Task 9: Adapt-path trial on a project the layouts do not cover

**Files:**
- Create: `examples/sample-cli/` - a small Node CLI ("csv-tidy": reads a CSV, validates columns, writes a cleaned CSV and a report; no sign-in, no roles, no database, runs on the user's laptop).
- Create (by running the skills): `examples/sample-cli/docs/system-model.md`, `examples/sample-cli/docs/diagrams/*.drawio`
- Modify: the three `references/rules.md` adapt sections and `SKILL.md`s only where the trial shows a gap.

- [ ] **Step 1:** Write the sample CLI (`README.md`, `package.json`, `src/cli.js`, `src/validate.js` with real error messages).
- [ ] **Step 2:** Run `system-analysis`, then all three diagram skills on it.
- [ ] **Step 3: Verify:** no diagram contains sign-in, roles, a database or a server the CLI does not have; every checker run is `OK`; every page renders cleanly; each report lists the parts laid out without an exact rule.
- [ ] **Step 4:** Fix gaps in the adapt text; `node tools/sync-shared.mjs`; `node --test tests/` -> PASS.
- [ ] **Step 5: Commit** `test: add CLI example exercising the adapt path`.

---

### Task 10: README

**Files:**
- Create: `README.md`, `docs/images/sample-*.png`

- [ ] **Step 1: Images:** render one page of each sample-app diagram in the viewer and save a screenshot PNG to `docs/images/` (chrome-devtools `take_screenshot` with `filePath`, or the browser tool's equivalent). If no tool can save to disk, link the `.drawio` files and the viewer URLs instead.
- [ ] **Step 2: Write `README.md`** with the sections of spec 7.6, using the commands confirmed in Task 4 Step 1: what the four skills do (one example request each, an image each); recommended order (`system-analysis`, review `docs/system-model.md`, then diagrams); install route 1 (`npx skills add <owner>/<repo>`, with `<owner>/<repo>` left as that placeholder); install route 2 (clone + copy, one PowerShell and one bash command for each of Claude Code, Codex, OpenCode, user-level folder); the draw.io MCP (what it adds, that the skills offer to add it, the manual command per agent, restart needed); `prompts/` as copy-paste versions; contributing note (edit `shared/`, run `npm run sync`, run `npm test`); licence.
- [ ] **Step 3:** `node --test tests/` -> PASS (the personal-data scan now covers the README).
- [ ] **Step 4: Commit** `docs: add README`.
