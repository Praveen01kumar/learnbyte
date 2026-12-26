import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Take functions apart`,
  level: `intermediate`,
  paragraphs: [
    `Function types have no keys for their parameters and results, therefore infer is the only way in. The standard library contains the finished parts, ReturnType, Parameters, ConstructorParameters and InstanceType, and each is a single conditional type with a hole.`,
    `You write your own version when the hole sits elsewhere: only the first parameter, the payload of a callback, the state that a reducer handles. The rest of the pattern must be generous enough to accept all functions you have in mind.`,
    `never[] or unknown[] for the other parameters? Parameters are compared in the opposite direction, so a pattern with unknown parameters rejects ordinary functions under strict settings. never accepts all of them. The library uses any there, for the same reason.`
  ],
  analogy: `To find out what a coin sorter returns you do not have to feed it. The drawing on the lid shows a slot on top and five trays below.`,
  wrongCode: `type ResultOf<F> = F extends (...args: unknown[]) => infer Result ? Result : "not a function";

const postage = (grams: number): number => (grams > 100 ? 3 : 2);
const cost: ResultOf<typeof postage> = postage(80);`,
  compilerError: `index.ts(4,7): error TS2322: Type 'number' is not assignable to type '"not a function"'.`,
  code: `type ResultOf<F> = F extends (...args: never[]) => infer Result ? Result : "not a function";
type FirstInput<F> = F extends (first: infer First, ...rest: never[]) => unknown ? First : never;

const postage = (grams: number, express: boolean): number => (grams > 100 ? 3 : 2) * (express ? 2 : 1);

const weights: FirstInput<typeof postage>[] = [80, 250];
const costs: ResultOf<typeof postage>[] = weights.map((grams) => postage(grams, true));
console.log(costs);`,
  compilerResult: `No errors.`,
  output: `[ 4, 6 ]`,
  note: `The wrong version is a classic: the pattern looks as if it accepted anything, and it takes the false branch for each function that has typed parameters.`,
  mistakes: [
    `Rewriting ReturnType and Parameters for no reason. Everyone knows the library versions.`,
    `Checking a helper only with functions without parameters. They fit almost any pattern.`
  ],
  edgeCases: [
    `A missing parameter matches as well: for a function without parameters FirstInput gives unknown, since there was no candidate for the hole.`
  ],
  subsections: [
    {
      heading: `2.1 Look inside callbacks`,
      level: `advanced`,
      paragraphs: [
        `Many APIs give you the interesting type as the parameter of a callback: subscribe(listener), onMessage(handler). A pattern may be nested, so you can describe a function that takes a function and place the hole in the inner parameter list.`,
        `Read such patterns from the hole outward: Message is the parameter of the listener, the listener is the parameter of subscribe.`
      ],
      analogy: `You learn what the newspaper contains by looking at the letterbox slot of the subscriber: whatever the carrier pushes through there.`,
      wrongCode: `type MessageOf<Source> = Source extends { subscribe(listener: (message: infer Message) => void): unknown }
  ? Message
  : never;

interface BuoySignal {
  subscribe(listener: (message: { buoy: string; waveCm: number }) => void): () => void;
}

const example: MessageOf<BuoySignal> = { buoy: "K7" };`,
      compilerError: `index.ts(9,7): error TS2741: Property 'waveCm' is missing in type '{ buoy: string; }' but required in type '{ buoy: string; waveCm: number; }'.`,
      code: `type MessageOf<Source> = Source extends { subscribe(listener: (message: infer Message) => void): unknown }
  ? Message
  : never;

class BuoySignal {
  private listeners: ((message: { buoy: string; waveCm: number }) => void)[] = [];
  subscribe(listener: (message: { buoy: string; waveCm: number }) => void): void {
    this.listeners.push(listener);
  }
  emit(buoy: string, waveCm: number): void {
    this.listeners.forEach((listener) => listener({ buoy, waveCm }));
  }
}

const received: MessageOf<BuoySignal>[] = [];
const signal = new BuoySignal();
signal.subscribe((message) => received.push(message));
signal.emit("K7", 140);
signal.emit("K9", 95);
console.log(received.map((message) => \`\${message.buoy} \${message.waveCm / 100} m\`));`,
      compilerResult: `No errors.`,
      output: `[ 'K7 1.4 m', 'K9 0.95 m' ]`,
      note: `If the package exports a type for the message, import it. The pattern is the way out when it does not.`
    },
    {
      heading: `2.2 What infer sees in overloaded functions`,
      level: `advanced`,
      paragraphs: [
        `For an overloaded function the compiler matches the pattern against the last signature only. The others are ignored without notice, so put the most general signature last if you expect others to use ReturnType on it.`,
        `A generic function loses its type parameter: every T is replaced by its constraint, unknown in the simplest case. The relation between input and output cannot be captured with infer.`
      ],
      analogy: `A sign with three opening times, photographed from the side: only the bottom line is legible. It looks like a complete answer.`,
      wrongCode: `declare function lookUp(id: number): { shelf: string };
declare function lookUp(title: string): { shelf: string }[];

type Found = ReturnType<typeof lookUp>;

const single: Found = { shelf: "B4" };`,
      compilerError: `index.ts(6,25): error TS2322: Type '{ shelf: string; }' is not assignable to type '{ shelf: string; }[]'.
  Object literal may only specify known properties, and 'shelf' does not exist in type '{ shelf: string; }[]'.`,
      code: `interface Lookup {
  (id: number): { shelf: string };
  (title: string): { shelf: string }[];
}

type LastResult = Lookup extends (...args: never[]) => infer Result ? Result : never;
type BothResults = Lookup extends { (...args: never[]): infer First; (...args: never[]): infer Second }
  ? First | Second
  : never;

const list: LastResult = [{ shelf: "B4" }, { shelf: "C1" }];
const either: BothResults[] = [{ shelf: "A2" }, list];
console.log(list.length, either.length);`,
      compilerResult: `No errors.`,
      output: `2 2`,
      note: `A pattern with two call signatures reads both overloads. It works for a known number of overloads and is worth it only for foreign code.`
    }
  ]
};
