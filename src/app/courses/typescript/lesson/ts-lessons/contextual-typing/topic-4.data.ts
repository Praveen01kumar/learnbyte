import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Context and literal values`,
  level: `intermediate`,
  paragraphs: [
    `Context is not only for functions. It also decides how precise the type of a literal is. The text "left" is normally widened to string when it goes into a changeable property. If the expected type is a union that contains "left", the literal type is kept.`,
    `The same goes for array literals. Without context [51.4, 5.5] is number[]. With a tuple type as the context it is read as a pair, and the length is checked too.`,
    `So one and the same expression can have different types, depending on where it stands. Moving an object out of a call into a variable can therefore break code even if it contains no functions.`
  ],
  analogy: `A coin on a counter is money, on a chessboard it stands in for a lost pawn. The coin has not changed.`,
  wrongCode: `interface Banner {
  text: string;
  align: "left" | "right";
}

function show(banner: Banner): string {
  return \`[\${banner.align}] \${banner.text}\`;
}

const sale = { text: "Bulbs half price", align: "left" };
console.log(show(sale));`,
  compilerError: `index.ts(11,18): error TS2345: Argument of type '{ text: string; align: string; }' is not assignable to parameter of type 'Banner'.
  Types of property 'align' are incompatible.
    Type 'string' is not assignable to type '"left" | "right"'.`,
  code: `interface Banner {
  text: string;
  align: "left" | "right";
}

function show(banner: Banner): string {
  return \`[\${banner.align}] \${banner.text}\`;
}

console.log(show({ text: "Bulbs half price", align: "left" }));

const closing: Banner = { text: "Closing at six", align: "right" };
console.log(show(closing));`,
  compilerResult: `No errors.`,
  output: `[left] Bulbs half price
[right] Closing at six`,
  note: `The simplest repair is the annotation on the variable. It restores exactly the context that the call had given before.`,
  mistakes: [
    `Adding as to the single property although an annotation on the variable would do.`,
    `Changing the parameter type to string so that the error goes away.`
  ],
  edgeCases: [
    `Context also switches on the check for unknown properties. A literal placed directly in the call is checked for surplus properties, one from a variable is not.`
  ],
  subsections: [
    {
      heading: `4.1 Pairs and other tuples`,
      level: `intermediate`,
      paragraphs: [
        `Functions such as new Map, Object.fromEntries and many chart libraries want lists of pairs. An array literal written directly in the call has the right context. Build the pairs in a map callback before that, and the pair becomes an ordinary array with a mixed element type.`,
        `Provide the context in the callback. A return type on the arrow function, a type argument for map, or as const on the pair all lead to the goal.`
      ],
      analogy: `Left and right shoe in one box are a pair. Tip all the boxes into a big basket and you have a lot of shoes and hardly any pairs.`,
      wrongCode: `const stops = ["Market", "Harbour"];

const pairs = stops.map((stop, index) => [stop, index]);
const position = new Map<string, number>(pairs);`,
      compilerError: `index.ts(4,42): error TS2769: No overload matches this call.
  Overload 1 of 4, '(iterable?: Iterable<readonly [string, number]> | null | undefined): Map<string, number>', gave the following error.
    Argument of type '(string | number)[][]' is not assignable to parameter of type 'Iterable<readonly [string, number]>'.
      The types returned by '[Symbol.iterator]().next(...)' are incompatible between these types.
        Type 'IteratorResult<(string | number)[], any>' is not assignable to type 'IteratorResult<readonly [string, number], any>'.
          Type 'IteratorYieldResult<(string | number)[]>' is not assignable to type 'IteratorResult<readonly [string, number], any>'.
            Type 'IteratorYieldResult<(string | number)[]>' is not assignable to type 'IteratorYieldResult<readonly [string, number]>'.
              Type '(string | number)[]' is not assignable to type 'readonly [string, number]'.
                Target requires 2 element(s) but source may have fewer.
  Overload 2 of 4, '(entries?: readonly (readonly [string, number])[] | null | undefined): Map<string, number>', gave the following error.
    Argument of type '(string | number)[][]' is not assignable to parameter of type 'readonly (readonly [string, number])[]'.
      Type '(string | number)[]' is not assignable to type 'readonly [string, number]'.`,
      code: `const stops = ["Market", "Harbour", "Museum"];

const position = new Map(stops.map((stop, index): [string, number] => [stop, index]));

console.log(position.get("Harbour"));
console.log([...position.keys()].at(-1));`,
      compilerResult: `No errors.`,
      output: `1
Museum`,
      note: `The return type on the arrow function is the clearest of the three variants, because it also says which kind of pair is meant.`
    },
    {
      heading: `4.2 Choosing the right member of a union`,
      level: `advanced`,
      paragraphs: [
        `If the expected type is a discriminated union, the compiler uses the literal properties to choose the matching member. A callback in the same object then gets its parameters from that member. The object { kind: "number", render: (value) => ... } is enough for value to be a number.`,
        `This works because the property kind is a literal that can be evaluated at once, without looking at the function. The tag has to be written in the same literal, a variable of the wider type will not do.`
      ],
      analogy: `On a form you tick "bicycle", and from there on the questions are about frame size. Tick "boat" and the same line asks for the length in metres.`,
      wrongCode: `type Column =
  | { kind: "amount"; render: (value: number) => string }
  | { kind: "label"; render: (value: string) => string };

const wrongColumn: Column = { kind: "label", render: (value) => value.toFixed(2) };`,
      compilerError: `index.ts(5,71): error TS2551: Property 'toFixed' does not exist on type 'string'. Did you mean 'fixed'?`,
      code: `type Column =
  | { kind: "amount"; render: (value: number) => string }
  | { kind: "label"; render: (value: string) => string };

const columns: Column[] = [
  { kind: "label", render: (value) => value.padEnd(8, ".") },
  { kind: "amount", render: (value) => value.toFixed(2) },
];

const cells = columns.map((column) =>
  column.kind === "amount" ? column.render(7.5) : column.render("Tulips"));
console.log(cells.join(""));`,
      compilerResult: `No errors.`,
      output: `Tulips..7.50`,
      note: `This pattern makes configuration objects pleasant to write. The reader sees one word, the compiler derives everything else from it.`
    }
  ]
};
