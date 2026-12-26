import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. Ask a type for one of its properties`,
  level: `beginner`,
  paragraphs: [
    `Put a type in front of the brackets and a key type inside them: Flight["delayMinutes"]. The compiler looks up the property and gives you its type. If the property is later changed from number to a string union, each place that used the lookup follows.`,
    `There is no dot notation for this. Flight.delayMinutes in a type position means "a namespace called Flight", and the error message for it even suggests the bracket form.`,
    `The key must exist. A misspelled name is reported at the lookup itself, not where the resulting type is used, which makes these lookups safer than copies.`
  ],
  analogy: `Instead of writing a phone number on ten sticky notes, you write "see the card on the fridge". When the number changes you update the card.`,
  wrongCode: `interface Flight {
  code: string;
  delayMinutes: number;
}

function announce(code: Flight["code"], delay: Flight["delay"]): string {
  return \`\${code} is \${delay} minutes late\`;
}`,
  compilerError: `index.ts(6,55): error TS2339: Property 'delay' does not exist on type 'Flight'.`,
  code: `interface Flight {
  code: string;
  delayMinutes: number;
}

function announce(code: Flight["code"], delay: Flight["delayMinutes"]): string {
  return delay === 0 ? \`\${code} is on time\` : \`\${code} is \${delay} minutes late\`;
}

const flight: Flight = { code: "SK 1475", delayMinutes: 25 };
console.log(announce(flight.code, flight.delayMinutes));
console.log(announce("AY 0831", 0));`,
  compilerResult: `No errors.`,
  output: `SK 1475 is 25 minutes late
AY 0831 is on time`,
  note: `Use a lookup when the value is conceptually that property. A function that formats any number should just say number.`,
  mistakes: [
    `Writing Flight.code in a type. Property lookups on types always use brackets and a quoted name.`,
    `Looking up a plain string through three interfaces to avoid writing string. The reader has to follow a trail and finds nothing at the end.`
  ],
  edgeCases: [
    `The lookup of an optional property includes undefined, because that is what reading it can give you.`
  ],
  subsections: [
    {
      heading: `1.1 Several keys at once`,
      level: `beginner`,
      paragraphs: [
        `The key inside the brackets may be a union, and the result is then a union of the property types. Passenger["seat" | "row"] asks for both and says "one of these".`,
        `Duplicates collapse. If two of the properties are strings, string appears once. With keyof Passenger as the key you get the types of all properties, which is a common way to describe "any value in this object".`
      ],
      analogy: `Ask the cloakroom "what could be on hooks 4 and 7?" The answer is "a coat or an umbrella", not two things at once.`,
      wrongCode: `interface Passenger {
  name: string;
  row: number;
  hasInfant: boolean;
}

type PrintedCell = Passenger["name" | "row"];

const cells: PrintedCell[] = ["Oduya", 14, true];`,
      compilerError: `index.ts(9,44): error TS2322: Type 'boolean' is not assignable to type 'PrintedCell'.`,
      code: `interface Passenger {
  name: string;
  row: number;
  hasInfant: boolean;
}

type PrintedCell = Passenger["name" | "row"];

function printLine(cells: PrintedCell[]): string {
  return cells.map((cell) => (typeof cell === "number" ? \`row \${cell}\` : cell)).join(" | ");
}

const passenger: Passenger = { name: "Oduya", row: 14, hasInfant: false };
console.log(printLine([passenger.name, passenger.row]));`,
      compilerResult: `No errors.`,
      output: `Oduya | row 14`,
      note: `A union of property types loses the link to the key. If you need to know which value belongs to which key, you want a type parameter, as shown further down.`
    },
    {
      heading: `1.2 The key is a type, not a variable`,
      level: `beginner`,
      paragraphs: [
        `Between the brackets stands a type. "price" there is the literal type "price", which happens to look like a string value. A variable name does not work, not even a const, since the compiler looks for a type of that name and finds a value.`,
        `If the key does live in a constant, typeof turns it into a type. This needs the literal type to be intact, so const is fine and let is not, because the variable would be a plain string.`
      ],
      analogy: `The instruction "take drawer B" is understood by everyone. "Take the drawer I am thinking of" requires someone to first ask you what you are thinking of.`,
      wrongCode: `interface MenuItem {
  dish: string;
  price: number;
}

const column = "price";
type ColumnValue = MenuItem[column];`,
      compilerError: `index.ts(7,29): error TS2538: Type 'column' cannot be used as an index type.
index.ts(7,29): error TS2749: 'column' refers to a value, but is being used as a type here. Did you mean 'typeof column'?`,
      code: `interface MenuItem {
  dish: string;
  price: number;
}

const column = "price";
type ColumnValue = MenuItem[typeof column];

const menu: MenuItem[] = [{ dish: "Lentil soup", price: 6 }, { dish: "Rye toast", price: 4 }];
const values: ColumnValue[] = menu.map((item) => item[column]);
console.log(Math.max(...values));`,
      compilerResult: `No errors.`,
      output: `6`,
      note: `The error TS2749 contains its own fix: it asks whether you meant typeof column.`
    }
  ]
};
