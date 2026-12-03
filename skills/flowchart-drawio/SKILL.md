---
name: flowchart-drawio
description: Draw a print-ready system flowchart of a software project as a draw.io (.drawio) file - a system-flow sheet (sign-in, menu, modules) plus one sheet per module with its actions, checks, database steps and errors - on US Letter pages with exact layout rules. Use when asked for a flowchart, system flowchart, program flow or process flow of an app.
---

# System flowchart (draw.io)

Draw the system flowchart of the user's project as `docs/diagrams/flowchart.drawio` (or the path
the user names): sheet 1 is the system flow, then one or more sheets per module, all on US Letter
portrait pages. The exact layout rules are in `references/rules.md`; follow them number for number.

## 1. Gather the facts

If `docs/system-model.md` exists, read it. If not, tell the user there is none (the
`system-analysis` skill writes one) and gather only the facts below by reading the project's
routes, controllers, validation rules, models and docs. Say in your report which source you used.

The facts a flowchart needs, with where they sit in the system model:

- User roles and what each may open (headings 2 and 3).
- Modules: code (2-3 capitals), name, roles allowed (heading 4).
- For each module action: inputs, checks, what is saved and to which table, errors shown
  (heading 4).
- Sign-in rules, for example lockout and session timeout (heading 5).
- Database table names to quote in the boxes (heading 6).

Never invent a feature, check, message or table the project does not have. A project without
sign-in or roles is fine: see "Projects these layouts do not cover" in `references/rules.md`.

## 2. draw.io MCP

Follow `references/drawio-mcp-setup.md` once, before building. The MCP is optional.

## 3. Build

Follow `references/rules.md` for every symbol, flow rule, sheet structure and position, and
`references/build-and-verify.md` for writing the file, checking it and looking at it. The diagram
type for the checker is `flowchart`.

Sheets are named "1 System Flow", "2 Module Name", ... as the rules say, in one `.drawio` file.

## 4. Check before you finish

Fix anything that fails, then check again.

[ ] No arrow goes from a diamond directly to another diamond.
[ ] Every diamond has Yes and No exits (or one labelled exit per action for "Choose action?").
[ ] Every arrow has a valid source and target; no duplicate ids on any sheet.
[ ] Every sheet is pageWidth 850 x pageHeight 1100, and every shape, label and bend point is inside
    x 50-800, y 50-1050; every sheet is at least 85% scale.
[ ] Every sheet has its header (the sheet name, same as its tab name) at x 50, y 50, and nothing else
    is above y 90.
[ ] Every shape is centred on the layout grid and uses its size from section 2.
[ ] No arrow goes back up the page, crosses another arrow or passes through a shape; no label covers
    a line or a shape; no text is smaller than 9 or overflows its shape.
[ ] Every circle connector letter has a matching circle on the same sheet; every off-page code that
    leaves a sheet starts another sheet (or is M).
[ ] Every module of the system appears on sheet 1 and has its own sheet(s).
[ ] Wording follows section 2; only the system's real checks, tables and messages are used.
[ ] Black and white only.
[ ] The .drawio opens (list_pages shows every sheet in order) and the draw.io rendering of every
    sheet shows no overlaps, crossings or overflowing text.
Report: number of sheets, the scale of each sheet, and anything in the system you could not place.

Also run `scripts/check-drawio.mjs` as `build-and-verify.md` says, and fix every line it prints.
Where the checklist names `list_pages` and you have no draw.io MCP, the checker plus looking at
the rendered pages (see `build-and-verify.md`) is the check that the file opens.

## 5. Report

Give the report line above, and add:

- which source the facts came from (system model or project code),
- the parts you laid out without an exact rule in `references/rules.md`, if any,
- which checks you could only verify from the numbers (if you could not render),
- a reminder to restart the agent, if you just added the draw.io MCP.
