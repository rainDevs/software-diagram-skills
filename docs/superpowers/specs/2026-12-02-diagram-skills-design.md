# Design: Software Diagram Agent Skills

Date: 2026-12-02
Status: approved 2026-12-02

## 1. Intent

Turn the three draw.io diagram prompts in this folder (`FLOWCHART_PROMPT.md`,
`DATA_FLOW_DIAGRAM_PROMPT.md`, `DEPLOYMENT_DIAGRAM_PROMPT.md`) into Agent Skills that are
**shared publicly on GitHub** and work in any agent that reads the open `SKILL.md` format
(Claude Code, Codex, OpenCode, and others).

A user installs the skills, opens their own project in their agent, and says "draw the
flowchart / data flow diagram / deployment diagram of this app". The agent analyses the
project, then produces a print-ready `.drawio` file that follows the prompts' exact rules.

## 2. Goals

- Four skills, each installable and usable on its own:
  1. `system-analysis` - reads a project and writes `docs/system-model.md`, the facts every
     diagram is drawn from.
  2. `flowchart-drawio` - system flowchart (from `FLOWCHART_PROMPT.md`).
  3. `data-flow-diagram-drawio` - Gane-Sarson DFD, Level 0 + Level 1 per role (from
     `DATA_FLOW_DIAGRAM_PROMPT.md`).
  4. `deployment-diagram-drawio` - UML deployment diagram (from `DEPLOYMENT_DIAGRAM_PROMPT.md`).
- Every rule and number in the three prompts survives into the skills unchanged (positions,
  sizes, styles, flow rules, checklists).
- Each diagram skill offers to set up the official draw.io MCP if the agent does not have it,
  and skips that step if it does.
- A stranger can install from the GitHub repo with either one command (`npx skills add`) or by
  copying folders, following the README.

## 3. Non-goals

- No Claude Code plugin marketplace (`.claude-plugin/marketplace.json`) in the first version.
- No other diagram types (sequence, ERD, class, use case).
- No PNG/PDF export; the output is the `.drawio` file.
- No support for diagram tools other than draw.io.
- No A4 or other paper sizes: US Letter portrait only.

## 4. Anti-goals (would be a failure even if it technically works)

- A diagram that shows a feature, check, table, server, port or flow the project does not have.
- A skill that only works when another of the four skills, or the draw.io MCP, is installed.
- Changing the user's agent configuration (adding the MCP) without asking first.
- Losing the prompts' exact layout numbers by paraphrasing them into vague advice.
- Anything personal to the author (names, emails, local paths, project names) in the public repo.

## 5. Constraints

- **Skill format:** a folder per skill with `SKILL.md` (YAML frontmatter with `name` and
  `description`; `name` lowercase-hyphenated and equal to the folder name; `description` under
  1024 characters, saying what it does and when to use it). Supporting files in `references/`
  and `scripts/` inside the same folder, linked by relative path. Nothing may link outside its
  own skill folder, because installers copy one folder at a time.
- **Short entry file:** `SKILL.md` stays short (aim under ~200 lines). The detailed numbers live
  in `references/` and are read only when building.
- **Agents differ in tools:** no tool may be assumed. The draw.io MCP, a browser, and subagents
  are all optional; each skill says what to do without them.
- **Draw.io MCP facts** (checked 2026-12-02 against github.com/jgraph/drawio-mcp):
  - Package `@drawio/mcp` (official, by jgraph), version 1.13.1, run with `npx`.
  - Tools: `open_drawio_xml`, `open_drawio_csv`, `open_drawio_mermaid`, `get_drawio_reference`,
    `search_shapes`, `list_pages`, `get_page`, `set_page`. `list_pages` / `get_page` /
    `set_page` work on local `.drawio` files.
  - It needs Node.js (`npx`). It does not need the draw.io desktop app.
  - A newly added MCP server is loaded only after the agent restarts.
- **Public repo:** MIT licence; no personal data.

## 6. Approaches considered

### 6.1 Repo structure

