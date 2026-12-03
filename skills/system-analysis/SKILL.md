---
name: system-analysis
description: Analyse a software project's code (routes, permission checks, validation, models, migrations, config, deployment files) and write docs/system-model.md - roles, permissions, modules and their actions, sign-in rules, data stores, deployment and open questions, each fact cited to its source file. Use before drawing flowcharts, data flow diagrams or deployment diagrams, or when asked to document a system's architecture, modules, roles, workflows or database tables.
---

# System analysis

Read a project and write `docs/system-model.md`: one reviewable file of facts that the diagram
skills (flowchart, data flow diagram, deployment diagram) draw from. Nothing in the file may be
something the project does not really have.

## 1. Read the project

Look at, in this order, whatever exists:

1. `README`, requirement or design docs.
2. Routes, controllers, handlers, CLI commands (the entry points a user or client can reach).
3. Permission and role checks (middleware, guards, policies, decorators).
4. Validation rules and the error or flash messages they show (quote them exactly).
5. Models, migrations or schema files (tables, columns, foreign keys, cascade deletes).
6. Config and deployment files: `.env.example`, `docker-compose`, server config, CI files.
7. Anything that talks to an outside system (payment, email, SMS, storage APIs).

For each action a user can take, note its inputs, the checks it makes in order, the message shown
on failure, the tables it reads and writes (including rows removed by a cascade), and what the
user gets back.

## 2. Write `docs/system-model.md`

Use the structure in `references/system-model-template.md`, with its nine headings unchanged.

- Cite the source after every fact as `path:line`.
- Quote error messages and rule values (lockout count, timeout minutes) exactly as the code has them.
- Group child tables with their parent (for example order items with orders) and number data
  stores D1, D2, ... Put technical tables (sessions, login attempts, caches, queues, migrations)
  under "Left out of diagrams".
- Give each module a code of 2-3 capital letters.
- If the project has no sign-in, no roles, or no database, say so under the heading. Do not invent
  them.
- If `docs/system-model.md` already exists, update it instead of overwriting: keep what the user
  edited, change only what the code now says differently, and tell the user what changed.

## 3. Ask about what the code cannot tell you

Heading 8 (Physical setup) is not in the code. Ask the user: which machine is the server, which
devices people use, how they connect (same Wi-Fi, internet, VPN). Record the answers. Anything
still unknown goes under heading 9, Open questions.

## 4. Finish

Show the user the open questions and ask them to review the file before any diagram is drawn.
Report: the roles, modules and data stores you found, and what you could not determine.
