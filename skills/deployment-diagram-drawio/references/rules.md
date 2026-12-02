# Rules

These are the exact drawing rules for this diagram. Where a rule shows a `{{...}}` value (for
example a role name), take it from `docs/system-model.md` or the facts you gathered. Every number
here is binding: use it, do not estimate or "eyeball" a position.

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


## Projects these layouts do not cover

The exact positions above are given for one server, one network device and one client. For any
other deployment (several servers, a cloud or container platform, a load balancer, no network at
all) keep every general rule - the element styles, labels, page, grid, spacing, fonts, straight
lines with at most one bend, connection points, notes - and use the exact positions wherever they
apply. Place the rest yourself on the same grid, as the multi-server paragraph in section 4 says:
servers on top, network devices in the middle, clients at the bottom, boxes of one row spread
evenly across x 50-800 with at least 40 units between them.

Examples:

- A command-line tool run on one laptop: one device, one execution environment, its artifacts;
  no network device, no client, no communication paths.
- A cloud deployment: one device (or node for a VM or container host) per server, the load balancer
  or reverse proxy between the clients and the app servers, the database server below the app
  servers.

List every part you laid out without an exact rule in your report. Never invent a server,
service, port or library the project does not have, and never decline a project because it does
not match.
