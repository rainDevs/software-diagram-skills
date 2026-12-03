# System model template

Copy this structure to `docs/system-model.md` in the user's project and fill it in. Keep the nine
headings exactly as written: the diagram skills look for them by name. Put the source after every
fact as `path:line` (or `path` when the whole file is the source). Write "none" under a heading
the project genuinely has nothing for; never invent content to fill a section.

```markdown
# System model: <system name>

Generated from the project's code on <date>. Review and correct it before drawing diagrams.

## 1. System

<System name, then one or two sentences on what it does and who uses it.>

## 2. Roles and outside systems

For each person or outside system that sends data in or gets data out:

| Name | Kind (role / outside system) | What it may do (summary) | Source |
|---|---|---|---|

Someone who only shows something to a user (for example a customer showing a printed receipt) is
not an entity. An outside system the app calls (payment gateway, email service) is.

## 3. Permissions

| Module (code) | <Role 1> | <Role 2> | ... |
|---|---|---|---|
| <CODE> <name> | yes / no | yes / no | |

Source: <file:line of the check that enforces it>.

## 4. Modules

One block per module. Code is 2-3 capital letters.

### <CODE> - <Module name> (roles: ...)

- **<Action name>**: inputs <...>; checks <each check, in order>; errors shown <message quoted
  from the code>; reads `<table>`; writes `<table>` (including rows removed by cascade);
  output <what the user sees or receives, including files such as CSV or PDF>. Source: <file:line>.

## 5. Sign-in rules

Only rules the code really has: lockout (count, minutes), session timeout, password rules,
anything else. Write "none" if the app has no sign-in.

## 6. Data stores

| ID | Table(s) | Notes (child tables grouped with the parent) | Source |
|---|---|---|---|
| D1 | `<table>` | | |

Left out of diagrams (technical tables): `<sessions>`, `<login attempts>`, caches, queues,
migrations, ...

## 7. Deployment

- Stack and versions: <web server, language, database, ...>
- Ports and protocols: <e.g. HTTPS 443, MySQL 3306 inside Docker>
- TLS: <where the certificate comes from, who must trust it>
- Storage paths: <uploads, backups, logs>
- Internet needed? <libraries loaded from a CDN or bundled>
- Hardware a feature needs: <camera, scanner, printer, or none>
- Clock the system trusts: <server clock, device clock, ...>

## 8. Physical setup

Which machine is the server, which devices people use, how they connect. This is NOT in the code:
ask the user and record their answers, or list what is still unknown under heading 9.

## 9. Open questions

- <Anything the code did not answer, one line each.>
```
