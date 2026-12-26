import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. Generic functions as values`,
  level: `advanced`,
  paragraphs: [
    `A generic function can be stored in a variable, passed as an argument and returned from another function, without losing its openness. Its type shows it: <T>(items: T[]) => T | undefined is a type like any other.`,
    `When you pass a generic function where a concrete callback is expected, the compiler fills in the blank from the context. When you pass it to another generic function, something more interesting can happen: since version 3.4 the type parameters of the argument may carry over to the result, so combining two generic functions can give you a third generic function.`,
    `The reverse direction is refused. A function that only handles strings cannot stand in for one that promises to handle everything.`
  ],
  analogy: `A substitute teacher who can teach any subject may take over the maths lesson. A maths teacher cannot be announced as someone who teaches everything.`,
  wrongCode: `type Chooser = <Option>(options: readonly Option[]) => Option | undefined;

const longestWord: Chooser = (options: readonly string[]) =>
  [...options].sort((a, b) => b.length - a.length)[0];`,
  compilerError: `index.ts(3,7): error TS2322: Type '(options: readonly string[]) => string' is not assignable to type 'Chooser'.
  Types of parameters 'options' and 'options' are incompatible.
    Type 'readonly Option[]' is not assignable to type 'readonly string[]'.
      Type 'Option' is not assignable to type 'string'.`,
  code: `type Chooser = <Option>(options: readonly Option[]) => Option | undefined;

const chooseFirst: Chooser = (options) => options[0];
const chooseLast: Chooser = (options) => options[options.length - 1];

function plan(choose: Chooser): string {
  const act = choose(["Marisol", "Tin Roof", "Glass"]);
  const hour = choose([18, 20, 22]);
  return \`\${act ?? "nobody"} at \${hour ?? 0}:00\`;
}

console.log(plan(chooseFirst));
console.log(plan(chooseLast));`,
  compilerResult: `No errors.`,
  output: `Marisol at 18:00
Glass at 22:00`,
  note: `plan uses the same chooser for strings and for numbers. That only works because the brackets belong to the signature and not to the alias.`,
  mistakes: [
    `Declaring type Chooser<Option> = ... when the function must stay open. Each variable is then tied to one type.`,
    `Wrapping a generic function in an arrow function just to pass it on. lists.map(chooseFirst) reads better than lists.map((list) => chooseFirst(list)), as long as you know which extra arguments map supplies.`
  ],
  edgeCases: [
    `Passing a function with optional extra parameters straight to map is risky, since map also sends the index and the whole array. parseInt is the famous victim.`
  ],
  subsections: [
    {
      heading: `6.1 Joining two functions into one`,
      level: `advanced`,
      paragraphs: [
        `Composition takes the output of one function as the input of the next. Three type parameters describe it: where you start, what lies in between, and where you end. The parameter for the middle type appears twice, and this is what makes the two steps fit.`,
        `Longer pipelines are usually written as overloads for two, three, four steps. Two at a time is enough to understand them.`
      ],
      analogy: `Two relay runners need to agree on one thing only: the baton. Where the first one started and where the second one finishes is their own business.`,
      wrongCode: `function andThen<Start, Middle, End>(
  first: (input: Start) => Middle,
  second: (input: Middle) => End,
): (input: Start) => End {
  return (input) => second(first(input));
}

const minutesOf = (clock: string): number => Number(clock.slice(0, 2)) * 60 + Number(clock.slice(3));
const shout = (text: string): string => text.toUpperCase();
andThen(minutesOf, shout);`,
      compilerError: `index.ts(10,9): error TS2345: Argument of type '(clock: string) => number' is not assignable to parameter of type '(input: string) => string'.
  Type 'number' is not assignable to type 'string'.`,
      code: `function andThen<Start, Middle, End>(
  first: (input: Start) => Middle,
  second: (input: Middle) => End,
): (input: Start) => End {
  return (input) => second(first(input));
}

const minutesOf = (clock: string): number => Number(clock.slice(0, 2)) * 60 + Number(clock.slice(3));
const inWords = (minutes: number): string => \`\${minutes} minutes after midnight\`;

const describeClock = andThen(minutesOf, inWords);
const wrapList = andThen(<Item,>(item: Item) => [item], (list) => list.length);

console.log(describeClock("18:45"));
console.log(wrapList("anything"));`,
      compilerResult: `No errors.`,
      output: `1125 minutes after midnight
1`,
      note: `Read the error for the wrong pair from the inside out. It tells you that minutesOf produces number where shout wants string.`
    },
    {
      heading: `6.2 Variadic tuples for partial application`,
      level: `advanced`,
      paragraphs: [
        `Since version 4.0 a tuple type can contain a spread of another tuple: [...Head, ...Tail]. For functions that means you can split an argument list into a part you know now and a part that comes later.`,
        `partial below takes a function and some leading arguments, and returns a function waiting for the others. The compiler works out how the list divides from the arguments you pass.`
      ],
      analogy: `A coffee machine preset with "large, two sugars" only asks whether you would like milk. Which questions remain depends on which you already answered.`,
      wrongCode: `function partial<Head extends unknown[], Tail extends unknown[], Result>(
  action: (...args: [...Head, ...Tail]) => Result,
  ...head: Head
): (...tail: Tail) => Result {
  return (...tail) => action(...head, ...tail);
}

const announceAct = (stage: string, hour: number, act: string): string => \`\${stage} \${hour}h \${act}\`;
const eastStage = partial(announceAct, "East");
eastStage("Glass", 21);`,
      compilerError: `index.ts(10,11): error TS2345: Argument of type 'string' is not assignable to parameter of type 'number'.`,
      code: `function partial<Head extends unknown[], Tail extends unknown[], Result>(
  action: (...args: [...Head, ...Tail]) => Result,
  ...head: Head
): (...tail: Tail) => Result {
  return (...tail) => action(...head, ...tail);
}

const announceAct = (stage: string, hour: number, act: string): string => \`\${stage} \${hour}h \${act}\`;
const eastStage = partial(announceAct, "East");
const eastAtNine = partial(announceAct, "East", 21);

console.log(eastStage(19, "Marisol"));
console.log(eastAtNine("Glass"));`,
      compilerResult: `No errors.`,
      output: `East 19h Marisol
East 21h Glass`,
      note: `For one or two fixed arguments an ordinary arrow function is shorter and clearer. Reach for variadic tuples in library code that has to work with functions you do not know.`
    }
  ]
};
