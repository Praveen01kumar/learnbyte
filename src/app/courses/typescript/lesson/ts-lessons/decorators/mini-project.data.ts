import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `Workshop job board`,
  description: [
    `A repair workshop wants its jobs listed automatically and its actions logged in order. This project uses the standard system, no flag. A field decorator cleans the initial value, a method decorator records each action, and the class decorator runs last, when the member decorators have already filled their list.`,
    `Because the class decorator is applied after the members, it can print the finished list of actions. Try moving that print into the method decorator and you will see an incomplete list. Then swap the two decorators on finish and watch the journal change.`
  ],
  code: `type Action<This, Args extends unknown[]> = (this: This, ...args: Args) => string;

const actions: string[] = [];
const journal: string[] = [];

function action<This, Args extends unknown[]>(
  method: Action<This, Args>,
  context: ClassMethodDecoratorContext,
) {
  const name = String(context.name);
  actions.push(name);
  return function (this: This, ...args: Args): string {
    const result = method.call(this, ...args);
    journal.push(\`\${name}: \${result}\`);
    return result;
  };
}

function exclaimed<This, Args extends unknown[]>(
  method: Action<This, Args>,
  _context: ClassMethodDecoratorContext,
) {
  return function (this: This, ...args: Args): string {
    return \`\${method.call(this, ...args)}!\`;
  };
}

function trimmed(_value: undefined, _context: ClassFieldDecoratorContext) {
  return (initial: string): string => initial.trim();
}

function board(_value: Function, context: ClassDecoratorContext): void {
  console.log(\`\${context.name} offers: \${actions.join(", ")}\`);
}

@board
class RepairJob {
  @trimmed item = "  folding bike ";
  #hours = 0;

  @action
  work(hours: number): string {
    this.#hours += hours;
    return \`\${hours}h on \${this.item}\`;
  }

  @action
  @exclaimed
  finish(): string {
    return \`\${this.item} done after \${this.#hours}h\`;
  }
}

const job = new RepairJob();
job.work(2);
job.work(1.5);
job.finish();

journal.forEach((line, index) => console.log(\`\${index + 1}. \${line}\`));`,
  compilerResult: `No errors.`,
  output: `RepairJob offers: work, finish
1. work: 2h on folding bike
2. work: 1.5h on folding bike
3. finish: folding bike done after 3.5h!`
};
