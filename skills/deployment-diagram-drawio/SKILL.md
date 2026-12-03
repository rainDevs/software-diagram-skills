---
name: deployment-diagram-drawio
description: Draw a print-ready UML deployment diagram of a software project as a draw.io (.drawio) file - devices, execution environments, deployed artifacts and labelled communication paths with protocols and ports, plus notes on requirements - on one US Letter page with exact layout rules. Use when asked for a deployment diagram, infrastructure diagram or hosting diagram of an app.
---

# UML deployment diagram (draw.io)

Draw the deployment diagram of the user's project as `docs/diagrams/deployment-diagram.drawio` (or
the path the user names): one US Letter portrait page. The exact layout rules are in
`references/rules.md`; follow them number for number.

## 1. Gather the facts

If `docs/system-model.md` exists, read it (headings 7 and 8). If not, tell the user there is none
(the `system-analysis` skill writes one) and gather only the facts below by reading the project's
README, `.env.example`, docker-compose, server config, code and requirements. Say in your report
which source you used.

The facts a deployment diagram needs:

- Devices (physical machines) with operating system and how many.
- Execution environments on each device: web server and language, database server, browsers,
  runtimes, with versions and the settings that matter (modules, ports, TLS).
- Artifacts deployed in each environment (application code, database, file storage, backups),
  with real names or paths.
- Hardware parts a feature needs (camera, scanner, printer).
- Connections between them: protocol, port, where.
- Constraints worth a note: security, offline use, clocks, things not configured yet.

**The one thing the code cannot tell you** is how it is physically deployed: which machine is the
server, which devices people use, how they connect. If the system model does not answer it
(heading 8), ask the user these questions before drawing, and record the answers. Never guess.

Never draw a server, service, port or library the project does not have. If a feature needs
something the deployment does not have yet (for example HTTPS for using the camera on phones),
still draw the deployment the feature needs and say in a note that it is not set up yet. A project
with several servers, a cloud setup, or no network at all is fine: see "Projects these layouts do
not cover" in `references/rules.md`.

## 2. draw.io MCP

Follow `references/drawio-mcp-setup.md` once, before building. The MCP is optional.

## 3. Build

Follow `references/rules.md` for every element, style, position and connection point, and
`references/build-and-verify.md` for writing the file, checking it and looking at it. The diagram
type for the checker is `deployment`. The single page is named "Deployment Diagram".

## 4. Check before you finish

Fix anything that fails, then check again.

[ ] Every device, execution environment and artifact of the real deployment is drawn, nested correctly,
    with its stereotype on line 1 and its name in bold.
[ ] Every communication path is a plain line (no arrowheads) with a «protocol» label and port/place.
[ ] In the real draw.io rendering every line is straight or has one bend, ends on the right side of the
    right box, and no label covers a line, a box or another label.
[ ] The page is pageWidth 850 x pageHeight 1100, and everything is inside x 50-800, y 50-1050.
[ ] The page has its header ("Deployment Diagram") at x 50, y 50, and nothing else is above y 90.
[ ] Every shape position and size is a multiple of 10 (except the artifact icon), with at least 20
    units between shapes and their parent's border.
[ ] No text is smaller than 10 or overflows its box.
[ ] The notes state the deployment requirements, internet use, the trusted clock and other ways in,
    and anything not set up yet.
[ ] The .drawio opens (list_pages) and its draw.io rendering matches what you wrote.
Report: the nodes and paths drawn, the calls you made about the deployment, and anything not set up yet.

Also run `scripts/check-drawio.mjs` as `build-and-verify.md` says, and fix every line it prints.
Where the checklist names `list_pages` and you have no draw.io MCP, the checker plus looking at
the rendered page (see `build-and-verify.md`) is the check that the file opens.

## 5. Report

Give the report line above, and add:

- which source the facts came from (system model, project code, or the user's answers),
- the parts you laid out without an exact rule in `references/rules.md`, if any,
- which checks you could only verify from the numbers (if you could not render),
- a reminder to restart the agent, if you just added the draw.io MCP.
