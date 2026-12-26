import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. Choosing types for a real model`,
  level: `advanced`,
  paragraphs: [
    `Now put the pieces together. When you model a piece of data, go property by property and ask the same short list of questions. Is it one value or several? Do I know the parts by name? Is the set of values closed? Can it be missing, and what does missing mean? Does it vary together with another property?`,
    `Order helps as well. Begin with the plainest type that could be right, a string or a number, and tighten it while you find reasons. A type that is too tight on the first day gets loosened under pressure, and it usually ends up as any.`,
    `Remember that types vanish. Whatever you choose, data from outside has to be checked once, at the entrance, before the type is true.`
  ],
  analogy: `A tailor starts with a shirt that is roughly right and pins it where it is loose. Nobody starts by sewing the buttons.`,
  diagram: `several items? --yes--> same kind, any number? --yes--> array
      |                        |
      no                       no --> tuple (short) or object (named)
      |
known part names? --yes--> object type / interface
      |
keys are data? --yes--> Map or Record<string, ...>
      |
closed list? --yes--> literal union (or enum)
      |
not checked yet? --yes--> unknown
      |
      +--> string, number, boolean`,
  wrongCode: `interface Appointment {
  pet: string;
  species: "cat" | "rabbit" | "bird";
  minutes: number;
  vet?: string;
}

const visit: Appointment = { pet: "Biscuit", species: "hamster", minutes: "20" };`,
  compilerError: `index.ts(8,46): error TS2322: Type '"hamster"' is not assignable to type '"cat" | "rabbit" | "bird"'.
index.ts(8,66): error TS2322: Type 'string' is not assignable to type 'number'.`,
  code: `type Species = "cat" | "rabbit" | "bird";

interface Appointment {
  pet: string;
  species: Species;
  minutes: number;
  vet?: string;
}

const day: Appointment[] = [
  { pet: "Biscuit", species: "rabbit", minutes: 20 },
  { pet: "Olive", species: "bird", minutes: 15, vet: "Dr. Amari" },
];

const total = day.reduce((sum, visit) => sum + visit.minutes, 0);
console.log(\`\${day.length} visits, \${total} minutes\`);
console.log(day.map((visit) => visit.vet ?? "any vet").join(", "));`,
  compilerResult: `No errors.`,
  output: `2 visits, 35 minutes
any vet, Dr. Amari`,
  note: `Give the closed lists their own name, like Species here. You will need the name again for a form, a filter and a lookup table.`,
  mistakes: [
    `Copying the shape of a database row or an API answer into the whole program. Convert it to a type that fits your own code.`,
    `Making every property optional because one endpoint leaves some out. That moves the uncertainty into each line that uses the object.`
  ],
  edgeCases: [
    `Deeply nested inline types are hard to read in error messages. A named interface for each level keeps messages short.`
  ],
  subsections: [
    {
      heading: `6.1 Values that change on the way through JSON`,
      level: `intermediate`,
      paragraphs: [
        `JSON knows strings, numbers, booleans, null, arrays and plain objects. Everything else changes or gets lost. A Date becomes text, undefined properties disappear, a Map becomes an empty object, and a bigint makes JSON.stringify throw.`,
        `So the type of the data you send is not always the type of your model. Many teams keep two: one interface for the transport with string dates, one for the program with real Date objects, and a function that converts between them.`
      ],
      analogy: `You can post a letter, a photo and a drawing. You cannot post a bonfire, only a description of it, and the person at the other end has to light a new one.`,
      wrongCode: `interface Sighting {
  bird: string;
  seenAt: Date;
}

const received: { bird: string; seenAt: string } = JSON.parse('{"bird":"heron","seenAt":"2030-05-04"}');
const sighting: Sighting = received;`,
      compilerError: `index.ts(7,7): error TS2322: Type '{ bird: string; seenAt: string; }' is not assignable to type 'Sighting'.
  Types of property 'seenAt' are incompatible.
    Type 'string' is not assignable to type 'Date'.`,
      code: `interface SightingDto {
  bird: string;
  seenAt: string;
}

interface Sighting {
  bird: string;
  seenAt: Date;
}

function fromDto(dto: SightingDto): Sighting {
  return { bird: dto.bird, seenAt: new Date(dto.seenAt) };
}

const original: Sighting = { bird: "heron", seenAt: new Date("2030-05-04T06:30:00Z") };
const wire = JSON.stringify(original);
const copy = fromDto(JSON.parse(wire));

console.log(wire);
console.log(copy.seenAt.getUTCHours(), copy.seenAt instanceof Date);`,
      compilerResult: `No errors.`,
      output: `{"bird":"heron","seenAt":"2030-05-04T06:30:00.000Z"}
6 true`,
      note: `Without the conversion the program would compile with a wrong claim about seenAt, and getUTCHours would fail with "is not a function" somewhere far away.`
    },
    {
      heading: `6.2 Same primitive, different meaning`,
      level: `advanced`,
      paragraphs: [
        `Two numbers can both be of type number and still never belong together: metres and feet, cents and euros, a table number and a guest count. The compiler does not see the difference unless you give it one.`,
        `Sometimes a clear property name is enough, such as priceCents. When a mix-up would be expensive, add a brand, a property that exists only in the type. The value stays an ordinary number at runtime, and the only way to get the branded type is through a function you control.`
      ],
      analogy: `Two pipes under the sink have the same diameter. A plumber paints one blue and one red, and it has nothing to do with the paint improving the flow.`,
      wrongCode: `type Metres = number & { readonly unit: "m" };
type Feet = number & { readonly unit: "ft" };

const metres = (value: number) => value as Metres;
const feet = (value: number) => value as Feet;

function clearance(bridge: Metres, boat: Metres): boolean {
  return bridge > boat;
}

clearance(metres(5.2), feet(14));`,
      compilerError: `index.ts(11,24): error TS2345: Argument of type 'Feet' is not assignable to parameter of type 'Metres'.
  Type 'Feet' is not assignable to type '{ readonly unit: "m"; }'.
    Types of property 'unit' are incompatible.
      Type '"ft"' is not assignable to type '"m"'.`,
      code: `type Metres = number & { readonly unit: "m" };
type Feet = number & { readonly unit: "ft" };

const metres = (value: number) => value as Metres;
const feet = (value: number) => value as Feet;
const toMetres = (value: Feet): Metres => metres(value * 0.3048);

function clearance(bridge: Metres, boat: Metres): string {
  return bridge > boat ? \`fits, \${(bridge - boat).toFixed(2)} m to spare\` : "too high";
}

console.log(clearance(metres(5.2), toMetres(feet(14))));
console.log(clearance(metres(5.2), toMetres(feet(18))));`,
      compilerResult: `No errors.`,
      output: `fits, 0.93 m to spare
too high`,
      note: `Arithmetic removes the brand, because the result of a multiplication is a plain number. That is why toMetres has to brand it again.`
    }
  ]
};
