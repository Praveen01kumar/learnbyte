import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. unknown and any side by side in a signature`,
  level: `intermediate`,
  paragraphs: [
    `Both types accept each argument. What differs is what happens afterwards. any switches off checking for the parameter and for everything calculated from it. Read a property and you get any, call it and you get any, return it and the caller has any too.`,
    `unknown stops the spread at the first use. It can be assigned only to unknown and any. For a value that arrives untested, this is precisely the behaviour you want: the compiler points at each place where you assumed something.`,
    `So what you choose in one signature decides how much the compiler knows in functions that have never heard of yours.`
  ],
  analogy: `One drop of red paint in white paint cannot be taken out again, and all walls turn pink. A sealed tin of red paint can stand next to the white for years.`,
  wrongCode: `function readVolume(settings: any): number {
  return settings.audio.volume;
}

const volume = readVolume({ audio: { volume: "11" } });
console.log(volume + 1);`,
  compilerError: `No compiler error. At runtime:
111`,
  code: `function readVolume(settings: unknown): number {
  if (
    typeof settings === "object" && settings !== null && "audio" in settings &&
    typeof settings.audio === "object" && settings.audio !== null &&
    "volume" in settings.audio && typeof settings.audio.volume === "number"
  ) {
    return settings.audio.volume;
  }
  return 5;
}

console.log(readVolume({ audio: { volume: 7 } }) + 1);
console.log(readVolume({ audio: { volume: "11" } }) + 1);`,
  compilerResult: `No errors.`,
  output: `8
6`,
  note: `The return type number in the wrong version looks trustworthy and is not. any can be returned as anything.`,
  mistakes: [
    `Accepting any because "the function checks it anyway". If the check has a gap, only unknown will tell you.`,
    `Replacing any by unknown throughout a project on one day. Begin with return types and catch blocks, where the effect is greatest.`
  ],
  edgeCases: [
    `Array.isArray applied to unknown gives any[] in the TypeScript library. The elements are then unchecked, so annotate them: const list: unknown[] = value.`
  ],
  subsections: [
    {
      heading: `2.1 Callbacks with unknown parameters`,
      level: `intermediate`,
      paragraphs: [
        `A parameter type is a demand on the caller, and with callbacks the roles are swapped. If your function takes a listener of type (payload: unknown) => void, you announce: I may pass you anything. A listener that only works with strings is not suitable for that, and strictFunctionTypes rejects it.`,
        `People often read this error the wrong way round, since unknown "accepts everything". It does, as an argument. A function that insists on a string does not accept everything.`
      ],
      analogy: `A temp agency looks for people who can do any job. A pastry chef is excellent at what she does, and still does not match the advert.`,
      wrongCode: `type Listener = (payload: unknown) => void;

function subscribe(listener: Listener): void {
  listener(Math.PI);
}

subscribe((payload: string) => console.log(payload.length));`,
      compilerError: `index.ts(7,11): error TS2345: Argument of type '(payload: string) => void' is not assignable to parameter of type 'Listener'.
  Types of parameters 'payload' and 'payload' are incompatible.
    Type 'unknown' is not assignable to type 'string'.`,
      code: `type Listener<T> = (payload: T) => void;

class Topic<T> {
  private readonly listeners: Listener<T>[] = [];
  subscribe(listener: Listener<T>): void {
    this.listeners.push(listener);
  }
  publish(payload: T): void {
    this.listeners.forEach((listener) => listener(payload));
  }
}

const arrivals = new Topic<string>();
arrivals.subscribe((flight) => console.log("landed:", flight.toUpperCase()));
arrivals.subscribe((anything: unknown) => console.log("log:", typeof anything));
arrivals.publish("lh 404");`,
      compilerResult: `No errors. The second listener accepts unknown and may therefore be used wherever a string listener is wanted.`,
      output: `landed: LH 404
log: string`,
      note: `If you know what will be passed, use a type parameter. unknown is for payloads whose type really is not known where the call is made.`
    },
    {
      heading: `2.2 Constraints for functions of every kind`,
      level: `advanced`,
      paragraphs: [
        `You want to write a wrapper that accepts any function. The obvious constraint (...args: unknown[]) => unknown is too strict: a function with a string parameter does not satisfy it, for the reason you have just seen.`,
        `Two forms work. (...args: any[]) => unknown is one of the few places where any is accepted practice, since it is only a constraint and the actual types are inferred. Or you use two type parameters, one for the argument list and one for the result. The second form needs no any at all.`
      ],
      analogy: `A frame maker who says "I frame everything" must not demand that each picture fits every frame. He measures the picture and builds the frame to match.`,
      wrongCode: `function callTwice<F extends (...args: unknown[]) => unknown>(action: F): F {
  return action;
}

const shout = (word: string): string => word.toUpperCase();
callTwice(shout);`,
      compilerError: `index.ts(6,11): error TS2345: Argument of type '(word: string) => string' is not assignable to parameter of type '(...args: unknown[]) => unknown'.
  Types of parameters 'word' and 'args' are incompatible.
    Type 'unknown' is not assignable to type 'string'.`,
      code: `function counted<Args extends unknown[], Result>(action: (...args: Args) => Result) {
  let calls = 0;
  const wrapped = (...args: Args): Result => {
    calls += 1;
    return action(...args);
  };
  return { wrapped, count: (): number => calls };
}

const { wrapped: seatPrice, count } = counted((row: number, isChild: boolean) =>
  isChild ? 6 : 18 - row,
);

console.log(seatPrice(3, false), seatPrice(3, true));
console.log("called", count(), "times");`,
      compilerResult: `No errors.`,
      output: `15 6
called 2 times`,
      note: `Args extends unknown[] is fine, because it describes a list and not a parameter position. The inferred tuple [row: number, isChild: boolean] keeps the original parameter names too.`
    }
  ]
};
