import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Pair keyof with T[K]`,
  level: `intermediate`,
  paragraphs: [
    `The most useful place for an indexed access is a generic signature with two parameters: T for the object and K extends keyof T for the key. T[K] is then the type of the property under exactly that key, decided per call.`,
    `Look at what each part contributes. The constraint makes sure that the key exists. The inference of K as a literal keeps track of which key it was. T[K] uses that knowledge for the result or for another parameter.`,
    `Leave K out and use keyof T directly, and the middle part is missing. The function then knows "some key", and the result becomes a union of all property types.`
  ],
  analogy: `At the post office the form for box 12 opens box 12. If the clerk only knew that you had "a box", you would be handed the contents of all of them to choose from.`,
  wrongCode: `interface Preferences {
  language: string;
  fontSize: number;
}

function readPreference(source: Preferences, key: keyof Preferences) {
  return source[key];
}

const size: number = readPreference({ language: "fi", fontSize: 14 }, "fontSize");`,
  compilerError: `index.ts(10,7): error TS2322: Type 'string | number' is not assignable to type 'number'.
  Type 'string' is not assignable to type 'number'.`,
  code: `class PreferenceStore<T extends object> {
  constructor(private values: T) {}

  get<K extends keyof T>(key: K): T[K] {
    return this.values[key];
  }

  set<K extends keyof T>(key: K, value: T[K]): void {
    this.values = { ...this.values, [key]: value };
  }
}

const store = new PreferenceStore({ language: "fi", fontSize: 14 });
store.set("fontSize", store.get("fontSize") + 2);
console.log(store.get("fontSize"), store.get("language").toUpperCase());`,
  compilerResult: `No errors.`,
  output: `16 FI`,
  note: `The type parameter K appears twice in set. That second appearance is what ties the value to the key. A type parameter used only once is usually a sign that you do not need it.`,
  mistakes: [
    `Constraining K to string and then indexing T with it. The compiler cannot know that the key exists.`,
    `Passing type arguments by hand, as in get<"fontSize">("fontSize"). Inference does it for you.`
  ],
  edgeCases: [
    `If you pass a variable whose type is a union of keys, K becomes that union and T[K] the matching union. The precision depends on what you know at the call.`
  ],
  subsections: [
    {
      heading: `4.1 Writing through a union of keys`,
      level: `advanced`,
      paragraphs: [
        `Reading with a union key gives a union of values. Writing is different. If the key may be "species" or "heightCm", the only value that is safe for both would be a string and a number at once. TypeScript therefore demands the intersection, which for string and number is never.`,
        `The message "is not assignable to type 'never'" looks absurd until you know this. The cure is a type parameter for the key, so that key and value are fixed together.`
      ],
      analogy: `You may read whatever is in the drawer labelled "forks or knives". Before you put something in, somebody has to say which of the two it is.`,
      wrongCode: `interface Seedling {
  species: string;
  heightCm: number;
}

function correct(plant: Seedling, key: keyof Seedling, value: string | number): void {
  plant[key] = value;
}`,
      compilerError: `index.ts(7,3): error TS2322: Type 'string | number' is not assignable to type 'never'.
  Type 'string' is not assignable to type 'never'.`,
      code: `interface Seedling {
  species: string;
  heightCm: number;
}

function correct<K extends keyof Seedling>(plant: Seedling, key: K, value: Seedling[K]): void {
  plant[key] = value;
}

const birch: Seedling = { species: "Betula", heightCm: 12 };
correct(birch, "heightCm", 15);
correct(birch, "species", "Betula pendula");
console.log(birch);`,
      compilerResult: `No errors.`,
      output: `{ species: 'Betula pendula', heightCm: 15 }`,
      note: `The generic version is not airtight. Call it with a key variable of type keyof Seedling and the value may be string or number again, whichever key is in there. Pass literals and you are safe.`
    },
    {
      heading: `4.2 One lookup for each key in a list`,
      level: `advanced`,
      paragraphs: [
        `A function may accept several keys and return the values in the same order. For the result you need a tuple with one lookup per position. A mapped type over the tuple of keys does that: for each position I it gives T[Keys[I]].`,
        `The rest parameter collects the keys as a tuple of literals. The return value needs an assertion, because map gives an array and forgets the positions.`
      ],
      analogy: `You hand in a shopping list with three lines and get a bag with three things in the same order. The bag is as good as the list was.`,
      wrongCode: `type Picked<T, Keys extends readonly (keyof T)[]> = { [I in keyof Keys]: T[Keys[I]] };

function select<T, Keys extends (keyof T)[]>(row: T, ...keys: Keys): Picked<T, Keys> {
  return keys.map((key) => row[key]) as Picked<T, Keys>;
}

const [title, year] = select({ title: "Dune Grass", year: 1998, pages: 210 }, "title", "year");
console.log(title.toFixed(0), year);`,
      compilerError: `index.ts(8,19): error TS2551: Property 'toFixed' does not exist on type 'string'. Did you mean 'fixed'?`,
      code: `type Picked<T, Keys extends readonly (keyof T)[]> = { [I in keyof Keys]: T[Keys[I]] };

function select<T, Keys extends (keyof T)[]>(row: T, ...keys: Keys): Picked<T, Keys> {
  return keys.map((key) => row[key]) as Picked<T, Keys>;
}

const book = { title: "Dune Grass", year: 1998, pages: 210 };
const [title, year] = select(book, "title", "year");
console.log(title.toUpperCase(), 2000 - year);
console.log(select(book, "pages", "title"));`,
      compilerResult: `No errors.`,
      output: `DUNE GRASS 2
[ 210, 'Dune Grass' ]`,
      note: `If the caller builds the keys at runtime they arrive as an ordinary array, and the result is an array of unions. That is as much as can be known.`
    }
  ]
};
