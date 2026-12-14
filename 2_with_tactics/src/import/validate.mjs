// validate.mjs: filter 2 (tactic: sanity checking, scenario D1). Looks at the values, not only the shape.
export function validate(rows) {
  const problems = [], seen = new Set();
  if (rows.length === 0) problems.push('file has no rows');
  for (const r of rows) {
    if (!Number.isInteger(r.seat) || r.seat <= 0) problems.push(`line ${r.line}: bad seat number`);
    if (seen.has(r.seat)) problems.push(`line ${r.line}: duplicate seat ${r.seat}`);
    seen.add(r.seat);
    if (!/^\d{14}$/.test(r.nid)) problems.push(`line ${r.line}: national ID must be 14 digits`);
    if (!(r.total >= 0 && r.total <= 400)) problems.push(`line ${r.line}: total must be 0 to 400`);
    if (!r.name) problems.push(`line ${r.line}: name is empty`);
  }
  return problems;
}
