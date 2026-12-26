import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Callable and indexable interfaces`,
  level: `intermediate`,
  paragraphs: [
    `Named members cover most objects, but JavaScript has stranger ones. Functions are objects and can carry properties. Dictionaries have keys you do not know in advance. Interfaces have a member kind for each.`,
    `A call signature is a parameter list and return type without a name in front. An object type that has one can be called. An index signature puts a key in square brackets, [code: string]: number, and says that every property reached by such a key has the given type. There is also a construct signature, the same as a call signature with new before it, which describes a class you can instantiate.`,
    `Internally these are kept apart from the named members. Calling a value makes the checker consult the call signatures. Reading a property it cannot find by name makes it fall back to an index signature. When there is nothing to consult, you get an error such as "This expression is not callable".`
  ],
  analogy: `A hotel key card opens your door when you hold it to the lock, and it also has a room number printed on it. It is something you use and something you read, in one object.`,
  wrongCode: `interface Thermostat {
  target: number;
}

const hallway: Thermostat = { target: 19 };
hallway(21);`,
  compilerError: `index.ts(6,1): error TS2349: This expression is not callable.
  Type 'Thermostat' has no call signatures.`,
  code: `interface Discount {
  (cents: number): number;
}
interface PriceList {
  [article: string]: number;
}

const tenPercentOff: Discount = (cents) => Math.round(cents * 0.9);
const cents: PriceList = { candle: 1250, matches: 80 };

function applyTo(prices: PriceList, discount: Discount): PriceList {
  const reduced: PriceList = {};
  for (const [article, price] of Object.entries(prices)) {
    reduced[article] = discount(price);
  }
  return reduced;
}

console.log(applyTo(cents, tenPercentOff));`,
  compilerResult: `No errors.`,
  output: `{ candle: 1125, matches: 72 }`,
  note: `An interface with nothing but one call signature can be written shorter as a function type alias. Use the interface form when properties join in.`,
  mistakes: [
    `Writing (visitor: string) => string inside the braces. In an interface body the call signature uses a colon before the return type, not an arrow.`,
    `Using an index signature for keys you know. List them as properties, and a typo becomes an error instead of a silent undefined.`
  ],
  edgeCases: [
    `An interface can have several call signatures, which is how overloads are expressed in a type. The lesson on call signatures goes through that and more.`
  ],
  subsections: [
    {
      heading: `4.1 Hybrid objects: a function with properties`,
      level: `intermediate`,
      paragraphs: [
        `Many older libraries export a function that is also a namespace of helpers. You call it for the common case and reach for a property when you need more control. A hybrid interface describes both halves.`,
        `To build such an object without an assertion, use Object.assign. It returns the intersection of its arguments, so the compiler sees a function and the properties at once and can verify the result against the interface.`
      ],
      analogy: `A stapler staples when you press it, and it has a little window showing how many staples are left. Nobody would sell the window separately.`,
      wrongCode: `interface TicketCounter {
  (visitor: string): string;
  issued: number;
}

const counter: TicketCounter = (visitor: string) => \`1 for \${visitor}\`;`,
      compilerError: `index.ts(6,7): error TS2741: Property 'issued' is missing in type '(visitor: string) => string' but required in type 'TicketCounter'.`,
      code: `interface TicketCounter {
  (visitor: string): string;
  issued: number;
}

function createCounter(prefix: string): TicketCounter {
  const issue = (visitor: string): string => {
    counter.issued += 1;
    return \`\${prefix}\${counter.issued} for \${visitor}\`;
  };
  const counter: TicketCounter = Object.assign(issue, { issued: 0 });
  return counter;
}

const museum = createCounter("M-");
console.log(museum("Olga"));
console.log(museum("Pravin"));
console.log("issued:", museum.issued);`,
      compilerResult: `No errors.`,
      output: `M-1 for Olga
M-2 for Pravin
issued: 2`,
      note: `Hybrids are great for describing code that already exists. For something new, an object with two clearly named methods is easier to read.`
    },
    {
      heading: `4.2 Known members next to an index signature`,
      level: `intermediate`,
      paragraphs: [
        `An interface may combine named properties with an index signature. The rule that trips people is that each named property must fit the index signature too, because a name is also a string key. A dictionary of numbers cannot have a title of type string.`,
        `There are two ways out. Widen the value type to a union, which makes every read harder, or put the dictionary into a property of its own. The second is nearly always nicer.`
      ],
      analogy: `A drawer labelled "only spoons" cannot hold one special fork, however clearly you label the fork. Give the fork its own drawer.`,
      wrongCode: `interface ScoreSheet {
  game: string;
  [player: string]: number;
}`,
      compilerError: `index.ts(2,3): error TS2411: Property 'game' of type 'string' is not assignable to 'string' index type 'number'.`,
      code: `interface ScoreSheet {
  game: string;
  points: { [player: string]: number };
}

function leader(sheet: ScoreSheet): string {
  let best = "";
  for (const player of Object.keys(sheet.points)) {
    if (best === "" || sheet.points[player] > sheet.points[best]) best = player;
  }
  return \`\${sheet.game}: \${best} leads with \${sheet.points[best]}\`;
}

console.log(leader({ game: "Darts", points: { Edda: 140, Milan: 181, Zoe: 95 } }));`,
      compilerResult: `No errors.`,
      output: `Darts: Milan leads with 181`,
      note: `Safe reading, numeric keys and Record are the subject of the lesson on index signatures. Take the shape from here and the details from there.`
    }
  ]
};
