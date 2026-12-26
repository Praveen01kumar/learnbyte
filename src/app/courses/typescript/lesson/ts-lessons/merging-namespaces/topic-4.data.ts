import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Adding functions to an enum`,
  level: `intermediate`,
  paragraphs: [
    `An enum is an object at runtime, so a namespace can extend it as well. That gives you a place for functions that work on its values: parse a string, give a label, decide the next step.`,
    `The appeal is discoverability. Type the name of the enum and a dot, and the editor lists the values and the helpers together.`,
    `Before you do it, think about who loops over the enum. A helper is a property like any other, and code that lists the values of the enum will list your function too.`
  ],
  analogy: `The buttons of a lift are labelled with floors. Add a button for the alarm to the same panel, and anyone counting the buttons will report one floor too many.`,
  wrongCode: `enum Track {
  Red = "RED",
  Blue = "BLUE",
}

namespace Track {
  export const Blue = "blue slope";
}`,
  compilerError: `index.ts(3,3): error TS2300: Duplicate identifier 'Blue'.
index.ts(7,16): error TS2300: Duplicate identifier 'Blue'.`,
  code: `enum Slope {
  Red = "RED",
  Blue = "BLUE",
}

namespace Slope {
  export function label(slope: Slope): string {
    return slope === Slope.Red ? "for experienced skiers" : "for everyone";
  }
}

console.log(Slope.label(Slope.Blue));
console.log(Slope.label(Slope.Red));`,
  compilerResult: `No errors.`,
  output: `for everyone
for experienced skiers`,
  note: `Helper names in lower case next to values in PascalCase keep the two groups apart in the list your editor shows.`,
  mistakes: [
    `Exporting a helper with the name of an existing enum member.`,
    `Putting business rules into the enum's namespace until every file depends on it.`
  ],
  edgeCases: [
    `The namespace must stand below the enum if it uses enum values at load time, since the enum object is filled by then.`
  ],
  subsections: [
    {
      heading: `4.1 Loops over a merged enum`,
      level: `intermediate`,
      paragraphs: [
        `This is the runtime side of the warning above. Object.values returns every property, so a dropdown built from the enum gets an entry that is a function. The compiler does not object, as printing or joining accepts almost anything.`,
        `Filter by type if you must loop, or keep the list of values in an array of its own.`
      ],
      analogy: `You ask for everything in the fruit bowl and receive three apples and the bowl's price tag.`,
      wrongCode: `enum Topping {
  Olives = "olives",
  Capers = "capers",
}

namespace Topping {
  export const isSalty = (topping: Topping): boolean => topping === Topping.Capers;
}

console.log(\`\${Object.values(Topping).length} toppings\`);`,
      compilerError: `No compiler error. At runtime:
3 toppings`,
      code: `enum Topping {
  Olives = "olives",
  Capers = "capers",
}

namespace Topping {
  export const isSalty = (topping: Topping): boolean => topping === Topping.Capers;
}

const names = Object.values(Topping).filter((value): value is Topping => typeof value === "string");
console.log(\`\${names.length} toppings: \${names.join(", ")}\`);
console.log(Topping.isSalty(Topping.Capers));`,
      compilerResult: `No errors.`,
      output: `2 toppings: olives, capers
true`,
      note: `The filter needs the annotation value is Topping, because 5.0 does not derive a type predicate from the arrow function on its own.`
    },
    {
      heading: `4.2 A literal union with a companion`,
      level: `intermediate`,
      paragraphs: [
        `Many teams have replaced enums by unions of string literals. A type alias has no value side, so its name is free for a namespace with functions, or for a plain const object. The two never collide, because one lives in the world of types and the other in the world of values.`,
        `With an object the pattern needs no special syntax, and it survives tools that strip types. I would choose it in new code.`
      ],
      analogy: `"Post" can be the thing in your letterbox or the job you apply for. Within a sentence nobody mixes them up, so the language can afford one word for both.`,
      wrongCode: `type Weather = "sun" | "rain" | "fog";

const forecast: Weather = "sun";
console.log(Weather.advice(forecast));`,
      compilerError: `index.ts(4,13): error TS2693: 'Weather' only refers to a type, but is being used as a value here.`,
      code: `type Weather = "sun" | "rain" | "fog";

const Weather = {
  all: ["sun", "rain", "fog"] as const satisfies readonly Weather[],
  advice(weather: Weather): string {
    return weather === "rain" ? "take the bus" : "take the bike";
  },
};

for (const kind of Weather.all) {
  console.log(kind, "->", Weather.advice(kind));
}`,
      compilerResult: `No errors.`,
      output: `sun -> take the bike
rain -> take the bus
fog -> take the bike`,
      note: `Here the clean list all is separate from the helper advice, so a loop never meets a function. satisfies needs TypeScript 4.9 or newer.`
    }
  ]
};
