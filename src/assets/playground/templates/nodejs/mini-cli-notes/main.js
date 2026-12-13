// Mini project: a hostel mess menu manager (a command-line tool split into modules).
//
//   main.js          entry point: decides which commands to run
//   cli/args.js      turns ["add", "mon", "poha", "--veg"] into { command, positionals, flags }
//   cli/commands.js  one function per command (add, list, remove, stats)
//   store.js         saves the menu in data/menu.json through fs
//
// In a real terminal you would type:  node main.js add mon "Aloo paratha" --veg
// The playground has no shell, so when you pass no arguments we replay a demo session instead.

const { parseArgs } = require('./cli/args');
const { run } = require('./cli/commands');

const demoSession = [
  ['list'],
  ['add', 'mon', 'Aloo paratha', '--veg'],
  ['add', 'mon', 'Egg bhurji'],
  ['add', 'tue', 'Rajma chawal', '--veg', '--price=45'],
  ['add', 'funday', 'Biryani'],
  ['list'],
  ['remove', 'mon', '2'],
  ['remove', 'wed', '1'],
  ['stats'],
  ['fly-to-moon'],
];

const realArgs = process.argv.slice(2);
const session = realArgs.length > 0 ? [realArgs] : demoSession;

for (const argv of session) {
  console.log(`$ mess ${argv.join(' ')}`);
  const parsed = parseArgs(argv);
  const result = run(parsed);
  console.log(result.message);
  if (!result.ok && realArgs.length > 0) {
    // Every command reports success/failure the same way, so one place decides the exit code.
    // (The replayed demo has deliberate mistakes, so it still exits with 0.)
    process.exitCode = 1;
  }
  console.log('');
}

// Output (abridged):
// $ mess list
// The menu is empty. Try: add mon "Poha"
//
// $ mess add mon Aloo paratha --veg
// Added to mon: Aloo paratha (veg, 40)
// ...
// $ mess list
// mon: 1. Aloo paratha (v) | 2. Egg bhurji
// tue: 1. Rajma chawal (v)
// ...
// $ mess stats
// 2 dishes, 2 vegetarian, combined price 85
//
// $ mess fly-to-moon
// Unknown command "fly-to-moon". Commands: add, list, remove, stats
