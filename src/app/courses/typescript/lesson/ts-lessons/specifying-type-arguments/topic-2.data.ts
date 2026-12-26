import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Where type arguments can stand`,
  level: `beginner`,
  paragraphs: [
    `The most frequent place is directly before the parentheses of a call or after a class name behind new. In annotations and after extends or implements they are required unless there are defaults. Methods are no different: response.pick<string>(...).`,
    `There are some less common places. A tag function for template strings takes type arguments between its name and the backtick. In JSX they follow the name of the component. And with optional calls they come after the question mark and the dot.`,
    `Always the same applies: the angle brackets belong to the name in front of them and must agree in number with its type parameters. If the number is wrong, TS2558 tells you how many were expected.`
  ],
  analogy: `On every parcel form the box for "contents" is somewhere else, once at the top, once on the side. It always means the same thing.`,
  wrongCode: `function exposures<Unit>(...values: Unit[]): Unit[] {
  return values;
}

exposures<number, "seconds">(30, 60);`,
  compilerError: `index.ts(5,11): error TS2558: Expected 1 type arguments, but got 2.`,
  code: `function exposures<Unit>(...values: Unit[]): Unit[] {
  return values;
}
function join<Part>(texts: TemplateStringsArray, ...parts: Part[]): string {
  return texts.map((text, index) => text + (index < parts.length ? String(parts[index]) : "")).join("");
}

const optional: { exposures?: typeof exposures } = { exposures };

console.log(exposures<number | "auto">(30, "auto", 60).length);
console.log(join<number>\`RA \${5} h \${35} min\`);
console.log(optional.exposures?.<string>("1/60").join());`,
  compilerResult: `No errors.`,
  output: `3
RA 5 h 35 min
1/60`,
  note: `The error for a wrong number of arguments points to the brackets and not to the values. First fix the brackets, then read on.`,
  mistakes: [
    `Putting the arguments behind the parentheses. There they are read as comparison operators and lead to strange messages.`,
    `Passing a type argument to something that is not generic. The message "Expected 0 type arguments" means just that.`
  ],
  edgeCases: [
    `In .js files that are checked with checkJs there is no such syntax. There you annotate the variable with a JSDoc comment instead.`
  ],
  subsections: [
    {
      heading: `2.1 On built-in methods`,
      level: `beginner`,
      paragraphs: [
        `map, reduce, Array.from and Promise.all are generic, and occasionally an argument is useful. The best candidate is reduce with an empty starting value. For map it serves as a check: map<Row> demands that the callback returns complete rows, and excess or missing members are reported right there.`,
        `If your callback has an annotated return type, you have achieved the same thing, and the message is just as exact.`
      ],
      analogy: `If you give the assistant the list "I need six rolls", a missing one is noticed at the counter. Without a list you notice it at breakfast.`,
      wrongCode: `interface PlanRow {
  target: string;
  start: number;
}

const targets = ["Vega", "M13"];
const plan = targets.map<PlanRow>((target, index) => ({ target, begin: 22 + index }));`,
      compilerError: `index.ts(7,54): error TS2741: Property 'start' is missing in type '{ target: string; begin: number; }' but required in type 'PlanRow'.`,
      code: `interface PlanRow {
  target: string;
  start: number;
}

const targets = ["Vega", "M13", "Saturn"];
const plan = targets.map<PlanRow>((target, index) => ({ target, start: 21 + index }));
const byStart = plan.reduce<Record<number, string>>((table, row) => ({ ...table, [row.start]: row.target }), {});

console.log(plan[1]);
console.log(byStart[23]);`,
      compilerResult: `No errors.`,
      output: `{ target: 'M13', start: 22 }
Saturn`,
      note: `Without the argument reduce would take {} as type of the result, and byStart[23] would be an error.`
    },
    {
      heading: `2.2 On overloads with different numbers`,
      level: `intermediate`,
      paragraphs: [
        `A function can have overloads with different numbers of type parameters. If you write arguments, only overloads with a matching number are considered. If there is none, you get TS2743, which lists the permitted numbers.`,
        `This is one reason to design overloads with the same type parameters where possible. Callers cannot tell from the outside which overload their brackets will select.`
      ],
      analogy: `At a counter with two forms, one with one box and one with three, somebody who has filled in two boxes will be sent back, even though all the entries are correct.`,
      wrongCode: `function display(value: number): string;
function display<Raw, Shown>(value: Raw, convert: (value: Raw) => Shown): Shown;
function display(value: unknown, convert?: (value: never) => unknown): unknown {
  return convert === undefined ? \`\${value}\` : convert(value as never);
}

display<string>("Orion", (name) => name.length);`,
      compilerError: `index.ts(7,9): error TS2743: No overload expects 1 type arguments, but overloads do exist that expect either 0 or 2 type arguments.`,
      code: `function display(value: number): string;
function display<Raw, Shown>(value: Raw, convert: (value: Raw) => Shown): Shown;
function display(value: unknown, convert?: (value: never) => unknown): unknown {
  return convert === undefined ? \`\${value}\` : convert(value as never);
}

interface Nebula {
  number: number;
}

console.log(display(42).length);
console.log(display<Nebula, string>({ number: 42 }, (nebula) => \`M\${nebula.number}\`));`,
      compilerResult: `No errors.`,
      output: `2
M42`,
      note: `The brackets are optional here. display({ number: 42 }, (nebula) => ...) infers both arguments, and then the question of how many to write does not arise.`
    }
  ]
};
