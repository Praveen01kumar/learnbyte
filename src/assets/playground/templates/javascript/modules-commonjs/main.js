// Modules across files (CommonJS)
// Scenario: a hostel mess menu. Three files, each with one job:
//   main.js          - the entry point (this file)
//   menu.js          - the data and the rules about the menu
//   utils/format.js  - small helpers for printing
// Click the file tabs to read the other two.

const { weeklyMenu, dishesFor, vegetarianOnly } = require('./menu');
const { title, table } = require('./utils/format');
const formatAgain = require('./utils/format.js');   // same file, extension spelled out

console.log(title('Hostel Mess - this week'));
console.log(table(weeklyMenu.map((d) => [d.day, d.dishes.join(' + ')])));

console.log('\nWednesday:', dishesFor('Wed'));
console.log('Veg only on Thursday:', vegetarianOnly('Thu'));

// require() caches modules: the second require returns the SAME object, the file runs only once.
console.log('same module object?', formatAgain === require('./utils/format'));

// module.exports is what you get; `exports` is only a shortcut to it
console.log(Object.keys(require('./menu')));
console.log(typeof module, typeof exports, module.exports === exports);

// Per-file values supplied by the module wrapper
console.log(require('path').basename(__filename), typeof __dirname);

// JSON files can be required too, but a missing file throws:
try {
  require('./does-not-exist');
} catch (e) {
  console.log(e.code, '-', e.message.split('\n')[0]);
}
