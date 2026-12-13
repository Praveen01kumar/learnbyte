// A JSON file used as a database. Fine for a small tool; not for many writers at once.
const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(process.cwd(), 'data');
const FILE = path.join(DATA_DIR, 'menu.json');

function load() {
  try {
    return JSON.parse(fs.readFileSync(FILE, 'utf8'));
  } catch (err) {
    if (err.code === 'ENOENT') return {}; // first run: nothing saved yet
    throw err; // corrupt JSON or permission problems should not be hidden
  }
}

function save(menu) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  // Write to a temp file, then rename. A crash in the middle leaves the old file intact
  // instead of a half-written one.
  const tmp = FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(menu, null, 2));
  fs.renameSync(tmp, FILE);
}

module.exports = { load, save };
