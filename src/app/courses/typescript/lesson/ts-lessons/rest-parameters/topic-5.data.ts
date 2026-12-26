import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Function types, compatibility and emitted code`,
  level: `advanced`,
  paragraphs: [
    `Rest parameters also occur in function types, as in (level: string, ...parts: string[]) => void. When comparing two functions, the compiler treats a rest parameter as an endless row of parameters of the element type. A function with two string parameters fits into that type, because the row delivers strings.`,
    `That is generous. The type (...parts: string[]) => void permits a call without arguments, and the assigned function may expect two. TypeScript accepts this gap knowingly, as it does with array access. If the number matters, use a tuple.`,
    `As for the output, targets from ES2015 on keep the syntax unchanged. For ES5 the compiler writes a loop that copies arguments into an array, and turns spread into apply with a helper. The types disappear in all cases.`
  ],
  analogy: `A conveyor belt promises "parcels, as many as arrive". A worker who needs two at a time will mostly be fine, until the belt stops after an odd number.`,
  tsconfig: `{
  "compilerOptions": {
    "target": "ES5",
    "module": "commonjs",
    "strict": true
  }
}`,
  wrongCode: `type Report = (title: string, ...figures: number[]) => string;

const byName: Report = (title: string, unit: string) => \`\${title} in \${unit}\`;`,
  compilerError: `index.ts(3,7): error TS2322: Type '(title: string, unit: string) => string' is not assignable to type 'Report'.
  Types of parameters 'unit' and 'figures' are incompatible.
    Type 'number' is not assignable to type 'string'.`,
  code: `type Report = (title: string, ...figures: number[]) => string;

const total: Report = (title, ...figures) =>
  title + ": " + figures.reduce((sum, figure) => sum + figure, 0);
const firstTwo: Report = (title, a, b) => title + ": " + a + " and " + b;

console.log(total("Rain", 4, 9, 2));
console.log(firstTwo("Rain", 4, 9));
console.log(firstTwo("Rain"));`,
  compilerResult: `No errors.`,
  emittedJs: `"use strict";
var total = function (title) {
    var figures = [];
    for (var _i = 1; _i < arguments.length; _i++) {
        figures[_i - 1] = arguments[_i];
    }
    return title + ": " + figures.reduce(function (sum, figure) { return sum + figure; }, 0);
};
var firstTwo = function (title, a, b) { return title + ": " + a + " and " + b; };
console.log(total("Rain", 4, 9, 2));
console.log(firstTwo("Rain", 4, 9));
console.log(firstTwo("Rain"));`,
  output: `Rain: 15
Rain: 4 and 9
Rain: undefined and undefined`,
  note: `The last line prints undefined twice although a and b are typed as number. This is the gap described above, live.`,
  mistakes: [
    `Assuming that a callback with a rest type always receives something. Check the length, or type it with a tuple.`,
    `Writing rest parameters into a function whose arguments you never look at one by one. If you only pass them on, a generic rest parameter keeps more information.`
  ],
  edgeCases: [
    `The ES5 output contains a loop per call, so old targets pay slightly more for rest parameters. It is not a reason to avoid them.`
  ],
  subsections: [
    {
      heading: `5.1 Rest parameters in methods and overrides`,
      level: `intermediate`,
      paragraphs: [
        `Methods and constructors take rest parameters too. A parameter property cannot be one. The constructor has to accept the rest list as a normal parameter and assign it to a field.`,
        `A subclass that wants to pass everything to its parent can collect the arguments and spread them into super. With ConstructorParameters you avoid repeating the list. That utility type has its own lesson.`
      ],
      analogy: `When the daughter takes over the bakery, she accepts the orders as the mother did and passes them on to the same oven. She adds a stamp on the paper bag.`,
      wrongCode: `class Basket {
  constructor(private readonly ...items: string[]) {}
}`,
      compilerError: `index.ts(2,15): error TS1317: A parameter property cannot be declared using a rest parameter.`,
      code: `class Basket {
  private readonly items: string[];

  constructor(readonly owner: string, ...items: string[]) {
    this.items = items;
  }

  add(...more: string[]): this {
    this.items.push(...more);
    return this;
  }

  list(): string {
    return \`\${this.owner}: \${this.items.join(", ")}\`;
  }
}

class GiftBasket extends Basket {
  constructor(...args: ConstructorParameters<typeof Basket>) {
    super(...args);
    this.add("ribbon");
  }
}

console.log(new Basket("Ivo", "pears").add("bread", "cheese").list());
console.log(new GiftBasket("Tess", "tea", "honey").list());`,
      compilerResult: `No errors.`,
      output: `Ivo: pears, bread, cheese
Tess: tea, honey, ribbon`,
      note: `add can push the spread list without a copy, because the array belongs to this one call. If it took an array parameter and stored it, the caller could change it later from outside.`
    },
    {
      heading: `5.2 Keeping the literal values`,
      level: `advanced`,
      paragraphs: [
        `A type parameter for the rest list remembers the types, and strings are usually widened to string unless the constraint mentions a primitive. For a function that defines a list of allowed words you want the words themselves. Two solutions exist. Constrain the element to string, or use a const type parameter, which arrived in TypeScript 5.0.`,
        `With the literals preserved, you can derive a union from the call and check later values against it.`
      ],
      analogy: `Taking notes, you can write "she named three cities" or "she named Lima, Quito and Cusco". For booking the flights only the second note helps.`,
      wrongCode: `function defineTags<Tag extends string>(...tags: Tag[]): (value: Tag) => string {
  return (value) => \`\${value} is tag \${tags.indexOf(value) + 1} of \${tags.length}\`;
}

const describeTag = defineTags("draft", "review", "live");
describeTag("published");`,
      compilerError: `index.ts(6,13): error TS2345: Argument of type '"published"' is not assignable to parameter of type '"draft" | "review" | "live"'.`,
      code: `function defineTags<Tag extends string>(...tags: Tag[]): (value: Tag) => string {
  return (value) => \`\${value} is tag \${tags.indexOf(value) + 1} of \${tags.length}\`;
}

function sequence<const Steps extends readonly unknown[]>(...steps: Steps): Steps {
  return steps;
}

const describeTag = defineTags("draft", "review", "live");
console.log(describeTag("review"));

const route = sequence("dock", 4, true);
const start: "dock" = route[0];
const gate: 4 = route[1];
console.log(start, gate, route.length);`,
      compilerResult: `No errors. The annotations "dock" and 4 are accepted, which proves that the literals survived the call.`,
      output: `review is tag 2 of 3
dock 4 3`,
      note: `In defineTags the element type is a single parameter, so all words end up in one union. In sequence each position keeps its own type.`
    }
  ]
};
