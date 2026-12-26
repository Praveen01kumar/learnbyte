import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Where the checker forgets, or remembers too long`,
  level: `advanced`,
  paragraphs: [
    `Narrowing is tied to a place in the control flow. It ends when the variable may have changed: after an assignment, at the end of the branch, and at the border of a function that runs later. Knowing these borders saves you from adding pointless second checks, or worse, exclamation marks.`,
    `A callback is the usual trouble spot. The checker has no idea when it will run. If the outer variable is a let that gets reassigned, its value at that time could be anything the declared type allows. So inside the callback the declared type applies. A const cannot change, so its narrowing survives.`,
    `There is a second, less known side. For property paths such as order.courier the checker is optimistic: it keeps the narrowing even after you call another function that might have changed the object. Forgetting everything at each call would make the feature unbearable, so the designers accepted a hole.`
  ],
  analogy: `You checked that the gate was locked, then went to sleep. In the morning you may still say "it is locked", and mostly you are right. Someone with a key could prove you wrong.`,
  wrongCode: `function remind(names: string[]): void {
  let host: string | undefined = names[0];
  if (host === undefined) {
    host = names.find((name) => name.startsWith("A"));
  }
  if (host !== undefined) {
    names.forEach((name) => console.log(name, "asks", host.toUpperCase()));
  }
}`,
  compilerError: `index.ts(7,55): error TS18048: 'host' is possibly 'undefined'.`,
  code: `function remind(names: string[]): void {
  const host = names.find((name) => name.startsWith("A"));
  if (host === undefined) {
    console.log("nobody hosts");
    return;
  }
  names
    .filter((name) => name !== host)
    .forEach((name) => console.log(name, "asks", host.toUpperCase()));
}

remind(["Bea", "Anouk", "Cem"]);
remind(["Dov"]);`,
  compilerResult: `No errors.`,
  output: `Bea asks ANOUK
Cem asks ANOUK
nobody hosts`,
  note: `Changing let to const, or copying into a const right after the check, fixes nearly every "but I already checked it" complaint.`,
  mistakes: [
    `Adding ! inside a callback because the check above was "obviously" done. If the variable is reassigned later, the promise is false.`,
    `Reading a property again after calling code that may clear it, and trusting the narrowing.`
  ],
  edgeCases: [
    `From 5.4 on, narrowing survives in closures created after the last assignment to the variable (course only, not usable in this site's code). On 5.0 use a const.`
  ],
  subsections: [
    {
      heading: `5.1 A property that changes behind the check`,
      level: `advanced`,
      paragraphs: [
        `Here is the optimistic hole in action. The property is tested, a method sets it back to undefined, and the next line still compiles as if nothing happened. No flag turns this into an error.`,
        `The cure is the same const as before, with one more thought: decide whether you want the old value or the new one. A const gives you the value you tested.`
      ],
      analogy: `You look into the fridge, see milk, and go upstairs. Your brother comes home. Planning pancakes on the basis of the first look is a risk.`,
      wrongCode: `class Delivery {
  courier?: string = "Imke";
  cancel(): void {
    this.courier = undefined;
  }
}

const parcel = new Delivery();
if (parcel.courier !== undefined) {
  parcel.cancel();
  console.log(parcel.courier.length);
}`,
      compilerError: `No compiler error. At runtime:
TypeError: Cannot read properties of undefined (reading 'length')`,
      code: `class Delivery {
  courier?: string = "Imke";
  cancel(): string | undefined {
    const released = this.courier;
    this.courier = undefined;
    return released;
  }
}

const parcel = new Delivery();
const released = parcel.cancel();

console.log(released === undefined ? "nobody assigned" : \`\${released} is free again\`);
console.log(parcel.courier ?? "no courier");`,
      compilerResult: `No errors.`,
      output: `Imke is free again
no courier`,
      note: `Methods that both change state and return what the caller needs remove the temptation to read stale properties.`
    },
    {
      heading: `5.2 Checks that throw and inform the compiler`,
      level: `advanced`,
      paragraphs: [
        `Sometimes absence means the program is broken and there is no sensible fallback. A configuration value is missing, an id that came from your own list is not in the map. Throw, and do it with a message that says what was expected.`,
        `A function returning asserts value is T, or one that simply returns the non-null value, lets you do this in one line. Compare it with the postfix !, which gives the same types and no message at the moment things go wrong.`
      ],
      analogy: `A pilot who finds no fuel reading does not guess a value or shrug. The checklist stops right there and says which instrument is silent.`,
      wrongCode: `const settings = new Map([["port", "8080"]]);

function required(key: string): string | undefined {
  return settings.get(key);
}

const port: string = required("port");`,
      compilerError: `index.ts(7,7): error TS2322: Type 'string | undefined' is not assignable to type 'string'.
  Type 'undefined' is not assignable to type 'string'.`,
      code: `const settings = new Map([["port", "8080"]]);

function required<T>(value: T, label: string): NonNullable<T> {
  if (value === null || value === undefined) {
    throw new Error(\`Missing setting: \${label}\`);
  }
  return value;
}

const port: string = required(settings.get("port"), "port");
console.log("listening on", port);

try {
  required(settings.get("host"), "host");
} catch (error) {
  console.log(error instanceof Error ? error.message : "failed");
}`,
      compilerResult: `No errors.`,
      output: `listening on 8080
Missing setting: host`,
      note: `NonNullable<T> is a built-in type that removes null and undefined from T. Since 4.8 it is defined as T & {}, which is why the plain return value compiles.`
    }
  ]
};
