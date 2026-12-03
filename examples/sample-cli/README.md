# csv-tidy (sample command-line tool)

A small command-line tool that cleans a CSV file: it trims spaces, removes duplicate rows (same
email) and writes a cleaned CSV and a short report. It is a sample project for the diagram skills
and is not meant to be published. It has no sign-in, no user roles, no modules, no server and no
database: it runs once on one computer and exits.

```
csv-tidy <input.csv> [-o cleaned.csv] [--report report.txt]
```

- Needs Node.js 18 or newer. No network access and no other dependencies.
- The input must have the columns `name` and `email`.
- Without `-o`, the cleaned file is written next to the input as `<input>.clean.csv`; without
  `--report`, the report is written next to it as `<input>.report.txt`.
