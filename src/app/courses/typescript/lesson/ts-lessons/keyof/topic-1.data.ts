import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. A union of property names`,
  level: `beginner`,
  paragraphs: [
    `Write keyof in front of an object type and the result is a union with one literal type per property. For an interface with title, pages and year, keyof gives "title" | "pages" | "year". It includes optional and readonly properties, since those are names as well.`,
    `The result is a normal union. You can use it for parameters, for variables, in Exclude or as the first argument of Record. When the interface gains a property the union grows, without any change to the places that use it.`,
    `Error messages sometimes say keyof Book instead of listing the literals. Both mean the same. The compiler shows the name that you wrote.`
  ],
  analogy: `The index at the back of a cookbook lists the recipes, not the food. It is short, it is complete, and it tells you what you can ask for.`,
  wrongCode: `interface Book {
  title: string;
  pages: number;
  year?: number;
}

function columnHeader(column: keyof Book): string {
  return column.toUpperCase();
}

columnHeader("titel");`,
  compilerError: `index.ts(11,14): error TS2345: Argument of type '"titel"' is not assignable to parameter of type 'keyof Book'.`,
  code: `interface Book {
  title: string;
  pages: number;
  year?: number;
}

function columnHeader(column: keyof Book): string {
  return column.toUpperCase();
}

const visible: (keyof Book)[] = ["title", "year"];
console.log(visible.map(columnHeader).join(" | "));`,
  compilerResult: `No errors.`,
  output: `TITLE | YEAR`,
  note: `Parentheses matter in (keyof Book)[]. Without them, keyof Book[] asks for the keys of an array.`,
  mistakes: [
    `Expecting the types of the properties. keyof gives names. For the values you need an indexed access such as Book["title"].`,
    `Writing the union by hand next to the interface. The two drift apart with the first rename.`
  ],
  edgeCases: [
    `keyof does not go into nested objects. For { author: { name: string } } the only key is "author".`
  ],
  subsections: [
    {
      heading: `1.1 keyof works on types, typeof gets you there from a value`,
      level: `beginner`,
      paragraphs: [
        `keyof needs a type on its right. If all you have is an object, put typeof in between: keyof typeof prices reads "the keys of the type of prices". Two small operators, applied from right to left.`,
        `This is the usual way to derive key unions from configuration objects, lookup tables and icon maps. No as const is needed for the keys, because property names are never widened. Only the values are.`
      ],
      analogy: `The operator wants a floor plan. If you only have the house, someone has to draw the plan first.`,
      wrongCode: `const breadPrices = { rye: 4.2, spelt: 5.1 };

function priceOf(bread: keyof breadPrices): number {
  return breadPrices[bread];
}`,
      compilerError: `index.ts(3,31): error TS2749: 'breadPrices' refers to a value, but is being used as a type here. Did you mean 'typeof breadPrices'?
index.ts(4,10): error TS7053: Element implicitly has an 'any' type because expression of type 'string | number | symbol' can't be used to index type '{ rye: number; spelt: number; }'.
  No index signature with a parameter of type 'string' was found on type '{ rye: number; spelt: number; }'.`,
      code: `const breadPrices = { rye: 4.2, spelt: 5.1 };
type Bread = keyof typeof breadPrices;

function priceOf(bread: Bread, loaves = 1): string {
  return (breadPrices[bread] * loaves).toFixed(2);
}

console.log(priceOf("rye"), priceOf("spelt", 3));`,
      compilerResult: `No errors.`,
      output: `4.20 15.30`,
      note: `An annotation like Record<string, number> on breadPrices would destroy the keys, and Bread would be string. Use satisfies (4.9) if you want the values checked and the names kept.`
    },
    {
      heading: `1.2 There is no list at runtime`,
      level: `beginner`,
      paragraphs: [
        `keyof is erased along with all other types. You cannot loop over it, print it or pass it to a function. If the program needs the names, there has to be an array or an object that contains them.`,
        `The clean way is to declare the array once and make sure that it matches the type. An annotation (keyof Settings)[] rejects wrong names, but says nothing about missing ones. A Record with every key does both, and Object.keys turns it into a list.`
      ],
      analogy: `The rule "guests must be on the list" does not produce a list. Someone has to write one, and someone should check it for gaps.`,
      wrongCode: `interface AlarmSettings {
  hour: number;
  minute: number;
  label: string;
}

for (const field of keyof AlarmSettings) {
  console.log(field);
}`,
      compilerError: `index.ts(7,21): error TS2304: Cannot find name 'keyof'.
index.ts(7,27): error TS1005: ')' expected.
index.ts(7,27): error TS2693: 'AlarmSettings' only refers to a type, but is being used as a value here.
index.ts(7,40): error TS1128: Declaration or statement expected.
index.ts(8,15): error TS2304: Cannot find name 'field'.`,
      code: `interface AlarmSettings {
  hour: number;
  minute: number;
  label: string;
}

const fieldLabels: Record<keyof AlarmSettings, string> = {
  hour: "Hour",
  minute: "Minute",
  label: "Name of the alarm",
};

for (const [field, text] of Object.entries(fieldLabels)) {
  console.log(\`\${field.padEnd(7)}\${text}\`);
}`,
      compilerResult: `No errors.`,
      output: `hour   Hour
minute Minute
label  Name of the alarm`,
      note: `Such a Record usually has a real purpose, like the labels here. Then completeness costs you nothing extra.`
    }
  ]
};
