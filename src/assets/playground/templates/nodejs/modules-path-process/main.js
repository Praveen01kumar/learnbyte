// Modules, path and process: a tiny bus ticket counter split over several files.
// Every file in Node is its own module. Nothing is shared unless a file exports it
// and another file require()s it.

const path = require('path');
const { priceFor, ROUTES } = require('./lib/fares'); // destructure what you need
const counterA = require('./lib/counter');
const counterB = require('./lib/counter');
const settings = require('./settings.json'); // .json files are parsed for you

// ---- 1. require and module.exports --------------------------------------------------
console.log('Routes on sale:', Object.keys(ROUTES));
console.log('Pune-Mumbai x2 seats:', priceFor('Pune-Mumbai', 2));

// ---- 2. modules are cached ----------------------------------------------------------
// The first require() runs lib/counter.js. Every later require() hands back the SAME object,
// so a module is a handy place for shared state (and a handy place for accidental global state).
counterA.issue();
counterA.issue();
console.log('Same object?', counterA === counterB);
console.log('Tickets issued, seen through B:', counterB.issued());

// ---- 3. exports vs module.exports ---------------------------------------------------
// `exports` is only a shortcut pointing at module.exports. Reassigning it breaks the link.
const broken = require('./lib/pitfall');
console.log('Pitfall module exports:', broken);

// ---- 4. which file am I? ------------------------------------------------------------
console.log('Is this the entry file?', require.main === module);
console.log('File name:', path.basename(__filename));
console.log('Working directory:', process.cwd());

// ---- 5. the path module -------------------------------------------------------------
// Never glue paths with + and '/'. path.join normalises the separators and the dots for you.
const receiptFile = path.join(settings.receiptDir, '2024', 'march', '..', 'april', 'bus-17.txt');
console.log('join:', receiptFile);
console.log('resolve:', path.resolve('receipts', 'bus-17.txt'));
console.log('parse:', path.parse(receiptFile));
console.log('extname:', path.extname(receiptFile), '| dirname:', path.dirname(receiptFile));
console.log('relative:', path.relative('/app/receipts/2024', '/app/lib/fares.js'));

// ---- 6. the process object ----------------------------------------------------------
// argv[0] is the node binary, argv[1] the script. Your own arguments start at index 2.
console.log('Your arguments:', process.argv.slice(2));
const mode = process.env.NODE_ENV ?? 'unset'; // env values are always strings or undefined (the playground presets NODE_ENV)
console.log('NODE_ENV:', mode);
console.log('Platform:', process.platform, '| Node major version:', process.version.split('.')[0]);
console.log('Seats per bus (from settings.json):', settings.seatsPerBus);

// Output (the playground runs on a Linux-style file system rooted at /app):
// Routes on sale: [ 'Pune-Mumbai', 'Pune-Nashik', 'Mumbai-Goa' ]
// Pune-Mumbai x2 seats: 300
// Same object? true
// Tickets issued, seen through B: 2
// Pitfall module exports: {}
// Is this the entry file? true
// File name: main.js
// Working directory: /app
// join: receipts/2024/april/bus-17.txt
// resolve: /app/receipts/bus-17.txt
// parse: {
//   root: '',
//   dir: 'receipts/2024/april',
//   base: 'bus-17.txt',
//   ext: '.txt',
//   name: 'bus-17'
// }
// extname: .txt | dirname: receipts/2024/april
// relative: ../../lib/fares.js
// Your arguments: []
// NODE_ENV: development
// Platform: linux | Node major version: v20
// Seats per bus (from settings.json): 40
