import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Types from functions`,
  level: `intermediate`,
  paragraphs: [
    `A function name is a value, so typeof works on it and gives the function type: parameters and result. By itself that is useful for a second function that must have the same signature, such as a fake in a test.`,
    `More often you want a part of it. ReturnType and Parameters take a function type, and typeof provides it. ReturnType<typeof createCart> reads: the type of what createCart returns. ReturnType<createCart> without typeof is an error, because createCart is not a type.`,
    `This is popular with factory functions. The object they assemble is described only once, namely where it is created, and everyone who uses it follows.`
  ],
  analogy: `You want to know what a bakery sells. You need not write a list, you look at what comes out of the oven.`,
  wrongCode: `function createCart(customer: string) {
  return { customer, lines: [] as string[], total: 0 };
}

type Cart = ReturnType<createCart>;`,
  compilerError: `index.ts(5,24): error TS2749: 'createCart' refers to a value, but is being used as a type here. Did you mean 'typeof createCart'?`,
  code: `function createCart(customer: string) {
  return { customer, lines: [] as string[], total: 0 };
}

type Cart = ReturnType<typeof createCart>;

function add(cart: Cart, article: string, price: number): Cart {
  return { ...cart, lines: [...cart.lines, article], total: cart.total + price };
}

const cart = add(add(createCart("Bodil"), "chisel", 18), "sandpaper", 4);
console.log(cart);`,
  compilerResult: `No errors.`,
  output: `{ customer: 'Bodil', lines: [ 'chisel', 'sandpaper' ], total: 22 }`,
  note: `For a function that belongs to a public interface of a module, declare the return type by name. Otherwise a changed line in the body changes the contract without anyone deciding that.`,
  mistakes: [
    `Forgetting typeof in ReturnType and Parameters.`,
    `Calling the function in the type, as in typeof createCart("x"). A type query accepts names, not calls.`
  ],
  edgeCases: [
    `For overloaded functions ReturnType and Parameters look at the last overload only.`
  ],
  subsections: [
    {
      heading: `3.1 Async functions and fakes for tests`,
      level: `intermediate`,
      paragraphs: [
        `For an async function ReturnType yields a promise. Wrap it in Awaited to get at the value. The order from inside to outside is typeof, ReturnType, Awaited.`,
        `With typeof fetchTides as an annotation you make sure that a fake has the same signature as the real function. When the real one gains a parameter or its result changes, the fake is reported.`
      ],
      analogy: `The understudy has to know the same cues as the lead. If the script changes, both get the new pages.`,
      wrongCode: `async function fetchTides(port: string, days: number) {
  return { port, highs: Array.from({ length: days }, (_, day) => 3 + day / 10) };
}

const fakeTides: typeof fetchTides = async (port) => ({ port });`,
      compilerError: `index.ts(5,54): error TS2322: Type 'Promise<{ port: string; }>' is not assignable to type 'Promise<{ port: string; highs: number[]; }>'.
  Property 'highs' is missing in type '{ port: string; }' but required in type '{ port: string; highs: number[]; }'.`,
      code: `async function fetchTides(port: string, days: number) {
  return { port, highs: Array.from({ length: days }, (_, day) => 3 + day / 10) };
}

type Tides = Awaited<ReturnType<typeof fetchTides>>;

const fakeTides: typeof fetchTides = async (port) => ({ port, highs: [2.5] });

function highest(tides: Tides): string {
  return \`\${tides.port}: \${Math.max(...tides.highs).toFixed(1)} m\`;
}

console.log(highest(await fetchTides("Dover", 3)));
console.log(highest(await fakeTides("Test Harbour", 1)));`,
      compilerResult: `No errors.`,
      output: `Dover: 3.2 m
Test Harbour: 2.5 m`,
      note: `The fake may ignore the days parameter. Fewer parameters are fine, a result with a missing property is not.`
    },
    {
      heading: `3.2 Generic functions and instantiation expressions`,
      level: `advanced`,
      paragraphs: [
        `For a generic function, ReturnType<typeof makeQueue> gives a disappointing answer: the type parameter is replaced by its constraint, so unknown. Since TypeScript 4.7 you can fill in the type argument without calling the function: typeof makeQueue<string>.`,
        `This is called an instantiation expression. It also works in ordinary code, where const makeTextQueue = makeQueue<string> creates a specialised reference to the same function.`
      ],
      analogy: `"What does the printing shop produce?" "Whatever you order." Ask "What does it produce if I order posters?" and you get a usable answer.`,
      wrongCode: `function makeQueue<Item>(first: Item) {
  return { items: [first], next: (): Item | undefined => undefined };
}

type AnyQueue = ReturnType<typeof makeQueue>;

function peek(queue: AnyQueue): string {
  return queue.items[0].toUpperCase();
}`,
      compilerError: `index.ts(8,10): error TS2571: Object is of type 'unknown'.`,
      code: `function makeQueue<Item>(first: Item) {
  const items = [first];
  return { items, next: () => items.shift() };
}

type TextQueue = ReturnType<typeof makeQueue<string>>;

function peek(queue: TextQueue): string {
  return queue.items[0].toUpperCase();
}

const makeTextQueue = makeQueue<string>;
const jobs = makeTextQueue("print flyers");
console.log(peek(jobs), jobs.next(), jobs.items.length);`,
      compilerResult: `No errors.`,
      output: `PRINT FLYERS print flyers 0`,
      note: `TypeScript versions before 4.7 cannot parse typeof makeQueue<string>. The old workaround was a class or a wrapper function with a fixed type.`
    }
  ]
};
