# Prompt: UML Deployment Diagram in draw.io

A reusable prompt for generating the UML deployment diagram of **any** application as a draw.io (`.drawio`) file, laid out on one US Letter page. Copy everything inside the block below, fill in the `{{...}}` parts, and give it to the AI (or follow it by hand).

---

````text
You are creating the UML DEPLOYMENT DIAGRAM of the application described below, as one draw.io file
(`{{OUTPUT_FILE_NAME}}.drawio`, one page).
Follow every rule in this prompt exactly. Where a rule gives a number, use that number; do not
estimate or "eyeball" positions. The result must be clean, uncluttered and readable when printed.

==================================================================
1. THE DEPLOYMENT (fill in)
==================================================================
System name: {{SYSTEM_NAME}}
How it is really deployed (in plain words): {{e.g. "one PC is the server; staff use phones on the
same Wi-Fi LAN; the admin uses the server PC's own browser"}}

Devices (physical machines), with operating system and how many:
- {{SERVER DEVICE}} ({{OS, stack e.g. Windows, XAMPP / Ubuntu, Docker}})
- {{NETWORK DEVICE e.g. Wi-Fi router / access point}}
- {{CLIENT DEVICE e.g. Staff mobile phone}} (x {{n}})
- ...

Execution environments on each device (web server + language, database server, browsers, runtimes),
with versions and the settings that matter (modules, ports, TLS):
- {{e.g. Apache 2.4 + PHP 8 (mod_rewrite, HTTPS :443)}}
- {{e.g. MySQL 8 / MariaDB / PostgreSQL}}
- {{e.g. Web browser (admin) / Mobile browser}}

Artifacts deployed in each environment (application code, database, file storage, backups), each with
its real name or path:
- {{e.g. "MyShop web app: index.php, app/, assets/"}}
- {{e.g. "database myshop_db: users, customers, orders, ..."}}
- {{e.g. uploaded files storage/uploads; backups storage/backups}}

Hardware parts that matter for a feature (camera, scanner, printer): {{...}}

Connections between them (protocol, port, where): {{e.g. phone browser - web server: HTTPS 443 over
the LAN; app - database: TCP 3306, localhost; admin browser - web server: HTTP localhost}}

Constraints worth a note (security, offline use, clocks, things not configured yet): {{...}}

If anything is missing, read the project's README, configuration (.env, docker-compose, server
config), code and requirements to fill it in, and ask the user only about how it is physically
deployed (which machine is the server, which devices the users use, how they connect). Never draw a
server, service, port or library the system does not have. If a feature needs something the
deployment does not have yet (for example HTTPS for using the camera on phones), still draw the
deployment the feature needs and say in a note that it is not set up yet.

==================================================================
2. UML ELEMENTS AND draw.io STYLES (black and white)
==================================================================
| UML element                  | Look                                            | draw.io style start |
|------------------------------|-------------------------------------------------|---------------------|
| «device» node                | 3D box (white), title top-left, bold            | `shape=cube;size=12;direction=south;verticalAlign=top;align=left;spacingTop=4;spacingLeft=8;spacingRight=14;container=1;collapsible=0;fontStyle=1;` fill #ffffff |
| «execution environment» node | 3D box, light grey, nested inside its device    | same as device, fill #f5f5f5, not bold (bold only the name line) |
| «artifact»                   | rectangle + small document icon top-right       | `rounded=0;spacingLeft=4;spacingRight=16;align=left;verticalAlign=top;` fill #ffffff; icon: a child `shape=note;size=5;` 11 x 14 placed 5 units from the top-right corner |
| «device part» (camera, ...)  | plain rectangle inside its device               | `rounded=0;align=center;verticalAlign=middle;` |
| Communication path           | plain solid line, NO arrowheads                 | `endArrow=none;startArrow=none;rounded=0;html=1;strokeColor=#000000;strokeWidth=1;` |
| Path label                   | «stereotype» on line 1, details on line 2       | `text;html=1;align=left;verticalAlign=middle;fontSize=10;fillColor=#ffffff;strokeColor=none;` |
| Note                         | UML note (folded corner)                        | `shape=note;size=14;align=left;verticalAlign=top;spacingLeft=8;spacingTop=4;fontSize=10;` |

Every style also has `whiteSpace=wrap;html=1;fillColor=...;strokeColor=#000000;fontColor=#000000;`.
Font 12 for devices, 11 for environments, 10 for artifacts, device parts, path labels and notes,
14 bold for the page header. Never smaller than 10. No colours other than white, light grey #f5f5f5
and black. No shadows, gradients, images or icons other than the artifact document icon.

Labels (HTML, lines separated by <br>):
- Line 1: the stereotype in guillemets: «device», «execution environment», «artifact», «device part».
- Line 2: the name in bold, e.g. <b>Apache 2.4 + PHP 8</b>.
- Line 3 (optional): the settings or contents that matter, e.g. "mod_rewrite, HTTPS :443",
  "users, customers, orders, ...", "storage/uploads", "(http://localhost/app)".
  At most about 40 characters per line; shorten lists with ", ..." rather than wrapping to 5 lines.
- Multiple identical client devices: one node with "(x n)" in its name.
- Communication path labels: «HTTPS (TLS)» + "port 443"; «HTTP» + "localhost";
  «TCP/IP» (or «PDO», «JDBC», «ODBC») + "port 3306, localhost"; «LAN» + "Ethernet / Wi-Fi"; «Wi-Fi».

==================================================================
3. PAGE, GRID AND READABILITY RULES
==================================================================
Page: US Letter 8.5 x 11 in, portrait. draw.io uses 100 units per inch: set
  <mxGraphModel pageWidth="850" pageHeight="1100" page="1" grid="1" gridSize="10" ...>.
Drawing area: keep a 50-unit (0.5 in) empty edge on all four sides. Every shape, label, line and
  bend point must lie inside x 50-800, y 50-1050 (750 x 1000).
Page header: the page shows its page name, exactly as its tab name ("Deployment Diagram"), in a
  text cell 750 x 26 at x 50, y 50, style `text;html=1;align=center;verticalAlign=middle;fontStyle=1;
  fontSize=14;fillColor=none;strokeColor=none;fontColor=#000000;`. The drawing starts at y 90 or lower.

Readability (all mandatory):
- Grid: every shape's x, y, width and height (page or parent-relative) is a multiple of 10, except
  the 11 x 14 artifact icon.
- Spacing: at least 20 units between sibling shapes and between a child and its parent's border;
  at least 10 units between a label and any shape, line or other label it does not belong to.
- Title block: the text lines of a node that has children (stereotype, name, settings) must never
  touch a child. A title line is 16 units tall in a «device» (font 12) and 14 in an «execution
  environment» (font 11), plus 4 at the top. The first child starts 20 units below the last title
  line, rounded up to a multiple of 10: in a device with 2 title lines at y 60, with 3 lines at
  y 80; in an environment with 2 title lines at y 60, with 3 lines at y 70.
- Lines: straight vertical or horizontal, at most one right-angle bend. No line passes through a
  shape it does not connect, no two lines overlap or cross.
- Labels: a path label sits BESIDE its line (10 units right of a vertical line, 6 units above a
  horizontal line), never on it, never on a box.
- Text must fit inside its box without overflow: if it would not, make the box bigger (in steps of
  10) and move what is below it down, never smaller text.

==================================================================
4. LAYOUT (exact positions for the usual one-server, one-network, one-client setup)
==================================================================
Top to bottom: the SERVER device (the biggest box), the NETWORK device, the CLIENT device, the NOTES.
Nesting is real containment: execution environments are children (parent=) of their device, and
artifacts are children of their execution environment. Child coordinates are relative to the parent.

Page positions (the server title has 3 lines, so its children start at y 80):
  Header         x 50,  y 50,  750 x 26
  Server device  x 50,  y 90,  750 x 420
  Router         x 300, y 570, 250 x 70     (centred under the server: centre x 425)
  Client device  x 300, y 700, 250 x 220    (centred under the router)
  Notes          x 50,  y 950, 750 x 90

Inside the server (relative to the server box):
  App / web environment   x 20,  y 80,  380 x 320   (left; 3-line title)
  Database environment    x 480, y 80,  240 x 160   (top-right; 80 units right of the app env;
                                                      2-line title: stereotype + name)
  Local browser env       x 480, y 260, 240 x 140   (bottom-right, 2-line title; only if the server
                                                      is also used as a workstation)
Put an environment's settings (port, URL) in its artifact or on its path label when that keeps its
title at 2 lines; the sizes above assume the line counts shown.
Inside the app environment: up to 3 artifacts 340 x 60, stacked from y 70 with 20 between them
  (y 70, 150, 230), x 20. Two small artifacts may share a row at 160 x 60 each, 20 apart. More than
  3 rows: group them into one artifact per folder rather than shrinking text.
Inside the database environment: one artifact 200 x 80 at x 20, y 60.
Inside the local browser environment: one artifact 200 x 60 at x 20, y 60.
Inside the client device (2-line title): its browser environment x 20, y 60, 210 x 140 (2-line
  title), holding its artifact (e.g. the page it opens) 170 x 60 at x 20, y 60; a «device part»
  (camera) goes beside or below it only if the device is made taller to keep the 20-unit spacing.

Lines (page coordinates):
- Server -> router -> client: straight vertical lines along centre x 425, from the bottom centre of
  one box to the top centre of the next. Path labels 10 units right of each line (x 435), 30 tall,
  vertically centred in the 60-unit gap (y 525 and y 655).
- App env <-> database env: straight horizontal line at page y 250, from the app env's right side
  (page x 450) to the database env's left side (page x 530). Label centred in the 80-unit gap
  (x 454, 72 wide, align=center), directly above the line (its bottom 6 units above it).
- App env <-> local browser env: the same at page y 420 (the browser env's middle).
- Client browser env -> app env (the application link): leaves the client browser env's left side
  (page x 320, y 830), runs left to the lane x 200 (left of the router, inside the app env's width),
  then straight up into the bottom of the app env (page y 490) at page x 200. One bend. Label 10
  units right of the vertical part (x 210), vertically centred in the gap between the server and
  the router.
- When a label is centred in a gap or box, give it `align=center`; otherwise `align=left`.

If the deployment has more devices (more clients, a second server, a load balancer), keep the same
order (servers top, network middle, clients bottom) and spread boxes of the same row evenly across
x 50-800 with at least 40 units between them; shrink the notes or the client height before anything
leaves the drawing area. For a cloud or multi-server deployment add one «device» (or «node» for a
VM or container host) per server, the load balancer or reverse proxy between the clients and the app
servers, and the database server below the app servers.

==================================================================
5. CONNECTION POINTS (important draw.io detail)
==================================================================
Every communication path is attached to its two nodes (source and target set) with explicit
exitX/exitY/entryX/entryY plus exitDx=0;exitDy=0;entryDx=0;entryDy=0;exitPerimeter=0;entryPerimeter=0;
The UML node shape (`shape=cube;direction=south`) is drawn ROTATED, and draw.io rotates its connection
points with it. To attach at the point (X, Y) of a node box (0..1, from its top-left), write
exitX = Y and exitY = 1 - X (the same for entry). Examples:
  top centre (0.5, 0)    -> exitX=0;   exitY=0.5
  bottom centre (0.5, 1) -> exitX=1;   exitY=0.5
  left middle (0, 0.5)   -> exitX=0.5; exitY=1
  right at 23% (1, 0.23) -> exitX=0.23;exitY=0
Plain rectangles (artifacts, device parts, notes) are not rotated: use (X, Y) as is.
Choose the points so horizontal links are exactly horizontal (same page y at both ends) and vertical
links exactly vertical (same page x at both ends). Give any bend as <Array as="points">.

==================================================================
6. NOTES BOX (always include)
==================================================================
Number the notes, one or two lines each. Include, as they apply:
1. Requirements the deployment must meet that are not obvious from the boxes (e.g. "Phone browsers
   allow the camera only on HTTPS (or localhost): the web server needs a TLS certificate the phones
   trust"), and say plainly if it is not configured yet.
2. Whether internet access is needed (e.g. "No internet is needed: all browser libraries are bundled").
3. Which clock or source of truth the system trusts (e.g. "Order times use the server's clock").
4. Other ways in (e.g. "Any other PC on the LAN can open the admin pages through the router").
If the notes need more than 100 units of height, make the notes box taller and the client device
shorter (never below its contents + 20).

==================================================================
7. HOW TO BUILD IT
==================================================================
- Write uncompressed draw.io XML: <mxfile><diagram name="Deployment Diagram"><mxGraphModel
  pageWidth="850" pageHeight="1100" ...><root><mxCell id="0"/><mxCell id="1" parent="0"/> ...
- Use the draw.io MCP if it is available (its tools include `set_page`, `list_pages` and
  `get_page`; look for them before you start). `set_page` can only replace a page inside a file that
  already exists, so first create the file yourself (file-write tool) as a skeleton: an <mxfile>
  with one <diagram name="Deployment Diagram"> holding an empty <mxGraphModel pageWidth="850"
  pageHeight="1100"> with only cells "0" and "1". Then fill the page with `set_page` (path, page =
  "Deployment Diagram", content = a bare <mxGraphModel> element with no <diagram> tag). Do not use
  `open_drawio_xml` for the final file: it drops the explicit exit/entry points this prompt
  requires. Read the page back with `list_pages` / `get_page` and compare it to what you wrote
  (page size, cell count, every edge's source and target).
- Without the draw.io MCP: write the whole file yourself as uncompressed XML with the same content.
- If you cannot render (no browser), say so in your report and name the checks below that you could
  only verify from the numbers.
- Render it in the real draw.io viewer before finishing (viewer.diagrams.net with the diagram in the URL
  fragment: "#R" + base64 of the raw-deflated XML, URL-encoded). Only the real renderer shows rotated
  connection points, label overlaps and text that wraps badly; fix them and render again.
- All ids unique; every edge has a valid source and target.

==================================================================
8. CHECK BEFORE YOU FINISH (fix anything that fails, then check again)
==================================================================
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
````

---

## Notes for using it

- **With an AI coding agent**, point it at the project folder as well. The README, config files and code tell it the stack, ports, storage paths and libraries.
- **The one thing the code cannot tell it** is the physical setup: which machine is the server, and which devices users have and how they connect. Write that in section 1, or let the agent ask you.
- **For other paper sizes**, change section 3. A4 portrait is 827 × 1169 units; the drawing area is always the page minus 50 units on each side.
