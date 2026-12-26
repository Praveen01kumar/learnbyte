import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. JSON, databases and the way back`,
  level: `intermediate`,
  paragraphs: [
    `Writing is trivial. JSON.stringify puts the text into the output, and whoever reads it understands it without your code. This is the strongest practical argument for string values.`,
    `Reading needs more care. JSON.parse returns any, and an annotation on the receiving variable claims a type without looking at the data. If a value is outdated or misspelled, the claim is false and the error appears later, usually as an undefined that came out of a lookup table.`,
    `The solution is the same at every border: compare the incoming text with Object.values of the enum, and only then call it a member.`
  ],
  analogy: `Post from abroad goes through customs once, at the border. After that, it travels inside the country without anybody opening it again.`,
  wrongCode: `enum BikeState {
  Free = "free",
  Rented = "rented",
}

const colour: Record<BikeState, string> = {
  [BikeState.Free]: "green",
  [BikeState.Rented]: "grey",
};

const bike: { id: number; state: BikeState } = JSON.parse('{"id":7,"state":"broken"}');
console.log(colour[bike.state].toUpperCase());`,
  compilerError: `No compiler error. At runtime:
TypeError: Cannot read properties of undefined (reading 'toUpperCase')`,
  code: `enum BikeState {
  Free = "free",
  Rented = "rented",
}

function readState(text: string): BikeState {
  const state = Object.values(BikeState).find((value) => value === text);
  if (state === undefined) {
    throw new RangeError(\`"\${text}" is not one of: \${Object.values(BikeState).join(", ")}\`);
  }
  return state;
}

console.log(readState("rented"));
try {
  readState("broken");
} catch (error) {
  console.log(error instanceof RangeError ? error.message : "failed");
}`,
  compilerResult: `No errors.`,
  output: `rented
"broken" is not one of: free, rented`,
  note: `find returns the enum type without any assertion, since it hands back an element of the typed array. List the allowed values in the error message, it saves the next person a search.`,
  mistakes: [
    `Annotating the result of JSON.parse and believing the data was checked.`,
    `Falling back to a default member silently. A bike that is shown as free although it is broken is worse than an error message.`
  ],
  edgeCases: [
    `A database column with a CHECK constraint or a native enum type protects the data on the other side. Keep both lists in step, ideally with a test.`
  ],
  subsections: [
    {
      heading: `3.1 A guard for lists and objects`,
      level: `intermediate`,
      paragraphs: [
        `Real data comes in arrays and nested objects. A type guard for the single value is the building block, and filter can use it directly. Because the guard is declared as value is Genre, the array that comes out has the type Genre[].`,
        `Decide what should happen to the bad entries. Dropping them is fine for a list of search filters, and wrong for a list of payments. Splitting them into good and bad keeps the decision visible.`
      ],
      analogy: `When you sort returned library books, the damaged ones go on a separate trolley. Putting them back on the shelf is wrong, and so is throwing them away without telling anyone.`,
      wrongCode: `enum Genre {
  Crime = "crime",
  Poetry = "poetry",
}

const fromUrl = "crime,cooking,poetry".split(",");
const genres: Genre[] = fromUrl.filter((text) => text.length > 0);`,
      compilerError: `index.ts(7,7): error TS2322: Type 'string[]' is not assignable to type 'Genre[]'.
  Type 'string' is not assignable to type 'Genre'.`,
      code: `enum Genre {
  Crime = "crime",
  Poetry = "poetry",
}

const known: ReadonlySet<string> = new Set(Object.values(Genre));
const isGenre = (text: string): text is Genre => known.has(text);

const fromUrl = "crime,cooking,poetry".split(",");
const genres: Genre[] = fromUrl.filter(isGenre);
const ignored = fromUrl.filter((text) => !isGenre(text));

console.log(genres);
console.log("ignored:", ignored);`,
      compilerResult: `No errors.`,
      output: `[ 'crime', 'poetry' ]
ignored: [ 'cooking' ]`,
      note: `The annotation ReadonlySet<string> matters. A Set typed with Genre would only let you ask about values that are already Genre.`
    },
    {
      heading: `3.2 Tolerant input`,
      level: `intermediate`,
      paragraphs: [
        `People type "Express", " express" and "EXPRESS". The enum has "express". Normalise first, then compare. Do that in the parser, so the rest of the code never has to think about capital letters.`,
        `Aliases belong in the same place. An old client may still send "fast" for a value that is called "express" today. A small table handles that without a second member in the enum.`
      ],
      analogy: `A good receptionist finds your booking under "Jansen", "jansen" and "Janssen". In the system there is one spelling.`,
      wrongCode: `enum Speed {
  Standard = "standard",
  Express = "express",
}

const aliases: Record<string, Speed> = { fast: "express" };`,
      compilerError: `index.ts(6,42): error TS2322: Type '"express"' is not assignable to type 'Speed'.`,
      code: `enum Speed {
  Standard = "standard",
  Express = "express",
}

const aliases = new Map<string, Speed>([["fast", Speed.Express], ["normal", Speed.Standard]]);

function readSpeed(input: string): Speed | undefined {
  const text = input.trim().toLowerCase();
  return Object.values(Speed).find((speed) => speed === text) ?? aliases.get(text);
}

for (const input of [" Express", "FAST", "tomorrow"]) {
  console.log(JSON.stringify(input), "->", readSpeed(input) ?? "not recognised");
}`,
      compilerResult: `No errors.`,
      output: `" Express" -> express
"FAST" -> express
"tomorrow" -> not recognised`,
      note: `Be generous when you read and exact when you write. Only ever send out the official value.`
    }
  ]
};
