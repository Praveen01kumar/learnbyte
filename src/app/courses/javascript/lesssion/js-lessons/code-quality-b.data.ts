import { JavaScriptLesson } from '../fundamentals-lesson/fundamentals-lesson.interface';

export const codeQualityBLessons: Record<string, JavaScriptLesson> = {
  'coding-style': {
    title: `JavaScript Coding Style: Naming, Formatting, ESLint and Prettier`,
    subtitle: `Agree on a style once, let tools enforce it, and spend your review time on logic instead of spacing.`,
    introduction: [
      `Open any pull request on a team without a shared JavaScript coding style and you will see the same thing: half the comments are about quotes, semicolons, indentation and whether a function should be called getData or fetchData. Nobody learns anything from those comments, and the real bug on line 80 slides through because everyone is tired of arguing.`,
      `A coding style is a small set of agreements about how code looks and how things are named. Layout rules are cheap to automate, and naming rules are cheap to write down. Once both are settled, a diff shows only what changed in behaviour, and a new teammate can read any file in the repo without re-learning local habits.`,
      `This lesson covers the human side (naming, layout, the semicolon debate) and the tooling side (Prettier, ESLint flat config, EditorConfig, pre-commit hooks). You will end with a working setup you can drop into a project and a way to introduce it to a team that already has thousands of unformatted lines.`,
    ],
    sections: [
      {
        heading: `1. Why a shared style is worth having`,
        paragraphs: [
          `Style is about reducing the cost of reading. You read code far more often than you write it, and every unexpected habit (a different brace position, a variable called d, a file named with spaces) makes your eyes stop for a moment. Those moments add up across a day of reviewing.`,
          `It helps to split style into two kinds of rules. Layout rules say where whitespace, quotes, commas and line breaks go. They have no effect on what the program does, so a machine can apply them. Quality rules say things like prefer const, never compare with a loose equality, do not leave unused variables behind. These can change behaviour or point at bugs, so they need a linter that reports them and, for some rules, a human who decides.`,
          `Engines do not care about any of it. V8 parses a minified one-line file and a beautifully indented one into the same syntax tree. The reader is the only one who pays, which is exactly why style rules should be judged by how well they serve readers and not by taste.`,
        ],
        analogy: `Think of a shared kitchen. If everyone puts the cutlery wherever they like, the food still gets cooked, but every cook wastes a minute opening drawers. Agree that forks go in the left drawer and the minute goes away, and nobody needs to hold a meeting about it every morning.`,
        code: `// Same behaviour, very different reading cost.
function  calc(a,b ,c){var t=0;for(var i=0;i<a.length;i++){t+=a[i].p*a[i].q}
return t-b+ c}

function orderTotal(items, discount, shipping) {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  return subtotal - discount + shipping;
}

console.log(calc([{ p: 12.5, q: 2 }, { p: 4, q: 3 }], 5, 3.5));
console.log(orderTotal([{ price: 12.5, qty: 2 }, { price: 4, qty: 3 }], 5, 3.5));`,
        output: `Both calls print 35.5. The two functions are equivalent; only the second one tells you what the numbers mean.`,
        note: `If two styles produce identical output, pick one quickly and move on. The cost of a debate is higher than the cost of either choice.`,
        mistakes: [
          `Treating personal taste as a rule. If the only argument is "I like it better", the rule belongs in the tool config with the most common default, not in a code review.`,
          `Writing the style guide as a long document nobody reads. If a rule cannot be checked by a tool, ask whether it is really a rule.`,
          `Changing the style in the middle of a feature branch, which buries the real change in hundreds of reformatted lines.`,
        ],
        subsections: [
          {
            heading: `1.1 Layout rules versus quality rules`,
            paragraphs: [
              `A formatter rewrites layout and never changes meaning. A linter looks for patterns that are probably wrong and tells you about them. Mixing the two jobs in one tool is how teams ended up with ten thousand lint warnings that are really about commas.`,
              `Here is a concrete case. A formatter will happily indent the broken code below, because it is valid JavaScript. Only a linter rule such as no-cond-assign (part of the recommended set) notices that a single equals sign inside an if condition assigns instead of comparing.`,
            ],
            analogy: `A spell checker fixes how words are spelled and spaced. A fact checker tells you the sentence is probably untrue. You want both, but you would not ask the spell checker to do the fact checking.`,
            code: `let status = 'pending';

// Wrong way: one equals sign assigns, so this branch always runs.
if (status = 'paid') {
  console.log('Releasing the parcel');
}
console.log('status is now', status);

// Right way: comparison with three equals signs.
status = 'pending';
if (status === 'paid') {
  console.log('Releasing the parcel');
} else {
  console.log('Still waiting for payment');
}`,
            output: `Releasing the parcel
status is now paid
Still waiting for payment`,
            note: `The assignment version also overwrote the variable. A formatter would never flag this; a linter would, before you ran anything.`,
          },
          {
            heading: `1.2 Style and the shape of a diff`,
            paragraphs: [
              `Some style choices exist purely to make version control output quieter. The trailing comma is the standard example: if every item in a multi-line list ends with a comma, adding a new item touches one line instead of two.`,
              `That sounds tiny, but it shows up in blame output, in merge conflicts and in review. Two developers appending to the same list on different branches get a clean merge when each only adds a line, and a conflict when both have to edit the last existing line.`,
            ],
            analogy: `Picture a guest list on paper where each name ends with a comma. Adding a name at the bottom just means writing one more line. If the last name has no comma, you must first go back and fix that line before adding yours.`,
            code: `const changedLines = (before, after) =>
  after.filter((line) => !before.includes(line)).length +
  before.filter((line) => !after.includes(line)).length;

const noCommaBefore = ['const roles = [', "  'admin',", "  'editor'", '];'];
const noCommaAfter = ['const roles = [', "  'admin',", "  'editor',", "  'viewer'", '];'];

const commaBefore = ['const roles = [', "  'admin',", "  'editor',", '];'];
const commaAfter = ['const roles = [', "  'admin',", "  'editor',", "  'viewer',", '];'];

console.log('without trailing comma:', changedLines(noCommaBefore, noCommaAfter));
console.log('with trailing comma:', changedLines(commaBefore, commaAfter));`,
            output: `without trailing comma: 3
with trailing comma: 1`,
            note: `Prettier 3 uses trailing commas everywhere by default. Older configs that say trailingComma: es5 still work if you prefer them.`,
          },
        ],
      },
      {
        heading: `2. Naming: the style rule that no tool can write for you`,
        paragraphs: [
          `Naming is where most of the readability in a codebase is won or lost, and it is the part tools cannot fix. A linter can enforce that a variable is camelCase. It cannot tell you that d should have been daysUntilDue.`,
          `The common JavaScript conventions are stable across almost every codebase: camelCase for variables, functions and properties; PascalCase for classes and constructor functions; UPPER_SNAKE_CASE for true constants such as a limit or a fixed rate; and kebab-case or camelCase for file names, whichever your project picked. Pick one for files and stick to it, because case-insensitive file systems on Windows and macOS will hide a rename from CartTotal.js to cartTotal.js until it breaks on a Linux build server.`,
          `A name should answer what the thing is, not how it is stored. userArray tells you the container; users tells you the content. When a name needs a comment to explain it, the name is probably wrong.`,
        ],
        analogy: `Labels on jars in a pantry. A jar marked "flour" is useful. A jar marked "j3" works only for the person who stuck the label on, and only until next month.`,
        code: `// Wrong way
const d = 86400000;
function proc(x) {
  return x * d;
}

// Right way
const MS_PER_DAY = 24 * 60 * 60 * 1000;
function daysToMs(days) {
  return days * MS_PER_DAY;
}

console.log(proc(3));
console.log(daysToMs(3));`,
        output: `259200000
259200000`,
        note: `Names are cheap to change early and expensive once they are in a public API. Rename while the function has one caller.`,
        mistakes: [
          `Using a name that describes the type instead of the role, such as list, data, obj or info. Those names fit everything and so explain nothing.`,
          `Mixing conventions in one file, for example getUser, fetch_order and LoadInvoice, so that nobody can guess how the next function is spelled.`,
          `Writing a long, honest name and then abbreviating it when typing gets tedious. Autocomplete exists; use it.`,
        ],
        subsections: [
          {
            heading: `2.1 Casing conventions you will meet everywhere`,
            paragraphs: [
              `Constructors and classes start with a capital letter, and that is more than decoration. A reader sees LibraryMember and knows it is something you create with new. Everything else starts lowercase.`,
              `UPPER_SNAKE_CASE is for values that never change and are known up front, such as a loan limit. Do not use it for every const. A const holding an object you fill in later is just a binding that cannot be reassigned, and shouting its name suggests it is more fixed than it is.`,
            ],
            analogy: `Road signs use shapes and colours so you can tell a stop sign from a speed limit without reading. Capital letters on a class name do the same job at a glance.`,
            code: `const MAX_LOANS = 3;

class LibraryMember {
  constructor(name) {
    this.name = name;
    this.activeLoans = 0;
  }

  canBorrow() {
    return this.activeLoans < MAX_LOANS;
  }
}

const member = new LibraryMember('Asha');
member.activeLoans = 3;
console.log(member.canBorrow());`,
            output: `false`,
            note: `A const array is still mutable. UPPER_SNAKE is about "this value is a fixed setting", not about the keyword you used to declare it.`,
          },
          {
            heading: `2.2 Names for booleans, functions and units`,
            paragraphs: [
              `Booleans read best when they sound like a yes or no question: isOverdue, hasStock, canRenew. Avoid negatives such as isNotActive, because the moment someone writes if (!isNotActive) the reader has to do logic puzzles.`,
              `Functions that do something get verbs. Functions that return a flag use is, has or can. When a number carries a unit, put the unit in the name. A timeout of 1500 could be milliseconds or seconds; retryDelayMs cannot be misread.`,
            ],
            analogy: `A form field labelled "Weight" gets answers in kilos, pounds and stones. A field labelled "Weight (kg)" gets one kind of answer.`,
            code: `const loan = { dueDate: new Date('2024-03-01'), returned: false };

const isOverdue = (record, today) => !record.returned && record.dueDate < today;

console.log(isOverdue(loan, new Date('2024-03-10')));

const retryDelayMs = 1500;
console.log('Retry in ' + retryDelayMs / 1000 + 's');`,
            output: `true
Retry in 1.5s`,
            note: `Mixing units is a classic source of bugs, and the type system will not save you because both are plain numbers.`,
          },
          {
            heading: `2.3 Short names in short scopes`,
            paragraphs: [
              `A name should be as long as its scope is wide. Inside a one-line arrow function a single letter is fine, because the reader sees the whole life of that variable in one glance. A variable that lives for fifty lines or is exported deserves a full name.`,
              `The rule keeps you from both extremes: nobody wants a callback parameter called currentIndividualPriceValue, and nobody wants a module-level variable called p.`,
            ],
            analogy: `At a restaurant table you say "the salt, please" because there is only one salt. In a warehouse you say "the 25 kg bag of fine sea salt on shelf C" because a vague word would bring you the wrong thing.`,
            code: `const basketPrices = [199, 349, 99];

// Tiny scope: short names are fine and easier to scan.
const basketTotal = basketPrices.reduce((sum, p) => sum + p, 0);

// Wide scope: a descriptive name carries the meaning.
const FREE_SHIPPING_THRESHOLD = 500;

console.log(basketTotal);
console.log(basketTotal >= FREE_SHIPPING_THRESHOLD ? 'free shipping' : 'add more items');`,
            output: `647
free shipping`,
            note: `Single letters like i and j are fine in a short loop. Avoid l and O, which look like 1 and 0 in many fonts.`,
          },
        ],
      },
      {
        heading: `3. Formatting and layout: indentation, semicolons, braces`,
        paragraphs: [
          `Layout is the part you should stop thinking about. Pick indentation (two spaces is the most common in JavaScript projects), a quote style, a maximum line width, and let a formatter apply them. The choices barely matter; consistency does.`,
          `A few habits do more than the rest. Break long method chains one call per line so each step can be read and so a diff shows exactly which step changed. Keep functions short enough that you see the whole thing on one screen. Use blank lines to group related statements, the way paragraphs group sentences.`,
          `Under the hood the parser ignores almost all whitespace. The few places it does not, such as automatic semicolon insertion and the restricted productions after return, are exactly where layout can silently change behaviour, so those are the places to be careful.`,
        ],
        analogy: `A recipe card works because every step is on its own line and ingredients are grouped. Print the same recipe as one unbroken paragraph and it is still correct, but nobody wants to cook from it with wet hands.`,
        code: `const students = [
  { name: 'Ravi', marks: 82 },
  { name: 'Meena', marks: 91 },
  { name: 'Joel', marks: 47 },
];

const honourRoll = students
  .filter((student) => student.marks >= 80)
  .map((student) => student.name.toUpperCase())
  .sort();

console.log(honourRoll);`,
        output: `[ 'MEENA', 'RAVI' ]`,
        note: `When a line wraps, wrap at the same point everywhere: after an operator or opening bracket, so the line obviously continues.`,
        mistakes: [
          `Mixing tabs and spaces in one file. Everything looks aligned in your editor and ragged in someone else's.`,
          `Hand-aligning assignments into neat columns. The next rename breaks the alignment and the diff touches every line.`,
          `Writing very long lines and relying on horizontal scroll in code review, where reviewers rarely scroll.`,
        ],
        subsections: [
          {
            heading: `3.1 The semicolon debate, honestly`,
            paragraphs: [
              `There are two defensible camps. One always writes semicolons. The other leaves them out and relies on automatic semicolon insertion, ASI, with a few guard rules. Both produce working programs. Large projects ship in each style, and the language spec supports both.`,
              `The honest case for semicolons: ASI is a set of recovery rules, not a feature designed for omission, and a handful of lines starting with (, [ or a template literal get glued to the previous line. The honest case against: with a formatter and a linter in place those cases are caught automatically, and some people simply find the code quieter. Pick one, enforce it with Prettier's semi option, and do not mix.`,
              `Know the hazard even if you never write a semicolon yourself, because you will read code from the other camp. The demo below builds the snippet from a string so you can see the exact error message.`,
            ],
            analogy: `Leaving a full stop out of a text message usually works, because the line break tells the reader where you ended. It stops working when your next message begins with a bracket and the phone glues the two together.`,
            code: `const withoutSemicolon = "const base = 2\\n[10, 20].forEach((n) => console.log(n * base))";
const withSemicolon = "const base = 2;\\n[10, 20].forEach((n) => console.log(n * base))";

try {
  new Function(withoutSemicolon)();
} catch (error) {
  console.log('without ;', error.message);
}

new Function(withSemicolon)();`,
            output: `without ; Cannot read properties of undefined (reading 'forEach')
20
40`,
            note: `A return followed by a line break returns undefined, because ASI inserts a semicolon right after return. Always start the returned expression on the same line.`,
          },
          {
            heading: `3.2 Braces and early returns`,
            paragraphs: [
              `Always use braces, even for one-line if bodies. The braceless form works until someone adds a second line under it, and the indentation makes it look like that line belongs to the condition when it does not.`,
              `The second layout habit is returning early. Deep nesting forces the reader to hold five conditions in mind at once. Handle the bad cases first, return, and leave the main path at the lowest indentation level.`,
            ],
            analogy: `A bouncer at a club door checks the obvious problems first: no ticket, no entry. He does not let you walk the whole building before saying no.`,
            code: `let discount = 0;
const isMember = false;

// Wrong way: the second statement is NOT part of the if.
if (isMember) discount = 10; console.log('member discount applied');

// Right way
if (isMember) {
  discount = 10;
  console.log('member discount applied (correct)');
}
console.log('discount:', discount);`,
            output: `member discount applied
discount: 0`,
            note: `The wrong-way line prints even though isMember is false. Braces make that bug impossible to write by accident.`,
          },
          {
            heading: `3.3 Flattening nested conditions`,
            paragraphs: [
              `Guard clauses turn a pyramid of conditions into a list. Each check stands on its own line and reads as a rule: if the order is empty, say so; if the address is missing, say so; otherwise carry on.`,
              `The refactor is mechanical: invert the outer condition, return, repeat. Run your tests after, since this is a change of structure that should not change behaviour.`,
            ],
            analogy: `A pre-flight checklist is a flat list. Nobody builds one as a nested set of if-this-then-also-check-that boxes.`,
            code: `// Wrong way: nesting hides the happy path.
function labelNested(order) {
  if (order) {
    if (order.items.length > 0) {
      if (order.address) {
        return 'Ship to ' + order.address;
      } else {
        return 'Missing address';
      }
    } else {
      return 'Empty order';
    }
  } else {
    return 'No order';
  }
}

// Right way: guards first, happy path last.
function labelFlat(order) {
  if (!order) return 'No order';
  if (order.items.length === 0) return 'Empty order';
  if (!order.address) return 'Missing address';
  return 'Ship to ' + order.address;
}

console.log(labelNested({ items: ['pen'], address: 'Pune' }));
console.log(labelFlat({ items: [], address: 'Pune' }));`,
            output: `Ship to Pune
Empty order`,
            note: `Single-line if without braces is fine for a guard that only returns, as long as your team's lint rule allows it. Pick one convention.`,
          },
        ],
      },
      {
        heading: `4. Tooling: Prettier, ESLint flat config and EditorConfig`,
        paragraphs: [
          `Three tools cover nearly everything. EditorConfig tells every editor the basics (indent size, line endings, final newline) before any plugin is installed. Prettier rewrites layout when you save or commit. ESLint reports quality problems and, for some rules, fixes them.`,
          `Prettier is deliberately opinionated: it has few options, and you are expected to accept the output. It parses your code into a syntax tree and prints it back from scratch, which is why the result does not depend on how you originally wrapped things. Your options live in a file such as .prettierrc; the ones people actually change are semi, singleQuote, printWidth and trailingComma.`,
          `ESLint works differently. It parses the file, walks the tree, and each rule subscribes to the node types it cares about. Since ESLint 9 the default configuration format is the flat config, a single eslint.config.js that exports an array of objects. Each object says which files it applies to and what rules or plugins it adds, and later objects override earlier ones.`,
        ],
        analogy: `Think of a newsroom. EditorConfig is the house rule about paper size. Prettier is the layout desk that sets every page to the same grid. ESLint is the sub-editor who flags a claim that does not add up.`,
        code: `// .prettierrc (JSON). Shown here as a script so you can print it.
const prettierConfig = {
  semi: true,
  singleQuote: true,
  printWidth: 90,
  trailingComma: 'all',
};

console.log(JSON.stringify(prettierConfig, null, 2));`,
        output: `{
  "semi": true,
  "singleQuote": true,
  "printWidth": 90,
  "trailingComma": "all"
}`,
        note: `Prettier's default printWidth is 80. Raising it a little, as here, is the most common change teams make, and it is a matter of taste.`,
        mistakes: [
          `Using ESLint to enforce layout and Prettier at the same time. The two fight, and every save rewrites the file twice. Turn off ESLint's formatting rules with eslint-config-prettier.`,
          `Copying a flat config from a blog post written for the old .eslintrc format. Mixing the two gives errors such as "ESLintRC configuration is no longer supported" or silently ignored rules.`,
          `Installing the tools but not wiring them to scripts, so nobody ever runs them.`,
        ],
        subsections: [
          {
            heading: `4.1 An ESLint flat config you can start from`,
            paragraphs: [
              `A starter config extends the recommended rules from the @eslint/js package, declares which globals exist (browser or Node), and adds a few rules you care about. The ignores entry in its own object makes it a global ignore, which is how you keep dist and coverage out of the lint run.`,
              `Keep the rule list short at first. A config with sixty rules switched on from day one produces so many warnings that people stop reading them. Start with recommended, add one rule at a time when a bug or review comment justifies it.`,
            ],
            analogy: `Moving into a new flat you buy the essential furniture first. Filling every room before you know how you live only means moving things later.`,
            code: `import js from '@eslint/js';
import globals from 'globals';

export default [
  { ignores: ['dist/', 'coverage/'] },
  js.configs.recommended,
  {
    files: ['**/*.js'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'module',
      globals: { ...globals.browser },
    },
    rules: {
      eqeqeq: 'error',
      'no-var': 'error',
      'prefer-const': 'warn',
    },
  },
];`,
            output: `Running npx eslint . on a file containing "var count = 1; if (count == 1) {}" prints something like:
  1:1   error    Unexpected var, use let or const instead  no-var
  1:25  error    Expected '===' and instead saw '=='       eqeqeq`,
            note: `Install with npm install --save-dev eslint @eslint/js globals. The exact message text can differ slightly between ESLint versions.`,
          },
          {
            heading: `4.2 EditorConfig for the basics`,
            paragraphs: [
              `A file called .editorconfig at the repo root is read by VS Code (with the extension), WebStorm, Vim and most other editors. It sets indentation style, line endings and whether files end with a newline. It is a plain INI-like text file, so there is nothing to run.`,
              `It matters most for the first minute: a new contributor opens a file before installing any project dependency, and their editor already indents with two spaces and uses the right line endings. Prettier will pick the same values up from EditorConfig when you run it, which keeps one source of truth.`,
            ],
            analogy: `It is the sign on the door of a shared office: shoes off, lights off when you leave. It does not replace the building's fire system, but it covers the day-to-day.`,
            code: `const editorconfig = [
  'root = true',
  '',
  '[*]',
  'charset = utf-8',
  'indent_style = space',
  'indent_size = 2',
  'end_of_line = lf',
  'insert_final_newline = true',
  'trim_trailing_whitespace = true',
  '',
  '[*.md]',
  'trim_trailing_whitespace = false',
].join('\\n');

console.log(editorconfig);`,
            output: `root = true

[*]
charset = utf-8
indent_style = space
indent_size = 2
end_of_line = lf
insert_final_newline = true
trim_trailing_whitespace = true

[*.md]
trim_trailing_whitespace = false`,
            note: `Markdown uses two trailing spaces as a line break, which is why trimming is switched off for .md files. Save this text as .editorconfig.`,
          },
          {
            heading: `4.3 Making ESLint and Prettier coexist`,
            paragraphs: [
              `The rule of thumb: Prettier owns layout, ESLint owns quality. To make that real, add eslint-config-prettier as the last item in your flat config array. It switches off every ESLint rule that could conflict with Prettier's output.`,
              `Run Prettier itself as a separate command. Running it as an ESLint rule through a plugin works but makes every red squiggle in the editor about a missing space, which trains people to ignore squiggles. Two scripts, lint and format, keep the signals apart.`,
            ],
            analogy: `Two people editing the same document is fine if one does only grammar and the other only facts. It becomes a fight when both start reformatting the page.`,
            code: `import js from '@eslint/js';
import prettier from 'eslint-config-prettier';

export default [
  js.configs.recommended,
  { rules: { eqeqeq: 'error' } },
  prettier, // must come last so it can turn off conflicting rules
];

// package.json scripts that go with it:
// "lint": "eslint .",
// "format": "prettier --write .",
// "format:check": "prettier --check ."`,
            output: `npm run format:check prints "Checking formatting..." and then lists each unformatted file with [warn] lines, exiting with a non-zero code so CI can fail the build. npm run format fixes them in place.`,
            note: `Order matters in flat config because later entries win. Put the Prettier config last.`,
          },
        ],
      },
      {
        heading: `5. Team conventions: enforcing and evolving a style`,
        paragraphs: [
          `Tools that only run when you remember are not enforcement. The usual layers are: format on save in the editor, a pre-commit hook that formats and lints the files you staged, and a CI job that fails the build if either check fails. Each layer catches what the previous one missed.`,
          `A pre-commit hook is a script Git runs before it records a commit. Husky installs the hook, and lint-staged runs your commands only on the staged files, so a commit does not wait for the whole repository to be linted. CI is the final authority because hooks can be skipped with a flag.`,
          `Written conventions should stay short and cover what tools cannot: naming patterns, where files live, how errors are reported, when to add a comment. A single page in the repo, linked from the README, is enough. The point is to settle a question once, not to describe the whole language.`,
        ],
        analogy: `A school has a dress code at the gate, a teacher who notices in class, and a headmaster who handles repeated cases. Each layer exists because the earlier one lets a few things through.`,
        code: `// lint-staged config (in package.json or .lintstagedrc), printed here.
const lintStaged = {
  '*.{js,mjs}': ['eslint --fix', 'prettier --write'],
  '*.{json,md,css}': ['prettier --write'],
};

for (const [pattern, commands] of Object.entries(lintStaged)) {
  console.log(pattern + ' -> ' + commands.join(' && '));
}`,
        output: `*.{js,mjs} -> eslint --fix && prettier --write
*.{json,md,css} -> prettier --write`,
        note: `Run npx husky init once after installing husky. It creates a pre-commit file that you edit to call npx lint-staged.`,
        mistakes: [
          `Relying only on a local hook. Anyone can bypass it with git commit --no-verify, so repeat the check in CI.`,
          `Making the pre-commit hook slow by running the whole test suite on every commit. People then bypass the hook.`,
          `Letting editor settings overrule the project. Commit .prettierrc and .editorconfig so every machine behaves the same.`,
        ],
        subsections: [
          {
            heading: `5.1 Adopting a style on an existing codebase`,
            paragraphs: [
              `The scary moment is the first format run on a legacy project, which rewrites thousands of lines. Do it in one dedicated commit that contains nothing else, ideally while no other branches are open, and merge it right away.`,
              `Afterwards, git blame would point at that commit for every line. Git can skip it: put the commit hash in a file named .git-blame-ignore-revs and tell git about it with git config blame.ignoreRevsFile. GitHub reads the same file name automatically.`,
            ],
            analogy: `Repainting a corridor in one weekend is a nuisance for two days. Repainting one door per week for a year leaves the corridor looking patchy and everyone annoyed the whole time.`,
            code: `const steps = [
  'git switch -c chore/format-everything',
  'npx prettier --write .',
  'git commit -am "chore: format with prettier"',
  'git rev-parse HEAD >> .git-blame-ignore-revs',
  'git config blame.ignoreRevsFile .git-blame-ignore-revs',
];

steps.forEach((step, index) => console.log((index + 1) + '. ' + step));`,
            output: `1. git switch -c chore/format-everything
2. npx prettier --write .
3. git commit -am "chore: format with prettier"
4. git rev-parse HEAD >> .git-blame-ignore-revs
5. git config blame.ignoreRevsFile .git-blame-ignore-revs`,
            note: `Add the ignore-revs file in a second commit, because it needs the hash of the first one.`,
          },
          {
            heading: `5.2 Rules a tool can check, and rules it cannot`,
            paragraphs: [
              `Anything checkable should be checked by code, including things that are not about code text at all. File naming is a good example. A tiny script or an ESLint plugin can reject CartTotal.js in a kebab-case project, and nobody has to say it in a review.`,
              `What is left for humans are judgement calls: is this function name honest, does this comment explain why, is this abstraction earned. Put your review energy there.`,
            ],
            analogy: `A smoke alarm detects smoke so you do not have to sniff every room. You still need to decide what to cook.`,
            code: `const kebabFile = /^[a-z0-9]+(-[a-z0-9]+)*\\.js$/;

['cart-total.js', 'CartTotal.js', 'cart_total.js', 'parking-lot.js'].forEach((fileName) => {
  console.log(fileName.padEnd(15), kebabFile.test(fileName) ? 'ok' : 'rename');
});`,
            output: `cart-total.js   ok
CartTotal.js    rename
cart_total.js   rename
parking-lot.js  ok`,
            note: `A check that runs in CI is a rule. A paragraph in a wiki is a suggestion.`,
          },
          {
            heading: `5.3 Handling exceptions without turning rules off`,
            paragraphs: [
              `Sometimes a rule is wrong for one line. Disable it for that line only, with a reason, using a comment such as eslint-disable-next-line no-console. A reviewer can then judge the exception. A file-wide disable at the top is a much bigger statement and should be rare.`,
              `ESLint can also report unused disable comments with the reportUnusedDisableDirectives setting, which stops dead exceptions piling up after the code changes.`,
            ],
            analogy: `A building has a fire exit rule, and a theatre gets a specific permit for stage smoke. The permit names the room and the date. It does not switch off the alarm for the whole building.`,
            code: `function logAudit(entry) {
  // eslint-disable-next-line no-console -- audit trail goes to stdout on purpose
  console.log(JSON.stringify(entry));
}

logAudit({ user: 'meera', action: 'refund', amount: 450 });`,
            output: `{"user":"meera","action":"refund","amount":450}`,
            note: `The text after the double dash is a description ESLint supports in directive comments. Use it every time.`,
          },
        ],
      },
    ],
    challenge: `Write a small function lintLine(line) that returns an array of problems found in one line of source text: it should report "tab character" if the line contains a tab, "trailing space" if it ends with a space, "too long" if it is over 80 characters, and "use const/let" if it begins with var. Run it on four sample lines and print the problems for each.`,
    solution: `function lintLine(line) {
  const problems = [];
  if (line.includes('\\t')) problems.push('tab character');
  if (line.endsWith(' ')) problems.push('trailing space');
  if (line.length > 80) problems.push('too long');
  if (line.trimStart().startsWith('var ')) problems.push('use const/let');
  return problems;
}

const samples = [
  'const total = 10;',
  'var total = 10; ',
  '\\tconst name = "Asha";',
  'const message = "' + 'x'.repeat(80) + '";',
];

samples.forEach((line, index) => {
  const problems = lintLine(line);
  console.log('line ' + (index + 1) + ': ' + (problems.length ? problems.join(', ') : 'ok'));
});`,
    miniProject: {
      title: `A tiny style checker for a pull request`,
      description: [
        `Build a script that behaves like a very small linter. It checks a list of file names for kebab-case, checks each line of source text for a few layout problems, and prints a summary that a CI job could use to decide whether to fail.`,
        `The point is to feel how rules become code: each rule is a small function that returns a message or nothing, and the runner collects the results. Real ESLint works on a syntax tree instead of regular expressions, but the shape of the report is the same.`,
      ],
      code: `const rules = [
  { name: 'no-var', test: (line) => /^\\s*var\\s/.test(line), message: 'use const or let' },
  { name: 'eqeqeq', test: (line) => /[^=!]==[^=]/.test(line), message: 'use === instead of ==' },
  { name: 'max-len', test: (line) => line.length > 60, message: 'line longer than 60 characters' },
  { name: 'no-trailing-space', test: (line) => /\\s$/.test(line), message: 'trailing whitespace' },
];

const kebabFile = /^[a-z0-9]+(-[a-z0-9]+)*\\.js$/;

function checkFile(fileName, source) {
  const found = [];
  if (!kebabFile.test(fileName)) {
    found.push(fileName + ': file name should be kebab-case');
  }
  source.split('\\n').forEach((line, index) => {
    for (const rule of rules) {
      if (rule.test(line)) {
        found.push(fileName + ':' + (index + 1) + ' ' + rule.name + ' - ' + rule.message);
      }
    }
  });
  return found;
}

const report = [
  ...checkFile('cart-total.js', 'const total = 5;\\nif (total == 5) {} '),
  ...checkFile('ParkingLot.js', 'var spaces = 40;'),
];

report.forEach((line) => console.log(line));
console.log(report.length + ' problem(s) found');
process.exitCode = report.length > 0 ? 1 : 0;`,
      output: `cart-total.js:2 eqeqeq - use === instead of ==
cart-total.js:2 no-trailing-space - trailing whitespace
ParkingLot.js: file name should be kebab-case
ParkingLot.js:1 no-var - use const or let
4 problem(s) found`,
    },
    commonMistakes: [
      `Debating layout in code review instead of automating it. If a person types a style comment, the tool config is missing something.`,
      `Running Prettier and ESLint formatting rules together, so the two tools keep reverting each other.`,
      `Adding fifty ESLint rules on day one. The wall of warnings teaches everybody to ignore the output.`,
      `Committing a mass reformat together with feature changes, which makes the diff unreviewable and git blame useless.`,
      `Using abbreviated or type-based names (data, tmp, arr2) and trying to compensate with comments.`,
      `Mixing quote styles, semicolon habits or file naming within one project because the config is not committed.`,
      `Disabling a lint rule for a whole file to silence one line, which hides real problems added later.`,
    ],
    bestPractices: [
      `Commit .editorconfig, .prettierrc and eslint.config.js to the repo so every contributor and CI use the same rules.`,
      `Let Prettier own layout and ESLint own quality, and put eslint-config-prettier last in the flat config.`,
      `Run format and lint on staged files in a pre-commit hook, and repeat both checks in CI because hooks can be skipped.`,
      `Name things by role and include units, and make booleans read like a yes or no question.`,
      `Introduce the formatter in its own commit and list that commit in .git-blame-ignore-revs.`,
      `Start with the recommended ESLint rules and add a new rule only when a real bug or repeated review comment justifies it.`,
      `Disable rules per line with a written reason, never for a whole file unless the file is generated.`,
    ],
    prerequisites: [
      `You should be comfortable writing functions, conditions and loops in JavaScript, since the examples use them freely.`,
      `Basic command line use helps: running npm scripts and npx commands, and reading what they print.`,
      `A rough idea of what a Git commit and a pull request are will make the team workflow section easier to follow.`,
    ],
    summary: [
      `A style guide exists to lower reading cost. The engine does not care, so judge each rule by whether it helps readers.`,
      `Layout rules can be automated completely; quality rules need a linter and sometimes a human decision.`,
      `Naming is the part no tool can do: name by role, include units, make booleans questions, scale name length to scope.`,
      `Semicolons are a legitimate choice either way. The real mistake is mixing styles or not knowing the ASI hazards when you read other people's code.`,
      `Always use braces and prefer guard clauses so the main path stays at the left margin.`,
      `Prettier formats, ESLint reports problems, EditorConfig covers the basics. Keep their jobs separate.`,
      `Enforce in layers: editor on save, pre-commit hook on staged files, CI as the final check.`,
      `When adopting a formatter late, do it in one dedicated commit and hide it from blame.`,
    ],
    reviewQuestions: [
      {
        question: `What is the difference between a formatter and a linter?`,
        answer: `A formatter rewrites layout (whitespace, quotes, line breaks) without changing what the code means. A linter inspects the code for patterns that are probably bugs or against the project's rules, and reports them. Prettier is a formatter; ESLint is a linter. Teams run both but give each its own job so they do not conflict.`,
      },
      {
        question: `Does omitting semicolons make code unsafe?`,
        answer: `Not by itself. Automatic semicolon insertion handles most cases. The risk is a line that starts with (, [ or a template literal, which is parsed as a continuation of the previous line. A linter or Prettier with semi set to false adds the protection automatically. The important thing is a single, enforced choice.`,
        code: `const base = 2
;[10, 20].forEach((n) => console.log(n * base))`,
      },
      {
        question: `How do you introduce Prettier into a repository that has never used it?`,
        answer: `Agree on the options, run the formatter over the whole repo in one commit with no other changes, merge it quickly to avoid conflicts with open branches, and add that commit to .git-blame-ignore-revs. Then add a pre-commit hook and a CI format check so the repo stays formatted.`,
      },
      {
        question: `Why should eslint-config-prettier come last in a flat config?`,
        answer: `In flat config, later entries override earlier ones. The Prettier config turns off every ESLint rule that would clash with Prettier's output, so it must be placed after any config that enables those rules, otherwise they would be switched back on.`,
      },
    ],
    faq: [
      {
        question: `Should I use semicolons in JavaScript?`,
        answer: `Either choice works. Using them is the conservative option because it never relies on automatic semicolon insertion. Leaving them out is also valid if a formatter enforces the guard rules. Choose once per project, write it in the Prettier config, and let the tool apply it.`,
      },
      {
        question: `What is the difference between .eslintrc and eslint.config.js?`,
        answer: `The .eslintrc files are the older eslintrc format. eslint.config.js is the flat config, which is the default from ESLint 9 onward. It is a single file exporting an array of config objects, with explicit imports for plugins and no cascading config files in subfolders.`,
      },
      {
        question: `Do I need EditorConfig if I already use Prettier?`,
        answer: `It is optional, but cheap. EditorConfig tells editors how to behave before any plugin runs and covers files Prettier does not touch. Prettier also reads EditorConfig values such as indent size, so you get one source of truth for the basics.`,
      },
      {
        question: `How long should a JavaScript line be?`,
        answer: `Between 80 and 100 characters is typical. Prettier defaults to 80. What matters more is that the limit is set in the formatter config so no one has to count characters by hand.`,
      },
    ],
    furtherReading: [
      { label: `MDN: Lexical grammar (automatic semicolon insertion)`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Lexical_grammar` },
      { label: `ESLint: Configuration files`, url: `https://eslint.org/docs/latest/use/configure/` },
      { label: `Prettier: Options`, url: `https://prettier.io/docs/en/options.html` },
      { label: `EditorConfig specification`, url: `https://editorconfig.org/` },
    ],
    related: [
      { label: `Comments in JavaScript`, path: `/javascript/v1/code-quality/comments` },
      { label: `Automated Testing`, path: `/javascript/v1/code-quality/automated` },
      { label: `Ninja Code`, path: `/javascript/v1/code-quality/ninja-code` },
      { label: `Debugging`, path: `/javascript/v1/code-quality/debugging` },
    ],
    metaTitle: `JavaScript Coding Style Guide | Learnbyte`,
    metaDescription: `Learn JavaScript coding style: naming, formatting, the semicolon debate, and a working ESLint flat config, Prettier and EditorConfig setup for your team.`,
    keywords: [`javascript coding style`, `eslint flat config`, `prettier setup`, `editorconfig`, `javascript naming conventions`, `semicolons in javascript`, `lint-staged husky`],
    level: `beginner`,
    readTime: 16,
  },
  'ninja-code': {
    title: `Ninja Code in JavaScript: Clever Tricks That Hurt Readability`,
    subtitle: `A tour of the compact, cryptic code that works fine and costs your team hours, each paired with a plain rewrite.`,
    introduction: [
      `Ninja code is code written to look clever: nested ternaries, one-letter names, bit tricks, side effects tucked into expressions. It usually works. The trouble starts three months later when somebody has to change it, including you, and has to decode it like a puzzle before touching a single character.`,
      `This lesson treats ninja code as an anti-pattern collection. Every section shows an unreadable version first and then a clear version that behaves the same, so you can see what was gained and what was lost. Where the clever version quietly behaves differently, the lesson points it out, because that is how refactors introduce bugs.`,
      `By the end you should be able to spot the usual tricks on sight, rewrite them without changing behaviour, and know the rare cases where a terse trick is actually justified. Readable JavaScript is not slower in any way you will measure, and the engine optimises both forms about equally.`,
    ],
    sections: [
      {
        heading: `1. Dense one-liners and compressed logic`,
        paragraphs: [
          `The first family of ninja code is the single expression that does too much: stacked ternaries, chains of && and ||, comma operators. Each trick saves a few lines and costs the reader a mental stack. You can see the same decision tree in a nested ternary, but only after you mentally add the parentheses the author left out.`,
          `Under the hood nothing special happens. A ternary is evaluated left to right, a short-circuit operator stops as soon as it knows the answer, and the comma operator evaluates each operand and returns the last. The problem is human. Working memory holds a handful of items, and every extra condition in one line spends one of them.`,
          `The fix is rarely clever either. Give each decision its own line, name intermediate values, and let early returns express the rules in the order a person would say them aloud.`,
        ],
        analogy: `Imagine directions to a friend's house given as one breathless sentence: "if it's raining take the bus unless it's Sunday in which case walk but only if you have the umbrella otherwise...". Written as numbered steps, the same directions are easy to follow.`,
        code: `// Unreadable
const fee = (w, m, c) => c ? 0 : m ? (w > 5 ? 9 : 5) : (w > 5 ? 14 : 8);

// Clear
function shippingFee(weightKg, isMember, hasCoupon) {
  if (hasCoupon) return 0;
  const isHeavy = weightKg > 5;
  if (isMember) return isHeavy ? 9 : 5;
  return isHeavy ? 14 : 8;
}

console.log(fee(7, true, false), shippingFee(7, true, false));
console.log(fee(2, false, false), shippingFee(2, false, false));
console.log(fee(9, false, true), shippingFee(9, false, true));`,
        output: `9 9
8 8
0 0`,
        note: `Prettier will format a nested ternary neatly, and that is part of the problem: tidy layout does not make a decision tree easy to understand.`,
        mistakes: [
          `Assuming shorter source means faster code. Engines compile both versions to nearly identical machine code.`,
          `Rewriting a one-liner without checking edge cases, so the "clear" version changes behaviour for zero, empty string or null.`,
          `Stacking more than one ternary in a row because it is "just one more condition".`,
        ],
        subsections: [
          {
            heading: `1.1 Chained && and || used as defaults`,
            paragraphs: [
              `Before optional chaining existed, people wrote a ladder of && to avoid reading a property of undefined, and ended it with || for a default. It works, but the reader has to work out which operand is being returned.`,
              `The modern replacement is optional chaining with the nullish operator. Look closely at the demo: the refactor is not exactly equivalent. The old form treats an empty string as missing because || reacts to any falsy value. The new form only replaces null and undefined. Decide which you want and write that.`,
            ],
            analogy: `A form that says "if the field is blank, write N/A" behaves differently from one that says "if the field was not filled in, write N/A". An empty answer is a blank, but it may also be a deliberate answer.`,
            code: `const user = { profile: { address: { city: '' } } };

// Unreadable
const cityOld = user && user.profile && user.profile.address && user.profile.address.city || 'Unknown';

// Clear
const cityNew = user?.profile?.address?.city ?? 'Unknown';

console.log('[' + cityOld + ']');
console.log('[' + cityNew + ']');`,
            output: `[Unknown]
[]`,
            note: `Use || only when every falsy value really should be replaced. For missing data, ?? says what you mean.`,
          },
          {
            heading: `1.2 Reduce used to be too smart`,
            paragraphs: [
              `A reduce with a comma operator inside the callback is a favourite show-off move. The comma evaluates the assignment, then returns the accumulator. The expression -~undefined is another one: ~undefined is -1 because undefined converts to 0 and the bitwise not gives -1, and negating gives 1. Nobody should have to work that out to count words.`,
              `A plain loop with an object or a Map is the same length in practice, has a name for each step, and is trivial to extend when someone wants the counts case-insensitive.`,
            ],
            analogy: `A tally sheet beside a till: every time a word comes up you add a stroke. That is the whole algorithm, and the sheet does not need a clever trick to be accurate.`,
            code: `const sentence = 'to be or not to be';

// Unreadable
const tallyOld = sentence.split(' ').reduce((a, w) => (a[w] = -~a[w], a), {});

// Clear
const tallyNew = {};
for (const word of sentence.split(' ')) {
  tallyNew[word] = (tallyNew[word] ?? 0) + 1;
}

console.log(JSON.stringify(tallyOld));
console.log(JSON.stringify(tallyNew));`,
            output: `{"to":2,"be":2,"or":1,"not":1}
{"to":2,"be":2,"or":1,"not":1}`,
            note: `A plain object has inherited keys such as constructor. For real word counts use a Map, otherwise the word constructor misbehaves.`,
          },
          {
            heading: `1.3 Side effects hidden in expressions`,
            paragraphs: [
              `The comma operator and the increment operator let you change state in the middle of an expression. A function that updates a counter and returns a string in one expression is compact, but a reader scanning for where the counter changes will miss it.`,
              `Keep statements that change state on their own line, and let expressions only compute values. That single habit makes bugs far easier to find, since you can search for assignments and know that is where state moves.`,
            ],
            analogy: `At a ticket counter, the clerk takes the next number, writes it down, and then hands it over. If all three steps happen in one blur, you cannot tell afterwards which step went wrong.`,
            code: `let ticketNo = 0;

// Unreadable
const issueOld = () => (ticketNo += 1, 'TKT-' + String(ticketNo).padStart(4, '0'));

// Clear
function issueTicket() {
  ticketNo += 1;
  return 'TKT-' + String(ticketNo).padStart(4, '0');
}

console.log(issueOld());
console.log(issueTicket());`,
            output: `TKT-0001
TKT-0002`,
            note: `Both versions mutate shared state. The clear version at least shows it, which is the first step to moving the counter into a closure or class.`,
          },
        ],
      },
      {
        heading: `2. Cryptic names and magic values`,
        paragraphs: [
          `Names are the second big source of ninja code. A function called p taking l and r forces you to read its body to learn what it is for, and then to read the call sites to learn what the arguments mean. A good name makes both trips unnecessary.`,
          `Magic values are the cousin of cryptic names: a bare 65 or 0.8 or 30 in a condition. The number carries a business rule, but nothing in the code says which one. When the rule changes, you have to find every copy, and you cannot tell which 30 is a day count and which is a pixel width.`,
          `The cure is to name everything that carries meaning. It costs nothing at run time, because constants are inlined or cheaply read, and the reader gains a sentence of documentation for free.`,
        ],
        analogy: `Compare a cupboard where each tin is labelled "rice", "lentils" and "tea" with one where all labels say "item 1", "item 2", "item 3". Both cupboards hold the same food.`,
        code: `// Unreadable
function p(l, r) {
  let t = 0;
  for (const x of l) {
    if (x.s === 'a') t += x.v * r;
  }
  return t;
}

// Clear
function activeBalanceWithInterest(accounts, interestRate) {
  let total = 0;
  for (const account of accounts) {
    if (account.status === 'active') total += account.balance * interestRate;
  }
  return total;
}

const old = [{ s: 'a', v: 1000 }, { s: 'c', v: 500 }, { s: 'a', v: 250 }];
const fresh = [
  { status: 'active', balance: 1000 },
  { status: 'closed', balance: 500 },
  { status: 'active', balance: 250 },
];
console.log(p(old, 1.05));
console.log(activeBalanceWithInterest(fresh, 1.05));`,
        output: `1312.5
1312.5`,
        note: `Renaming is the safest refactor there is. Do it first, before changing any structure.`,
        mistakes: [
          `Choosing short names to save typing. You type a name once and read it dozens of times.`,
          `Writing a comment to explain a bad name instead of fixing the name.`,
          `Naming by implementation, such as arr, obj or tmp, instead of by meaning.`,
        ],
        subsections: [
          {
            heading: `2.1 Magic numbers and strings`,
            paragraphs: [
              `Extract any literal that carries a rule into a named constant at the top of the module. The name should describe the rule, not repeat the value: SENIOR_AGE is better than SIXTY_FIVE.`,
              `This also makes tests honest. A test can import the constant and check the edge on both sides of it, instead of hard-coding the same number a third time.`,
            ],
            analogy: `A price list pinned up at a shop. Change the price once on the list and every till gives the new total, instead of hunting through each till.`,
            code: `// Unreadable
function ticketOld(age, days, price) {
  if (age >= 65 && days > 30) price *= 0.8;
  return price;
}

// Clear
const SENIOR_AGE = 65;
const ADVANCE_BOOKING_DAYS = 30;
const SENIOR_ADVANCE_FACTOR = 0.8;

function ticketPrice(age, daysAhead, basePrice) {
  const isSenior = age >= SENIOR_AGE;
  const isEarlyBooking = daysAhead > ADVANCE_BOOKING_DAYS;
  return isSenior && isEarlyBooking ? basePrice * SENIOR_ADVANCE_FACTOR : basePrice;
}

console.log(ticketOld(70, 45, 500));
console.log(ticketPrice(70, 45, 500));
console.log(ticketPrice(40, 45, 500));`,
            output: `400
400
500`,
            note: `Not every literal needs a name. 0, 1 and 2 in obvious arithmetic are fine. Name the ones that carry a rule.`,
          },
          {
            heading: `2.2 One variable, many meanings`,
            paragraphs: [
              `Reusing a variable to hold a string, then an array, then a number saves a declaration and costs clarity. At any point in the function the reader must remember which stage the variable has reached.`,
              `Separate names make each step self-describing, let you use const, and keep TypeScript or your editor's inference useful. Engines also prefer variables that keep one shape; changing the type of a variable can make optimised code deoptimise in hot paths.`,
            ],
            analogy: `Using the same bucket for paint, then dishwater, then drinking water. It is the same bucket, and nobody is sure what is in it now.`,
            code: `// Unreadable
function wordCountOld(input) {
  let result = input.trim();
  result = result.split(',');
  result = result.length;
  return result;
}

// Clear
function countCommaSeparated(input) {
  const trimmed = input.trim();
  const parts = trimmed.split(',');
  return parts.length;
}

console.log(wordCountOld(' tea,milk,sugar '));
console.log(countCommaSeparated(' tea,milk,sugar '));`,
            output: `3
3`,
            note: `A chain such as input.trim().split(',').length is also fine here, as long as each step is obvious.`,
          },
          {
            heading: `2.3 Boolean flag arguments`,
            paragraphs: [
              `A call like sendEmail(user, true, false, true) is impossible to read without opening the function. Each boolean flips behaviour, and the call site gives no hint which is which.`,
              `Pass an options object. The call site names every choice, order stops mattering, and adding a fourth option does not break existing callers. Where a flag changes what the function fundamentally does, consider two functions.`,
            ],
            analogy: `A restaurant order slip that says "burger, yes, no, yes" is meaningless. "Burger, extra cheese, no onion, toasted bun" is something the kitchen can act on.`,
            code: `// Unreadable
function sendOld(user, a, b, c) {
  return user + ':' + (a ? ' urgent' : '') + (b ? ' attach' : '') + (c ? ' copy' : '');
}

// Clear
function sendMessage(user, { urgent = false, attachInvoice = false, copyManager = false } = {}) {
  const tags = [];
  if (urgent) tags.push('urgent');
  if (attachInvoice) tags.push('attach');
  if (copyManager) tags.push('copy');
  return user + ': ' + tags.join(' ');
}

console.log(sendOld('asha', true, false, true));
console.log(sendMessage('asha', { urgent: true, copyManager: true }));`,
            output: `asha: urgent copy
asha: urgent copy`,
            note: `Giving the options parameter a default of {} lets callers omit it entirely.`,
          },
        ],
      },
      {
        heading: `3. Coercion tricks and obscure operators`,
        paragraphs: [
          `JavaScript lets you convert and test values with a very small amount of syntax: a leading plus, a double bang, a tilde, a bitwise or with zero. Each one is a known idiom, and each one hides what the author meant.`,
          `They also tend to hide behaviour. The unary plus turns an empty string into 0, not NaN. The bitwise operators silently convert their operands to 32-bit signed integers, so a large number wraps around. Idioms that were fast on a 2008 engine are no longer faster, since modern engines optimise the readable versions equally well.`,
          `Use the named alternative: Number, Boolean, Math.trunc, includes. They say what they do, and you can search for them.`,
        ],
        analogy: `A shorthand code written on a delivery note, such as "FRG-L2", is fine for the one driver who wrote it. The next driver needs a legend or a plain sentence.`,
        code: `const names = ['Kavya', 'Imran', 'Tara'];

// Unreadable: ~ turns -1 (not found) into 0, everything else into a truthy value.
if (~names.indexOf('Kavya')) console.log('found Kavya (old)');
if (!~names.indexOf('Neha')) console.log('no Neha (old)');

// Clear
if (names.includes('Kavya')) console.log('found Kavya');
if (!names.includes('Neha')) console.log('no Neha');`,
        output: `found Kavya (old)
no Neha (old)
found Kavya
no Neha`,
        note: `includes also finds NaN, which indexOf cannot. Another small reason to prefer it.`,
        mistakes: [
          `Using bitwise operators to round or truncate numbers that may exceed 32 bits.`,
          `Relying on unary plus for validation, then being surprised that an empty string passes as 0.`,
          `Using !! when the context already coerces to boolean, such as the condition of an if.`,
        ],
        subsections: [
          {
            heading: `3.1 Truncating with | 0 and ~~`,
            paragraphs: [
              `x | 0 and ~~x both drop the fractional part by forcing the value through a 32-bit integer conversion. They look like rounding tricks and they work for small numbers.`,
              `Beyond about 2.1 billion the result wraps. A timestamp in milliseconds or a large order id will give nonsense, silently. Math.trunc has no such limit, and says what it does.`,
            ],
            analogy: `A car odometer with five digits rolls over to zero after 99,999 kilometres. It works until the day it does not.`,
            code: `const bigId = 3000000000.9;

// Unreadable
console.log(bigId | 0);
console.log(~~7.9);

// Clear
console.log(Math.trunc(bigId));
console.log(Math.trunc(7.9));`,
            output: `-1294967296
7
3000000000
7`,
            note: `Math.floor and Math.trunc differ for negatives: Math.floor(-2.5) is -3, Math.trunc(-2.5) is -2.`,
          },
          {
            heading: `3.2 Unary plus as a parser`,
            paragraphs: [
              `+value is short and common, but it accepts whitespace and the empty string as zero, and returns NaN for anything with trailing text such as 3 apples. Those rules are the same as Number(value), so the short form buys nothing except obscurity.`,
              `For user input, write a small function that decides what is valid for your app: reject empty text, reject non-integers, and return something the caller must handle.`,
            ],
            analogy: `A cashier who accepts any note you hand over, including a blank piece of paper (treated as zero), is not checking anything.`,
            code: `// Unreadable and permissive
console.log(+'', +'  ', +'3 apples', +'12');

// Clear: decide what valid means.
function parseQuantity(text) {
  const trimmed = text.trim();
  if (!/^[0-9]+$/.test(trimmed)) return null;
  return Number(trimmed);
}

console.log(parseQuantity(''), parseQuantity('3 apples'), parseQuantity(' 12 '));`,
            output: `0 0 NaN 12
null null 12`,
            note: `parseInt('3 apples') returns 3 and quietly ignores the rest. That is a different trap, not a safer one.`,
          },
          {
            heading: `3.3 Short-circuit as an if statement`,
            paragraphs: [
              `isAdmin && deleteUser(id) uses && as a conditional. It works because the right side only runs when the left is truthy, but it reads as an expression whose value is ignored. Linters flag it with no-unused-expressions for that reason.`,
              `An if statement is the same number of tokens and makes the intent plain: a decision, then an action.`,
            ],
            analogy: `A sign that says "staff only" on a door tells people what to do. A door that simply does not open for visitors tells them nothing.`,
            code: `const isAdmin = true;
const removed = [];
const deleteUser = (id) => removed.push(id);

// Unreadable
isAdmin && deleteUser(11);

// Clear
if (isAdmin) {
  deleteUser(12);
}

console.log(removed);`,
            output: `[ 11, 12 ]`,
            note: `Using && to choose a value, such as const label = isPaid && 'Paid', is fine. Using it to run a statement is the ninja habit.`,
          },
        ],
      },
      {
        heading: `4. Hidden side effects and surprising structure`,
        paragraphs: [
          `The hardest ninja code to spot is not about syntax at all. A function that changes the object you passed in, returns different types depending on input, or reaches for module state behaves differently from what its name and signature suggest.`,
          `Callers rely on the signature. If it says applyDiscount(cart) and returns a cart, most people assume a new cart. If it silently edits the original, a bug appears somewhere far away, such as the order summary showing the discounted price twice, and the stack trace points nowhere near the cause.`,
          `The rule of thumb is that a function should do one thing, return one kind of value, and make any state change obvious in its name or signature. Break any of the three and you owe the reader a comment at minimum.`,
        ],
        analogy: `A coat check that quietly swaps your coat for a different one "of equal value" while you wait. The ticket looks fine; the surprise comes later.`,
        code: `const cart = { items: [{ name: 'pen', price: 100 }, { name: 'book', price: 300 }] };

// Unreadable: mutates the input and returns it, hiding that fact.
function applyDiscountOld(source) {
  source.items.forEach((item) => (item.price *= 0.9));
  return source;
}

// Clear: returns a new cart.
function withDiscount(source, rate) {
  return { ...source, items: source.items.map((item) => ({ ...item, price: item.price * (1 - rate) })) };
}

const discounted = withDiscount(cart, 0.1);
console.log(cart.items[0].price, discounted.items[0].price);
applyDiscountOld(cart);
console.log(cart.items[0].price);`,
        output: `100 90
90`,
        note: `Spread makes a shallow copy, so the items are copied here with a second map. A deep structure needs structuredClone or a careful copy at each level.`,
        mistakes: [
          `Mutating a parameter in a function whose name sounds like a pure calculation.`,
          `Returning false on failure and a number on success, so every caller must remember to check the type.`,
          `Reading and writing a module-level variable from several functions, creating invisible links between them.`,
        ],
        subsections: [
          {
            heading: `4.1 Functions with several jobs and several return types`,
            paragraphs: [
              `A function that validates, calculates and formats in one go, and returns a number when it works and the string "error" when it does not, makes every caller write defensive checks.`,
              `Split it. A validator that throws or returns a clear result, a calculator that returns a number, a formatter that returns a string. Each piece is testable on its own.`,
            ],
            analogy: `A cashier who also bakes the bread and sweeps the floor will be late for every one of those jobs.`,
            code: `// Unreadable: number or string or false depending on input.
function processOld(qty, price) {
  if (!Number.isInteger(qty) || qty < 1) return false;
  const total = qty * price;
  return total > 1000 ? 'Rs ' + total + ' (bulk)' : total;
}

// Clear
function assertValidQuantity(qty) {
  if (!Number.isInteger(qty) || qty < 1) throw new RangeError('quantity must be a positive integer');
}
const lineTotal = (qty, price) => qty * price;
const formatMoney = (amount) => 'Rs ' + amount;

console.log(processOld(0, 50), processOld(3, 50), processOld(30, 50));
assertValidQuantity(30);
console.log(formatMoney(lineTotal(30, 50)));`,
            output: `false 150 Rs 1500 (bulk)
Rs 1500`,
            note: `Throwing for invalid input also forces the caller to deal with it, where a returned false is easy to ignore.`,
          },
          {
            heading: `4.2 The arguments object and implicit parameters`,
            paragraphs: [
              `Older code reads parameters through arguments, borrows array methods with call, and decides behaviour by counting them. The function signature shows no parameters at all, so the reader has to scan the body for the real contract.`,
              `Rest parameters give you a real array, appear in the signature, and work in arrow functions, where arguments does not exist at all.`,
            ],
            analogy: `A vending machine with no buttons that just takes whatever coins you push in and decides for itself. Rest parameters are the labelled slots.`,
            code: `// Unreadable
function sumOld() {
  return [].reduce.call(arguments, (total, n) => total + n, 0);
}

// Clear
const sum = (...amounts) => amounts.reduce((total, amount) => total + amount, 0);

console.log(sumOld(10, 20, 30));
console.log(sum(10, 20, 30));`,
            output: `60
60`,
            note: `Inside an arrow function, arguments refers to the enclosing function's arguments. That surprises people moving code around.`,
          },
          {
            heading: `4.3 Shared module state`,
            paragraphs: [
              `A variable at the top of a file that three functions read and write turns those functions into a single machine that must be called in the right order. Tests become order-dependent, and two callers cannot have independent counters.`,
              `Wrap the state in a closure or a class. The state belongs to an instance, and the functions that use it come with it.`,
            ],
            analogy: `A single shared notepad on a desk that everybody writes on, versus each person getting their own notebook.`,
            code: `// Unreadable
let seatsTaken = 0;
function bookOld() {
  seatsTaken++;
  return seatsTaken;
}

// Clear
function createBooking(capacity) {
  let taken = 0;
  return {
    book() {
      if (taken >= capacity) throw new Error('Show is full');
      taken += 1;
      return taken;
    },
  };
}

const morningShow = createBooking(2);
const eveningShow = createBooking(2);
console.log(bookOld(), bookOld());
console.log(morningShow.book(), morningShow.book(), eveningShow.book());`,
            output: `1 2
1 2 1`,
            note: `Each show keeps its own count, which the shared variable could never do.`,
          },
        ],
      },
      {
        heading: `5. Untangling ninja code safely`,
        paragraphs: [
          `Reading a cryptic function is one thing. Changing it without breaking anything is the real challenge. The safe order is: pin down current behaviour, rename, extract, simplify, and run your checks after every small step.`,
          `Pinning behaviour means writing tests for what the function does today, including the odd cases, even if you suspect some are bugs. Those are called characterization tests. Once the tests pass on the ugly version, you can change the structure and see at once whether anything moved.`,
          `Not every trick is a sin. A bit operation in a measured hot loop, a regular expression that is clearer than the loop it replaces, a one-line reduce that your whole team reads daily: those are fine. The test is whether the next reader understands it quickly, and whether a comment or a name can close the gap.`,
        ],
        analogy: `Before renovating a kitchen you photograph where every pipe runs. Then you can change things one at a time and know that water still flows after each step.`,
        code: `// Unreadable
const grade = (s) => s >= 90 ? 'A' : s >= 80 ? 'B' : s >= 70 ? 'C' : 'F';

// Clear, table-driven
const GRADE_BOUNDARIES = [
  { min: 90, grade: 'A' },
  { min: 80, grade: 'B' },
  { min: 70, grade: 'C' },
];
function gradeFor(marks) {
  for (const { min, grade } of GRADE_BOUNDARIES) {
    if (marks >= min) return grade;
  }
  return 'F';
}

// Differential test: same answer for every possible mark.
let mismatches = 0;
for (let marks = 0; marks <= 100; marks++) {
  if (grade(marks) !== gradeFor(marks)) mismatches++;
}
console.log('mismatches:', mismatches);`,
        output: `mismatches: 0`,
        note: `Comparing old and new over the full input range is the cheapest safety net when the input space is small.`,
        mistakes: [
          `Refactoring and adding a feature in the same commit, which makes any regression impossible to place.`,
          `Cleaning code you have no test for and not noticing that behaviour changed.`,
          `Renaming with search and replace across files, which also hits unrelated words. Use the editor's rename symbol.`,
        ],
        subsections: [
          {
            heading: `5.1 Name the steps of a pipeline`,
            paragraphs: [
              `A method chain with regular expressions is compact, and legible only if you read regex fluently. Pull each step into a named constant or a small function, and the chain turns into a description of what is happening.`,
              `You do not need to add more lines than the problem needs. Two or three named steps usually do the job.`,
            ],
            analogy: `An assembly line with labelled stations is easier to fix than a single machine with a hundred hidden gears.`,
            code: `// Unreadable
const slugOld = (s) => s.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// Clear
function toSlug(title) {
  const lowered = title.trim().toLowerCase();
  const hyphenated = lowered.replace(/[^a-z0-9]+/g, '-');
  const withoutEdges = hyphenated.replace(/^-|-$/g, '');
  return withoutEdges;
}

console.log(slugOld('  Hello, World! 2024 '));
console.log(toSlug('  Hello, World! 2024 '));`,
            output: `hello-world-2024
hello-world-2024`,
            note: `Intermediate variables cost nothing at run time. The engine removes them during compilation.`,
          },
          {
            heading: `5.2 When a trick earns its place`,
            paragraphs: [
              `Occasionally a low-level trick is the right call, mostly in code that runs millions of times and has been profiled. Checking oddness with n & 1 is a well-known example. It works for negative integers too, because of how two's complement is stored.`,
              `Wrap the trick in a named function and add a comment saying why. The caller reads isOdd(n), the performance-sensitive reader finds the reason in one line, and the trick is isolated.`,
            ],
            analogy: `A mechanic uses a special tool for one stubborn bolt, labels it, and puts it away. The tool does not go in the everyday toolbox.`,
            code: `// n & 1 avoids a division; measured faster in the seat-allocation loop.
// Valid for integers only.
function isOdd(n) {
  return (n & 1) === 1;
}

console.log(isOdd(7), isOdd(-3), isOdd(10));`,
            output: `true true false`,
            note: `Measure before you optimise. On current engines the difference between n % 2 and n & 1 is usually too small to notice.`,
          },
          {
            heading: `5.3 A quick complexity smell test`,
            paragraphs: [
              `You can get a rough sense of how dense a function is by counting its decision tokens. It is crude, and not a replacement for ESLint's complexity rule, but it shows why the nested ternary felt heavy.`,
              `Real tools measure cyclomatic complexity, the number of independent paths through a function. Teams often set a limit of around ten and treat a function above it as a candidate for splitting.`,
            ],
            analogy: `Counting the forks in a road before you drive it tells you something about the trip, even without a map.`,
            code: `const count = (text, token) => text.split(token).length - 1;

const dense = (s) => s >= 90 ? 'A' : s >= 80 ? 'B' : s >= 70 ? 'C' : 'F';
function plain(marks) {
  const bands = [[90, 'A'], [80, 'B'], [70, 'C']];
  for (const [min, label] of bands) {
    if (marks >= min) return label;
  }
  return 'F';
}

for (const fn of [dense, plain]) {
  const source = fn.toString();
  console.log(fn.name, 'ternaries:', count(source, '?'), 'ifs:', count(source, 'if ('));
}`,
            output: `dense ternaries: 3 ifs: 0
plain ternaries: 0 ifs: 1`,
            note: `Count tokens in a script only for demonstration. In a project, switch on ESLint's complexity and max-depth rules instead.`,
          },
        ],
      },
    ],
    challenge: `The function below is ninja code. Rewrite it with clear names, no magic numbers and no nested ternary, then check that your version returns the same price for ages 5, 12, 30 and 70. Rule: under 13 pays 40%, 65 and over pays 60%, everyone else pays the full 250.`,
    solution: `const f = (a) => a < 13 ? 100 : a >= 65 ? 150 : 250;

const FULL_PRICE = 250;
const CHILD_AGE_LIMIT = 13;
const SENIOR_AGE = 65;

function admissionPrice(age) {
  if (age < CHILD_AGE_LIMIT) return FULL_PRICE * 0.4;
  if (age >= SENIOR_AGE) return FULL_PRICE * 0.6;
  return FULL_PRICE;
}

for (const age of [5, 12, 30, 70]) {
  console.log(age, f(age), admissionPrice(age), f(age) === admissionPrice(age));
}`,
    miniProject: {
      title: `Refactor a ninja price calculator`,
      description: [
        `You inherit a function that totals a basket with tax, discount codes and a delivery fee, all in one expression. Rewrite it into small named functions, keep every result identical, and prove it with a differential test over a table of baskets.`,
        `The project uses most of the lesson: renaming, named constants, no side effects, one return type, and a safety net before and after.`,
      ],
      code: `// Unreadable original
const t = (i, c, d) => i.reduce((a, x) => a + x.p * x.q, 0) * (c === 'SAVE10' ? .9 : c === 'HALF' ? .5 : 1) * 1.18 + (d ? 0 : 40);

// Clear rewrite
const TAX_FACTOR = 1.18;
const DELIVERY_FEE = 40;
const DISCOUNT_FACTORS = { SAVE10: 0.9, HALF: 0.5 };

const subtotal = (items) => items.reduce((sum, item) => sum + item.p * item.q, 0);
const discountFactor = (code) => DISCOUNT_FACTORS[code] ?? 1;
const deliveryCharge = (isPickup) => (isPickup ? 0 : DELIVERY_FEE);

function basketTotal(items, code, isPickup) {
  return subtotal(items) * discountFactor(code) * TAX_FACTOR + deliveryCharge(isPickup);
}

const cases = [
  [[{ p: 100, q: 2 }], 'SAVE10', false],
  [[{ p: 50, q: 1 }, { p: 20, q: 3 }], 'HALF', true],
  [[{ p: 10, q: 10 }], undefined, false],
];

let same = 0;
for (const [items, code, pickup] of cases) {
  const before = t(items, code, pickup);
  const after = basketTotal(items, code, pickup);
  if (Math.abs(before - after) < 1e-9) same++;
  console.log(before.toFixed(2), after.toFixed(2));
}
console.log(same + ' of ' + cases.length + ' cases match');`,
      output: `252.40 252.40
64.90 64.90
158.00 158.00
3 of 3 cases match`,
    },
    commonMistakes: [
      `Writing code to impress rather than to be read. The audience for code is the next maintainer.`,
      `Optimising for fewer lines instead of fewer concepts per line.`,
      `Refactoring a clever one-liner without noticing that || and ?? treat falsy values differently.`,
      `Using bitwise operators on numbers that can exceed 32 bits, such as timestamps and ids.`,
      `Hiding state changes inside expressions, getters or functions with innocent names.`,
      `Refactoring with no tests, then trusting that "it looks the same".`,
      `Leaving a trick uncommented in a hot path, so the next person removes it or copies it somewhere it does not belong.`,
    ],
    bestPractices: [
      `Prefer several simple lines to one complicated line. The engine does not charge you for extra variables.`,
      `Name constants, options and intermediate values; the name is free documentation.`,
      `Keep state changes in statements of their own and let expressions only compute values.`,
      `Use the named built-ins (includes, Math.trunc, Number, Boolean) rather than operator tricks.`,
      `Pin down behaviour with a test or a differential check before refactoring, and refactor in small steps.`,
      `If a trick is justified by measurement, isolate it in a named function and explain why in one comment line.`,
      `Turn on ESLint rules such as no-nested-ternary, no-unused-expressions, no-bitwise and complexity to catch the common forms automatically.`,
    ],
    prerequisites: [
      `You should be comfortable with functions, arrow functions, array methods such as map and reduce, and the ternary and logical operators.`,
      `It helps to have read the coding style lesson first, since naming and layout rules there are assumed here.`,
    ],
    summary: [
      `Ninja code is working code that is expensive to read. The cost falls on the next maintainer, not the engine.`,
      `Nested ternaries and long && chains should become early returns and named values.`,
      `A rewrite is not automatically equivalent: || versus ?? and | 0 versus Math.trunc change results for some inputs.`,
      `Name everything that carries meaning: functions, constants, options and intermediate results.`,
      `Keep state changes visible, return one kind of value, and avoid mutating arguments.`,
      `Refactor behind a safety net: pin down current behaviour, then rename, extract and simplify in small steps.`,
      `A trick in a measured hot path is acceptable when it is wrapped in a named function and commented.`,
    ],
    reviewQuestions: [
      {
        question: `Why is a nested ternary considered harmful even when it is correct?`,
        answer: `Each extra level adds a condition the reader must hold in mind, and there is no place to name an intermediate meaning. Early returns or a lookup table express the same decision as a list of rules. It does not run slower either way, so the only effect is on how long the next reader needs to understand it.`,
      },
      {
        question: `What is the difference between a || b and a ?? b, and why does it matter in a refactor?`,
        answer: `|| returns the right side for any falsy left value (0, empty string, false, NaN, null, undefined). ?? only does so for null and undefined. Replacing one with the other can change results for 0 or an empty string, so check which one the original intended.`,
        code: `console.log(0 || 10, 0 ?? 10, '' || 'n/a', '' ?? 'n/a');`,
      },
      {
        question: `Why is x | 0 a poor way to truncate a number?`,
        answer: `The bitwise operators convert their operands to signed 32-bit integers. Values outside roughly plus or minus 2.1 billion wrap around, so 3000000000 | 0 gives -1294967296. Math.trunc works on the full range of doubles and states its purpose.`,
      },
      {
        question: `How would you refactor a function you did not write and that has no tests?`,
        answer: `First write characterization tests that record what it returns today for typical and edge inputs. Then make small changes (renames, extract a constant, extract a function), running the tests after each. Keep behaviour changes in separate commits from structural ones.`,
      },
    ],
    faq: [
      {
        question: `What is ninja code in JavaScript?`,
        answer: `Ninja code is a name for deliberately or accidentally clever code that is hard to read: cryptic names, packed expressions, operator tricks and hidden side effects. It runs correctly but is costly to maintain, so teams treat it as something to refactor.`,
      },
      {
        question: `Are one-liners always bad?`,
        answer: `No. A short chain of map and filter that reads like a sentence is good code. A one-liner becomes a problem when it contains several decisions, side effects or coercion tricks that the reader has to decode.`,
      },
      {
        question: `Does shorter JavaScript run faster?`,
        answer: `Not in any way you will notice. Modern engines compile readable and terse versions to nearly the same machine code. File size matters for downloads, and a minifier handles that for you, so write for readers.`,
      },
      {
        question: `Which ESLint rules help prevent ninja code?`,
        answer: `no-nested-ternary, no-unused-expressions, no-bitwise, no-implicit-coercion, no-param-reassign, complexity, max-depth and id-length are all useful. Add them gradually, since some are strict.`,
      },
    ],
    furtherReading: [
      { label: `MDN: Operator precedence`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Operator_precedence` },
      { label: `MDN: Conditional (ternary) operator`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Conditional_operator` },
      { label: `MDN: Bitwise operators`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Bitwise_AND` },
      { label: `ESLint: Rules reference`, url: `https://eslint.org/docs/latest/rules/` },
    ],
    related: [
      { label: `JavaScript Coding Style`, path: `/javascript/v1/code-quality/coding-style` },
      { label: `Comments in JavaScript`, path: `/javascript/v1/code-quality/comments` },
      { label: `Automated Testing`, path: `/javascript/v1/code-quality/automated` },
      { label: `Nullish Coalescing`, path: `/javascript/v1/fundamentals/nullish` },
    ],
    metaTitle: `Ninja Code in JavaScript: Refactor Clever Code | Learnbyte`,
    metaDescription: `Spot ninja code in JavaScript: nested ternaries, magic numbers, bit tricks and hidden side effects, with a clear rewrite and a safe refactoring routine.`,
    keywords: [`ninja code javascript`, `clean code javascript`, `refactor nested ternary`, `javascript anti-patterns`, `readable javascript`, `magic numbers`, `javascript refactoring`],
    level: `intermediate`,
    readTime: 17,
  },
  polyfills: {
    title: `JavaScript Polyfills and Transpilers: Babel, core-js and Browserslist`,
    subtitle: `How modern JavaScript reaches old browsers, how to tell a polyfill from a transpiler, and when you can skip both.`,
    introduction: [
      `You write code with optional chaining, Array.prototype.at and structuredClone, it works on your laptop, and then a bug report arrives from a phone running a browser from three years ago: the page is blank. This lesson is about that gap, and about the two tools that close it, transpilers and polyfills.`,
      `The two get confused constantly, and the confusion leads to wasted bundle size or broken pages. A transpiler rewrites new syntax into older syntax before the code ships. A polyfill is runtime code that adds a missing built-in, such as a method on Array.prototype, when the browser does not already have it. They solve different problems and you usually need to configure them together.`,
      `You will learn how to tell syntax problems from missing-API problems, how Babel, core-js and Browserslist fit together, how to write a tiny and safe polyfill of your own, and how to decide when your target browsers are modern enough that you can stop shipping all of this.`,
    ],
    sections: [
      {
        heading: `1. Why code breaks in older environments`,
        paragraphs: [
          `JavaScript runs in many engines at many ages: the newest Chrome on a developer laptop, an old Safari on a tablet that cannot update, a smart TV browser frozen in time. The language grows every year, and each environment supports a different slice of it.`,
          `Two completely different things can be missing. Syntax is the shape of the code, such as the question-dot of optional chaining or a class with a static block. An engine that does not know the syntax refuses to parse the whole file, and nothing in it runs. APIs are the built-in objects and methods, such as Array.prototype.at or structuredClone. A missing API is only discovered when you call it, and it fails at that call with a TypeError.`,
          `That split decides the tool. Missing syntax can only be fixed before the code reaches the browser, by rewriting it. A missing API can be fixed at run time, by defining it if it is absent.`,
        ],
        analogy: `A theatre rehearsal script is written for actors who speak English. If a visiting actor does not know the language, the whole play stops (syntax). If the actor knows the language but has never seen a particular prop, only the scene using it goes wrong (API).`,
        code: `const checks = {
  'Array.prototype.at': typeof Array.prototype.at === 'function',
  'Object.hasOwn': typeof Object.hasOwn === 'function',
  'structuredClone': typeof structuredClone === 'function',
  'Array.prototype.shuffleInPlace': typeof Array.prototype.shuffleInPlace === 'function',
};

for (const [name, present] of Object.entries(checks)) {
  console.log(name.padEnd(32), present ? 'available' : 'missing');
}`,
        output: `Array.prototype.at               available
Object.hasOwn                    available
structuredClone                  available
Array.prototype.shuffleInPlace   missing`,
        note: `The output shown is from a current Node release or modern browser. On an old browser the first three could say missing, and that is exactly the case polyfills exist for.`,
        mistakes: [
          `Assuming Babel fixes everything. It rewrites syntax, but it does not add missing built-ins unless you also set up core-js.`,
          `Testing only on the newest browser and finding out about the gap from users.`,
          `Adding every polyfill "just in case", which makes the bundle bigger for people who do not need them.`,
        ],
        subsections: [
          {
            heading: `1.1 Syntax errors versus missing APIs`,
            paragraphs: [
              `You can see the difference without an old browser. The parser either accepts a piece of source or throws a SyntaxError before running any of it. The demo uses the Function constructor to feed small snippets to the parser one at a time.`,
              `This is why a single unsupported operator in one imported library can blank a whole page: the file fails to parse, so no line of it executes, not even the code before the new syntax.`,
            ],
            analogy: `A letter in a language the post office cannot read is returned unopened. A letter with one unfamiliar word is still delivered; the confusion happens when someone reads that sentence.`,
            code: `const snippets = {
  'optional chaining': 'return a?.b',
  'class static block': 'class Counter { static { } }',
  'not real syntax': 'return a ?!? b',
};

for (const [name, body] of Object.entries(snippets)) {
  try {
    new Function('a', body);
    console.log(name + ': parses');
  } catch (error) {
    console.log(name + ': ' + error.name);
  }
}`,
            output: `optional chaining: parses
class static block: parses
not real syntax: SyntaxError`,
            note: `On a browser that predates optional chaining, the first line would also say SyntaxError, and so would the whole bundle that contains it.`,
          },
          {
            heading: `1.2 What a missing API looks like at run time`,
            paragraphs: [
              `A missing method does not stop the file from loading. The failure shows up at the call, as a TypeError whose message names the property that is not a function.`,
              `That is also why bugs of this kind appear on one page or one button and look random. Only the code path that touches the new API fails, and the rest of the site works.`,
            ],
            analogy: `A restaurant menu lists a dish the kitchen cannot make. You only find out when someone orders it.`,
            code: `const seats = [1, 2, 3];

try {
  // Imagine this method does not exist on an old engine.
  seats.shuffleInPlace();
} catch (error) {
  console.log(error.name + ': ' + error.message);
}`,
            output: `TypeError: seats.shuffleInPlace is not a function`,
            note: `In an old browser the real message for seats.at(-1) would be the same shape: seats.at is not a function. Search for that text in your error tracker.`,
          },
        ],
      },
      {
        heading: `2. Transpilers versus polyfills`,
        paragraphs: [
          `A transpiler, such as Babel, reads your source, builds a syntax tree, rewrites the nodes it is told to rewrite, and prints new source. The input is modern JavaScript, the output is JavaScript in an older dialect. It runs at build time, so users never see it.`,
          `A polyfill is ordinary JavaScript that checks whether a feature exists and, if it does not, defines it. It runs in the browser, before your code uses the feature. core-js is the widest collection of them, and it covers things like Promise, Map, Array.prototype.flat and Object.fromEntries.`,
          `The two meet in your Babel config. @babel/preset-env decides which syntax rewrites you need based on your targets, and can also add imports of the right core-js modules so your bundle gets only the polyfills it uses.`,
        ],
        analogy: `A transpiler is a translator who rewrites a book in simpler language before printing. A polyfill is a missing tool that you ship in the box when the customer's kitchen lacks one.`,
        code: `// Modern source
const greetNew = (name = 'guest', ...tags) => 'Hi ' + name + ' [' + tags.join(',') + ']';

// Roughly what an ES5 transpile produces
var greetOld = function greetOld() {
  var name = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : 'guest';
  for (var len = arguments.length, tags = new Array(len > 1 ? len - 1 : 0), key = 1; key < len; key++) {
    tags[key - 1] = arguments[key];
  }
  return 'Hi ' + name + ' [' + tags.join(',') + ']';
};

console.log(greetNew('Asha', 'vip', 'late'));
console.log(greetOld('Asha', 'vip', 'late'));
console.log(greetNew(), greetOld());`,
        output: `Hi Asha [vip,late]
Hi Asha [vip,late]
Hi guest [] Hi guest []`,
        note: `Real Babel output also adds helper functions and uses different variable names, but the shape is the same: default and rest parameters turn into code that reads the arguments object.`,
        mistakes: [
          `Believing a transpiler can add a missing method. Compiling Array.prototype.at to older syntax is impossible, because there is no older syntax for it.`,
          `Polyfilling syntax. Nothing at run time can fix a SyntaxError in the file that is being parsed.`,
          `Running Babel only on your own code and not on dependencies that ship modern syntax in node_modules.`,
        ],
        subsections: [
          {
            heading: `2.1 What Babel actually rewrites`,
            paragraphs: [
              `Babel plugins match syntax shapes. Arrow functions become function expressions, classes become constructor functions with prototype assignments, template literals become concatenation, and optional chaining becomes a ladder of checks.`,
              `Each rewrite has a minimum engine that makes it unnecessary. If your targets all understand classes, preset-env leaves classes alone. That is the real reason to set targets: less rewriting, smaller and faster output.`,
            ],
            analogy: `A tailor altering a suit only where it does not fit. A client who is already the right size gets no alterations.`,
            code: `// Modern source
class ParkingLot {
  #taken = 0;
  constructor(capacity) {
    this.capacity = capacity;
  }
  park() {
    if (this.#taken >= this.capacity) return false;
    this.#taken += 1;
    return true;
  }
}

// ES5-style equivalent of the same idea (private state via closure)
function ParkingLotOld(capacity) {
  var taken = 0;
  this.capacity = capacity;
  this.park = function park() {
    if (taken >= this.capacity) return false;
    taken += 1;
    return true;
  };
}

const lotNew = new ParkingLot(1);
const lotOld = new ParkingLotOld(1);
console.log(lotNew.park(), lotNew.park());
console.log(lotOld.park(), lotOld.park());`,
            output: `true false
true false`,
            note: `Babel turns private fields into a WeakMap helper, not a closure like this one. The sketch shows the idea, not the exact output.`,
          },
          {
            heading: `2.2 What a transpiler cannot do`,
            paragraphs: [
              `Anything that needs a new runtime object is beyond a syntax rewrite. Nullish coalescing can be rewritten into a comparison with null and undefined, because it is just syntax. But a Proxy, a WeakRef, or the Intl formatters need engine support, and no amount of rewriting creates them. For a few, such as Promise and Map, a library implementation is possible. For Proxy, a faithful polyfill is not.`,
              `Know where that line sits for your project, and check the compatibility tables before you promise support for old browsers.`,
            ],
            analogy: `You can reword a recipe to use simpler instructions, but if it needs an oven and the kitchen has none, no wording will cook the cake.`,
            code: `// Modern syntax
const nullishNew = (value, fallback) => value ?? fallback;

// What a transpiler rewrites it into
const nullishOld = (value, fallback) =>
  value !== null && value !== void 0 ? value : fallback;

for (const input of [0, '', null, undefined, 'ok']) {
  console.log(JSON.stringify(input), nullishNew(input, 'n/a') === nullishOld(input, 'n/a'));
}`,
            output: `0 true
"" true
null true
undefined true
"ok" true`,
            note: `JSON.stringify(undefined) returns undefined, which is why the fourth line prints the word undefined and not a quoted value.`,
          },
          {
            heading: `2.3 core-js and automatic polyfill injection`,
            paragraphs: [
              `With useBuiltIns set to usage, preset-env scans your code, notices that you call Array.prototype.flat or Promise.allSettled, and adds imports for just those core-js modules, but only if your targets lack them.`,
              `Set the corejs version to the minor version you installed, because newer features are added in minor releases and the plugin needs to know which ones exist. Include core-js as a normal dependency, not a dev dependency, since the shipped code imports it.`,
            ],
            analogy: `A packing list generated by looking at the trip itinerary: beach days add sunscreen, no hiking means no boots.`,
            code: `// babel.config.js, expressed as data so it can be printed here.
const babelConfig = {
  presets: [
    [
      '@babel/preset-env',
      {
        targets: '> 0.5%, last 2 versions, not dead',
        useBuiltIns: 'usage',
        corejs: '3.38',
      },
    ],
  ],
};

console.log(JSON.stringify(babelConfig, null, 2));`,
            output: `{
  "presets": [
    [
      "@babel/preset-env",
      {
        "targets": "> 0.5%, last 2 versions, not dead",
        "useBuiltIns": "usage",
        "corejs": "3.38"
      }
    ]
  ]
}`,
            note: `In a real babel.config.js you write module.exports = { ... }. Use the core-js version printed by npm ls core-js, not the number from this example.`,
          },
        ],
      },
      {
        heading: `3. Feature detection and choosing targets`,
        paragraphs: [
          `Feature detection asks the environment directly whether something exists, and acts on the answer. It is more reliable than checking which browser and version the user has, because user agent strings are easy to misreport and do not tell you about flags, extensions or embedded webviews.`,
          `The pattern is simple. Test for the specific thing you need, using typeof for functions or the in operator for properties, and branch. For polyfills, the same check guards the definition so you never overwrite a native implementation that is faster and better tested.`,
          `Targets are the other half of the picture. A Browserslist query is a short text description of which browsers you intend to support, and Babel, Autoprefixer and other tools all read the same description. Write it once and every tool agrees.`,
        ],
        analogy: `Before lending someone your drill you ask "do you already have one?" and not "what brand of car do you drive?". Asking about the thing itself is more reliable.`,
        code: `const registry = { Array, Object, String, Promise, Number };

function supports(path) {
  const [root, ...rest] = path.split('.');
  let node = registry[root];
  for (const key of rest) {
    if (node == null || !(key in Object(node))) return false;
    node = node[key];
  }
  return typeof node === 'function';
}

for (const path of ['Array.prototype.at', 'String.prototype.replaceAll', 'Promise.allSettled', 'Array.prototype.shuffleInPlace']) {
  console.log(path, supports(path));
}`,
        output: `Array.prototype.at true
String.prototype.replaceAll true
Promise.allSettled true
Array.prototype.shuffleInPlace false`,
        note: `Check the exact thing you will call, not a sibling. A browser can have Promise but lack Promise.allSettled.`,
        mistakes: [
          `Sniffing the user agent string to decide what to load. It breaks as soon as a browser changes its string.`,
          `Detecting a feature, then using a different one that merely arrived in the same release.`,
          `Forgetting that detection cannot help with syntax. You cannot guard optional chaining with an if.`,
        ],
        subsections: [
          {
            heading: `3.1 Writing a Browserslist query`,
            paragraphs: [
              `Browserslist reads either a browserslist key in package.json or a file named .browserslistrc. Each line, or each comma-separated item, is a query. The queries combine with or, and a not query subtracts from what came before.`,
              `Common queries are defaults (a sensible set maintained by the project), last 2 versions, > 0.5% (usage share), not dead (drops browsers with no recent updates) and supports es6-module. Run npx browserslist in the project to print the actual browsers the current query resolves to, which is the quickest way to check the query says what you think.`,
            ],
            analogy: `A guest list for a party written as rules, such as "everyone from the office, but not people who left the company". The final list is whatever the rules produce today.`,
            code: `const browserslistrc = [
  '# Browsers we support',
  'defaults',
  'not dead',
  'not op_mini all',
  'safari >= 15',
].join('\\n');

console.log(browserslistrc);`,
            output: `# Browsers we support
defaults
not dead
not op_mini all
safari >= 15`,
            note: `Save the printed text as .browserslistrc. Browserslist data comes from caniuse-lite, so refresh it now and then with npx update-browserslist-db@latest.`,
          },
          {
            heading: `3.2 Guarding a call with a fallback`,
            paragraphs: [
              `When you only need a feature in one place, you do not need a global polyfill at all. Test, use native if present, otherwise do the same job the older way.`,
              `Wrap the fallback in a small function so the rest of the code calls one name. When you later drop old browsers, you delete one function body.`,
            ],
            analogy: `A shop that sells bottled water but keeps a jug under the counter. The customer asks for water, and which one they get depends on what is on the shelf.`,
            code: `function lastOf(list) {
  if (typeof list.at === 'function') return list.at(-1);
  return list[list.length - 1];
}

console.log(lastOf(['bread', 'milk', 'eggs']));
console.log(lastOf([]));`,
            output: `eggs
undefined`,
            note: `Both branches must give the same answer for edge cases. Here an empty list gives undefined either way, which is the behaviour of at().`,
          },
          {
            heading: `3.3 Choosing a bundle by capability`,
            paragraphs: [
              `Some sites ship two builds, a modern one for browsers that pass a capability check and a larger legacy one for the rest. The decision is made from tests for the features the modern bundle needs, not from a version number.`,
              `Keep the check small and conservative. If any one of the required features is missing, take the legacy path.`,
            ],
            analogy: `A tour operator offers two buses. If the road is open to the big coach, passengers take it; otherwise the minibus, which is slower and takes more trips.`,
            code: `function pickBundle(support) {
  const needsForModern = ['optionalChaining', 'asyncIterators', 'structuredClone'];
  const missing = needsForModern.filter((name) => !support[name]);
  return missing.length === 0 ? 'app.modern.js' : 'app.legacy.js (missing: ' + missing.join(', ') + ')';
}

console.log(pickBundle({ optionalChaining: true, asyncIterators: true, structuredClone: true }));
console.log(pickBundle({ optionalChaining: true, asyncIterators: false, structuredClone: false }));`,
            output: `app.modern.js
app.legacy.js (missing: asyncIterators, structuredClone)`,
            note: `In practice the module and nomodule script attributes do this decision for you, as shown in the last section.`,
          },
        ],
      },
      {
        heading: `4. Writing a small polyfill safely`,
        paragraphs: [
          `Writing one yourself is a good way to learn what a built-in does, even if you end up installing core-js for production. The recipe has four steps: read the specification, implement exactly that behaviour, install it only if the feature is missing, and define it so it does not show up in loops.`,
          `Reading the spec matters because the real behaviour has edge cases that a casual implementation misses. For Array.prototype.at the rules are: convert the index to an integer (NaN becomes 0), count negative values from the end, return undefined when out of range, and work on any array-like value, not only arrays.`,
          `The install step must use a guard such as if (!Array.prototype.at), so that a native implementation always wins. Replacing a native method with your slower copy is a regression you introduced on purpose.`,
        ],
        analogy: `Making a spare key is useful when the original is lost. Cutting a new key and swapping out the working lock on every door in the building is not.`,
        code: `function polyfillAt(index) {
  'use strict';
  if (this == null) throw new TypeError('Array.prototype.at called on null or undefined');
  const list = Object(this);
  const length = list.length >>> 0;
  const relative = Number.isNaN(Number(index)) ? 0 : Math.trunc(Number(index));
  const position = relative >= 0 ? relative : length + relative;
  if (position < 0 || position >= length) return undefined;
  return list[position];
}

const books = ['atlas', 'novel', 'poems'];
console.log(polyfillAt.call(books, -1));
console.log(polyfillAt.call(books, 5));
console.log(polyfillAt.call('hello', 1));
console.log(polyfillAt.call({ length: 2, 0: 'x', 1: 'y' }, -2));`,
        output: `poems
undefined
e
x`,
        note: `The length >>> 0 step converts the length to an unsigned 32-bit integer, which is what the specification does for array-likes with odd length values.`,
        mistakes: [
          `Assigning with Array.prototype.name = fn, which creates an enumerable property and then shows up in every for...in loop over arrays.`,
          `Skipping the guard, so your version replaces a faster native one.`,
          `Implementing only the happy path and forgetting edge cases such as negative indexes, NaN, strings and array-likes.`,
        ],
        subsections: [
          {
            heading: `4.1 Defining it so it stays invisible`,
            paragraphs: [
              `Built-in methods are non-enumerable. If you add yours with a plain assignment, it is enumerable and for...in will list it, which breaks code that iterates keys without checking hasOwn. Object.defineProperty lets you set enumerable to false, and also writable and configurable to match how built-ins are defined.`,
              `A small installer wraps the guard and the definition together so every polyfill you write behaves the same way.`,
            ],
            analogy: `A new hire gets a staff badge that matches the others. If theirs glows in the dark, everyone notices them in every room.`,
            code: `function Basket() {
  this.items = ['apple'];
}

// Wrong way: enumerable, so it leaks into for...in
Basket.prototype.countWrong = function () { return this.items.length; };

// Right way: non-enumerable, like a built-in
function install(proto, name, fn) {
  if (Object.prototype.hasOwnProperty.call(proto, name)) return;
  Object.defineProperty(proto, name, { value: fn, writable: true, configurable: true, enumerable: false });
}
install(Basket.prototype, 'countRight', function () { return this.items.length; });

const keys = [];
for (const key in new Basket()) keys.push(key);
console.log(keys.join(', '));
console.log(new Basket().countRight());`,
            output: `items, countWrong
1`,
            note: `countRight does not appear in the key list because it is non-enumerable, but it still works as a method.`,
          },
          {
            heading: `4.2 The ponyfill alternative`,
            paragraphs: [
              `A ponyfill, sometimes called a ponyfill module, exports the same function without touching any global object. Your code imports and calls it directly. It cannot conflict with another library that patches the same method, and it cannot change behaviour for third-party code on the page.`,
              `The downside is that every call site must use the import, and code you do not control will still lack the method. Libraries should prefer ponyfills, while applications are free to patch globals.`,
            ],
            analogy: `Carrying your own pen to the meeting versus asking the office to buy pens for everyone. Yours never affects anyone else.`,
            code: `// Ponyfill for Object.hasOwn, exported as a plain function.
export function hasOwn(target, key) {
  return Object.prototype.hasOwnProperty.call(Object(target), key);
}

const stock = { pens: 0 };
console.log(hasOwn(stock, 'pens'), hasOwn(stock, 'toString'));`,
            output: `true false`,
            note: `Object(target) mirrors the native behaviour of converting the first argument to an object, which keeps hasOwn(null, 'x') throwing instead of silently returning false.`,
          },
          {
            heading: `4.3 Testing a polyfill against the native method`,
            paragraphs: [
              `The best test of a polyfill is the browser's own implementation. Where native exists, run both over a table of tricky inputs and compare. Where it does not, write the table from the specification.`,
              `Include the awkward values: negative zero, NaN, strings, floats, indexes beyond the length, an empty array. Most polyfill bugs live there.`,
            ],
            analogy: `Checking a copy of a key by trying it in the original lock, not by looking at it.`,
            code: `function polyfillAt(index) {
  const list = Object(this);
  const length = list.length >>> 0;
  const relative = Number.isNaN(Number(index)) ? 0 : Math.trunc(Number(index));
  const position = relative >= 0 ? relative : length + relative;
  return position < 0 || position >= length ? undefined : list[position];
}

const samples = [[], ['a'], ['a', 'b', 'c']];
const indexes = [0, 1, -1, -3, -4, 1.9, -1.9, NaN, '1', Infinity, -Infinity];

let mismatches = 0;
for (const list of samples) {
  for (const index of indexes) {
    if (!Object.is(list.at(index), polyfillAt.call(list, index))) mismatches++;
  }
}
console.log('cases:', samples.length * indexes.length, 'mismatches:', mismatches);`,
            output: `cases: 33 mismatches: 0`,
            note: `Object.is is used for comparing results, so a mix-up between undefined and NaN or between 0 and -0 would be caught.`,
          },
        ],
      },
      {
        heading: `5. When modern targets make polyfills unnecessary`,
        paragraphs: [
          `Every polyfill is a cost. It adds bytes to download, work to parse, and a maintenance burden. The goal is not to polyfill everything; it is to polyfill only what your real audience needs, and to remove polyfills when the audience catches up.`,
          `The decision is mechanical once you know your targets. For each feature you use, compare the minimum browser version that supports it with the oldest version you promised to support. If the oldest supported version is older than that, you need a polyfill. If not, you do not. Compatibility data comes from MDN's browser compatibility tables or caniuse, and tools like Browserslist and preset-env apply the same logic automatically.`,
          `Most sites today can drop polyfills for features that have been in all major browsers for several years. Revisit your targets at least yearly, because the answer changes without you touching the code.`,
        ],
        analogy: `A town keeps a ferry running until the bridge opens. Once nobody uses the ferry, keeping the crew on the payroll is just waste.`,
        code: `// Minimum versions that support each feature (from MDN compatibility data; verify before relying).
const featureSupport = {
  'Array.prototype.at': { chrome: 92, firefox: 90, safari: 15.4 },
  'Object.hasOwn': { chrome: 93, firefox: 92, safari: 15.4 },
  'structuredClone': { chrome: 98, firefox: 94, safari: 15.4 },
  'Promise.allSettled': { chrome: 76, firefox: 71, safari: 13 },
};

function polyfillsNeeded(oldestTargets) {
  return Object.entries(featureSupport)
    .filter(([, mins]) => Object.entries(oldestTargets).some(([browser, version]) => version < mins[browser]))
    .map(([feature]) => feature);
}

console.log(polyfillsNeeded({ chrome: 100, firefox: 100, safari: 15 }));
console.log(polyfillsNeeded({ chrome: 110, firefox: 110, safari: 16 }));`,
        output: `[ 'Array.prototype.at', 'Object.hasOwn', 'structuredClone' ]
[]`,
        note: `Only Safari 15 forces polyfills in the first call. Raising the oldest Safari to 16 removes all of them, which is the kind of choice a team can make with analytics in hand.`,
        mistakes: [
          `Leaving polyfills in place for years after the supported browsers have caught up.`,
          `Using a global polyfill service or a large bundle without measuring what the real users need.`,
          `Dropping support for old browsers without checking your own analytics for who still visits.`,
        ],
        subsections: [
          {
            heading: `5.1 Putting a number on the cost`,
            paragraphs: [
              `Size is easy to ignore because it is small per user. Multiply by the number of page views and the cost shows up. Forty kilobytes of polyfills sent to a million page views is forty gigabytes of transfer, nearly all of it to browsers that did not need any of it.`,
              `Parse and execute time matter too, especially on slow phones, though they are harder to compute. Measure with your build output and a bundle analyser before and after changing targets.`,
            ],
            analogy: `Handing every customer an umbrella at the door, even on a sunny day. Each one is cheap and the total is not.`,
            code: `const polyfillKb = 40;
const pageViewsPerMonth = 1000000;
const shareNeedingIt = 0.02;

const totalGb = (polyfillKb * pageViewsPerMonth) / 1000000;
const usefulGb = totalGb * shareNeedingIt;

console.log('sent to everyone: ' + totalGb + ' GB');
console.log('actually needed: ' + usefulGb + ' GB');`,
            output: `sent to everyone: 40 GB
actually needed: 0.8 GB`,
            note: `The numbers are illustrative. Use your own analytics for the share of visitors on old browsers.`,
          },
          {
            heading: `5.2 Serving modern code to modern browsers`,
            paragraphs: [
              `A script tag with type module is ignored by browsers that do not understand modules, and a script tag with nomodule is ignored by browsers that do. Pointing the first at a modern bundle and the second at a legacy bundle lets each browser pick its own.`,
              `Every browser that supports modules also supports a long list of other features, so the modern bundle can skip many transforms and polyfills. Be aware that some older browsers that understand modules still download the nomodule file, so test on the browsers you care about.`,
            ],
            analogy: `A restaurant with two entrances, one for people with a reservation and one for walk-ins. Each guest uses the door that applies to them.`,
            code: `const scriptTags = [
  '<script type="module" src="/assets/app.modern.js"></script>',
  '<script nomodule src="/assets/app.legacy.js"></script>',
];

scriptTags.forEach((tag) => console.log(tag));`,
            output: `<script type="module" src="/assets/app.modern.js"></script>
<script nomodule src="/assets/app.legacy.js"></script>`,
            note: `Frameworks such as Angular handle this for you from the browserslist file, so you rarely write these tags by hand.`,
          },
          {
            heading: `5.3 Responsibilities of library authors`,
            paragraphs: [
              `If you publish a package, avoid patching global objects. A library that quietly adds Array.prototype.at changes the page for every other script on it. Ponyfill instead, or document the baseline and let applications decide.`,
              `State your assumptions in package.json: engines for Node versions and a browserslist entry for front-end builds. Consumers and their tools can then read your promise and plan polyfills accordingly.`,
            ],
            analogy: `A guest in someone's house brings their own slippers. They do not rearrange the furniture to suit themselves.`,
            code: `const packageJson = {
  name: 'ticket-utils',
  version: '1.2.0',
  engines: { node: '>=18' },
  browserslist: ['defaults', 'not dead', 'safari >= 15'],
};

console.log(JSON.stringify(packageJson, null, 2));`,
            output: `{
  "name": "ticket-utils",
  "version": "1.2.0",
  "engines": {
    "node": ">=18"
  },
  "browserslist": [
    "defaults",
    "not dead",
    "safari >= 15"
  ]
}`,
            note: `Raising engines is a breaking change for a library, so bump the major version when you do.`,
          },
        ],
      },
    ],
    challenge: `Write your own polyfill for String.prototype.at-style access called charAtEnd(text, fromEnd), implemented as a ponyfill function, not a patch. It should return the character that is fromEnd positions from the end (1 means the last character) and undefined if the text is too short. Test with "library", 1 and "library", 7 and "library", 8.`,
    solution: `function charAtEnd(text, fromEnd) {
  const position = String(text).length - Math.trunc(Number(fromEnd));
  if (position < 0 || position >= String(text).length) return undefined;
  return String(text)[position];
}

console.log(charAtEnd('library', 1));
console.log(charAtEnd('library', 7));
console.log(charAtEnd('library', 8));`,
    miniProject: {
      title: `Compatibility checker with a safe installable polyfill`,
      description: [
        `Build a small module that holds a table of features with their minimum browser versions, reports which features a given set of targets needs, and installs a polyfill for Array.prototype.findLast only when the method is missing. The installer is exercised on a fresh prototype object so you can see the effect in Node even though findLast already exists natively.`,
        `You will use feature detection, a guard against overwriting, a non-enumerable definition and a comparison with the target table, which are the same pieces a build tool uses.`,
      ],
      code: `const support = {
  'Array.prototype.findLast': { chrome: 97, firefox: 104, safari: 15.4 },
  'Promise.withResolvers': { chrome: 119, firefox: 121, safari: 17.4 },
  'Array.prototype.flat': { chrome: 69, firefox: 62, safari: 12 },
};

function report(targets) {
  return Object.entries(support).map(([feature, mins]) => {
    const blockers = Object.keys(targets).filter((b) => targets[b] < mins[b]);
    return feature + ': ' + (blockers.length ? 'polyfill needed for ' + blockers.join(', ') : 'native everywhere');
  });
}

function findLastPolyfill(predicate, thisArg) {
  if (typeof predicate !== 'function') throw new TypeError('predicate must be a function');
  const list = Object(this);
  for (let i = (list.length >>> 0) - 1; i >= 0; i--) {
    if (predicate.call(thisArg, list[i], i, list)) return list[i];
  }
  return undefined;
}

function installIfMissing(proto, name, fn) {
  if (typeof proto[name] === 'function') return false;
  Object.defineProperty(proto, name, { value: fn, writable: true, configurable: true, enumerable: false });
  return true;
}

report({ chrome: 100, firefox: 100, safari: 15 }).forEach((line) => console.log(line));

class FakeList {
  constructor(items) { this.items = items; this.length = items.length; Object.assign(this, items); }
}
console.log('installed:', installIfMissing(FakeList.prototype, 'findLast', findLastPolyfill));
console.log('installed again:', installIfMissing(FakeList.prototype, 'findLast', findLastPolyfill));
console.log(new FakeList([4, 9, 12, 7]).findLast((n) => n % 2 === 0));`,
      output: `Array.prototype.findLast: polyfill needed for firefox, safari
Promise.withResolvers: polyfill needed for chrome, firefox, safari
Array.prototype.flat: native everywhere
installed: true
installed again: false
12`,
    },
    commonMistakes: [
      `Mixing up the two tools: expecting Babel to add missing methods, or expecting a polyfill to fix a syntax error.`,
      `Not setting browserslist targets, so Babel and core-js fall back to ancient defaults and ship far more code than needed.`,
      `Putting core-js in devDependencies even though the built bundle imports it.`,
      `Overwriting a native method with a polyfill because the guard was left out.`,
      `Adding polyfills with plain assignment so they become enumerable and break for...in loops.`,
      `Transpiling only your own code and forgetting that a dependency may contain modern syntax.`,
      `Never revisiting targets, so the project keeps shipping polyfills no real user needs.`,
      `Sniffing the user agent instead of detecting the feature that is actually required.`,
    ],
    bestPractices: [
      `Declare your supported browsers once, in package.json or .browserslistrc, and let every tool read it.`,
      `Let preset-env inject core-js modules with useBuiltIns set to usage, and pin the corejs minor version.`,
      `Detect features directly. Test the exact function you plan to call.`,
      `Guard every polyfill with an existence check, and define it with Object.defineProperty so it is non-enumerable.`,
      `Test a hand-written polyfill against the native method over a table of awkward inputs.`,
      `In libraries, prefer ponyfills and document the required baseline instead of patching globals.`,
      `Review your targets and bundle size yearly, using real visitor analytics, and drop what is no longer needed.`,
    ],
    prerequisites: [
      `You should know how prototypes and built-in objects like Array and Object work, since polyfills add methods to them.`,
      `Some familiarity with npm, package.json and a bundler or framework build will help when the lesson talks about Babel config and Browserslist.`,
      `It helps to have seen the coding style lesson for the idea of committing shared config files to the repo.`,
    ],
    summary: [
      `Old environments fail in two different ways: unknown syntax stops the whole file from parsing, and a missing API throws at the call.`,
      `A transpiler rewrites syntax at build time. A polyfill defines a missing API at run time. Use both, for their own problems.`,
      `Babel with preset-env, Browserslist targets and core-js can inject only the polyfills the target browsers need.`,
      `Detect features directly with typeof or in, never by sniffing the user agent, and always test the exact member you intend to call.`,
      `A safe polyfill is guarded, follows the specification including edge cases, and is defined as non-enumerable.`,
      `Ponyfills avoid mutating globals and are the right choice for libraries.`,
      `Polyfills cost bytes and parse time, so compare your oldest supported browser with each feature's minimum version and remove what is no longer needed.`,
    ],
    reviewQuestions: [
      {
        question: `What is the difference between a transpiler and a polyfill?`,
        answer: `A transpiler rewrites new syntax into older syntax at build time, so the shipped file can be parsed by older engines. A polyfill is run-time code that defines a missing built-in, such as Array.prototype.at, when it does not exist. Syntax problems need a transpiler; missing APIs need a polyfill.`,
      },
      {
        question: `Why can you not polyfill optional chaining?`,
        answer: `Optional chaining is syntax. An engine that does not understand it throws a SyntaxError while parsing the file, before any code, including a polyfill in the same file, can run. It has to be rewritten at build time.`,
      },
      {
        question: `Write a safe polyfill guard for a method called Array.prototype.last.`,
        answer: `Check that it does not exist, then define it as a non-enumerable, writable, configurable property so that it does not show up in for...in loops and behaves like a built-in.`,
        code: `if (!Array.prototype.last) {
  Object.defineProperty(Array.prototype, 'last', {
    value: function last() {
      return this[this.length - 1];
    },
    writable: true,
    configurable: true,
    enumerable: false,
  });
}
console.log([1, 2, 3].last());`,
      },
      {
        question: `What does useBuiltIns set to usage do in Babel?`,
        answer: `It makes @babel/preset-env scan the code, find which built-in features are used, and add imports for the matching core-js modules, but only those that the configured targets lack. The bundle ends up with only the polyfills it needs.`,
      },
      {
        question: `Why do library authors prefer ponyfills?`,
        answer: `A ponyfill exports a function and does not change any global object. That avoids conflicts with other scripts that patch the same method and does not alter behaviour for code the library does not own.`,
      },
    ],
    faq: [
      {
        question: `Do I still need polyfills in 2026?`,
        answer: `Often much less than before. If your supported browsers are the current and recent versions of the major browsers, most features from the last several years are native. Check your analytics and the compatibility tables, and drop polyfills that no longer serve real visitors.`,
      },
      {
        question: `What is the difference between Babel and core-js?`,
        answer: `Babel is the compiler that rewrites syntax. core-js is a library of polyfills for built-in objects and methods. Babel with preset-env can import the right parts of core-js automatically based on your targets.`,
      },
      {
        question: `How do I check which browsers my Browserslist query includes?`,
        answer: `Run npx browserslist in the project folder. It prints every browser and version the current query resolves to, which is the easiest way to confirm that the configuration says what you expect.`,
      },
      {
        question: `Is it safe to add methods to Array.prototype?`,
        answer: `Only when you are implementing a standard method that is missing, and only with a guard and a non-enumerable definition. Inventing your own methods on built-in prototypes risks clashing with future standards, which is how the old flatten and contains naming incidents happened.`,
      },
    ],
    furtherReading: [
      { label: `MDN: Polyfill (glossary)`, url: `https://developer.mozilla.org/en-US/docs/Glossary/Polyfill` },
      { label: `MDN: Object.defineProperty`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/defineProperty` },
      { label: `Babel: @babel/preset-env`, url: `https://babeljs.io/docs/babel-preset-env` },
      { label: `Browserslist on GitHub`, url: `https://github.com/browserslist/browserslist` },
      { label: `core-js on GitHub`, url: `https://github.com/zloirock/core-js` },
    ],
    related: [
      { label: `JavaScript Coding Style`, path: `/javascript/v1/code-quality/coding-style` },
      { label: `Ninja Code`, path: `/javascript/v1/code-quality/ninja-code` },
      { label: `Automated Testing`, path: `/javascript/v1/code-quality/automated` },
      { label: `Native Prototypes`, path: `/javascript/v1/prototypes/native-prototypes` },
    ],
    metaTitle: `JavaScript Polyfills and Transpilers Guide | Learnbyte`,
    metaDescription: `Learn how JavaScript polyfills and transpilers differ, set up Babel, core-js and Browserslist, write a safe polyfill, and know when you can skip them.`,
    keywords: [`javascript polyfill`, `babel transpiler`, `core-js`, `browserslist`, `feature detection javascript`, `write a polyfill`, `ponyfill`, `preset-env`],
    level: `intermediate`,
    readTime: 17,
  },
};