| Option | Trade-off | Decision |
|---|---|---|
| A. Separate self-contained skills in one repo | Shared rules (page, grid, XML format, build steps) repeated in each skill; precise triggers; install one or all | **Chosen**: precise triggers and standalone installs matter most for a public repo |
| B. One umbrella `software-diagrams` skill with three references | Shared rules once; broad description triggers less precisely; loads more context | Rejected |
| C. Skills sharing a common folder | No repetition, but links break when installers copy one folder | Rejected |

### 6.2 Project analysis

The prompts each say "if anything is missing, read the code". The user asked for an analysis
step before the diagrams. **Chosen:** a fourth skill, `system-analysis`, writes one reviewable
file, `docs/system-model.md`. Diagram skills read it if it exists, and otherwise do a short
version of the analysis themselves, so they still work alone. The file is the only link between
skills.

### 6.3 Draw.io MCP setup step

| Option | Trade-off | Decision |
|---|---|---|
| A. Same `references/drawio-mcp-setup.md` copied into each diagram skill | Duplicated (~40 lines), but each skill works alone | **Chosen by the user** |
| B. A fifth `drawio-mcp-setup` skill | Exists once, but a diagram skill installed alone cannot call it | Rejected |
| C. Inside `system-analysis` | Users of a diagram skill alone never get it | Rejected |

`system-analysis` draws nothing and gets no setup step.

## 7. Decided design

### 7.1 Repository layout

```
README.md
LICENSE                                   (MIT)
prompts/                                  the three original prompts, kept as copy-paste versions
  FLOWCHART_PROMPT.md
  DATA_FLOW_DIAGRAM_PROMPT.md
  DEPLOYMENT_DIAGRAM_PROMPT.md
skills/
  system-analysis/
    SKILL.md
    references/system-model-template.md
  flowchart-drawio/
    SKILL.md
    references/rules.md
    references/drawio-mcp-setup.md
    references/build-and-verify.md
    scripts/check-drawio.mjs
    scripts/viewer-url.mjs
  data-flow-diagram-drawio/              (same shape as flowchart-drawio)
  deployment-diagram-drawio/             (same shape as flowchart-drawio)
docs/superpowers/specs/                   this design
```

`references/drawio-mcp-setup.md`, `references/build-and-verify.md` and the two scripts are
byte-identical in the three diagram skills.

### 7.2 `system-analysis` skill

- **Triggers on:** "analyse this system / codebase / architecture", "document the modules, roles
  and tables", and as the first step before any of the three diagrams.
- **Reads:** README, routes, controllers, middleware/permission checks, validation rules and
  error messages, models, migrations/schema, config (`.env.example`, docker-compose, server
  config), requirements docs.
- **Writes:** `docs/system-model.md` in the user's project, following
  `references/system-model-template.md`. Sections:
  1. System name and one-paragraph description.
  2. Roles and outside systems (what each sends in and gets back).
  3. Permission table (role x module).
  4. Modules: code (2-3 capitals), name, roles; per action: inputs, checks, tables read/written
     (including cascade deletes), outputs, error messages quoted from the code.
  5. Sign-in rules (lockout, session timeout) - only those the code has.
  6. Data stores: tables numbered D1, D2, ...; child tables grouped with their parent;
     technical tables (sessions, caches, queues, migrations, login-attempt logs) listed
     separately as "left out of diagrams".
  7. Deployment: stack and versions, ports, TLS, storage paths, libraries loaded from the
     internet or bundled, hardware a feature needs (camera, printer).
  8. Physical setup (which machine is the server, which devices users use, how they connect) -
     asked of the user, never guessed.
  9. Open questions - anything the code did not answer.
  Every fact cites its source file (`path:line`) so the user can check it.
- **Ends by** showing the user the open questions and asking them to review the file before
  diagrams are drawn.
- If `docs/system-model.md` already exists, update it rather than overwrite, and say what changed.

### 7.3 Diagram skills (all three share this shape)

