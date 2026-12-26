import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. Two operators, two questions`,
  level: `beginner`,
  paragraphs: [
    `Write a vertical bar between types and you get a union. Write an ampersand and you get an intersection. Both produce a new type, and both can be given a name with a type alias. Interfaces cannot be written as a union, so as soon as "or" enters the picture you are in type alias territory.`,
    `It helps to think of a type as a set of values. The type "red" | "green" is a set with two members. The type { name: string } is the set of all objects that have a name, whatever else they carry. A union joins two sets into a larger one. An intersection keeps only the values that belong to both.`,
    `Now the names make sense. People expect an intersection of two object types to contain only the shared properties, since that is the overlap they picture. The overlap is one of values, though, and a value that belongs to both sets has to satisfy both descriptions. So it needs all the properties.`
  ],
  analogy: `"Anyone with a library card or a student card may enter" lets in more people than either rule. "Anyone with a library card and a student card" lets in fewer, and each of those people carries two cards.`,
  wrongCode: `interface HasSeat {
  seat: string;
}
interface HasMeal {
  meal: string;
}

const standard: HasSeat | HasMeal = { seat: "4A" };
const premium: HasSeat & HasMeal = { seat: "1C" };`,
  compilerError: `index.ts(9,7): error TS2322: Type '{ seat: string; }' is not assignable to type 'HasSeat & HasMeal'.
  Property 'meal' is missing in type '{ seat: string; }' but required in type 'HasMeal'.`,
  code: `interface HasSeat {
  seat: string;
}
interface HasMeal {
  meal: string;
}

const standard: HasSeat | HasMeal = { seat: "4A" };
const premium: HasSeat & HasMeal = { seat: "1C", meal: "risotto" };

console.log(Object.keys(standard).length, Object.keys(premium).length);
console.log(\`\${premium.seat} gets \${premium.meal}\`);`,
  compilerResult: `No errors.`,
  output: `1 2
1C gets risotto`,
  note: `Only the second line of the wrong version is rejected. One property is enough for the union, never for the intersection.`,
  mistakes: [
    `Reading A & B as "the properties A and B have in common". It is the opposite: a value must have the properties of both.`,
    `Trying to write interface Result = A | B. Interfaces describe one object shape, so use type for unions.`
  ],
  edgeCases: [
    `Neither operator exists at runtime. In JavaScript | and & are bitwise operators on numbers, and there is no confusion because types and values never stand in the same place.`
  ],
  subsections: [
    {
      heading: `1.1 Union: one of several`,
      level: `beginner`,
      paragraphs: [
        `You use a union when a value takes one of several forms and you do not know in advance which. Typical members are literals, primitives, null and object types. The order of the members has no meaning.`,
        `Whoever produces the value has it easy, since every member is accepted. Whoever consumes it must deal with each possibility.`
      ],
      analogy: `A charity box takes coins, notes and buttons. Throwing something in is simple. The person who empties it has the work of sorting.`,
      wrongCode: `type Donation = number | "blanket" | "tins";

const today: Donation[] = [20, "tins", "sofa"];`,
      compilerError: `index.ts(3,40): error TS2322: Type '"sofa"' is not assignable to type 'Donation'.`,
      code: `type Donation = number | "blanket" | "tins";

function thank(gift: Donation): string {
  return typeof gift === "number" ? \`Thanks for \${gift} euros\` : \`Thanks for the \${gift}\`;
}

const today: Donation[] = [20, "tins", "blanket"];
today.forEach((gift) => console.log(thank(gift)));`,
      compilerResult: `No errors.`,
      output: `Thanks for 20 euros
Thanks for the tins
Thanks for the blanket`,
      note: `Hover over a union in the editor and you may see the members in another order than you wrote them. That is normal and has no effect.`
    },
    {
      heading: `1.2 Intersection: all at once`,
      level: `beginner`,
      paragraphs: [
        `You use an intersection when a value has to satisfy several descriptions together. The typical case is adding something to an existing type: an id from the database, a time stamp, a permission flag.`,
        `Here the roles are reversed. The producer has to supply everything, and the consumer may read everything without a check.`
      ],
      analogy: `A night train attendant needs a first aid certificate and a rail licence. Finding such a person takes longer, but once hired they can be sent to any problem.`,
      wrongCode: `interface Recipe {
  dish: string;
}
type Stored = { id: number };

function save(recipe: Recipe): Recipe & Stored {
  return recipe;
}`,
      compilerError: `index.ts(7,3): error TS2322: Type 'Recipe' is not assignable to type 'Recipe & Stored'.
  Property 'id' is missing in type 'Recipe' but required in type 'Stored'.`,
      code: `interface Recipe {
  dish: string;
}
type Stored = { id: number };

let nextId = 1;
function save(recipe: Recipe): Recipe & Stored {
  return { ...recipe, id: nextId++ };
}

const saved = save({ dish: "leek pie" });
console.log(saved.id, saved.dish);
console.log(save({ dish: "flatbread" }).id);`,
      compilerResult: `No errors.`,
      output: `1 leek pie
2`,
      note: `The object spread builds the value, the & describes it. Spread happens at runtime and intersection does not, so you nearly always need both.`
    }
  ]
};
