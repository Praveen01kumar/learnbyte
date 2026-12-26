import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. The helpers for this`,
  level: `advanced`,
  paragraphs: [
    `A function may declare what this has to be, in the form of a first parameter called this. The lesson on declaring this explains the mechanism. Here we look at the two types that read it. ThisParameterType<F> returns the declared type, and OmitThisParameter<F> returns the function type without the declaration.`,
    `On their own they are rarely needed, because bind already returns the right type. They earn their place in mapped types. Imagine a set of small functions that all work on the same record, kept in one object. You want to attach them to a concrete record and get back an object with the same names that callers can use without any this.`
  ],
  analogy: `A box of tool heads fits any handle of the right diameter. Once you have screwed them on, the person using the tool no longer thinks about diameters.`,
  wrongCode: `interface Kiln { celsius: number }

function heat(this: Kiln, by: number): number {
  return (this.celsius += by);
}

const detached: OmitThisParameter<typeof heat> = heat;
heat(50);`,
  compilerError: `index.ts(8,1): error TS2684: The 'this' context of type 'void' is not assignable to method's 'this' of type 'Kiln'.`,
  code: `interface Kiln { celsius: number }

const kilnTools = {
  heat(this: Kiln, by: number): number {
    return (this.celsius += by);
  },
  isReady(this: Kiln, target: number): boolean {
    return this.celsius >= target;
  },
};

type Attached<Tools> = { [Name in keyof Tools]: OmitThisParameter<Tools[Name]> };

function attach(tools: typeof kilnTools, kiln: Kiln): Attached<typeof kilnTools> {
  return { heat: tools.heat.bind(kiln), isReady: tools.isReady.bind(kiln) };
}

const { heat, isReady } = attach(kilnTools, { celsius: 20 });
console.log(heat(900), isReady(1000));
console.log(heat(150), isReady(1000));`,
  compilerResult: `No errors.`,
  output: `920 false
1070 true`,
  note: `The two functions can be destructured safely, because bind has fixed the object. With methods of a class that would have gone wrong.`,
  mistakes: [
    `Expecting OmitThisParameter to bind something. It changes the type. The binding is done by bind or by an arrow function.`,
    `Using it on class methods that do not declare this. The type comes back unchanged, and the method still loses its object when detached.`
  ],
  edgeCases: [
    `Each bind creates a new function object. Attach once and keep the result, do not do it in every render or request.`
  ],
  subsections: [
    {
      heading: `5.1 Finding out which functions need an object`,
      level: `advanced`,
      paragraphs: [
        `ThisParameterType returns unknown if nothing was declared. That sounds harmless, but it has a consequence when you collect the results of several functions in a union: unknown absorbs everything else. One arrow function without this in the table, and your carefully computed union is unknown.`,
        `So test for it. If unknown is assignable to the result, no this was declared. Turn this case into never, which disappears in a union, and only the real requirements remain.`
      ],
      analogy: `You ask ten guests about allergies to plan one menu. If one answers "could be anything", the other nine answers no longer help you.`,
      wrongCode: `interface Sail { reefs: number }

const deck = {
  reef(this: Sail): number { return (this.reefs += 1); },
  greet(name: string): string { return \`ahoy \${name}\`; },
};

type Needed = { [Name in keyof typeof deck]: ThisParameterType<(typeof deck)[Name]> }[keyof typeof deck];
declare const target: Needed;
console.log(target.reefs);`,
      compilerError: `index.ts(10,13): error TS18046: 'target' is of type 'unknown'.`,
      code: `interface Sail { reefs: number }

const deck = {
  reef(this: Sail): number { return (this.reefs += 1); },
  greet(name: string): string { return \`ahoy \${name}\`; },
};

type Declared<F> = unknown extends ThisParameterType<F> ? never : ThisParameterType<F>;
type Needed = { [Name in keyof typeof deck]: Declared<(typeof deck)[Name]> }[keyof typeof deck];

const mainsail: Needed = { reefs: 0 };
deck.reef.call(mainsail);
deck.reef.call(mainsail);
console.log(mainsail.reefs, deck.greet("Ingrid"));`,
      compilerResult: `No errors.`,
      output: `2 ahoy Ingrid`,
      note: `The pattern "unknown extends X" is worth remembering. It is true only for unknown and any, and many library types use it for this purpose.`
    },
    {
      heading: `5.2 Overloads and type parameters get lost`,
      level: `advanced`,
      paragraphs: [
        `When a function declares this, OmitThisParameter rebuilds the function type from its parameter list and return type. That process keeps one signature. With overloads it is the last one, and a type parameter turns into unknown or its constraint.`,
        `bind has the same limitation, since its declaration in the library uses the same technique. An arrow function that you write yourself has no such problem. It is a normal call, so overloads and type parameters are resolved at the place where you call it.`
      ],
      analogy: `A summary of a contract is fine until you need clause seven. Then you wish you had kept the original.`,
      wrongCode: `interface Freezer { items: string[] }

function take(this: Freezer, position: number): string;
function take(this: Freezer, name: string): boolean;
function take(this: Freezer, what: number | string): string | boolean {
  return typeof what === "number" ? this.items[what] : this.items.includes(what);
}

const fromFreezer = take.bind({ items: ["peas", "ice"] });
console.log(fromFreezer(0));`,
      compilerError: `index.ts(10,25): error TS2345: Argument of type 'number' is not assignable to parameter of type 'string'.`,
      code: `interface Crate { labels: string[] }

function stickOn<Label extends string>(this: Crate, label: Label): Label {
  this.labels.push(label);
  return label;
}

const crate: Crate = { labels: [] };
const viaBind = stickOn.bind(crate);
const viaArrow = <Label extends string>(label: Label): Label => stickOn.call(crate, label) as Label;

const wide: string = viaBind("fragile");
const exact: "this side up" = viaArrow("this side up");
console.log(wide, "/", exact, "/", crate.labels.length);`,
      compilerResult: `No errors. viaBind returns string, the constraint. viaArrow still returns the literal type.`,
      output: `fragile / this side up / 2`,
      note: `The compiler reports the bound overload at the call, not at bind. If a bound function rejects arguments that used to work, look at the order of its overloads.`
    },
    {
      heading: `5.3 ThisType is a hint, not a transformation`,
      level: `advanced`,
      paragraphs: [
        `ThisType<T> does not fit in with the others. It computes nothing and is an empty interface in the library. If the expected type of an object literal contains it, the compiler uses T as the type of this inside the methods of the literal. noImplicitThis, which is part of strict, has to be on.`,
        `You will meet it in functions that accept an object full of methods and attach them to something else. The methods use this as if they were already in place.`
      ],
      analogy: `In a script for a play it says "You are standing in a kitchen". The actor at the reading is sitting on a folding chair, but he speaks his lines as if the stove were there.`,
      wrongCode: `interface Editor { lines: string[]; readonly limit: number }

function defineCommands<Commands>(commands: Commands & ThisType<Editor>): Commands {
  return commands;
}

defineCommands({
  append(text: string) {
    this.line.push(text);
  },
});`,
      compilerError: `index.ts(9,10): error TS2551: Property 'line' does not exist on type 'Editor'. Did you mean 'lines'?`,
      code: `interface Editor { lines: string[]; readonly limit: number }

function install<Commands extends object>(editor: Editor, commands: Commands & ThisType<Editor>): Editor & Commands {
  return Object.assign(editor, commands);
}

const editor = install({ lines: [], limit: 2 }, {
  append(text: string): boolean {
    if (this.lines.length >= this.limit) return false;
    this.lines.push(text);
    return true;
  },
});

console.log(editor.append("first"), editor.append("second"), editor.append("third"));
console.log(editor.lines);`,
      compilerResult: `No errors.`,
      output: `true true false
[ 'first', 'second' ]`,
      note: `The promise has to be kept by your code. Object.assign really puts the methods on the editor here. If it did not, this.lines would crash and no type would have warned you.`
    }
  ]
};
