# Rules

These are the exact drawing rules for this diagram. Where a rule shows a `{{...}}` value (for
example a role name), take it from `docs/system-model.md` or the facts you gathered. Every number
here is binding: use it, do not estimate or "eyeball" a position.

==================================================================
2. FLOWCHART SYMBOLS (black and white only)
==================================================================
Use only these shapes, white fill (#ffffff), black lines and text (#000000), no colour, no shadows:

| Meaning                                   | Shape                      | draw.io style start                                   | Size (w x h) |
|-------------------------------------------|----------------------------|-------------------------------------------------------|--------------|
| Start / End / Logout                      | ellipse (terminator)       | `ellipse;`                                            | 120 x 40 |
| Process, function, description            | rectangle                  | `rounded=0;`                                          | 160 x 50 |
| Database action                           | rectangle, worded as SQL   | `rounded=0;`  text: "INSERT into DB `table`"          | 160 x 50 |
| Input by the user (select, type, upload)  | parallelogram              | `shape=parallelogram;perimeter=parallelogramPerimeter;fixedSize=1;size=16;` | 170 x 50 |
| Output to the user ("Display ...")        | parallelogram              | same as input                                         | 170 x 50 |
| Decision (yes/no question)                | diamond                    | `rhombus;`                                            | 140 x 70 |
| File or printout produced (CSV, PDF, ZIP) | multi-document             | `shape=mxgraph.flowchart.multi-document;strokeWidth=1;` | 150 x 60 |
| Module / sheet title                      | bold rectangle             | `rounded=0;fontStyle=1;`                              | 180 x 50 |
| On-page connector (loop back on the same sheet) | small circle with a capital letter (A, B, C) | `ellipse;fontStyle=1;` | 30 x 30 |
| Off-page connector (go to another sheet)  | pentagon pointing down, with a code | `shape=offPageConnector;rounded=0;size=0.3;fontStyle=1;` | 40 x 40 |
| Legend / key                              | plain rectangle, left-aligned text | `rounded=0;align=left;verticalAlign=top;spacingLeft=6;spacingTop=4;` | 750 wide |
| Arrow label (Yes, No, branch name)        | text with white background | `text;html=1;align=center;verticalAlign=middle;fillColor=#ffffff;strokeColor=none;fontSize=9;` | 24 x 14 (Yes/No) |

Every shape style also includes: `whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#000000;fontColor=#000000;fontSize=10;`
Use the sizes in the table for every shape of that kind, so the sheet looks even. A shape gets
bigger (in steps of 10) only when its text would not fit; text never gets smaller.

Wording:
- Title Case for actions: "Select Order", "Load Customer Record", "Download CSV File".
- Decisions are short questions ending in "?": "Valid credentials?", "Customer found?".
- Outputs start with "Display": Display "Customer not found", Display Error under the field.
- Database steps name the action and the table: INSERT into DB `orders`, UPDATE DB `orders` (status),
  DELETE from DB `users`.
- Keep each label to at most 2 lines of about 22 characters; break lines with `&lt;br&gt;` in the value.
  If it does not fit, shorten the wording rather than adding a third line.

==================================================================
3. FLOW RULES
==================================================================
R1. A decision (diamond) must NEVER connect directly to another decision. Every Yes/No arrow from a
    diamond lands on a rectangle, a parallelogram, a document, a terminator or a connector first.
    If two checks follow each other, insert the step that gathers what the next check needs, for example:
    Customer found? -> Yes -> "Load Customer Record" -> Active and not archived?
    Choose action? -> Delete -> "Select the User to Delete" -> Own account or last admin?
R2. Every decision has exactly two labelled exits: "Yes" and "No" (a "Choose action?" decision is the only
    exception: one exit per action, each labelled with the action name).
R3. The main path ("Yes", the happy path) goes straight DOWN, leaving the diamond's bottom point. The
    failure/error path goes RIGHT from the diamond's right point to a "Display ..." parallelogram on
    the same row, one column to the right.
R4. Never draw a line back up the page. A loop back (retry after an error) is drawn as an on-page
    connector: the error output points to a small circle "A" directly below it; a second circle "A"
    sits to the RIGHT of the step being returned to (same row, 20 units from its right edge, in the
    error column, which is always free on that row) and points left into the step's right side.
    Use the next letter (B, C, ...) for each different return point on the same sheet.
    Several errors returning to the same step all use the same letter.
R5. Returning to the main menu is an off-page connector "M" drawn directly under (or to the right of)
    the last step of a branch. Sheet 1 has a matching "M" leading into "Exit system?".
R6. Arrows are straight or have at most one right-angle bend. The only multi-bend arrows allowed are the
    fan-out from a "Choose action?" (or role check) decision: down to a horizontal bar, across, then down
    into each branch.
R7. Every arrow is attached to its source and target shape (source/target ids set), with explicit
    exit/entry points (exitX/exitY, entryX/entryY) so draw.io does not reroute it.
R8. Arrows never cross each other, never pass through a shape, and never share a segment (except the
    shared horizontal bar of a fan-out).

==================================================================
4. STRUCTURE OF THE SHEETS
==================================================================
Sheet 1 "1 System Flow":
  Start -> User Login (Username, Password) -> Valid credentials?
    No  -> Display Error "Invalid credentials" -> (A) back to User Login
    Yes -> Set Session Variables (ID, Role, Name) -> Dashboard / Home: Load Statistics
        -> Select Module -> Role allowed?
           No  -> Display "Menu shows only allowed modules" -> (B) back to Select Module
           Yes -> fan-out to one off-page connector per module, labelled with its code (e.g. OR, PR, US)
  M -> Exit system?  Yes -> Logout -> End;  No -> (B) back to Select Module
  (This wording keeps rule R3: "Yes" goes down, "No" goes right to a connector.)
  Add a legend box listing every module code with its name and allowed roles, plus "M = back to
  Select Module" and any role abbreviations. Add the sign-in rules (lockout, timeout) to the legend.
  Draw only the sign-in steps the system really has (e.g. leave out lockout if there is none).

One sheet (or more) per module:
  Off-page connector with the module code at the top -> bold title box "Module Name" + roles on line 2
  -> the module's list or first screen -> "Choose action?" fan-out -> one column per action.
  Each action column: input -> validation decision (No -> Display Error ... -> A) -> processing step(s)
  -> database step -> output or document -> M.
  Confirmation steps ("Confirm delete?") send "No" straight to an M connector beside the diamond.

Sheet naming: "1 System Flow", "2 Module Name", ... If a module is split, "4.1 Products - Add",
"4.2 Products - Edit and Archive", and so on.

==================================================================
5. PAGE, GRID AND FITTING (print-ready)
==================================================================
Page: US Letter 8.5 x 11 in, portrait. draw.io uses 100 units per inch: on every sheet set
  <mxGraphModel pageWidth="850" pageHeight="1100" page="1" grid="1" gridSize="10" ...>.
Drawing area: keep a 50-unit (0.5 in) empty edge on all four sides. Every shape, label, arrow and
  bend point must lie inside x 50-800, y 50-1050 (750 x 1000).
Page header: every sheet (sheet 1 included) shows its sheet name, exactly as its tab name
  ("1 System Flow", "4.1 Products - Add"), in a text cell 750 x 26 at x 50, y 50, style
  `text;html=1;align=center;verticalAlign=middle;fontStyle=1;fontSize=14;fillColor=none;
  strokeColor=none;fontColor=#000000;`. The header is never scaled. The drawing goes in the space
  below it: x 50-800, y 90-1050 (750 x 960). The bold title box of a module sheet stays as well.

Layout grid (place every shape by its CENTRE on this grid):
- Columns 190 apart, centres at x 140, 330, 520, 710. Every main-path column has its error column
  directly to its right (error outputs, their "A" circles and the return circles all live there).
  * One flow on the sheet: main path x 330, error column x 520.
  * Two actions side by side: main paths x 140 and x 520, error columns x 330 and x 710.
  * Never more than two action columns on a sheet. A "Choose action?" with more actions draws the
    first one (or two) here and sends each other action to an off-page connector (see Fitting).
    The fan-out's off-page connectors may sit in any column of the fan-out row.
- Rows 90 apart, centres at y 125, 215, 305, 395, 485, 575, 665, 755, 845, 935, 1025 (the last row
  only for shapes 40 tall or less). That gives every arrow between rows at least 20 units of length.
- One shape per grid cell. A decision and its "Display ..." output share a row.
- On-page circle connectors sit 20 units from the shape they serve (directly below an error output,
  or directly right of the step returned to). Off-page "M" connectors sit in the cell below or to the
  right of the last step.
- Arrow labels: "Yes"/"No" sit beside the diamond point the arrow leaves, as the "Yes"/"No" rule
  below places them; fan-out labels sit just above the branch they lead to. Labels never cover a
  line or a shape.
- The legend on sheet 1 goes at the bottom, 750 wide, starting 30 units below the lowest shape, at
  most 140 tall.
- Shape connection points (explicit exitX/exitY, entryX/entryY, exitPerimeter=0): top (0.5, 0),
  bottom (0.5, 1), left (0, 0.5), right (1, 0.5) for every shape EXCEPT a parallelogram, whose
  left and right points are (8/w, 0.5) and ((w-8)/w, 0.5), e.g. 0.047 and 0.953 for w 170, so the
  arrow touches the slanted edge.
- "Yes"/"No" labels are 24 x 14 (font 9). "No" sits above the line, 4 units right of the diamond's
  side point; "Yes" sits 4 units below the diamond's bottom point and 6 units right of the line. The
  gap between a diamond's side point and the next shape must be at least 35 (so the label fits).
- A circle connector fed from a diamond's side point (a "No" that loops back) sits 40 units from the
  diamond's side point, not 20, so the "No" label fits between them.
- Fan-out (a decision with several branches): the arrow leaves the diamond's bottom point, goes
  down to a horizontal bar, across, then down into each branch's first shape. The bar is 30 units
  below the diamond's bottom point, or 35 units below the bottom of the lowest circle connector in
  that region if that is lower. Branch labels (24 + 6 per character wide, 14 tall) sit 6 units right of
  the branch's vertical line, just below the bar. The branch straight below the diamond needs no bar.

Sheet 1 placement (use exactly this when the sheet has the sign-in flow described in section 4):
  main path in column x 520, error column x 710, the "Exit system?" chain in column x 140:
  Start 125, User Login 215, Valid credentials? 305, Set Session Variables 395, Load Dashboard 485,
  Select Module 575, Role allowed? 665 (rows by centre y). Error outputs on the rows of their
  decisions in column 710, each with its circle connector 60 units below the output's centre.
  The return circle "A" sits right of User Login (x 640), the return circle "B" right of Select
  Module (x 640). Fan-out bar at y 775; module connectors in row 845 in columns 330, 520, 710
  (up to 3 modules; for more, add the module connectors in columns 140 and use two rows 845/935
  only if the legend still fits, else split sheet 1). The chain: M (140, 305), Exit system?
  (140, 395), circle B (265, 395), Logout (140, 485), End (140, 575). Legend at y 900.

Module sheet placement (one flow plus a fan-out): off-page connector (330, 125), title box (330,
  215), list or first screen (330, 305), "Choose action?" (330, 395); the first action's column in
  x 330 starting at row 575 with its error column at x 520; the other actions' off-page connectors
  at (140, 575) joined through a bar at y 460; the sheet ends with M (330, 1025) at the latest.

Fitting:
- If a sheet does not fit in the drawing space, first split it (below). Only if one or two rows are
  missing may you scale the whole drawing down uniformly (positions and shape sizes, not the header),
  but never below 85%, and fonts stay at 10 (arrow labels 9).
- Split instead of scaling below 85%:
    * a module with several actions: keep the list + "Choose action?" + the first action on the first
      sheet, and send the other actions to off-page connectors (MOD2, MOD3, ...) that start their own
      sheets; two actions may share a sheet side by side (columns as in the layout grid);
    * a long single flow: cut it after a process step, end the sheet with an off-page connector (MOD2)
      and start the next sheet with the same connector and a title "Module Name (2 of 2)". A return to
      a step on the earlier sheet uses another off-page connector (for example SA) beside that step.

==================================================================
6. FILE FORMAT
==================================================================
- Uncompressed draw.io XML: <mxfile><diagram name="..."><mxGraphModel ...><root>
  <mxCell id="0"/><mxCell id="1" parent="0"/> ... </root></mxGraphModel></diagram> ... </mxfile>
- One <diagram> per sheet, its name equal to the sheet name. Every mxCell id is unique within its
  diagram (prefix ids per sheet, for example "3_n_d2" for a shape, "3_edge14" for an arrow,
  "3_label14" for its label, "3_h" for the header; never reuse the same pattern for a shape and an arrow).
- Edge style: `edgeStyle=orthogonalEdgeStyle;rounded=0;orthogonalLoop=1;html=1;endArrow=classic;endSize=5;
  strokeColor=#000000;` plus exitX/exitY/entryX/entryY, with bend points in <Array as="points">.
- Arrow labels are separate text cells (not edge labels), with a white background so the line does
  not cross the text.


## Projects these layouts do not cover

The exact positions above assume a web app with sign-in and user roles. For a project without
them (no sign-in, no roles, a command-line tool, a library) keep every general rule - symbols,
styles, wording, flow rules R1-R8, page, grid, spacing, fonts, connection points, no crossing
lines - and use the exact positions wherever they apply. Place whatever has no exact rule yourself,
on the same grid (columns 190 apart, rows 90 apart, every shape centred on a grid cell).

Examples:

- No sign-in: sheet 1 starts at Start and goes straight to Select Module.
- No roles: drop "Role allowed?" and its error branch.
- A command-line tool: "Select Module" becomes "Select Command"; the modules are its commands.

List every part you laid out without an exact rule in your report. Never invent sign-in, roles or
modules the project does not have, and never decline a project because it does not match.
