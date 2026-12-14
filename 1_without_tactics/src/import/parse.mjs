// parse.mjs: filter 1. CSV text -> rows. Only checks the shape (header and 4 columns).
export function parse(text) {
  const lines = String(text).trim().split(/\r?\n/);
  const header = (lines.shift() || '').trim();
  const problems = [];
  if (header !== 'seat,nid,name,total') problems.push('line 1: header must be seat,nid,name,total');
  const rows = [];
  lines.forEach((line, i) => {
    const c = line.split(',').map((x) => x.trim());
    if (c.length !== 4) { problems.push(`line ${i + 2}: need 4 columns`); return; }
    rows.push({ line: i + 2, seat: Number(c[0]), nid: c[1], name: c[2], total: c[3] === '' ? NaN : Number(c[3]) });
  });
  return { rows, problems };
}
