import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `7. Keeping intersections readable and fast`,
  level: `advanced`,
  paragraphs: [
    `The hover text of a type made from six parts is a chain of names. You learn who contributed, but not which properties there are. A small mapped type flattens it: it runs over all the keys and writes them into one new object type.`,
    `That does not change what is assignable. It is cosmetics, though useful cosmetics, above all for the public types of a library.`,
    `As far as speed is concerned, extends has the advantage. An interface that extends others is checked once for conflicts and then remembered as one flat type. An intersection has to be put together again in more situations. You will not feel that with ten types. With thousands you will, and the TypeScript team's own advice is to prefer interfaces for composing objects.`
  ],
  analogy: `The moving company's list says: "Box from Anna, box from Tim, box from the cellar". What you would like to know in front of the shelf is: "two pans, a lamp, eleven books".`,
  wrongCode: `type Flatten<T> = { [K in keyof T]: T[K] } & {};
type Costume = { id: number } & { fabric: string } & { period: string };
type FlatCostume = Flatten<Costume>;

const cloak: FlatCostume = { id: 1, fabric: "wool" };`,
  compilerError: `index.ts(5,7): error TS2741: Property 'period' is missing in type '{ id: number; fabric: string; }' but required in type '{ id: number; fabric: string; period: string; }'.`,
  code: `type Flatten<T> = { [K in keyof T]: T[K] } & {};
type Costume = { id: number } & { fabric: string } & { period: string };
type FlatCostume = Flatten<Costume>;

const cloak: Costume = { id: 1, fabric: "wool", period: "1890s" };
const flat: FlatCostume = cloak;
const back: Costume = flat;

console.log(Object.values(back).join(", "));`,
  compilerResult: `No errors. Both directions are assignable, so Costume and FlatCostume accept the same values.`,
  output: `1, wool, 1890s`,
  note: `Compare the errors: with Flatten the message for the wrong version speaks of a single object type that contains all the properties.`,
  mistakes: [
    `Flattening types with methods or class instances without checking the result. Private members are lost.`,
    `Nesting aliases of intersections of aliases until nobody knows where a property comes from.`
  ],
  edgeCases: [
    `Flatten works on the first level only. Nested intersections remain as they are.`
  ],
  subsections: [
    {
      heading: `7.1 When to choose extends`,
      level: `intermediate`,
      paragraphs: [
        `Use an interface with extends if both sides are object types you control and the combination is permanent. You get early conflict errors, a name in messages, and a cheap type. Use & if one side is a union, a type parameter, a function or a primitive, or if you need the combination just once.`,
        `Switching later is easy, since callers do not see the difference. That makes this a question of style and not a decision to lose sleep over.`
      ],
      analogy: `Married couples have one entry in the register. Two people who share a taxi do not need one. Both travel together, but the paperwork fits the occasion.`,
      wrongCode: `interface Venue {
  seats: number;
}
interface OpenAirVenue extends Venue {
  seats: string;
  rainPlan: string;
}`,
      compilerError: `index.ts(4,11): error TS2430: Interface 'OpenAirVenue' incorrectly extends interface 'Venue'.
  Types of property 'seats' are incompatible.
    Type 'string' is not assignable to type 'number'.`,
      code: `interface Venue {
  seats: number;
}
interface OpenAirVenue extends Venue {
  rainPlan: string;
}

function audit(venue: Venue & { inspected: number }): string {
  return \`\${venue.seats} seats, inspected \${venue.inspected}\`;
}

const park: OpenAirVenue = { seats: 400, rainPlan: "move to the barn" };
console.log(park.rainPlan);
console.log(audit({ ...park, inspected: 2024 }));`,
      compilerResult: `No errors.`,
      output: `move to the barn
400 seats, inspected 2024`,
      note: `The wrong version reports the conflict at the declaration. With & you would find out at the first attempt to create a venue.`
    },
    {
      heading: `7.2 Extra properties and exactness`,
      level: `advanced`,
      paragraphs: [
        `An object literal assigned to an intersection is checked for unknown properties against all the parts together. A name is fine if any part knows it. That is what you would hope for.`,
        `It also explains a limit: you cannot make a type stricter by intersecting it with an empty object type. {} knows no properties but permits every one. If you want to forbid a property, give it the type never, as with alternatives in a union.`
      ],
      analogy: `Security at the stage door has the lists of all departments. Whoever is on none of them stays outside. Adding a blank sheet to the pile does not make the check any tighter.`,
      wrongCode: `type Named = { name: string };
type Aged = { age: number };

const extra: Named & Aged = { name: "Bo", age: 51, shoeSize: 43 };`,
      compilerError: `index.ts(4,52): error TS2322: Type '{ name: string; age: number; shoeSize: number; }' is not assignable to type 'Named & Aged'.
  Object literal may only specify known properties, and 'shoeSize' does not exist in type 'Named & Aged'.`,
      code: `type Named = { name: string };
type Aged = { age: number };
type Anonymous<T> = T & { name?: never };

function statistics(entries: Anonymous<Aged>[]): string {
  const sum = entries.reduce((total, entry) => total + entry.age, 0);
  return \`average age \${(sum / entries.length).toFixed(1)}\`;
}

const full: Named & Aged = { name: "Bo", age: 51 };
const { name, ...anonymous } = full;
console.log(name.length, "letters kept private");
console.log(statistics([anonymous, { age: 34 }]));`,
      compilerResult: `No errors.`,
      output: `2 letters kept private
average age 42.5`,
      note: `Passing full to statistics is an error, because name must not be present. The destructuring removes it from the object and from the type.`
    }
  ]
};
