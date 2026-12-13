// The fs module: a library desk keeps its records in files.
// In the playground the file system lives in memory and starts with your project files in /app,
// so everything here is safe to run. Nothing touches your real disk.

const fs = require('fs');
const path = require('path');

// ---- 1. Write, read and append ------------------------------------------------------
fs.writeFileSync('desk-log.txt', 'Desk opened\n'); // creates, or REPLACES the whole file
fs.appendFileSync('desk-log.txt', 'Book 101 issued to Asha\n'); // adds to the end
fs.appendFileSync('desk-log.txt', 'Book 101 returned\n');

const text = fs.readFileSync('desk-log.txt', 'utf8'); // without 'utf8' you get a Buffer
console.log(text.trim().split('\n'));
console.log('Buffer when no encoding is given:', fs.readFileSync('desk-log.txt').length, 'bytes');

// ---- 2. JSON records ----------------------------------------------------------------
const books = [
  { id: 101, title: 'The Hobbit', copies: 3 },
  { id: 102, title: 'Wings of Fire', copies: 1 },
];
fs.mkdirSync('data/archive', { recursive: true }); // recursive: no error if it already exists
fs.writeFileSync('data/books.json', JSON.stringify(books, null, 2));

const loaded = JSON.parse(fs.readFileSync('data/books.json', 'utf8'));
loaded[1].copies -= 1; // one copy borrowed
fs.writeFileSync('data/books.json', JSON.stringify(loaded, null, 2));
console.log('Copies of "Wings of Fire" left:', JSON.parse(fs.readFileSync('data/books.json', 'utf8'))[1].copies);

// ---- 3. Looking around: readdir and stat --------------------------------------------
console.log('Top level of /app:', fs.readdirSync('.').sort());
for (const entry of fs.readdirSync('data', { withFileTypes: true })) {
  console.log(`  data/${entry.name} is a ${entry.isDirectory() ? 'folder' : 'file'}`);
}
const info = fs.statSync('data/books.json');
console.log('books.json is a file?', info.isFile(), '| size:', info.size, 'bytes');

// ---- 4. Move, copy, delete ----------------------------------------------------------
fs.copyFileSync('data/books.json', 'data/archive/books-backup.json');
fs.renameSync('desk-log.txt', 'data/archive/desk-log.txt');
console.log('Archive now holds:', fs.readdirSync('data/archive'));
console.log('desk-log.txt still in /app?', fs.existsSync('desk-log.txt'));
fs.rmSync('data/archive', { recursive: true, force: true }); // force: no error if it is missing
console.log('After cleanup:', fs.readdirSync('data'));

// ---- 5. Errors have codes you can branch on ----------------------------------------
// Never check existsSync() and then read: the file can vanish in between. Just try, and catch.
try {
  fs.readFileSync('data/members.json', 'utf8');
} catch (err) {
  console.log(err.code, '->', err.message);
  if (err.code === 'ENOENT') {
    fs.writeFileSync('data/members.json', '[]');
    console.log('members.json did not exist, created an empty one');
  }
}

// ---- 6. The same thing without blocking: callbacks and promises ----------------------
// The Sync versions stop the whole program until the disk answers. Fine for scripts,
// wrong for a server that handles many requests.
fs.readFile('data/members.json', 'utf8', (err, content) => {
  console.log('callback style:', err, JSON.stringify(content));
});

async function main() {
  const members = JSON.parse(await fs.promises.readFile('data/members.json', 'utf8'));
  members.push({ name: 'Asha', joined: '2024-03-01' });
  await fs.promises.writeFile('data/members.json', JSON.stringify(members));
  const names = (await fs.promises.readdir('data')).map((n) => path.parse(n).name);
  console.log('promise style:', names);
}
main();

// Output:
// [ 'Desk opened', 'Book 101 issued to Asha', 'Book 101 returned' ]
// Buffer when no encoding is given: 54 bytes
// Copies of "Wings of Fire" left: 0
// Top level of /app: [ 'data', 'desk-log.txt', 'main.js' ]
//   data/archive is a folder
//   data/books.json is a file
// books.json is a file? true | size: 139 bytes
// Archive now holds: [ 'books-backup.json', 'desk-log.txt' ]
// desk-log.txt still in /app? false
// After cleanup: [ 'books.json' ]
// ENOENT -> ENOENT: no such file or directory, open 'data/members.json'
// members.json did not exist, created an empty one
// callback style: null "[]"
// promise style: [ 'books', 'members' ]
