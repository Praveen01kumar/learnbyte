// utils/format.js - printing helpers. Relative requires resolve from THIS file's folder.
console.log('[format.js] loading');

function title(text) {
  return `${text}\n${'='.repeat(text.length)}`;
}

function table(rows) {
  const width = Math.max(...rows.map((r) => r[0].length));
  return rows.map(([a, b]) => `${a.padEnd(width)} | ${b}`).join('\n');
}

exports.title = title;     // adding to `exports` works...
exports.table = table;
// ...but `exports = { title }` would NOT work: it only rebinds the local variable.
