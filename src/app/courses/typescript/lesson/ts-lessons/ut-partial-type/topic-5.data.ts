import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. When undefined slips through a Partial`,
  level: `advanced`,
  paragraphs: [
    `An optional property can be absent, or present with the value undefined. JavaScript treats these as two different things: Object.keys lists the second and not the first, and spread copies it. By default TypeScript lets you use both for an optional property.`,
    `Put that together with a merge and you have a hole in the type system. The compiler types the spread result as complete, assuming that a missing property leaves the old value alone. An explicit undefined does not leave it alone. It overwrites.`,
    `The bug tends to arrive from innocent code such as { nickname: input.nickname }, where the input was empty. There is no strange cast in sight, which makes it hard to spot in review.`
  ],
  analogy: `Leaving a line blank on a change-of-address card means "keep what you have". Writing "none" on that line means something else, and the post office will act on it.`,
  wrongCode: `interface Membership {
  plan: string;
  seats: number;
}

function change(current: Membership, patch: Partial<Membership>): Membership {
  return { ...current, ...patch };
}

const form = { plan: "team", seats: undefined };
const next = change({ plan: "solo", seats: 4 }, form);
console.log(next);
console.log(next.seats.toFixed(0));`,
  compilerError: `No compiler error. At runtime:
{ plan: 'team', seats: undefined }
TypeError: Cannot read properties of undefined (reading 'toFixed')`,
  code: `interface Membership {
  plan: string;
  seats: number;
}

function change(current: Membership, patch: Partial<Membership>): Membership {
  return {
    plan: patch.plan ?? current.plan,
    seats: patch.seats ?? current.seats,
  };
}

const form = { plan: "team", seats: undefined };
console.log(change({ plan: "solo", seats: 4 }, form));`,
  compilerResult: `No errors.`,
  output: `{ plan: 'team', seats: 4 }`,
  note: `The field-by-field version is longer and correct. For small types it is often the best answer.`,
  mistakes: [
    `Assuming that a return type of Membership proves the merged value has no undefined in it.`,
    `Testing with "seats" in patch and then using the value. The key can be there while the value is undefined.`
  ],
  edgeCases: [
    `JSON.stringify drops properties whose value is undefined, so a patch sent over HTTP usually loses them on the way. The same patch applied locally keeps them, and the two sides disagree.`
  ],
  subsections: [
    {
      heading: `5.1 exactOptionalPropertyTypes closes the gap`,
      level: `advanced`,
      paragraphs: [
        `The compiler option exactOptionalPropertyTypes, available since 4.4, separates the two cases. An optional property may then be missing, but you may not write undefined into it unless its type says so. The accident from the previous part becomes a compile error at the call.`,
        `It is not part of strict, and switching it on in an old project produces a wave of errors, many of them in calls to libraries. For a new project it is worth having from the start.`
      ],
      analogy: `A strict mail room accepts an empty tray and accepts a letter. It sends back an envelope that contains nothing.`,
      tsconfig: `{
  "compilerOptions": {
    "strict": true,
    "exactOptionalPropertyTypes": true
  }
}`,
      wrongCode: `interface Thermostat {
  room: string;
  celsius: number;
}

function adjust(current: Thermostat, patch: Partial<Thermostat>): Thermostat {
  return { ...current, ...patch };
}

adjust({ room: "attic", celsius: 17 }, { celsius: undefined });`,
      compilerError: `index.ts(10,40): error TS2379: Argument of type '{ celsius: undefined; }' is not assignable to parameter of type 'Partial<Thermostat>' with 'exactOptionalPropertyTypes: true'. Consider adding 'undefined' to the types of the target's properties.
  Types of property 'celsius' are incompatible.
    Type 'undefined' is not assignable to type 'number'.`,
      code: `interface Thermostat {
  room: string;
  celsius: number;
}

function adjust(current: Thermostat, patch: Partial<Thermostat>): Thermostat {
  return { ...current, ...patch };
}

function patchFrom(input: string): Partial<Thermostat> {
  return input === "" ? {} : { celsius: Number(input) };
}

console.log(adjust({ room: "attic", celsius: 17 }, patchFrom("")));
console.log(adjust({ room: "attic", celsius: 17 }, patchFrom("20")));`,
      compilerResult: `No errors.`,
      output: `{ room: 'attic', celsius: 17 }
{ room: 'attic', celsius: 20 }`,
      note: `Reading an optional property still gives you undefined in its type, because the property may be missing. The option restricts writing only.`
    },
    {
      heading: `5.2 Dropping undefined before the merge`,
      level: `advanced`,
      paragraphs: [
        `When you cannot turn the option on, clean the patch instead. A small generic function copies only the keys that hold a value. After it has run, spread behaves the way the types always claimed.`,
        `The loop variable of for...in over a generic object is typed as one of its keys, so the assignment inside needs no assertion.`
      ],
      analogy: `Before posting the change cards, someone at the desk takes out those with nothing written on them. The archive never sees them and nothing gets erased.`,
      wrongCode: `function compact<T extends object>(patch: Partial<T>): Partial<T> {
  const result: Partial<T> = {};
  for (const key of Object.keys(patch)) {
    result[key] = patch[key];
  }
  return result;
}`,
      compilerError: `index.ts(4,5): error TS7053: Element implicitly has an 'any' type because expression of type 'string' can't be used to index type 'Partial<T>'.
  No index signature with a parameter of type 'string' was found on type 'Partial<T>'.
index.ts(4,19): error TS7053: Element implicitly has an 'any' type because expression of type 'string' can't be used to index type 'Partial<T>'.
  No index signature with a parameter of type 'string' was found on type 'Partial<T>'.`,
      code: `function compact<T extends object>(patch: Partial<T>): Partial<T> {
  const result: Partial<T> = {};
  for (const key in patch) {
    if (patch[key] !== undefined) {
      result[key] = patch[key];
    }
  }
  return result;
}

interface Trail {
  name: string;
  km: number;
}

const stored: Trail = { name: "Ridge Loop", km: 11 };
const patch: Partial<Trail> = { name: undefined, km: 12 };
console.log({ ...stored, ...compact(patch) });`,
      compilerResult: `No errors.`,
      output: `{ name: 'Ridge Loop', km: 12 }`,
      note: `Object.keys returns string[] because an object may carry more keys than its type mentions. That is why the wrong version cannot index with it.`
    }
  ]
};
