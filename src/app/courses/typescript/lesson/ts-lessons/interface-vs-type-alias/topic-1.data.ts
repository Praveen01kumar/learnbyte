import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. Two ways to name the same object`,
  level: `beginner`,
  paragraphs: [
    `An interface declares a named object type. A type alias takes any type at all and gives it a name. When the type on the right of the equals sign happens to be an object type, both roads lead to nearly the same place.`,
    `Look at the syntax first. The interface has no equals sign and is a declaration of its own. The alias reads like a variable assignment, and the braces are just one of many things that could stand on the right.`,
    `Inside the compiler they are stored differently. An interface is an object type that knows its own name and collects members from all of its declarations. An alias is a label attached to a type that exists independently of it. For checking an ordinary value this makes no difference, since TypeScript compares members in both cases. It is the root of nearly every difference you will see further down, though.`
  ],
  analogy: `"The red house on Mill Street" and "number 14" lead a visitor to the same front door. One is a name painted on the building itself, the other a note in your address book.`,
  wrongCode: `interface Planter {
  plant: string;
  litres: number;
}
type PlanterAlias = {
  plant: string;
  litres: number;
};

const first: Planter = { plant: "Basil" };
const second: PlanterAlias = { plant: "Basil" };`,
  compilerError: `index.ts(10,7): error TS2741: Property 'litres' is missing in type '{ plant: string; }' but required in type 'Planter'.
index.ts(11,7): error TS2741: Property 'litres' is missing in type '{ plant: string; }' but required in type 'PlanterAlias'.`,
  code: `interface Planter {
  plant: string;
  litres: number;
}
type PlanterAlias = {
  plant: string;
  litres: number;
};

const balcony: Planter = { plant: "Basil", litres: 3 };
const kitchen: PlanterAlias = balcony;
const again: Planter = kitchen;

console.log(again.plant, again.litres, again === balcony);`,
  compilerResult: `No errors. Values move freely between the two types, because their members match.`,
  output: `Basil 3 true`,
  note: `Compare the two messages in the wrong version. Apart from the name they are identical, which is a good summary of how little separates the two for plain objects.`,
  mistakes: [
    `Writing type Planter { ... } without the equals sign, or interface Planter = { ... } with one. Mixing up the syntax is by far the most frequent error on this topic.`,
    `Believing an alias creates a separate type. It is a second name, so PlanterAlias and Planter are interchangeable everywhere.`
  ],
  edgeCases: [
    `Both are removed on compilation. Neither choice has any effect on bundle size or runtime speed.`
  ],
  subsections: [
    {
      heading: `1.1 What both of them support`,
      level: `beginner`,
      paragraphs: [
        `The common ground is larger than many blog posts suggest. Both can hold properties, methods, call signatures and index signatures. Both can take type parameters. Both can refer to themselves, which you need for trees. A class can implement either, provided the alias stands for an object type.`,
        `So the arguments "aliases cannot be implemented" and "only interfaces can be generic" are simply wrong. If you hear one of them in a review, ask for an example that fails to compile.`
      ],
      analogy: `A paper ticket and a ticket on your phone both open the gate, both have a seat number and both can be checked by the inspector. Arguments about which is better are about other things.`,
      wrongCode: `type Announcer = { announce(track: string): string } | { silent: true };

class Jukebox implements Announcer {
  announce(track: string): string {
    return \`Now: \${track}\`;
  }
}`,
      compilerError: `index.ts(3,26): error TS2422: A class can only implement an object type or intersection of object types with statically known members.`,
      code: `type Announcer = {
  announce(track: string): string;
};
type Playlist<Track> = {
  tracks: Track[];
  nested?: Playlist<Track>;
};

class Jukebox implements Announcer {
  announce(track: string): string {
    return \`Now: \${track}\`;
  }
}

function countTracks<Track>(list: Playlist<Track>): number {
  return list.tracks.length + (list.nested ? countTracks(list.nested) : 0);
}

console.log(new Jukebox().announce("Low Tide"));
console.log(countTracks({ tracks: ["a", "b"], nested: { tracks: ["c"] } }));`,
      compilerResult: `No errors.`,
      output: `Now: Low Tide
3`,
      note: `The restriction is about unions, not about aliases. A class cannot promise to be one thing or another, so an alias for a union is refused.`
    },
    {
      heading: `1.2 Neither of them creates a distinct type`,
      level: `beginner`,
      paragraphs: [
        `Newcomers from Java often expect a name to be a wall. In TypeScript two interfaces with the same members accept each other's values, and so do two aliases. If you want type Celsius = number to protect you from passing a Fahrenheit value, you will be disappointed.`,
        `When you do need separation, add something that differs in the shape. A literal property such as a unit is enough for objects. For primitives there is branding, which the lesson on duck typing covers.`
      ],
      analogy: `Writing "salt" on one jar and "sugar" on another does not stop you from pouring one into the other. The jars have the same opening.`,
      wrongCode: `interface Metres {
  unit: "m";
  value: number;
}
interface Feet {
  unit: "ft";
  value: number;
}

const height: Feet = { unit: "ft", value: 6 };
const doorway: Metres = height;`,
      compilerError: `index.ts(11,7): error TS2322: Type 'Feet' is not assignable to type 'Metres'.
  Types of property 'unit' are incompatible.
    Type '"ft"' is not assignable to type '"m"'.`,
      code: `type Seconds = number;
type Minutes = number;

function timer(duration: Seconds): string {
  return \`beeps after \${duration} s\`;
}

const eggTime: Minutes = 6;
console.log(timer(eggTime));`,
      compilerResult: `No errors. This compiles, and that is the problem: the alias Minutes is just number, so the unit mix-up goes unnoticed.`,
      output: `beeps after 6 s`,
      note: `Aliases for primitives are documentation. Useful documentation, sometimes, but do not count on them for safety.`
    }
  ]
};
