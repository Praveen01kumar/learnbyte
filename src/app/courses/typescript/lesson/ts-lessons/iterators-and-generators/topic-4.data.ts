import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Handing over with yield*`,
  level: `intermediate`,
  paragraphs: [
    `yield gives out one value. yield* takes any iterable and gives out all its values, one after the other, as if they had been written in this function. The outer generator is paused in the meantime and passes each request on.`,
    `This is how you compose generators. A long sequence is put together from smaller ones without collecting them in arrays. The element type of the outer generator is the union of everything that is yielded directly and through delegation.`,
    `If you forget the star, you hand out the inner generator itself as a single value. An annotation on the function turns this slip into a compile error. Without one, you just get a strange union as the inferred type.`
  ],
  analogy: `The host of a radio show says "and now over to the weather". For two minutes you hear another voice on the same station, then the host is back. You never touched the dial.`,
  wrongCode: `function* starters(): Generator<string> {
  yield "olives";
  yield "bread";
}

function* dinner(): Generator<string> {
  yield starters();
  yield "risotto";
}`,
  compilerError: `index.ts(7,9): error TS2322: Type 'Generator<string, any, unknown>' is not assignable to type 'string'.`,
  code: `function* starters(vegan: boolean): Generator<string> {
  yield "olives";
  if (!vegan) yield "cheese";
}

function* dinner(vegan: boolean): Generator<string, void, undefined> {
  yield* starters(vegan);
  yield "risotto";
  yield* ["sorbet", "coffee"];
}

console.log([...dinner(true)].join(", "));
console.log([...dinner(false)].length, "courses with cheese");`,
  compilerResult: `No errors.`,
  output: `olives, risotto, sorbet, coffee
5 courses with cheese`,
  note: `yield* works with every iterable: arrays, sets, strings. Annotate the outer generator with undefined as third type, as here. With the short form Generator<string>, delegating to an array is refused with TS2766, because array iterators do not accept the unknown values that next might pass on.`,
  mistakes: [
    `Building an array with spread only to yield it afterwards. yield* on the source does the same without the copy.`,
    `Expecting yield* to run several sources at the same time. It finishes the first before it touches the second.`
  ],
  edgeCases: [
    `Each level of delegation adds a little work to every value. For a deeply nested structure with very many entries, a loop with your own stack is faster.`
  ],
  subsections: [
    {
      heading: `4.1 Walking through nested data`,
      level: `intermediate`,
      paragraphs: [
        `Recursion and yield* fit together well. For a tree, yield the node, then delegate to the same function for each child. The caller sees a flat sequence and can stop anywhere. A search that finds its target early never visits the rest.`,
        `Compare this with a recursive function that returns arrays. It walks through the complete tree first and creates an array per level, even if you only want the first match.`
      ],
      analogy: `You are looking for the corkscrew after moving house. You open a box, and the boxes inside it, one by one. As soon as you have it, you leave the rest taped up.`,
      wrongCode: `interface MovingBox {
  label: string;
  inside?: MovingBox[];
}

function* unpack(box: MovingBox): Generator<MovingBox> {
  yield box;
  for (const inner of box.inside) {
    yield* unpack(inner);
  }
}`,
      compilerError: `index.ts(8,23): error TS18048: 'box.inside' is possibly 'undefined'.`,
      code: `interface MovingBox {
  label: string;
  inside?: MovingBox[];
}

function* unpack(box: MovingBox, depth = 0): Generator<[box: MovingBox, depth: number]> {
  yield [box, depth];
  for (const inner of box.inside ?? []) {
    yield* unpack(inner, depth + 1);
  }
}

const hallway: MovingBox = {
  label: "kitchen",
  inside: [{ label: "drawer", inside: [{ label: "corkscrew" }] }, { label: "pans" }],
};

for (const [box, depth] of unpack(hallway)) {
  console.log("  ".repeat(depth) + box.label);
  if (box.label === "corkscrew") break;
}`,
      compilerResult: `No errors.`,
      output: `kitchen
  drawer
    corkscrew`,
      note: `The pans are never looked at. The break travels through all levels: every waiting unpack is closed from the inside out.`
    },
    {
      heading: `4.2 The result of a delegation`,
      level: `advanced`,
      paragraphs: [
        `yield* is an expression. Its value is what the inner generator returned. This is the place where TReturn becomes useful: a part of the sequence can produce values for the outside and, at the end, report something to the function that called it.`,
        `The types take part in this. The variable that receives the result has the inner TReturn. If you delegate to an array, there is no meaningful return value, so do not use it.`
      ],
      analogy: `The courier hands letters to people along the street, and when he is back at the depot he tells the boss how many he delivered. The people in the street never hear that number.`,
      wrongCode: `function* deliver(street: string, letters: number): Generator<string, number, undefined> {
  for (let i = 1; i <= letters; i += 1) yield \`\${street} \${i}\`;
  return letters;
}

function* round(): Generator<string, void, undefined> {
  const summary: string = yield* deliver("Mill Row", 2);
  yield summary;
}`,
      compilerError: `index.ts(7,9): error TS2322: Type 'number' is not assignable to type 'string'.`,
      code: `function* deliver(street: string, letters: number): Generator<string, number, undefined> {
  for (let i = 1; i <= letters; i += 1) yield \`\${street} \${i}\`;
  return letters;
}

function* round(): Generator<string, number, undefined> {
  let total = 0;
  total += yield* deliver("Mill Row", 2);
  total += yield* deliver("Dock Lane", 1);
  yield \`-- \${total} letters --\`;
  return total;
}

for (const line of round()) {
  console.log(line);
}`,
      compilerResult: `No errors.`,
      output: `Mill Row 1
Mill Row 2
Dock Lane 1
-- 3 letters --`,
      note: `Write TReturn explicitly in generators you delegate to. With the any default, a wrong use of the result would compile.`
    }
  ]
};
