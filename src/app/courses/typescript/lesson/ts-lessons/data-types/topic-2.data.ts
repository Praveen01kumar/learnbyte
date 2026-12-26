import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Types for collections and structures`,
  level: `beginner`,
  paragraphs: [
    `As soon as a value has parts, you choose a structure. Four of them cover nearly everything: an object with named properties, an array of similar items, a tuple with fixed positions, and a dictionary whose keys are data.`,
    `Ask two questions. Do I know the parts by name while writing the code? Then it is an object type. Is the number of items open? Then it is an array. A tuple sits in between and suits small, fixed groups where the order is obvious, such as a pair of coordinates. A dictionary is for keys you only learn at runtime, like usernames or product codes.`,
    `The compiler treats them very differently. Property names of an object are checked for spelling. Array positions are not checked for existence, unless you ask for it with noUncheckedIndexedAccess.`
  ],
  analogy: `A form has labelled fields. A queue has people, one after another. A chess square is always a letter and a number. A cloakroom has whatever tickets were handed out tonight.`,
  wrongCode: `interface Horse {
  name: string;
  heightCm: number;
}

const stable: Horse[] = [
  { name: "Juniper", heightCm: 162 },
  { name: "Basalt", height: 170 },
];`,
  compilerError: `index.ts(8,21): error TS2322: Type '{ name: string; height: number; }' is not assignable to type 'Horse'.
  Object literal may only specify known properties, but 'height' does not exist in type 'Horse'. Did you mean to write 'heightCm'?`,
  code: `interface Horse {
  name: string;
  heightCm: number;
}

const stable: Horse[] = [
  { name: "Juniper", heightCm: 162 },
  { name: "Basalt", heightCm: 170 },
];
const stall: [row: string, box: number] = ["C", 4];
const feedKg: Record<string, number> = { Juniper: 6, Basalt: 7.5 };

for (const horse of stable) {
  console.log(\`\${horse.name}: \${horse.heightCm} cm, \${feedKg[horse.name]} kg\`);
}
console.log("empty stall:", stall.join("-"));`,
  compilerResult: `No errors.`,
  output: `Juniper: 162 cm, 6 kg
Basalt: 170 cm, 7.5 kg
empty stall: C-4`,
  note: `If you catch yourself writing data[0] and data[1] with a comment that explains what they are, you wanted an object with names.`,
  mistakes: [
    `Using an array where positions have meanings, such as [name, age, city]. Swap two strings and nothing complains.`,
    `Using an object as a dictionary with an index signature and then assuming every key exists. The type says number, the value may be undefined.`
  ],
  edgeCases: [
    `Reading many random keys from a huge array with find gets slow, since each lookup walks the list. Build a Map once and look up by key.`
  ],
  subsections: [
    {
      heading: `2.1 Array or tuple`,
      level: `beginner`,
      paragraphs: [
        `An array type says "any number of these". A tuple type says "exactly these, in this order". The compiler infers an array from a literal, never a tuple, so you have to write the tuple type yourself or add as const.`,
        `Reach for a tuple when a function returns two closely related values, or for entries like [key, value]. With three or more positions, names start to pay off and an object reads better.`
      ],
      analogy: `A pack of eggs may hold six or twelve, all of them eggs. A pair of shoes is one left and one right, and a pair with two left shoes goes back to the shop.`,
      wrongCode: `function minAndMax(depths: number[]): [number, number] {
  const sorted = [...depths].sort((a, b) => a - b);
  return sorted;
}`,
      compilerError: `index.ts(3,3): error TS2322: Type 'number[]' is not assignable to type '[number, number]'.
  Target requires 2 element(s) but source may have fewer.`,
      code: `function minAndMax(depths: number[]): [min: number, max: number] {
  return [Math.min(...depths), Math.max(...depths)];
}

const [shallowest, deepest] = minAndMax([12, 40, 7, 23]);
console.log(\`between \${shallowest} m and \${deepest} m\`);`,
      compilerResult: `No errors.`,
      output: `between 7 m and 40 m`,
      note: `The labels min and max change nothing about the checks. They show up in editor hints, which is where the next person will look.`
    },
    {
      heading: `2.2 Object, Record or Map`,
      level: `intermediate`,
      paragraphs: [
        `All three connect a key with a value. An object type with named properties is right for a fixed set of keys. Record<"mon" | "tue", number> is the same thing written shorter, and the compiler insists that no key is missing. For open-ended keys, prefer a Map.`,
        `A Map has an honest signature: get returns the value or undefined, so you are reminded of the missing case. It accepts keys of any type, knows its size, and has no inherited names to stumble over. Its weakness is JSON, where it turns into an empty object unless you convert it.`
      ],
      analogy: `A keyboard has a fixed place for each letter. A coat rack takes whoever comes in. You would not solder a new hook to the wall for each guest.`,
      wrongCode: `const visitsPerDog = new Map<string, number>();
visitsPerDog.set("Pixel", 3);

const total: number = visitsPerDog.get("Pixel") + 1;`,
      compilerError: `index.ts(4,23): error TS2532: Object is possibly 'undefined'.`,
      code: `type Weekday = "mon" | "tue" | "wed";
const openFrom: Record<Weekday, number> = { mon: 8, tue: 8, wed: 13 };

const visits = new Map<string, number>();
for (const patient of ["Pixel", "Mochi", "Pixel"]) {
  visits.set(patient, (visits.get(patient) ?? 0) + 1);
}

console.log("Wednesday from", openFrom.wed);
console.log([...visits].map(([pet, count]) => \`\${pet}:\${count}\`).join(" "));
console.log(JSON.stringify(visits), JSON.stringify(Object.fromEntries(visits)));`,
      compilerResult: `No errors.`,
      output: `Wednesday from 13
Pixel:2 Mochi:1
{} {"Pixel":2,"Mochi":1}`,
      note: `The empty braces in the last line are the JSON trap in action. No error, no warning, just lost data.`
    }
  ]
};
