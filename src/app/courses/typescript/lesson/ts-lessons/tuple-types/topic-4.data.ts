import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Unions of tuples as data`,
  level: `intermediate`,
  paragraphs: [
    `A single tuple describes one format. Several of them in a union describe alternatives, and the compiler can tell them apart by whatever literal type differs, usually a tag in the first position.`,
    `It works like a discriminated union of objects, only more compact. Compare the tag and the type of the other positions follows. That suits small results which are destructured at once, such as a success flag with a value or an error text.`,
    `Prefer objects as soon as the data is stored, sent somewhere or grows a third field.`
  ],
  analogy: `A letter from the exam office begins with "passed" or "not passed". You know from the first word whether a certificate or a new date comes next.`,
  wrongCode: `type Reading = [ok: true, celsius: number] | [ok: false, problem: string];

function show(reading: Reading): string {
  return reading[1].toFixed(1);
}`,
  compilerError: `index.ts(4,21): error TS2339: Property 'toFixed' does not exist on type 'string | number'.
  Property 'toFixed' does not exist on type 'string'.`,
  code: `type Reading = [ok: true, celsius: number] | [ok: false, problem: string];

function readSensor(raw: string): Reading {
  const value = Number(raw);
  return raw === "" || Number.isNaN(value) ? [false, \`unreadable "\${raw}"\`] : [true, value];
}

for (const raw of ["21.46", "err"]) {
  const [ok, detail] = readSensor(raw);
  console.log(ok ? \`\${detail.toFixed(1)} degrees\` : detail);
}`,
  compilerResult: `No errors.`,
  output: `21.5 degrees
unreadable "err"`,
  note: `Destructure with const. The link between ok and detail is lost as soon as one of the variables can be reassigned.`,
  mistakes: [
    `Testing detail for its type and ignoring the tag. It works until two variants carry the same type.`,
    `Using plain boolean for the tag. [boolean, number | string] is one tuple with a union in it, and nothing narrows.`
  ],
  edgeCases: [
    `Without the return type the two literals would be inferred as arrays, and the tag would be gone.`
  ],
  subsections: [
    {
      heading: `4.1 Tell variants apart by length`,
      level: `intermediate`,
      paragraphs: [
        `Tuples of different lengths can form a union, and length works as the discriminant because it is a literal type for each member. After if (reading.length === 2) only the pair remains.`,
        `It is a neat way to handle compact formats. If the variants have the same length, use a tag in the first position instead.`
      ],
      analogy: `Two keys on the ring mean the bicycle, three mean the car. You feel it in your pocket.`,
      wrongCode: `type Clock = [hours: number, minutes: number] | [hours: number, minutes: number, seconds: number];

function secondsOf(clock: Clock): number {
  return clock[2];
}`,
      compilerError: `index.ts(4,3): error TS2322: Type 'number | undefined' is not assignable to type 'number'.
  Type 'undefined' is not assignable to type 'number'.`,
      code: `type Clock = [hours: number, minutes: number] | [hours: number, minutes: number, seconds: number];

function toSeconds(clock: Clock): number {
  const base = clock[0] * 3600 + clock[1] * 60;
  if (clock.length === 2) {
    return base;
  }
  return base + clock[2];
}

console.log(toSeconds([1, 30]));
console.log(toSeconds([0, 2, 15]));`,
      compilerResult: `No errors.`,
      output: `5400
135`,
      note: `A comparison like clock.length > 2 is not used for narrowing in TypeScript 5.0. Compare with an exact number.`
    },
    {
      heading: `4.2 Check a tuple that comes from outside`,
      level: `intermediate`,
      paragraphs: [
        `JSON has only arrays. If a service sends [59.91, 10.75], the parsed value has to be checked before you may call it a pair: is it an array, does it have the right length, does each position have the right type.`,
        `Write that as a type predicate next to the tuple type, and use it at the border of your program.`
      ],
      analogy: `Before you sign for a crate of twelve bottles, you count them. The sticker says twelve either way.`,
      wrongCode: `type LatLon = readonly [lat: number, lon: number];

const oslo = JSON.parse("[59.91]") as LatLon;
console.log(oslo[1].toFixed(2));`,
      compilerError: `No compiler error. At runtime:
TypeError: Cannot read properties of undefined (reading 'toFixed')`,
      code: `type LatLon = readonly [lat: number, lon: number];

function isLatLon(value: unknown): value is LatLon {
  return (
    Array.isArray(value) &&
    value.length === 2 &&
    value.every((part) => typeof part === "number")
  );
}

for (const text of ["[59.91,10.75]", "[59.91]", '["59.91","10.75"]']) {
  const parsed: unknown = JSON.parse(text);
  console.log(isLatLon(parsed) ? \`lon \${parsed[1].toFixed(2)}\` : \`rejected \${text}\`);
}`,
      compilerResult: `No errors.`,
      output: `lon 10.75
rejected [59.91]
rejected ["59.91","10.75"]`,
      note: `every is enough when all positions have the same type. For mixed tuples, check each index by itself.`
    }
  ]
};
