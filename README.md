# rainDevs - Software Diagram Skills

Developers often build a system first and prepare the documentation afterward. These open-source
Agent Skills help close that gap, and are especially useful for Thesis and Capstone Projects.

Agent Skills that read a software project and draw its diagrams as print-ready
[draw.io](https://www.drawio.com/) files: a system flowchart, a data flow diagram and a UML
deployment diagram. They follow the open `SKILL.md` format, so they work in Claude Code, Codex,
OpenCode and other agents that load skills.

Each diagram follows exact layout rules (US Letter pages, a 10-unit grid, fixed positions, no
crossing lines), so the results look drawn by hand and print cleanly.

## The skills

| Skill | What it does | Try asking |
|---|---|---|
| [`system-analysis`](skills/system-analysis) | Reads the code and writes `docs/system-model.md`: roles, permissions, modules, data stores, deployment, open questions, each fact cited to its file. | "Analyse this project's system" |
| [`flowchart-drawio`](skills/flowchart-drawio) | System flowchart: a system-flow sheet plus one sheet per module. | "Draw the system flowchart of this app" |
| [`data-flow-diagram-drawio`](skills/data-flow-diagram-drawio) | Gane-Sarson data flow diagram: Level 0 context plus Level 1 pages per role. | "Draw the data flow diagram" |
| [`deployment-diagram-drawio`](skills/deployment-diagram-drawio) | UML deployment diagram: devices, environments, artifacts, protocols and ports. | "Draw the deployment diagram" |

Each skill works on its own. Running `system-analysis` first is better: it writes one file of facts
that you can review and correct, and every diagram is then drawn from the same facts. The diagram
skills do a short version of the analysis themselves when that file is missing.

Recommended order: `system-analysis`, read `docs/system-model.md`, then the diagrams. Output goes
to `docs/diagrams/` in your project.

## Install

### One command (any agent)

```powershell
npx skills add rainDevs/software-diagram-skills
```

The [`skills` CLI](https://github.com/vercel-labs/skills) finds the four skills and installs them
into the agents it detects on your machine.

### By hand

Clone the repo, then copy the folders under `skills/` into your agent's skills folder:

| Agent | Skills folder (all projects) |
|---|---|
| Claude Code | `~/.claude/skills/` |
| Codex | `~/.agents/skills/` |
| OpenCode | `~/.config/opencode/skills/` (it also reads `~/.claude/skills/` and `~/.agents/skills/`) |

Use `.claude/skills/` or `.agents/skills/` inside a project to install for that project only. If
your agent's version uses a different folder, its documentation is the authority.

PowerShell (example for Claude Code; swap the folder for other agents):

```powershell
git clone https://github.com/rainDevs/software-diagram-skills.git
New-Item -ItemType Directory -Force "$HOME\.claude\skills" | Out-Null
Copy-Item -Recurse -Force software-diagram-skills\skills\* "$HOME\.claude\skills\"
```

macOS and Linux:

```bash
git clone https://github.com/rainDevs/software-diagram-skills.git
mkdir -p ~/.claude/skills && cp -r software-diagram-skills/skills/* ~/.claude/skills/
```

Restart the agent so it loads the new skills.

## The draw.io MCP (optional)

The [draw.io MCP](https://github.com/jgraph/drawio-mcp) (`@drawio/mcp`, from the draw.io makers)
lets an agent write and read back one page of a `.drawio` file at a time. The skills do not need
it: without it they write the whole file themselves. With it they can check each page after
writing it.

If the MCP is missing, the diagram skills ask once whether to add it for you. Adding it changes
your agent settings and takes effect after a restart; the diagram is drawn either way. To add it
yourself (needs Node.js):

```powershell
claude mcp add --scope user drawio -- npx -y @drawio/mcp@latest
codex mcp add drawio -- npx -y @drawio/mcp@latest
opencode mcp add drawio --global -- npx -y @drawio/mcp@latest
```

Run the line for your agent. `@latest` makes `npx` fetch the newest version each time the server
starts.

## Checks that come with each diagram skill

Each diagram skill carries two small Node.js scripts (Node 18 or newer, no dependencies):

- `check-drawio.mjs <file> <flowchart|dfd|deployment>` checks page size, the drawing area, the page
  header, the grid, unique ids, edge sources and targets, and font sizes.
- `viewer-url.mjs <file>` prints a draw.io viewer link for each page so you can look at it.

The scripts cannot see crossing lines or labels on lines. The skills look at the rendered pages for
those where the agent has a browser.

## Examples

[`examples/sample-app`](examples/sample-app) is a small shop-ordering web app with sign-in, two
roles and three modules. It holds the `system-analysis` result and the three diagrams. The
flowchart there is an excerpt (sheet 1 and the Users module); see that folder's README.

[`examples/sample-cli`](examples/sample-cli) is a command-line tool with no sign-in, roles, modules,
database or server. It shows what the skills do for a project the exact layouts do not cover: they
keep every general rule, place the rest themselves, and say which parts they placed.

Open any `.drawio` file in [draw.io](https://app.diagrams.net/) or the VS Code draw.io extension.

## The original prompts

[`prompts/`](prompts) holds the three prompts the skills are built from. They still work pasted
into any AI chat; the skills add the project analysis, the checks and the install steps.

## Contributing

The rules in each skill's `references/rules.md` are copied word for word from the matching file in
`prompts/`; a test keeps them equal. Files shared by the three diagram skills live in `shared/` and
are copied into each skill by `node tools/sync-shared.mjs` (each skill must stay self-contained so
it installs on its own). After a change:

```powershell
node tools/sync-shared.mjs
node --test
```

## Licence

MIT, see [LICENSE](LICENSE).
