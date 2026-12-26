import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. How it works and when to avoid it`,
  level: `advanced`,
  paragraphs: [
    `The definition is one conditional type: T extends (...args: any) => infer R ? R : any, with a constraint that T must be a function. Rebuilding it takes a minute and shows two things. The infer keyword does the work, and the last branch is practically unreachable thanks to the constraint.`,
    `Knowing how is one thing. The more interesting question is when not to use it. Each ReturnType ties a consumer to the implementation of a function. If the function starts to return an additional internal field, that field becomes part of your derived type, perhaps even part of a public API. No one decided that. It just happened.`,
    `At the borders of a module, a named type that you wrote on purpose is a promise. Annotate the function with it and the compiler checks the implementation against the promise. Inside a module, or with code you do not control, deriving is usually the better trade.`
  ],
  analogy: `In a family you can say "I'll eat whatever you cook". A restaurant needs a menu, and the kitchen has to follow it.`,
  wrongCode: `interface PublicScore {
  player: string;
  points: number;
}

function scoreOf(player: string): PublicScore {
  return { player, points: 310, cheatFlag: false };
}`,
  compilerError: `index.ts(7,33): error TS2322: Type '{ player: string; points: number; cheatFlag: boolean; }' is not assignable to type 'PublicScore'.
  Object literal may only specify known properties, and 'cheatFlag' does not exist in type 'PublicScore'.`,
  code: `type MyReturnType<F extends (...args: any) => any> =
  F extends (...args: any) => infer Result ? Result : never;

interface PublicScore {
  player: string;
  points: number;
}

function internalScore(player: string) {
  return { player, points: 310, cheatFlag: false };
}

function scoreOf(player: string): PublicScore {
  const { points } = internalScore(player);
  return { player, points };
}

const raw: MyReturnType<typeof internalScore> = internalScore("Kenji");
const visible: MyReturnType<typeof scoreOf> = scoreOf("Kenji");
console.log(Object.keys(raw).length, Object.keys(visible).length);`,
  compilerResult: `No errors.`,
  output: `3 2`,
  note: `In the wrong version the annotation catches the internal field before it reaches the public. With a derived type it would have slipped through.`,
  mistakes: [
    `Exporting types of a public library as ReturnType of an internal function. A refactoring then becomes a breaking change for your users.`,
    `Deriving a type for a value with two obvious fields. An interface is shorter and has a name that means something.`
  ],
  edgeCases: [
    `Long chains of derived types make hovers and error messages hard to read. A named interface in the middle breaks the chain and gives the compiler something short to print.`
  ],
  subsections: [
    {
      heading: `6.1 When ReturnType refers to itself`,
      level: `advanced`,
      paragraphs: [
        `Sooner or later you write a function that uses its own return type, for example a reducer with a parameter state: ReturnType<typeof reducer>. To know the parameter the compiler needs the return type, and to infer the return type it needs the parameter. It reports TS7022, TS7023 or TS2502, depending on where the circle closes.`,
        `The way out is always the same: write down one of the types. Usually you derive the state type from the initial state, which does not depend on the reducer.`
      ],
      analogy: `"I'll come if you come" and "I'll come if you come" means that both stay at home. One of them has to buy a ticket first.`,
      wrongCode: `function lift(state: ReturnType<typeof lift>, floor: number) {
  return { ...state, floor };
}`,
      compilerError: `index.ts(1,15): error TS2502: 'state' is referenced directly or indirectly in its own type annotation.`,
      code: `const createLift = () => ({ floor: 0, trips: 0 });
type LiftState = ReturnType<typeof createLift>;

function lift(state: LiftState, floor: number): LiftState {
  return { floor, trips: state.trips + 1 };
}

const day = [3, 0, 7].reduce(lift, createLift());
console.log(day);`,
      compilerResult: `No errors.`,
      output: `{ floor: 7, trips: 3 }`,
      note: `An explicit return annotation on recursive functions prevents the same problem and gives better error messages.`
    },
    {
      heading: `6.2 Checking the derived type in a test`,
      level: `advanced`,
      paragraphs: [
        `Derived types change silently. That is their purpose, and at times you want to be told. A small type-level assertion does this without a library: a helper type that is true only when two types are the same, assigned to a constant. If the function changes shape, that line stops compiling.`,
        `Use it at the few places where a change has consequences outside the program, such as a file format or a message sent to another service.`
      ],
      analogy: `The smoke detector in the hallway does nothing on most days. You mount it because you want to hear about the one day that is different.`,
      wrongCode: `type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false;

const toMessage = (id: number) => ({ id, version: 2, sentBy: "till-4" });

const unchanged: Same<ReturnType<typeof toMessage>, { id: number; version: number }> = true;`,
      compilerError: `index.ts(5,7): error TS2322: Type 'true' is not assignable to type 'false'.`,
      code: `type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false;

const toMessage = (id: number) => ({ id, version: 2 });

const unchanged: Same<ReturnType<typeof toMessage>, { id: number; version: number }> = true;
console.log(unchanged, JSON.stringify(toMessage(18)));`,
      compilerResult: `No errors.`,
      output: `true {"id":18,"version":2}`,
      note: `The square brackets prevent distribution over unions, so the comparison looks at each type as a whole. The check cannot tell any apart from other types, so do not rely on it for that.`
    }
  ]
};
