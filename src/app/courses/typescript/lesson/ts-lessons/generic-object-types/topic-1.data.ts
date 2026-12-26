import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. A fixed frame around changing content`,
  level: `beginner`,
  paragraphs: [
    `An interface or alias with a type parameter is a template for object types. interface Booking<Details> lists the members every booking has, and one of them has the type Details. The rest of the program then speaks of Booking<TentPitch> or Booking<Cabin>, and everybody knows which parts are the same.`,
    `When you use the type with an argument, the compiler produces a concrete object type by substitution. It does this lazily and remembers the result, so mentioning Booking<Cabin> in fifty files costs next to nothing. In error messages you see the short name with its argument, which is easier to read than the written-out structure.`,
    `Data types with parameters do not infer their argument in an annotation. You write Booking<Cabin>, or you create the object with a generic function that infers it.`
  ],
  analogy: `A campsite uses one registration form for everybody. Name, arrival and nights are printed on it. At the bottom there is an empty box for whatever the pitch requires: length of the caravan, number of bunk beds, or whether the dog bites.`,
  wrongCode: `interface Booking<Details> {
  guest: string;
  nights: number;
  details: Details;
}

interface Cabin {
  bunks: number;
}

const family: Booking<Cabin> = { guest: "Haddad", nights: 3, details: { beds: 4 } };`,
  compilerError: `index.ts(11,73): error TS2322: Type '{ beds: number; }' is not assignable to type 'Cabin'.
  Object literal may only specify known properties, and 'beds' does not exist in type 'Cabin'.`,
  code: `interface Booking<Details> {
  guest: string;
  nights: number;
  details: Details;
}

interface Cabin {
  bunks: number;
}
interface TentPitch {
  power: boolean;
}

const family: Booking<Cabin> = { guest: "Haddad", nights: 3, details: { bunks: 4 } };
const cyclist: Booking<TentPitch> = { guest: "Moreau", nights: 1, details: { power: false } };

console.log(\`\${family.guest}: \${family.details.bunks} bunks\`);
console.log(\`\${cyclist.guest}: \${cyclist.details.power ? "with" : "without"} power\`);`,
  compilerResult: `No errors.`,
  output: `Haddad: 4 bunks
Moreau: without power`,
  note: `Put into the frame only what is really the same for all contents. An optional field that applies to cabins only belongs to Cabin.`,
  mistakes: [
    `Writing details: any or a union of all known contents in the frame. The frame then has to change whenever a new kind arrives.`,
    `Naming the parameter like an existing type, so that nobody can tell whether Cabin is a blank or an interface.`
  ],
  edgeCases: [
    `The parameter has to be used in at least one member. The checker compares structures, and two frames that differ only in an unused argument are interchangeable.`
  ],
  subsections: [
    {
      heading: `1.1 Interface or alias for a frame`,
      level: `beginner`,
      paragraphs: [
        `Both work, and for plain objects the choice is a matter of taste. Interfaces can be extended and merged, and give short names in messages. Aliases can also express unions, tuples and mapped types, which soon becomes important for generic shapes.`,
        `A workable rule: an interface as long as it is an ordinary object with members, an alias as soon as the type is made of an operator, such as a vertical bar, square brackets or keyof.`
      ],
      analogy: `A wooden box and a cardboard box both hold books. If you want to screw a lid on later, take wood. If it has to fold into an odd shape, take cardboard.`,
      wrongCode: `interface Measured<Value> {
  value: Value;
  unit: string;
}

interface Depth extends Measured {
  lake: string;
}`,
      compilerError: `index.ts(6,25): error TS2314: Generic type 'Measured<Value>' requires 1 type argument(s).`,
      code: `interface Measured<Value> {
  value: Value;
  unit: string;
}

interface Depth extends Measured<number> {
  lake: string;
}

type Range<Value> = readonly [from: Value, to: Value];

const deepest: Depth = { lake: "Lac Noir", value: 38, unit: "m" };
const season: Range<string> = ["April", "October"];

console.log(\`\${deepest.lake} \${deepest.value}\${deepest.unit}\`);
console.log(season.join(" to "));`,
      compilerResult: `No errors.`,
      output: `Lac Noir 38m
April to October`,
      note: `An interface can extend a generic one with a concrete argument, as Depth does. It is then no longer generic itself.`
    },
    {
      heading: `1.2 Functions that respect the frame`,
      level: `intermediate`,
      paragraphs: [
        `A frame becomes useful through functions that work with it whatever is inside. Such a function has a type parameter too and hands it on to the frame. It can read and change the common members freely. The content remains closed to it, unless the caller provides a function that knows what to do with it.`,
        `Here you can see the division of labour well: the frame's own functions take care of the frame, callbacks take care of the content.`
      ],
      analogy: `The receptionist can extend any stay by a night without knowing what is written in the box at the bottom of the form.`,
      wrongCode: `interface Stay<Details> {
  nights: number;
  details: Details;
}

function extend<Details>(stay: Stay<Details>, extra: number): Stay<Details> {
  return { nights: stay.nights + extra };
}`,
      compilerError: `index.ts(7,3): error TS2741: Property 'details' is missing in type '{ nights: number; }' but required in type 'Stay<Details>'.`,
      code: `interface Stay<Details> {
  nights: number;
  details: Details;
}

function extend<Details>(stay: Stay<Details>, extra: number): Stay<Details> {
  return { ...stay, nights: stay.nights + extra };
}

function withDetails<Before, After>(stay: Stay<Before>, change: (details: Before) => After): Stay<After> {
  return { ...stay, details: change(stay.details) };
}

const caravan = extend({ nights: 2, details: { metres: 7.4 } }, 3);
const invoiceLine = withDetails(caravan, ({ metres }) => \`\${Math.ceil(metres)} m pitch\`);

console.log(caravan.nights, caravan.details.metres);
console.log(\`\${invoiceLine.nights} x \${invoiceLine.details}\`);`,
      compilerResult: `No errors.`,
      output: `5 7.4
5 x 8 m pitch`,
      note: `withDetails turns a Stay<Before> into a Stay<After>. Nearly every frame sooner or later needs such a function, much like arrays need map.`
    }
  ]
};
