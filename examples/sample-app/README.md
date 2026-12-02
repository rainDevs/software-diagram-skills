# Corner Shop Orders (sample app)

A small web app a corner shop uses to take and track customer orders. This is a sample project
for the diagram skills; it is not meant to be run.

## How it is deployed

- One PC in the shop is the server. It runs Docker (Windows 11 + Docker Desktop) with two
  containers: the Node.js app and MySQL 8.
- Staff use their own phones on the shop Wi-Fi to take orders and update their status. The phones
  reach the app through the shop's Wi-Fi router.
- The admin works on the server PC itself, in its web browser, at `https://localhost`.
- The app listens on HTTPS port 443 with a self-signed certificate that the staff phones trust.
  MySQL is reachable only from the app container (TCP 3306).
- No internet connection is needed; all browser libraries are bundled.
- Order times come from the server PC's clock.

## Roles

- **Admin**: everything below.
- **Staff**: orders only.

## Modules

| Code | Module | Roles |
|---|---|---|
| OR | Orders | Admin, Staff |
| PR | Products | Admin |
| US | Users | Admin |

## Diagrams

`docs/system-model.md` is what the `system-analysis` skill writes for this app.
`docs/diagrams/flowchart-excerpt.drawio` is an excerpt of what `flowchart-drawio` draws for it:
sheet 1 (System Flow) and the complete Users module (sheets 4, 4.1 and 4.2). The Orders and
Products sheets are left out, so the OR and PR connectors on sheet 1 lead nowhere in this excerpt.

`docs/diagrams/data-flow-diagram.drawio` is what `data-flow-diagram-drawio` draws for it: Level 0,
Level 1 for Admin (two pages) and Level 1 for Staff.

`docs/diagrams/deployment-diagram.drawio` is what `deployment-diagram-drawio` draws for it.
