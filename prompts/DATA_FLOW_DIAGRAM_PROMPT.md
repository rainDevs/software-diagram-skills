# Prompt: Data Flow Diagram (DFD) in draw.io

A reusable prompt for generating the data flow diagram of **any** application as a draw.io (`.drawio`) file: a Level 0 context diagram plus one Level 1 diagram per user role, laid out on US Letter pages. Copy everything inside the block below, fill in the `{{...}}` parts, and give it to the AI (or follow it by hand).

---

````text
You are creating the DATA FLOW DIAGRAM of the application described below, as one draw.io file
(`{{OUTPUT_FILE_NAME}}.drawio`) with one page for Level 0 and one or more Level 1 pages per user role.
Follow every rule in this prompt exactly. Where a rule gives a number, use that number; do not
estimate or "eyeball" positions. The result must be clean, uncluttered and readable when printed.

==================================================================
1. THE SYSTEM (fill in)
==================================================================
System name: {{SYSTEM_NAME}}
Short description: {{ONE_OR_TWO_SENTENCES}}

External entities = the user roles and outside systems (name, what each may do):
{{ROLE_1}} - {{WHAT_ROLE_1_CAN_DO}}
{{ROLE_2}} - {{WHAT_ROLE_2_CAN_DO}}
...
(Only people or systems that send data into the system or get data out of it are entities.
Someone who only shows something to a user, for example a customer showing a printed receipt to a
staff member, is not an entity. An outside system the app talks to, such as a payment gateway or an
email service, IS an entity.)

Data stores = the main database tables (number them D1, D2, ...):
D1 {{table}}  D2 {{table}}  ...
(Group child tables with their parent when they are always used together, e.g. "D3 orders" holds
orders and their order items. Leave out purely technical tables such as sessions, login-attempt
logs, caches, queues and migrations.)

