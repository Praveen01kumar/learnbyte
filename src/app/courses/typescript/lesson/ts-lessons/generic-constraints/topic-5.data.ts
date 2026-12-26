import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. When the constraint is met and T is still refused`,
  level: `advanced`,
  paragraphs: [
    `Sooner or later you write a function that should return T, build an object with everything the constraint demands, and get this: the object "is assignable to the constraint of type 'T', but 'T' could be instantiated with a different subtype of constraint". Read it slowly. It is not nitpicking.`,
    `The constraint is a lower limit for what T offers. The caller chooses T, and may choose something larger. If your function says it returns T and actually returns only the minimum, the caller relies on members that do not exist. The checker imagines this caller on your behalf.`,
    `The same reasoning applies to literals. With T extends string, returning "unknown" is an error, because the caller may have chosen T as "open" | "closed".`
  ],
  analogy: `A guest orders "a room, at least with a bed". She then books one with a bed, a desk and a balcony. If the hotel gives her a room with nothing but a bed, it cannot argue that the minimum was met. She booked that room.`,
  wrongCode: `interface Draft {
  title: string;
}

function reset<Doc extends Draft>(doc: Doc): Doc {
  return { title: "untitled" };
}

const poster = reset({ title: "Summer hours", widthCm: 60 });
console.log(poster.widthCm.toFixed(0));`,
  compilerError: `index.ts(6,3): error TS2322: Type '{ title: string; }' is not assignable to type 'Doc'.
  '{ title: string; }' is assignable to the constraint of type 'Doc', but 'Doc' could be instantiated with a different subtype of constraint 'Draft'.`,
  code: `interface Draft {
  title: string;
}

function reset<Doc extends Draft>(doc: Doc): Omit<Doc, "title"> & Draft {
  const { title, ...rest } = doc;
  console.log(\`cleared "\${title}"\`);
  return { ...rest, title: "untitled" };
}

const poster = reset({ title: "Summer hours", widthCm: 60 });
console.log(poster.title, poster.widthCm.toFixed(0));`,
  compilerResult: `No errors.`,
  output: `cleared "Summer hours"
untitled 60`,
  note: `Look at the last line of the wrong version. Had the compiler accepted it, widthCm would be undefined and toFixed would throw.`,
  mistakes: [
    `Silencing the error with as Doc. The crash described by the message is then yours.`,
    `Constraining harder, in the hope that the error goes away. However exact the constraint is, a caller can always have a more specific type.`
  ],
  edgeCases: [
    `The variant "could be instantiated with an arbitrary type which could be unrelated" belongs to parameters without a constraint. The cause is the same.`
  ],
  subsections: [
    {
      heading: `5.1 Default values for a constrained parameter`,
      level: `advanced`,
      paragraphs: [
        `A popular occasion for the error is a default argument. options: T = { retries: 3 } fails because T may have been chosen by the caller while the argument is left out. In that situation the default value would be passed off as a T it is not.`,
        `The remedy is to keep the default outside the type parameter. Accept a Partial, merge it with the defaults, and return a concrete type. Often the type parameter turns out to be unnecessary altogether.`
      ],
      analogy: `"If you do not say anything, you will get the soup of the day" is a fair rule. "If you do not say anything, you will get exactly what you ordered" is not one.`,
      wrongCode: `interface PrintOptions {
  copies: number;
}

function print<Options extends PrintOptions>(options: Options = { copies: 1 }): Options {
  return options;
}`,
      compilerError: `index.ts(5,46): error TS2322: Type '{ copies: number; }' is not assignable to type 'Options'.
  '{ copies: number; }' is assignable to the constraint of type 'Options', but 'Options' could be instantiated with a different subtype of constraint 'PrintOptions'.`,
      code: `interface PrintOptions {
  copies: number;
  colour: boolean;
}

const defaults: PrintOptions = { copies: 1, colour: false };

function printJob(options: Partial<PrintOptions> = {}): PrintOptions {
  return { ...defaults, ...options };
}

console.log(printJob());
console.log(printJob({ copies: 12 }).copies);`,
      compilerResult: `No errors.`,
      output: `{ copies: 1, colour: false }
12`,
      note: `Overloads are the other honest solution: one signature without the parameter that returns the default type, and one with it that returns T.`
    },
    {
      heading: `5.2 Three ways to return something you built`,
      level: `advanced`,
      paragraphs: [
        `When the error appears, choose among three repairs. First, return the value you received, possibly after spreading it. Second, describe what you really return, for example T & { checked: true }. Third, let the caller supply the missing step as a function that produces a T.`,
        `The third is the most general. Only the caller knows how to make one of their own things, so ask them.`
      ],
      analogy: `You cannot bake "the customer's favourite cake" without knowing it. You can decorate the cake she brings, sell your own cake under its own name, or ask her for the recipe.`,
      wrongCode: `function refill<Product extends { amount: number }>(shelf: Product[], minimum: number): Product[] {
  while (shelf.length < minimum) {
    shelf.push({ amount: 0 });
  }
  return shelf;
}`,
      compilerError: `index.ts(3,16): error TS2345: Argument of type '{ amount: number; }' is not assignable to parameter of type 'Product'.
  '{ amount: number; }' is assignable to the constraint of type 'Product', but 'Product' could be instantiated with a different subtype of constraint '{ amount: number; }'.`,
      code: `function refill<Product extends { amount: number }>(
  shelf: readonly Product[],
  minimum: number,
  create: (position: number) => Product,
): Product[] {
  const filled = [...shelf];
  while (filled.length < minimum) filled.push(create(filled.length + 1));
  return filled;
}

const postcards = [{ amount: 20, motif: "Lighthouse" }];
const full = refill(postcards, 3, (position) => ({ amount: 0, motif: \`Blank \${position}\` }));

console.log(full.map((card) => card.motif).join(", "));`,
      compilerResult: `No errors.`,
      output: `Lighthouse, Blank 2, Blank 3`,
      note: `The callback's result is checked against Product. Leave out motif there, and the error appears at the call, where it can be fixed.`
    }
  ]
};
