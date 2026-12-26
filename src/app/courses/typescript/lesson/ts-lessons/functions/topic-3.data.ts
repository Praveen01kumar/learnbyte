import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Functions are values, and values have types`,
  level: `beginner`,
  paragraphs: [
    `In JavaScript a function can sit in a variable, in an array or in an object, exactly like a number. So it needs a type that describes it. That type is written like a small arrow: parameters in parentheses, then => and the result. (minutes: number) => string describes any function that takes a number and returns a string.`,
    `Don't confuse the two arrows. In a type, => separates parameters from the result type. In code, it separates parameters from the body. After a colon you are reading a type, after an equals sign you are reading code.`,
    `Compatibility follows the shape. The name of the function does not matter, nor do the names of its parameters. What counts is whether somebody who relies on the type could be surprised by the function.`
  ],
  analogy: `A plug fits a socket because of its pins. Nobody at the power station asks whether there is a kettle or a lamp at the other end.`,
  wrongCode: `type Formatter = (minutes: number) => string;

const asHours: Formatter = (minutes) => minutes / 60;`,
  compilerError: `index.ts(3,41): error TS2322: Type 'number' is not assignable to type 'string'.`,
  code: `type Formatter = (minutes: number) => string;

const asClock: Formatter = (minutes) =>
  \`\${Math.floor(minutes / 60)}:\${String(minutes % 60).padStart(2, "0")}\`;
const asText: Formatter = (total) => \`\${total} minutes\`;

let format: Formatter = asClock;
console.log(format(135));
format = asText;
console.log(format(135));`,
  compilerResult: `No errors.`,
  output: `2:15
135 minutes`,
  note: `asText calls its parameter total while the type says minutes. Parameter names in a function type are documentation only.`,
  mistakes: [
    `Writing the type Function. It accepts anything callable and returns any, so the checks stop there.`,
    `Calling a function where you meant to pass it. onSave(store()) runs store now and hands over its result, onSave(store) hands over the function.`
  ],
  edgeCases: [
    `A union with an arrow type needs parentheses: (() => void) | undefined. Without them the undefined belongs to the result.`
  ],
  subsections: [
    {
      heading: `3.1 Naming a function type`,
      level: `beginner`,
      paragraphs: [
        `A type alias for a signature makes sense as soon as it appears twice, or when it plays a role you can name: a pricing rule, a validator, a comparison. The alias also gives you short error messages, since the compiler can mention PriceRule and spare you the entire signature.`,
        `With the alias in place, the parameters of your functions need no annotations. They come from the type. That works only while the function fits. Declare one parameter too many, as in the wrong version, and the compiler gives up on the match, so it also reports each parameter as an implicit any. Fix the TS2322 at the top and the others disappear with it.`
      ],
      analogy: `"The person who opens the building, switches on the lights and checks the alarm" is a caretaker. Once the role has a name, the rota becomes shorter.`,
      wrongCode: `type PriceRule = (cents: number, quantity: number) => number;

const summerSale: PriceRule = (cents, quantity, coupon) => cents * quantity - 200;`,
      compilerError: `index.ts(3,7): error TS2322: Type '(cents: any, quantity: any, coupon: any) => number' is not assignable to type 'PriceRule'.
index.ts(3,32): error TS7006: Parameter 'cents' implicitly has an 'any' type.
index.ts(3,39): error TS7006: Parameter 'quantity' implicitly has an 'any' type.
index.ts(3,49): error TS7006: Parameter 'coupon' implicitly has an 'any' type.`,
      code: `type PriceRule = (cents: number, quantity: number) => number;

const fullPrice: PriceRule = (cents, quantity) => cents * quantity;
const thirdFree: PriceRule = (cents, quantity) =>
  cents * (quantity - Math.floor(quantity / 3));

function lineTotal(rule: PriceRule, cents: number, quantity: number): string {
  return (rule(cents, quantity) / 100).toFixed(2);
}

console.log(lineTotal(fullPrice, 450, 7));
console.log(lineTotal(thirdFree, 450, 7));`,
      compilerResult: `No errors.`,
      output: `31.50
22.50`,
      note: `Name the type for its job, not its shape. PriceRule tells more than NumberNumberToNumber ever will.`
    },
    {
      heading: `3.2 A table of functions`,
      level: `intermediate`,
      paragraphs: [
        `Once functions are values, a long switch can turn into a lookup table. The keys are a union, the values share one function type, and Record insists that no key is forgotten. Adding a new case means adding a line to the table, and the compiler tells you when you have not.`,
        `This pattern shows up everywhere: command handlers, reducers, renderers per file type.`
      ],
      analogy: `A telephone switchboard needs no long conversation about who might be meant. Extension 14 is accounting, and an extension without a phone would be noticed at installation.`,
      wrongCode: `type Unit = "km" | "mi" | "nmi";
type FromMetres = (metres: number) => number;

const convert: Record<Unit, FromMetres> = {
  km: (metres) => metres / 1000,
  mi: (metres) => metres / 1609.344,
};`,
      compilerError: `index.ts(4,7): error TS2741: Property 'nmi' is missing in type '{ km: (metres: number) => number; mi: (metres: number) => number; }' but required in type 'Record<Unit, FromMetres>'.`,
      code: `type Unit = "km" | "mi" | "nmi";
type FromMetres = (metres: number) => number;

const convert: Record<Unit, FromMetres> = {
  km: (metres) => metres / 1000,
  mi: (metres) => metres / 1609.344,
  nmi: (metres) => metres / 1852,
};

function show(metres: number, unit: Unit): string {
  return \`\${convert[unit](metres).toFixed(2)} \${unit}\`;
}

console.log(show(10_000, "km"), "|", show(10_000, "mi"), "|", show(10_000, "nmi"));`,
      compilerResult: `No errors.`,
      output: `10.00 km | 6.21 mi | 5.40 nmi`,
      note: `If the key comes from outside, such as a command typed by a user, check it before the lookup. The type of the table says nothing about unchecked text.`
    }
  ]
};