Processes = the system's functions (modules), each with its inputs, outputs and the tables it
reads and writes:
{{PROCESS NAME}}: in from user {{...}}; out to user {{...}}; reads {{D#}}; writes {{D#}}
...

Permission table (which role may use which process): {{PERMISSIONS}}

If anything above is missing, read the project's code, routes, controllers, models, migrations and
requirements to fill it in. Every flow must match what the code really does: never draw a flow a
role cannot perform, a table access that does not happen, or a process the system does not have.

==================================================================
2. SYMBOLS (Gane-Sarson style)
==================================================================
| Element                  | Shape                                   | draw.io style start / fill |
|--------------------------|-----------------------------------------|----------------------------|
| External entity (role)   | rounded rectangle, white                | `rounded=1;arcSize=20;` fill #ffffff, stroke #000000 |
| Process                  | rectangle, light blue                   | `rounded=0;` fill #dae8fc, stroke #6c8ebf |
| Data store               | cylinder, white                         | `shape=cylinder3;backgroundOutline=1;size=10;verticalAlign=top;spacingTop=22;` fill #ffffff, stroke #000000 |
| Data flow                | DOTTED arrow, labelled                  | `endArrow=classic;endSize=6;dashed=1;dashPattern=1 3;rounded=0;html=1;` stroke #000000 |
| Order of processes       | SOLID arrow, no label (process to next) | `endArrow=classic;endSize=6;rounded=0;html=1;` stroke #000000 |
| Note                     | rectangle, light yellow                 | fill #fff2cc, stroke #d6b656, `align=left;verticalAlign=top;spacingLeft=6;spacingTop=4;` font 10 |
| Flow label               | text with white background              | `text;html=1;align=center;verticalAlign=middle;fillColor=#ffffff;strokeColor=none;fontSize=11;` |

All shapes also have: `whiteSpace=wrap;html=1;fontSize=12;fontColor=#000000;`

Naming:
- Process label: number on line 1, name on line 2 ("1.0<br>Sign-in and User Management").
  Level 0 has one process numbered "0" named after the system.
- Store label: "D#" on line 1, table name on line 2 ("D4<br>orders"). The label starts below the
  top curve of the cylinder (verticalAlign=top;spacingTop=22) so the curve never crosses the text.
- Entity label: the role name only ("Admin", "Customer", "Payment Gateway").
- Flow labels say WHAT DATA moves, as a short noun phrase: "Credentials", "Order details",
  "Payment result", "Save order", "Read products". Writes start with a verb of change
  (Save, Create / update / delete, Update, Delete); reads start with "Read".
- A two-way exchange is TWO arrows with two labels (one in, one out), never one double-headed arrow
  between an entity and a process. The only double-headed arrow allowed is "read all / replace all"
  between a backup/restore process and an "all data stores" cylinder.

==================================================================
3. PAGE, GRID AND READABILITY RULES (apply to every page)
==================================================================
Page: US Letter 8.5 x 11 in, portrait. draw.io uses 100 units per inch, so on every page set
  <mxGraphModel pageWidth="850" pageHeight="1100" page="1" grid="1" gridSize="10" ...>.
Drawing area: keep a 50-unit (0.5 in) empty edge on all four sides. Every shape, label, arrow and
  bend point must lie inside x 50-800, y 50-1050 (750 x 1000).
Page header: every page shows its page name, exactly as its tab name ("Level 0 - Context",
  "Level 1 - Admin (2 of 3)"), in a text cell 750 x 26 at x 50, y 50, style
  `text;html=1;align=center;verticalAlign=middle;fontStyle=1;fontSize=14;fillColor=none;
  strokeColor=none;fontColor=#000000;`. Nothing but the header is above y 90, and the first
  entity or process starts at y 130 or below (so labels growing upward from its flows stay below y 90).

Readability (all mandatory):
- Grid: every shape's x, y, width and height is a multiple of 10.
- Spacing: at least 20 units of empty space between any two shapes; at least 10 units between a
  label and any shape, line or other label it does not belong to.
- Lines: every line is straight (horizontal or vertical) or has right-angle bends only. No line
  passes through a shape, no two lines overlap or share a segment, and no two lines cross. Attach every arrow with explicit exitX/exitY/entryX/entryY plus exitPerimeter=0 and
  entryPerimeter=0, and give any bends as <Array as="points">, so draw.io does not reroute it.
- Labels: a label never sits on a line, never covers a shape or a store's D# label, and never touches
  another label. Labels are separate text cells (not edge labels) with a white background.
- Text: font 12 for shapes, 11 for flow labels, 10 for store-flow labels and notes, 14 bold for the
  page header. Never smaller than 10. Break label lines with <br>. Level 0 labels at most 3 lines
  of about 22 characters; Level 1 role-flow labels at most 2 lines of about 20 characters;
  store-flow labels exactly 1 line of at most 20 characters ("Read events", "Save order").
- Shape text must fit inside its shape without overflow: if it would not, make the shape taller
  (in steps of 10), never smaller text.
- Colours: only those in section 2. No shadows, gradients, images or icons.

==================================================================
4. LEVEL 0 - CONTEXT DIAGRAM (page 1, name "Level 0 - Context")
==================================================================
Layout: the process in the middle, the most privileged role ABOVE it, the next roles to its LEFT
and RIGHT, a fourth role BELOW it.

              [  top role  ]
               IN |   ^ OUT
                  v   |
  [left ] ---IN--> [   0    ] <--IN--- [right]
  [role ] <--OUT-- [ system ] --OUT--> [role ]
                  |   ^
              OUT v   | IN
              [ bottom role ]

Exact positions:
- Process "0" / "{{SYSTEM_NAME}}": 200 x 120 at x 320, y 310 (the drawing is centred on x 420).
- Top role (most privileged): 200 x 70 at x 320, y 140.
  * IN (role -> process): vertical line at page x 370 from the role's bottom (exitX=0.25;exitY=1)
    down to the process top (entryX=0.25;entryY=0).
  * OUT (process -> role): vertical line at page x 470 from the process top (exitX=0.75;exitY=0)
    up to the role's bottom (entryX=0.75;entryY=1).
  * IN label 150 wide at x 210 (its right edge 10 units left of its line), OUT label 150 wide at
    x 480 (10 units right of its line); both vertically centred in the gap y 210-310.
- Left role: 120 x 80 at x 50, y 330. Right role: 120 x 80 at x 670, y 330.
  * IN: straight horizontal line at 30% of the role's height (page y 354), role -> process.
  * OUT: straight horizontal line at 70% (page y 386), process -> role.
  * Set the process end at the same page y (its entryY/exitY = (y - 310) / 120).
  * Labels 130 wide, centred in the 150-unit gap (left: x 180; right: x 530): the IN label directly ABOVE its
    line (bottom 4 units above it), the OUT label directly BELOW its line (top 4 units below it).
- Bottom role (4th, if any): 200 x 70 at x 320, y 530, a mirror of the top role:
  * IN (role -> process): vertical line at page x 370 from the role's top up to the process bottom.
  * OUT (process -> role): vertical line at page x 470 from the process bottom down to the role's top.
  * Labels as for the top role, vertically centred in the gap y 430-530.
- Order of placement: the most privileged role on top, then left, right, bottom. Outside systems
  (payment gateway, email service) take the positions left after the user roles.
- With 5 or 6 roles: the 5th goes under the left role and the 6th under the right role, at y 530;
  the process grows to 200 x 320 (y 310-630) and the bottom role moves to y 730. Their arrows
  follow the side-role rules. With more than 6, put the extra roles on a second Level 0 page.
- Several items in one label are stacked one per line, at most 3 lines; group items if a role
  has more ("Order and payment details").
- No data stores on Level 0.
- A note 600 wide, centred (x 120), 30 units below the lowest shape or label, for shared abilities,
  e.g. "Admin can also process orders, the same way Staff does."

==================================================================
5. LEVEL 1 - ONE PAGE (OR MORE) PER ROLE (name "Level 1 - {{ROLE}}")
==================================================================
Layout (left to right):

  [Role]----------------IN----------------> [ 1.0 ] ----Read users----> (D1 users)
  [    ]<---------------OUT---------------- [     ]
  [    ]---+                                   |
  [    ]-+ |                                   v
         | +------------IN----------------> [ 2.0 ] --+
         |                                  [     ]   +--Read events--> (D3 events)
         +--------------OUT---------------- [     ]

  ROLE BOX     x 50-140    one small box at the TOP-LEFT of every sheet (not repeated down the page).
  ROLE LANES   x 150-220   one vertical lane per flow, 10 apart.
  ROLE LABELS  x 250-370   the labels of the role's flows, just left of the processes.
  PROCESSES    x 380-510   the role's processes in one column, 130 x 90, numbered 1.0, 2.0, ... from
                           the top, in the order the work is done (sign-in first, backup/restore last).
  STORE LANES  x 520-570   one vertical lane per store flow that changes height, 10 apart.
  STORE LABELS x 585-685   the labels of the store flows, just left of the stores.
  STORES       x 700-800   the data stores each process uses, 100 x 90 each, BESIDE that process.

Bands (one per process):
- Each process gets a band as tall as the larger of the process (90) and the stack of its stores
  (stores 90 tall, 30 apart: 1 store -> 90, 2 -> 210, 3 -> 330). The process and its store stack
  are centred in the band (the process top is (band - 90) / 2 below the band top).
- The first band starts at y 130; each next band starts 40 units below the previous band's bottom.
- Join each process to the next with a solid arrow from bottom centre (exitX=0.5;exitY=1) to top
  centre (entryX=0.5;entryY=0), no label.
- Number processes from 1.0 on each role's page (the same function may be 4.0 on one page and 2.0
  on another). Show only the processes that role may use (permission table). A process shared with
  a higher role keeps the same name and flows.

Role box and role flows (exactly two flows per process: IN = what the user gives, role -> process;
OUT = what the user gets back, process -> role):
- Every role flow leaves or enters the role box's RIGHT side (exitX/entryX = 1), never its top or
  bottom. It enters or leaves the process's LEFT side: IN at 30% of the process height, OUT at 70%.
- The role box top is level with the top of process 1.0. The flows of process 1.0 are straight
  horizontal lines at the heights of 1.0's IN and OUT points. The other flows leave the box at
  10-unit steps below 1.0's OUT line, in process order (2.0 IN, 2.0 OUT, 3.0 IN, ...), the first
  one 10 units below it. The box ends 20 units below its last flow, rounded up to a multiple of 10.
- Each other flow is drawn: right from the box to its lane, down the lane, right into the process
  (an OUT flow is the same path with the arrow at the box). Lanes: with L such flows on the sheet,
  the flow that leaves the box highest takes the rightmost lane (x 150 + 10 x (L - 1)), the next
  one the lane 10 to the left, and so on, so no two lines cross. At most 8 lanes (x 150-220), so
  at most 5 processes per sheet.
- Labels 120 wide at x 250, at most 2 lines, just left of the process: the IN label directly ABOVE
  its line (bottom 4 units above it), the OUT label directly BELOW its line (top 4 units below it).

Store flows:
- A store the process only reads: one arrow store -> process. Only writes: one arrow
  process -> store. Reads and writes: two arrows, one each way (the write above the read).
- On the store's left side: one arrow at 50% of its height; two arrows at 1/3 (write) and 2/3 (read).
- On the process's right side: with k store flows, the points are evenly spaced at i / (k + 1) of
  its height, i = 1..k, given to the flows in the same top-to-bottom order as their store ends.
- If a flow's two ends are at the same page y, it is one straight horizontal line. Otherwise it runs
  right from the process to its lane, up or down the lane, then right into the store. Lanes
  x 520-570, 10 apart: flows going UP take lanes from left to right in order of their start height
  (highest start = x 520); flows going DOWN take lanes from right to left in order of their start
  height (highest start = the rightmost lane used). The two groups may reuse the same lanes.
- Labels 100 wide at x 585, exactly 1 line of at most 20 characters, font 10, directly ABOVE the
  line's last horizontal part (the part that enters or leaves the store).
- Repeat a data store beside every process that uses it (same D# and name each time) instead of
  drawing long lines to one cylinder. Add the note: "A data store drawn more than once is the same
  store, repeated beside each process so the lines stay short."
- A process that touches every table (backup/restore) connects to one cylinder "D1 to D#" /
  "All data stores and files" with one double-headed arrow (`startArrow=classic;endArrow=classic;`)
  at 50% height, labelled "Read all data (backup)" above the line and "Restore all data" below it.
- Include side effects that change data: e.g. deleting a parent row also deletes child rows
  ("Delete order items").

Sheets:
- At most 5 processes per sheet, and stop earlier when the next band would pass y 900; the space
  below is for the notes. Continue the role on another sheet named "Level 1 - {{ROLE}} (1 of n)",
  "(2 of n)", ... (a role that fits on one sheet has no "(1 of 1)"). Each sheet has its own role
  box at the top-left, with only that sheet's flows; its process numbers continue (4.0, 5.0, ...).
- Each continued sheet ends with a note "Continued on Level 1 - {{ROLE}} (k of n) with process N.0".
- Notes go under the drawing, 750 wide, at x 50, the first starting 30 units below the lowest shape
  or label, each 30 tall (taller if its text wraps), stacked 20 units apart:
  * on every sheet: the repeated-store note;
  * on the role's last sheet: what this role cannot open, e.g. "Staff cannot open Users, Reports or
    Backup.";
  * on the most privileged role's last sheet: "{{ROLE}} can also do everything the other roles can."

==================================================================
6. FILE FORMAT
==================================================================
- Uncompressed draw.io XML: <mxfile> with one <diagram name="..."> per page, each holding
  <mxGraphModel pageWidth="850" pageHeight="1100" ...><root><mxCell id="0"/><mxCell id="1" parent="0"/>
  ...</root></mxGraphModel>.
- Page order: Level 0, then Level 1 pages from the most privileged role to the least.
- Every mxCell id is unique within its page; prefix by page and kind, e.g. "2_p3" (process),
  "2_d4_3" (store), "2_e17" (edge), "2_l17" (its label), "2_n1" (note), "2_h" (header).
- Every arrow has a valid source and target id.

==================================================================
7. HOW TO BUILD IT
==================================================================
- Use the draw.io MCP if it is available (its tools include `set_page`, `list_pages` and
  `get_page`; look for them before you start). With it:
  1. `set_page` can only replace a page inside a file that already exists, and cannot add pages. So
     first create `{{OUTPUT_FILE_NAME}}.drawio` yourself (file-write tool) as a skeleton: an
     <mxfile> with one <diagram name="..."> per page, named and ordered as in this prompt
     ("Level 0 - Context", then the Level 1 pages), each holding an empty <mxGraphModel
     pageWidth="850" pageHeight="1100"> with only cells "0" and "1".
  2. Fill each page with `set_page` (path, page = its exact name, content = a bare <mxGraphModel>
     element with no <diagram> tag), one page at a time. Do not use `open_drawio_xml` for the final
     file: it drops the explicit exit/entry points and bends this prompt requires.
  3. Read every page back with `list_pages` and `get_page`, and compare it to what you wrote: page
     names and order, pageWidth 850 / pageHeight 1100, the number of cells, and every edge's source
     and target. Fix any difference with `set_page`.
- Without the draw.io MCP: write the whole file yourself as uncompressed XML (section 6) with the
  same pages and content.
- Either way, render every page in the real draw.io viewer before finishing (viewer.diagrams.net with
  the page in the URL fragment: "#R" + base64 of the raw-deflated XML, URL-encoded). Only the real
  renderer shows labels covering lines, text that wraps or overflows, and lines that cross. Fix them
  in the file and render again until every page is clean.
- If you cannot render (no browser), say so in your report and name the checks below that you could
  only verify from the numbers.

==================================================================
8. CHECK BEFORE YOU FINISH (fix anything that fails, then check again)
==================================================================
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
````

---

## Notes for using it

- **With an AI coding agent**, point it at the project folder as well, so it can fill section 1 from the routes, models and permission table.
- **With the draw.io MCP**, the agent can write each page with `set_page` and read it back with `list_pages` / `get_page`.
- **If you only need one Level 1 diagram**, say "one Level 1 page for all roles" in section 1. Put the roles as separate entities on the left, and draw only the flows each role can perform.
- **For other paper sizes**, change section 3. A4 portrait is 827 × 1169 units; the drawing area is always the page minus 50 units on each side.
