import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Variadic tuples`,
  level: `advanced`,
  paragraphs: [
    `Tuples can be taken apart and put together at the type level. Spreading a type parameter inside brackets, [...First, ...Second], is called a variadic tuple type and came with TypeScript 4.0. Patterns with infer do the reverse: they match the head, the tail or the last element.`,
    `The motivation is functions that work on argument lists: concatenate, prepend a context, drop the first parameter. Before variadic tuples, libraries wrote ten overloads for up to ten arguments and hoped nobody needed eleven.`,
    `For the compiler to infer a tuple and not an array, the parameter should have the form [...T], or T must be constrained in a way that suggests tuples. This hint is easy to forget, and the symptom is a result that is an array type.`
  ],
  analogy: `Couple two model trains together: engine, wagon, engine, wagon. The order inside each stays, and you know exactly what stands at position three.`,
  wrongCode: `function couple<A extends unknown[], B extends unknown[]>(front: [...A], back: [...B]): [...A, ...B] {
  return [...front, ...back];
}

const row = couple(["Vera", 34], [true]);
const age: string = row[1];`,
  compilerError: `index.ts(6,7): error TS2322: Type 'number' is not assignable to type 'string'.`,
  code: `function couple<A extends unknown[], B extends unknown[]>(front: [...A], back: [...B]): [...A, ...B] {
  return [...front, ...back];
}

const row = couple(["Vera", 34], [true]);
const [name, age, member] = row;
console.log(name.toUpperCase(), age + 1, member ? "member" : "guest", row.length);`,
  compilerResult: `No errors. row has the type [string, number, boolean], so each destructured variable has its own type and no assertion was needed.`,
  output: `VERA 35 member 3`,
  note: `The compiler understands spreads of generic tuples in array literals. That is why this body checks without help, unlike most type-level tricks.`,
  mistakes: [
    `Writing front: A instead of front: [...A] and receiving (string | number)[].`,
    `Doing arithmetic with tuple lengths in application code. It is a party trick with a price in compile time.`
  ],
  edgeCases: [
    `Type-level tuples have an upper size. Recursion depth ends long before that, usually with TS2589.`
  ],
  subsections: [
    {
      heading: `5.1 First, last and the rest`,
      level: `advanced`,
      paragraphs: [
        `A conditional type with a tuple pattern extracts parts: [infer Head, ...infer Tail] for the front, [...infer Init, infer Last] for the back. An empty tuple does not match either of them, so decide what the false branch should say.`,
        `A practical use is removing the first parameter from a function type, for example when your framework supplies a context object and the user passes the rest.`
      ],
      analogy: `Take the top card and hold the remaining deck in the other hand. With an empty deck there is no top card, and you need a rule for that as well.`,
      wrongCode: `type Tail<T extends unknown[]> = T extends [unknown, ...infer Rest] ? Rest : [];

type SaveArgs = Parameters<(userId: string, title: string, pages: number) => void>;

const args: Tail<SaveArgs> = ["user-9", "Field notes", 48];`,
      compilerError: `index.ts(5,41): error TS2322: Type 'string' is not assignable to type 'number'.`,
      code: `type Tail<T extends unknown[]> = T extends [unknown, ...infer Rest] ? Rest : [];

function forUser<Args extends [string, ...unknown[]], Result>(
  userId: string,
  action: (...args: Args) => Result,
): (...rest: Tail<Args>) => Result {
  return (...rest) => action(...([userId, ...rest] as unknown as Args));
}

const save = (userId: string, title: string, pages: number): string => \`\${userId}: \${title} (\${pages})\`;
const saveAsNine = forUser("user-9", save);
console.log(saveAsNine("Field notes", 48));`,
      compilerResult: `No errors.`,
      output: `user-9: Field notes (48)`,
      note: `The double assertion shows that the compiler cannot prove that the user id plus the tail equals the original list. Keep code like this in one place with a test.`
    },
    {
      heading: `5.2 Const type parameters keep literals`,
      level: `advanced`,
      paragraphs: [
        `A call such as defineRoute(["GET", "/boats"]) infers string[] for the argument unless something asks for more. TypeScript 5.0 added the const modifier on type parameters: the argument is inferred as if the caller had written as const, so you get a readonly tuple of literals.`,
        `The constraint has to be readonly for this to work with arrays. With a mutable constraint the readonly tuple does not fit, and inference falls back to the ordinary behaviour.`
      ],
      analogy: `A photo of the chessboard records each piece on its square. "There were some pieces on the board" is what you get if nobody asks for the photo.`,
      wrongCode: `function defineSteps<Steps extends readonly string[]>(steps: Steps): Steps {
  return steps;
}

const recipe = defineSteps(["knead", "rest", "bake"]);
const first: "knead" = recipe[0];`,
      compilerError: `index.ts(6,7): error TS2322: Type 'string' is not assignable to type '"knead"'.`,
      code: `function defineSteps<const Steps extends readonly string[]>(steps: Steps): Steps {
  return steps;
}

const recipe = defineSteps(["knead", "rest", "bake"]);
const first: "knead" = recipe[0];

type Step = (typeof recipe)[number];
const minutes: Record<Step, number> = { knead: 10, rest: 60, bake: 35 };
console.log(first, recipe.length, minutes.rest);`,
      compilerResult: `No errors.`,
      output: `knead 3 60`,
      note: `const applies to literals written in the call. An array stored in a variable beforehand has already been widened and stays that way.`
    }
  ]
};
