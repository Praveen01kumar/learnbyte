import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. Text with holes, written as a type`,
  level: `beginner`,
  paragraphs: [
    `The syntax is the template string you know from JavaScript, moved to a place where a type is expected. Between the backticks you write fixed text, and inside a hole you put a type instead of an expression. The result is a type whose values are strings of that shape.`,
    `When every hole holds a literal or a union of literals, the compiler works the whole thing out at once. The alias below is not stored as "a template with something in it". By the time you hover over it, it is a plain union of three strings, and it behaves exactly as if you had typed those three strings yourself.`,
    `That also explains why nothing of it is left in the JavaScript. The template string in the return statement is ordinary code and runs. The template in the type alias is a description, and descriptions are erased.`
  ],
  analogy: `A rubber stamp with a turning wheel prints "SHELF" followed by one of the letters on the wheel. The word never changes and the wheel has only so many positions, so you can list every imprint the stamp can make.`,
  wrongCode: `type Bed = "A" | "B" | "C";
type BedLabel = \`bed-\${Bed}\`;

const herbs: BedLabel = "bed-D";
const beans: BedLabel = "Bed-A";`,
  compilerError: `index.ts(4,7): error TS2820: Type '"bed-D"' is not assignable to type '"bed-A" | "bed-B" | "bed-C"'. Did you mean '"bed-A"'?
index.ts(5,7): error TS2820: Type '"Bed-A"' is not assignable to type '"bed-A" | "bed-B" | "bed-C"'. Did you mean '"bed-A"'?`,
  code: `type Bed = "A" | "B" | "C";
type BedLabel = \`bed-\${Bed}\`;

function labelFor(bed: Bed): BedLabel {
  return \`bed-\${bed}\`;
}

const planted: Record<BedLabel, string> = { "bed-A": "beans", "bed-B": "chard", "bed-C": "dill" };
console.log(labelFor("C"), planted[labelFor("C")]);`,
  compilerResult: `No errors.`,
  output: `bed-C dill`,
  note: `Upper and lower case count, and so do spaces. "Bed-A" and "bed-A" are two different strings to the type system, as they are to JavaScript.`,
  mistakes: [
    `Writing the type with ordinary quotes. "bed-\${Bed}" in double quotes is one literal containing a dollar sign, and the compiler does not warn you, because that is a legal type.`,
    `Putting a value into a hole. The hole wants a type, so for a constant named prefix you need typeof prefix.`
  ],
  edgeCases: [
    `A template whose holes are all literals costs nothing extra after it has been resolved. It is a normal union from then on.`
  ],
  subsections: [
    {
      heading: `1.1 Which types may stand in a hole`,
      level: `beginner`,
      paragraphs: [
        `Six kinds of types are allowed: string, number, bigint, boolean, null and undefined, together with literals and unions of them. Everything else is refused with TS2322, and the message lists what is accepted.`,
        `Each literal is written the way JavaScript would print it. The number 1.50 becomes "1.5" and 0x10 becomes "16". boolean is a union of two literals, so a hole of type boolean gives two strings. The one that puzzles people is never: a hole with no possible text makes the whole template impossible, and the result is never too.`
      ],
      analogy: `A label maker has keys for letters and digits. You can type the name of your cat into it, but you cannot push the cat into it.`,
      wrongCode: `interface Shelf {
  row: number;
}

type ShelfCode = \`shelf-\${Shelf}\`;`,
      compilerError: `index.ts(5,27): error TS2322: Type 'Shelf' is not assignable to type 'string | number | bigint | boolean | null | undefined'.`,
      code: `type Heating = \`heating:\${boolean}\`;
type Aisle = \`aisle \${1 | 2.50}\`;

const switches: Heating[] = ["heating:true", "heating:false"];
const aisles: Aisle[] = ["aisle 1", "aisle 2.5"];

console.log(switches.join(" | "));
console.log(aisles.join(" | "));`,
      compilerResult: `No errors.`,
      output: `heating:true | heating:false
aisle 1 | aisle 2.5`,
      note: `If a computed template suddenly turns into never, look for a filter that removed every member of a union in one of the holes.`
    },
    {
      heading: `1.2 Reading the text of an enum`,
      level: `intermediate`,
      paragraphs: [
        `A string enum is opaque from the outside: the plain text "slow" is not assignable to a member whose value is "slow". Sometimes you want that wall. Sometimes you have a value from a URL and want to talk about its spelling. Put the enum in a hole and you get the union of its values as ordinary string literals.`,
        `With as const objects you do not need the trick, since the values are literals from the start. It is handy when the enum belongs to a library or to code you cannot change now.`
      ],
      analogy: `A coat check gives you a numbered token. The token is not interchangeable with a slip of paper that has the same number on it, but you can always read the number aloud.`,
      wrongCode: `enum Speed {
  Slow = "slow",
  Express = "express",
}

const fromUrl: Speed = "slow";`,
      compilerError: `index.ts(6,7): error TS2322: Type '"slow"' is not assignable to type 'Speed'.`,
      code: `enum Speed {
  Slow = "slow",
  Express = "express",
}

type SpeedText = \`\${Speed}\`;

const surcharge: Record<SpeedText, number> = { slow: 0, express: 6 };

function surchargeFor(speed: SpeedText): string {
  return \`\${speed}: +\${surcharge[speed]}\`;
}

console.log(surchargeFor("express"));
console.log(surchargeFor(Speed.Slow));`,
      compilerResult: `No errors.`,
      output: `express: +6
slow: +0`,
      note: `It works in one direction only. An enum member fits where its text is expected, but the text still does not fit where the enum is expected.`
    }
  ]
};
