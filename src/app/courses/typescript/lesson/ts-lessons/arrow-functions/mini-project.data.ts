import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `Bike workshop queue`,
  description: [
    `The workshop keeps a list of repairs. A small set of arrow functions filters, sorts and formats it, and a class runs the queue with a listener that is called after each job. You will see contextual typing, a type predicate, a generic helper, a curried arrow and lexical this in one place.`,
    `Afterwards, change the arrow inside finishAll into an ordinary function and read the error. Then remove the predicate from hasQuote and see which line loses its type.`
  ],
  code: `interface Repair {
  id: number;
  bike: string;
  minutes: number;
  quoteCents?: number;
}

type QuotedRepair = Repair & { quoteCents: number };
type Listener = (repair: Repair, totalMinutes: number) => void;

const hasQuote = (repair: Repair): repair is QuotedRepair => repair.quoteCents !== undefined;
const euros = (cents: number): string => \`\${(cents / 100).toFixed(2)} EUR\`;
const atMost = (limit: number) => (repair: Repair): boolean => repair.minutes <= limit;

const sumOf = <Item>(items: readonly Item[], read: (item: Item) => number): number =>
  items.reduce((sum, item) => sum + read(item), 0);

const sortedBy = <Item>(items: readonly Item[], read: (item: Item) => number): Item[] =>
  [...items].sort((a, b) => read(a) - read(b));

class Workshop {
  private worked = 0;
  private readonly listeners: Listener[] = [];

  constructor(private readonly queue: readonly Repair[]) {}

  onFinished(listener: Listener): void {
    this.listeners.push(listener);
  }

  finishAll(): number {
    sortedBy(this.queue, ({ minutes }) => minutes).forEach((repair) => {
      this.worked += repair.minutes;
      this.listeners.forEach((listener) => listener(repair, this.worked));
    });
    return this.worked;
  }
}

const queue: Repair[] = [
  { id: 1, bike: "cargo bike", minutes: 90, quoteCents: 12000 },
  { id: 2, bike: "city bike", minutes: 20, quoteCents: 2500 },
  { id: 3, bike: "tandem", minutes: 45 },
];

const quoted = queue.filter(hasQuote);
console.log("quoted:", euros(sumOf(quoted, (repair) => repair.quoteCents)));
console.log("quick jobs:", queue.filter(atMost(45)).map(({ bike }) => bike).join(", "));

const workshop = new Workshop(queue);
workshop.onFinished(({ id, bike }, total) => console.log(\`#\${id} \${bike} done, \${total} min so far\`));
console.log("total:", workshop.finishAll(), "minutes");`,
  compilerResult: `No errors.`,
  output: `quoted: 145.00 EUR
quick jobs: city bike, tandem
#2 city bike done, 20 min so far
#3 tandem done, 65 min so far
#1 cargo bike done, 155 min so far
total: 155 minutes`
};