`SKILL.md` contains, in order:
1. Frontmatter: `name`, `description` (what diagram, when to use it, that it writes a `.drawio`
   file).
2. **Inputs:** read `docs/system-model.md` if it exists. If not, gather only the facts this
   diagram needs (listed per skill, taken from section 1 of its prompt) by reading the project,
   and say in the report that no system model was used. The deployment skill always asks the
   user the physical-setup questions if the model does not answer them.
3. **Draw.io MCP:** follow `references/drawio-mcp-setup.md` (7.4).
4. **Build:** follow `references/rules.md` and `references/build-and-verify.md`.
5. **Check:** the prompt's section 8 checklist, verbatim, plus running `scripts/check-drawio.mjs`.
6. **Report:** the prompt's report line, plus which checks were verified only from numbers (if
   nothing could be rendered), plus the MCP restart notice if the MCP was just added.

`references/rules.md` holds the prompt's sections 2-6 (symbols/styles, flow or readability
rules, structure, page/grid/fitting, connection points, notes, file format) **verbatim**, with
only these edits: `{{...}}` placeholders now point to the system model, and "this prompt" reads
"these rules".

Default output path: `docs/diagrams/<diagram>.drawio` in the user's project (`flowchart.drawio`,
`data-flow-diagram.drawio`, `deployment-diagram.drawio`), unless the user names another.
**Projects the exact layouts do not cover** (decided by the user: adapt). The prompts' exact
positions assume a web app with sign-in and roles (flowchart sheet 1, DFD Level 1 per role) and
one server / one network device / one client (deployment). For any other project (a CLI, a
library, a public site with no sign-in, a cloud or multi-server deployment) the skill still
draws the diagram: it keeps every general rule (symbols, styles, page, grid, spacing, fonts,
connection points, no crossing lines, labels beside lines, checklists), uses the exact positions
wherever they apply, and places the rest itself on the same grid. For example: a flowchart with
no sign-in starts at Start and goes straight to the main menu; a DFD with no roles has one
Level 1 page with the single user as the entity. The report lists every part it laid out
without an exact rule, so the user can check those parts. The skill never declines a project
for not matching the prompts' shape, and never invents sign-in, roles or servers to make it
match.

Paper: US Letter portrait only in the first version. The prompts' exact numbers are built for a
750-unit-wide drawing area and do not fit A4 (727 wide); see section 3.

**Fixes to contradictions in the prompts** (applied in `references/rules.md` and in the copies
under `prompts/`, so they stay the same):
- DFD section 3: "the first entity or process starts at y 140" becomes "at y 130 or below",
  matching the Level 1 rule that the first band starts at y 130 (Level 0 keeps its top role at
  y 140).
- Flowchart: Yes/No labels are 24 x 14 everywhere (the section 2 table said 30 x 14). Their
  position is the section 5 rule: "Yes" 4 units below the diamond's bottom point and 6 right of
  the line; "No" above the line, 4 units right of the side point. The earlier "6 units from the
  point" bullet points to that rule instead of stating its own numbers.

### 7.4 Draw.io MCP setup (`references/drawio-mcp-setup.md`)

1. **Check:** if tools named `set_page`, `get_page` and `list_pages` are available, the MCP is
   installed: skip to building.
2. **Check Node:** run `npx --version`. If it fails, tell the user the MCP needs Node.js, and
   continue without the MCP.
3. **Ask** the user once: "The draw.io MCP isn't set up in this agent. Add it now? It changes
   your agent settings and takes effect after a restart; I'll draw this diagram without it
   either way." If they decline, continue without it and do not ask again this run.
