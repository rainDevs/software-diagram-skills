# System model: csv-tidy

Generated from the project's code on 2026-12-02. Review and correct it before drawing diagrams.

## 1. System

csv-tidy is a command-line tool that cleans a CSV file: it trims spaces, removes duplicate rows
(same email) and writes a cleaned CSV and a short report. It runs once and exits. (README.md)

## 2. Roles and outside systems

| Name | Kind | What it may do (summary) | Source |
|---|---|---|---|
| User | role | Runs the command with an input file and optional output paths | src/cli.js:5-8 |

No sign-in, no other roles, no outside systems.

## 3. Permissions

none: the tool has no roles or access checks (no such code in src/).

## 4. Modules

The tool has one function and no modules or menu.

### TY - Tidy a CSV file (roles: User)

- **Tidy**: inputs input file path, optional `-o` output path, optional `--report` path; checks in
  order: input given and exists ("File not found"), required columns `name` and `email` present
  ("Missing required column: <column>"); reads the input file; trims every field and removes later
  rows that repeat an earlier email (case-insensitive); writes the cleaned CSV file and the report
  file; shows "Done: <n> rows written, <m> duplicates removed". Source: src/cli.js:9-24,
  src/validate.js:4-20.

## 5. Sign-in rules

none: no sign-in.

## 6. Data stores

The tool has no database. Files are its stores.

| ID | Table(s) | Notes | Source |
|---|---|---|---|
| D1 | input CSV file | read only | src/cli.js:9-13 |
| D2 | cleaned CSV file | written | src/cli.js:22 |
| D3 | report file | written | src/cli.js:23 |

Left out of diagrams (technical tables): none.

## 7. Deployment

- Stack: Node.js 18 or newer, no dependencies. Source: package.json.
- Ports and protocols: none; no network access.
- TLS: none.
- Storage paths: the input file's folder; outputs default to `<input>.clean.csv` and
  `<input>.report.txt` next to it. Source: src/cli.js:20-21.
- Internet needed? No.
- Hardware a feature needs: none.
- Clock the system trusts: not used.

## 8. Physical setup

Runs on the user's own computer (any OS with Node.js 18+). No server, no other device.

## 9. Open questions

- None.
