import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Reading it next to its lookalikes`,
  level: `intermediate`,
  paragraphs: [
    `TypeScript uses the same character in four roles. Before an expression it is the logical not. Between two expressions, together with equals signs, it means not equal. After the name in a declaration it is the definite assignment assertion. And after an expression it is the operator of this lesson.`,
    `The parser has no trouble with it. Humans do, particularly when two of them stand side by side. A line like if (!config!.debug) has two marks with nothing in common.`,
    `Prettier and most formatters put the mark directly behind the expression without a space. Keep it that way. A space makes it look like a negation of whatever comes next.`
  ],
  analogy: `In a written sentence a dot can end a statement, shorten a word or separate decimals. You read it correctly because of its neighbours, and you stumble when three of them meet.`,
  wrongCode: `interface Boiler {
  config?: { quiet: boolean };
}

function isLoud(boiler: Boiler): boolean {
  return !boiler.config.quiet;
}`,
  compilerError: `index.ts(6,11): error TS18048: 'boiler.config' is possibly 'undefined'.`,
  code: `interface Boiler {
  config?: { quiet: boolean };
}

function isLoudAsserted(boiler: Boiler): boolean {
  return !boiler.config!.quiet;
}

function isLoud(boiler: Boiler): boolean {
  const quiet = boiler.config?.quiet ?? false;
  return !quiet;
}

console.log(isLoudAsserted({ config: { quiet: true } }));
console.log(isLoud({}));`,
  compilerResult: `No errors.`,
  output: `false
true`,
  note: `The first mark in !boiler.config!.quiet negates the whole chain, the second one asserts config. If you had to look twice, so will the next reader.`,
  mistakes: [
    `Mistaking value! for !value during a review, and thus approving the opposite of what was meant.`,
    `Writing the mark after a call and thinking that it says something about the arguments. It is about the result only.`
  ],
  edgeCases: [
    `a! == b and a != b differ by the position of one space. Formatters keep them apart, so let a formatter run on every save.`
  ],
  subsections: [
    {
      heading: `3.1 Mixed with optional chaining`,
      level: `advanced`,
      paragraphs: [
        `What does order?.buyer!.name mean? Since TypeScript 3.9 the mark does not end the optional chain. If order is undefined, the whole chain still stops and yields undefined. The mark only says that buyer exists whenever order does.`,
        `At the end of a chain the same character says something else. order?.buyer! removes undefined from the total result, including the undefined that ?. has just produced. You write a safe access and declare its safety to be impossible in the same breath.`
      ],
      analogy: `"If the shop is open, the baker is certainly in" is a sensible sentence. "If the shop is open, I will certainly have bread" forgets the case in which it is closed.`,
      wrongCode: `interface Order {
  buyer?: { name: string };
}

function buyerOf(order?: Order): { name: string } {
  return order?.buyer!;
}

console.log(buyerOf().name);`,
      compilerError: `No compiler error. At runtime:
TypeError: Cannot read properties of undefined (reading 'name')`,
      code: `interface Order {
  buyer?: { name: string };
}

function buyerName(order?: Order): string {
  const name: string | undefined = order?.buyer!.name;
  return name ?? "nobody";
}

console.log(buyerName());
console.log(buyerName({ buyer: { name: "Tuuli" } }));`,
      compilerResult: `No errors.`,
      output: `nobody
Tuuli`,
      note: `typescript-eslint has a separate rule for the bad form, no-non-null-asserted-optional-chain. It is in the recommended set for good reason.`
    },
    {
      heading: `3.2 On the left side of an assignment`,
      level: `intermediate`,
      paragraphs: [
        `You can use the mark in an assignment target as well. shelf.items!.count = 3 asserts that items exists and sets a property on it. Optional chaining is not allowed in that position, which is why people end up with the mark here.`,
        `An if statement does the same job safely. If the object should be created when it is missing, ??= says it in one line.`
      ],
      analogy: `You want to hang a picture. "There is surely a nail" is one plan. Putting a nail in the wall if there is none is a better one.`,
      wrongCode: `interface Shelf {
  labels?: { colour: string };
}

const shelf: Shelf = {};
shelf.labels?.colour = "green";`,
      compilerError: `index.ts(6,1): error TS2779: The left-hand side of an assignment expression may not be an optional property access.`,
      code: `interface Shelf {
  labels?: { colour: string };
}

function paintLabels(shelf: Shelf, colour: string): Shelf {
  const labels = (shelf.labels ??= { colour: "white" });
  labels.colour = colour;
  return shelf;
}

console.log(paintLabels({}, "green"));
console.log(paintLabels({ labels: { colour: "red" } }, "blue"));`,
      compilerResult: `No errors.`,
      output: `{ labels: { colour: 'green' } }
{ labels: { colour: 'blue' } }`,
      note: `The const labels has the type without undefined, because ??= returns the value that is in the property afterwards.`
    }
  ]
};
