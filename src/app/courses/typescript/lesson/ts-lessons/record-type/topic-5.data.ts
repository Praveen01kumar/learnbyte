import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Record, interface, index signature or Map`,
  level: `intermediate`,
  paragraphs: [
    `Four tools overlap here, and the choice becomes easy once you ask two questions. Do I know the keys when I write the code? And do all values have the same type?`,
    `Known keys and different value types: write an interface. Known keys and one value type: Record over a union. Unknown keys: an index signature or Record<string, T>, whichever reads better, or a Map.`,
    `Map deserves more use than it gets. Its get method returns V | undefined without any option, keys can be objects or real numbers, size is available immediately, iteration follows insertion order, and names like constructor cause no trouble. A Record has literal syntax, is easy to read in source and goes straight through JSON. For data that is written once and read often, or that travels as JSON, take the Record. For a collection that is changed all day long, take the Map.`
  ],
  analogy: `An address book with printed letters A to Z is a Record. A box of loose cards you add to and remove from is a Map. A passport, where every line means something different, is an interface.`,
  wrongCode: `const sessions = new Map<string, { page: string }>([["s1", { page: "/cart" }]]);

const page: string = sessions.get("s2").page;`,
  compilerError: `index.ts(3,22): error TS2532: Object is possibly 'undefined'.`,
  code: `interface Visitor {
  name: string;
}

const seats = new Map<Visitor, number>();
const lina: Visitor = { name: "Lina" };
seats.set(lina, 14).set({ name: "Tom" }, 15);
seats.delete(lina);

const roomNames: Record<"small" | "large", string> = { small: "Studio", large: "Main hall" };

console.log(seats.size, seats.get(lina));
console.log(JSON.stringify(roomNames));
console.log(JSON.stringify(seats));`,
  compilerResult: `No errors.`,
  output: `1 undefined
{"small":"Studio","large":"Main hall"}
{}`,
  note: `Look at the last line of the output. A Map becomes {} in JSON without any warning. Convert it with Object.fromEntries first when the keys are strings.`,
  mistakes: [
    `Using Record<string, string | number | boolean> for an object whose fields you know. Each read then has to be narrowed for no reason.`,
    `Deleting entries from a complete Record. TypeScript rejects delete on a required property, because the type would become false.`
  ],
  edgeCases: [
    `For a few dozen keys, performance is not an argument for either side. Pick the one that describes your data.`
  ],
  subsections: [
    {
      heading: `5.1 Interfaces do not fit into Record<string, unknown>`,
      level: `intermediate`,
      paragraphs: [
        `Here is an error that looks like a bug the first time. A function accepts Record<string, unknown>, you pass an object whose type is an interface, and it is refused with a remark about a missing index signature. Change the interface to a type alias and it works.`,
        `The reason is that interfaces are open. Another declaration could add members to them later, so the compiler does not assume that every property fits the index signature. A type alias for an object type is closed, and TypeScript grants it an implicit index signature.`
      ],
      analogy: `A guarantee for "everything in this suitcase" is possible once the suitcase is locked. As long as anybody may still put things in, no one will sign.`,
      wrongCode: `interface FilterState {
  city: string;
  rooms: number;
}

function toQuery(params: Record<string, string | number>): string {
  return Object.entries(params).map(([key, value]) => \`\${key}=\${value}\`).join("&");
}

const filter: FilterState = { city: "Oslo", rooms: 2 };
toQuery(filter);`,
      compilerError: `index.ts(11,9): error TS2345: Argument of type 'FilterState' is not assignable to parameter of type 'Record<string, string | number>'.
  Index signature for type 'string' is missing in type 'FilterState'.`,
      code: `type FilterState = {
  city: string;
  rooms: number;
};

function toQuery(params: Record<string, string | number>): string {
  return Object.entries(params)
    .map(([key, value]) => \`\${key}=\${encodeURIComponent(value)}\`)
    .join("&");
}

const filter: FilterState = { city: "São Paulo", rooms: 2 };
console.log(toQuery(filter));`,
      compilerResult: `No errors.`,
      output: `city=S%C3%A3o%20Paulo&rooms=2`,
      note: `If the interface is not yours to change, pass a copy: toQuery({ ...filter }). The spread has an anonymous object type, and that one is accepted.`
    },
    {
      heading: `5.2 Partial records for sparse data`,
      level: `intermediate`,
      paragraphs: [
        `Sometimes the keys are a known union but only a few have a value: discounts for some products, notes for some weekdays. Partial<Record<Day, string>> fits. Keys are still checked for spelling, and each read includes undefined.`,
        `That is more precise than Record<string, string>, which accepts any key, and more honest than a full Record with empty strings as filler.`
      ],
      analogy: `In a wall calendar every day has a box, and most boxes are blank. You still cannot write in the box for the 32nd.`,
      wrongCode: `type Day = "mon" | "tue" | "wed" | "thu" | "fri";

const notes: Partial<Record<Day, string>> = { mon: "Dentist" };
console.log(notes.tue.length);`,
      compilerError: `index.ts(4,13): error TS18048: 'notes.tue' is possibly 'undefined'.`,
      code: `type Day = "mon" | "tue" | "wed" | "thu" | "fri";

const notes: Partial<Record<Day, string>> = { mon: "Dentist", thu: "Choir" };
const days: Day[] = ["mon", "tue", "thu"];

for (const day of days) {
  console.log(\`\${day}: \${notes[day] ?? "free"}\`);
}`,
      compilerResult: `No errors.`,
      output: `mon: Dentist
tue: free
thu: Choir`,
      note: `Object.values on a Partial<Record<Day, string>> gives you string[], without undefined. An entry explicitly set to undefined would break that promise unless exactOptionalPropertyTypes is on.`
    }
  ]
};
