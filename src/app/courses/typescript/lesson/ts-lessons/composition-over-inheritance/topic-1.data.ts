import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. What the advice is really about`,
  level: `beginner`,
  paragraphs: [
    `Both techniques let one class use code from another. The difference lies in the connection. A subclass is tied to its parent when you write the code: one parent, chosen forever, with all its members included. An object that holds another object is tied to it when the program runs, through whatever members you decided to call.`,
    `That difference shows when requirements move. To change what a subclass inherits you edit a class that others inherit from as well. To change what an object holds, you pass something else. The word favour in the original phrasing matters: it is a default for code reuse, not a ban on extends.`,
    `TypeScript makes the composed version cheaper than in many languages. Interfaces match by structure, functions are values, and object literals can stand in for tiny classes. A part that would be a new file with a class elsewhere is often one line here.`
  ],
  analogy: `Inheriting a house comes with its colour, its leaking roof and its neighbours. Renting furniture for it is a separate matter: if the sofa is ugly, you send it back and the house does not notice.`,
  wrongCode: `class Order {
  constructor(protected readonly cents: number) {}
  total(): number {
    return this.cents;
  }
}
class PriorityOrder extends Order {
  override total(): number {
    return super.total() + 900;
  }
}
class DiscountedOrder extends Order {
  override total(): number {
    return super.total() * 0.9;
  }
}
class DiscountedPriorityOrder extends PriorityOrder, DiscountedOrder {}`,
  compilerError: `index.ts(17,54): error TS1174: Classes can only extend a single class.`,
  code: `type PriceStep = (cents: number) => number;

const priorityFee: PriceStep = (cents) => cents + 900;
const tenPercentOff: PriceStep = (cents) => Math.round(cents * 0.9);

class Order {
  constructor(private readonly cents: number, private readonly steps: PriceStep[] = []) {}
  total(): number {
    return this.steps.reduce((sum, step) => step(sum), this.cents);
  }
}

console.log(new Order(5000).total());
console.log(new Order(5000, [priorityFee]).total());
console.log(new Order(5000, [tenPercentOff]).total());
console.log(new Order(5000, [tenPercentOff, priorityFee]).total());`,
  compilerResult: `No errors.`,
  output: `5000
5900
4500
5400`,
  note: `Two features, four combinations, one class. In the tree, the fourth combination would have needed a second copy of one of the rules.`,
  mistakes: [
    `Reading the advice as "never use extends" and rebuilding a clean two-class hierarchy into five files.`,
    `Swapping inheritance for a field but keeping the same tangle, with the part calling back into the whole for everything.`
  ],
  edgeCases: [
    `The order of steps is now data. That is flexible, and it means someone can get it wrong, so give common combinations a name.`
  ],
  subsections: [
    {
      heading: `1.1 Signals that a tree wants to come apart`,
      level: `beginner`,
      paragraphs: [
        `Class names are the first place to look. When they read like a list of features, CachedLoggedRetryingClient, the features should be separate things. Next, look for overrides that do nothing or throw, and for boolean parameters in the parent that exist for one child.`,
        `The version history tells a story, too. If files of several siblings change together again and again, they share knowledge the tree does not express.`
      ],
      analogy: `When every second dish on the menu is called "as number 14, but without", the kitchen should probably let guests choose their own sides.`,
      code: `const classNames = [
  "ReportView",
  "CachedReportView",
  "PrintableReportView",
  "CachedPrintableReportView",
  "InvoiceView",
  "CachedInvoiceView",
];

function repeatedPrefixes(names: string[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const name of names) {
    const words = name.match(/[A-Z][a-z]+/g) ?? [];
    for (const word of words.slice(0, -2)) {
      counts.set(word, (counts.get(word) ?? 0) + 1);
    }
  }
  return new Map([...counts].filter(([, count]) => count > 1));
}

for (const [feature, count] of repeatedPrefixes(classNames)) {
  console.log(\`\${feature} appears in \${count} class names\`);
}`,
      compilerResult: `No errors.`,
      output: `Cached appears in 3 class names
Printable appears in 2 class names`,
      note: `A script this crude is enough to start a conversation. Words that repeat in front of different nouns are features, and features are candidates for parts.`
    },
    {
      heading: `1.2 What a subclass exposes without asking`,
      level: `intermediate`,
      paragraphs: [
        `Extending a class publishes every public member of the parent on the child. You wanted push, you also got reverse, splice and a writable length. Each is a way for callers to break the rule your class was written to protect.`,
        `With a private field you publish what you write down and nothing else. The compiler then rejects the operations that would do damage, because on your class they do not exist.`
      ],
      analogy: `You wanted a side entrance for deliveries and bought the shop next door to get it. Now its customers walk through your kitchen.`,
      wrongCode: `class RecentSearches extends Array<string> {
  remember(term: string): void {
    this.unshift(term);
    if (this.length > 3) this.pop();
  }
}

const recent = new RecentSearches();
recent.remember("umbrella");
recent.push("a", "b", "c", "d");
console.log("limit is 3, stored:", recent.length);`,
      compilerError: `No compiler error. At runtime:
limit is 3, stored: 5`,
      code: `class SearchHistory {
  private terms: readonly string[] = [];
  constructor(private readonly limit = 3) {}

  remember(term: string): void {
    const others = this.terms.filter((known) => known !== term);
    this.terms = [term, ...others].slice(0, this.limit);
  }
  latest(): readonly string[] {
    return this.terms;
  }
}

const history = new SearchHistory();
for (const term of ["umbrella", "boots", "umbrella", "raincoat", "gloves"]) {
  history.remember(term);
}
console.log(history.latest());`,
      compilerResult: `No errors.`,
      output: `[ 'gloves', 'raincoat', 'umbrella' ]`,
      note: `Extending built-in collections brings more trouble than this. Methods such as map create an instance of your subclass, calling your constructor with arguments you did not expect.`
    }
  ]
};
