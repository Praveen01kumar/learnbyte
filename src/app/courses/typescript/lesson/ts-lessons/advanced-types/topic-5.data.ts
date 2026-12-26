import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Describe strings with template literal types`,
  level: `advanced`,
  paragraphs: [
    `Plenty of real APIs hide structure in strings: CSS lengths, cache keys, permission names, event names. Template literal types, added in 4.1, describe such strings with the same backtick syntax you know from JavaScript, except that the holes contain types.`,
    `Fill the holes with unions and you get every combination. Fill one with string or number and you get a pattern that literals are checked against. In both cases a runtime string stays an ordinary string, and only the compiler sees the pattern.`,
    `Be aware of the difference between a literal and a string from outside. A constant you typed can be checked against the pattern. A value read from a file has type string, and only a runtime test can promote it.`
  ],
  analogy: `A number plate has a known layout: two letters, a dash, three digits. A guard can refuse "HELLO" without knowing every car in the country.`,
  wrongCode: `type Role = "clerk" | "manager";
type Action = "read" | "refund";
type Permission = \`\${Role}:\${Action}\`;

const granted: Permission[] = ["clerk:read", "manager:delete"];`,
  compilerError: `index.ts(5,46): error TS2322: Type '"manager:delete"' is not assignable to type '"clerk:read" | "clerk:refund" | "manager:read" | "manager:refund"'.`,
  code: `type Role = "clerk" | "manager";
type Action = "read" | "refund";
type Permission = \`\${Role}:\${Action}\`;

const granted = new Set<Permission>(["clerk:read", "manager:read", "manager:refund"]);

function can(role: Role, action: Action): boolean {
  return granted.has(\`\${role}:\${action}\`);
}

console.log(can("clerk", "refund"));
console.log(can("manager", "refund"));`,
  compilerResult: `No errors. The template expression inside has() is contextually typed, so it is checked as a Permission and not as a plain string.`,
  output: `false
true`,
  note: `Permission has four members: two roles times two actions. Multiply before you add a third union, because combinations grow quickly.`,
  mistakes: [
    `Building the string in a let variable first. It is then a plain string and no longer matches the pattern.`,
    `Using a pattern type as input validation. It says nothing about strings that arrive at runtime.`
  ],
  edgeCases: [
    `Large cross products are refused. Combine enough big unions and tsc stops with TS2590, saying the union is too complex to represent.`
  ],
  subsections: [
    {
      heading: `5.1 Patterns for open-ended strings`,
      level: `intermediate`,
      paragraphs: [
        `You do not need a finite list. A hole of type number accepts any numeric text, which makes \${number}px between backticks a decent description of a pixel length. It keeps out forgotten units, the most common mistake with such strings.`,
        `The check is about spelling, not about meaning. A negative width passes the pattern happily, so ranges are still a matter for runtime code.`
      ],
      analogy: `A form with a box marked "kg" does not know whether your suitcase is really 20 kilos, but it does stop you from writing "heavy".`,
      wrongCode: `type Length = \`\${number}px\` | \`\${number}rem\`;

const sidebar: Length = "24";`,
      compilerError: `index.ts(3,7): error TS2322: Type '"24"' is not assignable to type 'Length'.`,
      code: `type Length = \`\${number}px\` | \`\${number}rem\`;

function toPixels(length: Length, rootSize = 16): number {
  const amount = Number.parseFloat(length);
  return length.endsWith("rem") ? amount * rootSize : amount;
}

console.log(toPixels("240px"));
console.log(toPixels("1.5rem"));`,
      compilerResult: `No errors.`,
      output: `240
24`,
      note: `Pattern types make good parameter types for small helper functions, where most callers pass a literal and get the check for free.`
    },
    {
      heading: `5.2 Take a string type apart`,
      level: `advanced`,
      paragraphs: [
        `Combine a template with infer and the direction reverses: instead of gluing strings together you cut them. The compiler matches the pattern from left to right, and a hole followed by a fixed separator takes the shortest piece that works.`,
        `One use is a compound key where each part has a meaning. The type knows that the part before the dash is the warehouse, so a wrong combination is caught before the lookup.`
      ],
      analogy: `On a boarding pass "14C" is one label to the printer. To you it is row fourteen, seat C, because you know where to cut.`,
      wrongCode: `type Warehouse<Code> = Code extends \`\${infer Place}-\${string}\` ? Place : never;

const place: Warehouse<"OSLO-0417"> = "0417";`,
      compilerError: `index.ts(3,7): error TS2322: Type '"0417"' is not assignable to type '"OSLO"'.`,
      code: `type Warehouse<Code> = Code extends \`\${infer Place}-\${string}\` ? Place : never;

function warehouseOf<Code extends \`\${string}-\${string}\`>(code: Code): Warehouse<Code> {
  return code.slice(0, code.indexOf("-")) as Warehouse<Code>;
}

const place: "OSLO" = warehouseOf("OSLO-0417");
console.log(place);
console.log(warehouseOf("LYON-0033-B"));`,
      compilerResult: `No errors.`,
      output: `OSLO
LYON`,
      note: `The assertion is unavoidable: the compiler cannot see that slicing at the first dash matches the pattern. Test functions like this one, since nobody checks them for you.`
    }
  ]
};