4. **Add it** with the command for the agent the skill is running in:
   - Claude Code: `claude mcp add --scope user drawio -- npx -y @drawio/mcp@latest`
   - Codex: `codex mcp add drawio -- npx -y @drawio/mcp@latest` (to be confirmed against
     `codex mcp --help` during the build; if Codex has no such command, write the equivalent
     entry in `~/.codex/config.toml`).
   - OpenCode: add to the user's global `opencode.json` (`~/.config/opencode/opencode.json`):
     `"mcp": { "drawio": { "type": "local", "command": ["npx", "-y", "@drawio/mcp@latest"],
     "enabled": true } }`, merging into existing JSON, never overwriting it.
   - Any other agent: show the user the generic stdio entry (`command: npx`,
     `args: ["-y", "@drawio/mcp@latest"]`) and ask them to add it.
   `@latest` makes `npx` fetch the newest version each time the server starts, which is what
   "download the latest" means for an npx-run server.
5. **Continue this run without the MCP** (write the XML file directly), and tell the user at the
   end to restart the agent so the MCP loads next time.

Never use `open_drawio_xml` for the final file (it drops the explicit exit/entry points); use
`set_page` on a skeleton file, as the prompts say.

### 7.5 Build and verify (`references/build-and-verify.md` + scripts)

- **With the MCP:** write a skeleton `.drawio` (one `<diagram>` per page, each with cells 0 and
  1), fill each page with `set_page`, read back with `list_pages` / `get_page` and compare
  (prompts' section 7).
- **Without the MCP:** write the full uncompressed XML file directly.
- **`scripts/check-drawio.mjs <file> <flowchart|dfd|deployment>`** (the diagram type selects
  that diagram's own grid and minimum font: the flowchart places shapes by centre, so its
  x/y need not be multiples of 10; Node, no dependencies; Node is assumed because the MCP
  needs it, and the check is skipped with a note if Node is missing): parses the file and reports
  page size (850 x 1100), shapes/labels/bend points outside x 50-800 / y 50-1050, positions and
  sizes not a multiple of 10 (artifact icon exempt), duplicate ids, edges with a missing source
  or target, missing page header at x 50, y 50, fonts smaller than allowed. Exit code 1 on any
  failure. Diagram-specific rules (decision-to-decision arrows, crossing lines) stay in the
  checklist for the agent.
- **`scripts/viewer-url.mjs <file> [page]`**: prints the `viewer.diagrams.net` URL (`#R` + base64
  of the raw-deflated page XML, URL-encoded). If the agent has a browser tool, it opens the URL
  and looks at every page; otherwise it gives the URL to the user and lists the checks it could
  only verify from the numbers.

### 7.6 README

- What the four skills do, with one example request each and a picture of a sample output.
- Install route 1: `npx skills add <owner>/<repo>` (the `skills` CLI finds every `SKILL.md`
  under `skills/`).
- Install route 2: clone, then copy the folders under `skills/` into the agent's skills
  directory, with a PowerShell and a bash command for each of Claude Code (`~/.claude/skills/`),
  Codex and OpenCode. The Codex and OpenCode directories are to be confirmed against their
  current docs during the build.
- The draw.io MCP: what it adds, that the skills offer to set it up, and the manual commands.
- Recommended order: `system-analysis` first, review `docs/system-model.md`, then the diagrams.
- Licence.

## 8. Calls made by Claude (not decided by the user)

- MIT licence.
- Skill names: `system-analysis`, `flowchart-drawio`, `data-flow-diagram-drawio`,
  `deployment-diagram-drawio`.
- System model location `docs/system-model.md`; diagram output `docs/diagrams/`.
- Original prompts moved to `prompts/` and kept.
- `@drawio/mcp@latest` in the setup command; Claude Code installed at user scope.
- The two Node scripts (checker and viewer URL), duplicated in each diagram skill.
- US Letter only (A4 dropped from the first version).
- The two prompt contradictions fixed as listed in 7.3, in both the skills and `prompts/`.
- LICENSE copyright holder left as a placeholder for the user to fill in.

## 9. Left to the builder

- The exact wording of each `SKILL.md` description and body, within the structure above.
- Confirming the Codex MCP command and the Codex/OpenCode skills directories against current
  docs.
- The GitHub owner/repo name in the README (placeholder until the user creates the repo).
- How to test: run each skill end to end on a small sample project (and render every page),
  in at least Claude Code; a sample project and its output may go in `examples/`.
