const REQUIRED = ['name', 'email'];

// Returns the first required column the header lacks, or null.
function missingColumn(header) {
  return REQUIRED.find((c) => !header.includes(c)) ?? null;
}

// Trims every field and drops later rows that repeat an earlier email.
function tidyRows(header, rows) {
  const emailAt = header.indexOf('email');
  const seen = new Set();
  const kept = [];
  for (const row of rows.map((r) => r.map((f) => f.trim()))) {
    const key = row[emailAt].toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    kept.push(row);
  }
  return { kept, removed: rows.length - kept.length };
}

module.exports = { missingColumn, tidyRows };
