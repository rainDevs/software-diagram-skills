---
name: data-flow-diagram-drawio
description: Draw a print-ready Gane-Sarson data flow diagram (DFD) of a software project as a draw.io (.drawio) file - a Level 0 context diagram plus Level 1 pages per user role showing processes, data stores and every labelled data flow - on US Letter pages with exact layout rules. Use when asked for a DFD, data flow diagram, context diagram or Level 0 / Level 1 diagram of an app.
---

# Data flow diagram (draw.io)

Draw the data flow diagram of the user's project as `docs/diagrams/data-flow-diagram.drawio` (or
the path the user names): one page for Level 0 (the context diagram) and one or more Level 1 pages
per user role, on US Letter portrait pages. The exact layout rules are in `references/rules.md`;
follow them number for number.

## 1. Gather the facts

If `docs/system-model.md` exists, read it. If not, tell the user there is none (the
`system-analysis` skill writes one) and gather only the facts below by reading the project's
routes, controllers, models, migrations and docs. Say in your report which source you used.

The facts a data flow diagram needs, with where they sit in the system model:

- External entities: the user roles and the outside systems the app talks to, and what each may do
  (heading 2). Someone who only shows something to a user is not an entity.
- Data stores: the main database tables, numbered D1, D2, ..., with child tables grouped with
  their parent; technical tables left out (heading 6).
- Processes: the system's functions (modules), each with what comes in from the user, what goes
  out to the user, and the stores it reads and writes, including cascade deletes (heading 4).
- The permission table: which role may use which process (heading 3).

Every flow must match what the code really does: never draw a flow a role cannot perform, a table
access that does not happen, or a process the system does not have. A project with a single kind
of user, or no database, is fine: see "Projects these layouts do not cover" in
`references/rules.md`.

## 2. draw.io MCP

Follow `references/drawio-mcp-setup.md` once, before building. The MCP is optional.

## 3. Build

Follow `references/rules.md` for every symbol, naming rule, Level 0 and Level 1 position, and
`references/build-and-verify.md` for writing the file, checking it and looking at it. The diagram
type for the checker is `dfd`.

Pages are named "Level 0 - Context", then "Level 1 - <Role>" (or "Level 1 - <Role> (1 of n)") from
the most privileged role to the least, in one `.drawio` file.

## 4. Check before you finish

Fix anything that fails, then check again.

[ ] Level 0 has one process, every entity, no data stores, and one IN and one OUT flow per entity.
[ ] Each Level 1 page shows one role, only the processes that role may use, numbered from 1.0.
[ ] Every process has exactly one flow in from and one flow out to the entity.
[ ] Every data flow is dotted and labelled with the data it carries; the only solid arrows join
    processes in order.
[ ] Every store access matches the code (reads vs writes, including cascade deletes).
[ ] Every page is pageWidth 850 x pageHeight 1100, and every shape, label and bend point is inside
    x 50-800, y 50-1050.
[ ] Every page has its header (the page name, same as its tab name) at x 50, y 50, and nothing
    else is above y 90.
[ ] Every shape position and size is a multiple of 10; shapes are at least 20 units apart.
[ ] No label covers a line, a shape or another label; no two lines overlap; no line crosses a shape;
    every Level 1 role flow attaches to the role box's right side; lanes follow the ordering rules.
[ ] No text is smaller than 10 or overflows its shape.
[ ] Every id is unique per page and every arrow has a valid source and target.
[ ] The .drawio opens (list_pages shows every page in order) and the draw.io rendering of every page
    shows no overlaps, crossings or overflowing text.
[ ] Notes: what each role cannot open, the repeated-store note, the shared-abilities note.
Report: the pages made, the processes per role, the stores used, and anything you could not place.

Also run `scripts/check-drawio.mjs` as `build-and-verify.md` says, and fix every line it prints.
Where the checklist names `list_pages` and you have no draw.io MCP, the checker plus looking at
the rendered pages (see `build-and-verify.md`) is the check that the file opens.

## 5. Report

Give the report line above, and add:

- which source the facts came from (system model or project code),
- the parts you laid out without an exact rule in `references/rules.md`, if any,
- which checks you could only verify from the numbers (if you could not render),
- a reminder to restart the agent, if you just added the draw.io MCP.
