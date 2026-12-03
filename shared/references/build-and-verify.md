# Build and verify

Paths below that start with `scripts/` are inside this skill's folder, wherever your agent loaded
this skill from.

## Before writing

If the output file already exists, tell the user and ask before replacing it (it may hold hand
edits). Offer a new name (for example `flowchart-2.drawio`) as the alternative. If you cannot ask (a
non-interactive run), never replace the existing file: write to the new name and say so in your
report. Create the
`docs/diagrams/` folder if it is missing.

## With the draw.io MCP

1. Write a skeleton `.drawio` file yourself: one `<diagram name="...">` per page, named and
   ordered exactly as the rules say, each holding an empty
   `<mxGraphModel pageWidth="850" pageHeight="1100">` with only cells `0` and `1`.
2. Fill each page with `set_page` (path, page = its exact name, content = a bare `<mxGraphModel>`
   element with no `<diagram>` tag), one page at a time.
3. Read every page back with `list_pages` and `get_page` and compare it with what you wrote: page
   names and order, `pageWidth` 850 / `pageHeight` 1100, the number of cells, and every edge's
   source and target. Fix any difference with `set_page`.

## Without the MCP

Write the whole file as uncompressed XML:
`<mxfile><diagram name="..."><mxGraphModel ...><root><mxCell id="0"/><mxCell id="1" parent="0"/>
... </root></mxGraphModel></diagram> ... </mxfile>`, with the same pages and content.

## Labels are HTML

Labels use `html=1`, so a literal `<` or `>` in a label (for example a placeholder such as
`<input>.csv`) is read as an HTML tag and draw.io draws a form control or hides the text. Avoid
angle brackets in label text; if one is unavoidable, write it as `&lt;` and `&gt;` inside the HTML
label (which is `&amp;lt;` and `&amp;gt;` inside the XML attribute). The checker cannot see this:
only the rendered page shows it.

## Check the numbers

Run `node <this skill's folder>/scripts/check-drawio.mjs <file.drawio> <type>` where `<type>` is the diagram type named
in this skill's `SKILL.md`. It checks page size, the drawing area, the page header, the grid,
unique ids, edge sources and targets, and font sizes. Fix every line it prints, then run it again
until it prints `OK`. If `node` is not available, say the check was skipped.

The script cannot see crossing lines, labels on lines or overflowing text. Those are checked by
eye in the next step.

## Look at it

Run `node <this skill's folder>/scripts/viewer-url.mjs <file.drawio>`. It prints one viewer link per page.

- With a browser tool: open each link and look at every page for labels covering lines or shapes,
  text overflowing its shape, crossing lines and lines through shapes. Fix them in the file and
  look again until every page is clean.
- Without one: give the user the links, and list in your report which checklist items you could
  only verify from the numbers.

## Report

End with the report this skill's `SKILL.md` asks for. Always include which checks were only
verified from the numbers (if nothing could be rendered).
