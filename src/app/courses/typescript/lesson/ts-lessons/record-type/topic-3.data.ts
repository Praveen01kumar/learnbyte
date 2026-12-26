import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Dictionaries with open keys`,
  level: `intermediate`,
  paragraphs: [
    `With string as the key type, Record<string, number> means something else entirely. The keys are not known in advance: words in a text, ids from a database, names typed by users. The object can be empty and it can have ten thousand entries.`,
    `The compiler now has nothing to check for completeness. Worse, it answers every lookup with the plain value type. Ask for a key that was never stored and the type says number while the value is undefined. The official position is that including undefined everywhere would be tiresome, so you either opt in with a compiler option or put undefined into the value type yourself.`,
    `As a type, Record<string, number> comes out as an index signature, the same as { [key: string]: number }. The Record spelling is shorter, the other one lets you name the key.`
  ],
  analogy: `A cloakroom hands a coat to whoever shows a number. Ask for number 512 on a quiet evening and there is an empty hanger. The attendant who hands over the hanger with a smile and says "your coat" is the default setting.`,
  wrongCode: `const stock: Record<string, { crates: number }> = {
  apples: { crates: 12 },
};

console.log(stock["apples"].crates);
console.log(stock["quinces"].crates);`,
  compilerError: `No compiler error. At runtime:
12
TypeError: Cannot read properties of undefined (reading 'crates')`,
  code: `type Stock = Record<string, { crates: number } | undefined>;

const stock: Stock = {
  apples: { crates: 12 },
};

function cratesOf(product: string): number {
  return stock[product]?.crates ?? 0;
}

console.log(cratesOf("apples"));
console.log(cratesOf("quinces"));`,
  compilerResult: `No errors.`,
  output: `12
0`,
  note: `Adding | undefined to the value type costs one word in one place and makes each lookup honest, no compiler option needed.`,
  mistakes: [
    `Typing a table with known keys as Record<string, T>. You lose the completeness check, the typo check and autocomplete in one go.`,
    `Using a truthy test like if (scores[name]) to see whether an entry exists. A score of 0 fails that test.`
  ],
  edgeCases: [
    `Keys such as constructor or toString exist on every ordinary object through its prototype. For keys that come from users, create the table with Object.create(null) or use a Map.`
  ],
  subsections: [
    {
      heading: `3.1 noUncheckedIndexedAccess`,
      level: `intermediate`,
      paragraphs: [
        `This option adds undefined to every read through an index signature and every array element read. It is not part of strict, so you have to switch it on. Records over a literal union are not affected, because their keys are real properties and always present.`,
        `That difference is exactly what you want: complete tables stay pleasant, open dictionaries ask for a check.`
      ],
      analogy: `One shop assistant says "yes, it's on the shelf" without looking. The other says "let me check". For the display items glued to the counter, both of them can answer immediately.`,
      tsconfig: `{
  "compilerOptions": {
    "strict": true,
    "noUncheckedIndexedAccess": true
  }
}`,
      wrongCode: `const nicknames: Record<string, string> = { ada: "Countess" };

console.log(nicknames["grace"].length);`,
      compilerError: `index.ts(3,13): error TS2532: Object is possibly 'undefined'.`,
      code: `const nicknames: Record<string, string> = { ada: "Countess" };
const pets: Record<"cat" | "dog", string> = { cat: "Miso", dog: "Biscuit" };

function greet(login: string): string {
  const nickname = nicknames[login];
  return nickname === undefined ? \`Hi \${login}\` : \`Hi \${nickname}\`;
}

console.log(greet("ada"));
console.log(greet("grace"));
console.log(pets.cat.toUpperCase());`,
      compilerResult: `No errors.`,
      output: `Hi Countess
Hi grace
MISO`,
      note: `In an existing project this option can produce hundreds of errors. Turn it on early, or type the dictionaries with | undefined one by one.`
    },
    {
      heading: `3.2 Looping over entries`,
      level: `intermediate`,
      paragraphs: [
        `Object.entries on a Record<string, number> gives you pairs of string and number, properly typed. Object.keys always gives string[], even for a Record with literal keys, and that annoys people. The reason is structural typing: a variable of type Record<"a" | "b", number> may hold an object with additional properties, so the compiler refuses to promise that the keys are only a and b.`,
        `If you own the object and know it has no extras, a small helper with one assertion is fine. Better still, loop over the list the union was made from.`
      ],
      analogy: `You are told a box contains at least plates and cups. That is true and still does not mean that everything you take out will be a plate or a cup.`,
      wrongCode: `type Lane = "slow" | "fast";
const swimmers: Record<Lane, number> = { slow: 6, fast: 3 };

for (const lane of Object.keys(swimmers)) {
  console.log(swimmers[lane]);
}`,
      compilerError: `index.ts(5,15): error TS7053: Element implicitly has an 'any' type because expression of type 'string' can't be used to index type 'Record<Lane, number>'.
  No index signature with a parameter of type 'string' was found on type 'Record<Lane, number>'.`,
      code: `const votes: Record<string, number> = { lisbon: 4, ghent: 7, turin: 7 };

const ranking = Object.entries(votes)
  .sort(([cityA, a], [cityB, b]) => b - a || cityA.localeCompare(cityB, "en-US"))
  .map(([city, count]) => \`\${city} \${count}\`);

console.log(ranking);

const total = Object.values(votes).reduce((sum, count) => sum + count, 0);
console.log(total);`,
      compilerResult: `No errors.`,
      output: `[ 'ghent 7', 'turin 7', 'lisbon 4' ]
18`,
      note: `For the lanes, for (const lane of ["slow", "fast"] as const) compiles and keeps the literal types.`
    }
  ]
};
