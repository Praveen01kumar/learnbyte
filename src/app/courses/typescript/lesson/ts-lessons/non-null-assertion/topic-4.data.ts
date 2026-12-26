import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. How an assertion goes bad`,
  level: `intermediate`,
  paragraphs: [
    `An exclamation mark is a statement about the program at the time of writing. The program goes on changing, and the statement is not tested again by anybody. It does not even get a red underline when the reason for it disappears.`,
    `There are three usual ways. The data changes: a field that was always filled becomes optional in the backend. The code changes: the check above the mark moves to another function. The order changes: something that was synchronous now arrives later.`,
    `In a code base with hundreds of marks, nobody can tell by looking which of them has stopped being true. That is the real price, not the individual character.`
  ],
  analogy: `A note on the fridge reads "milk is fine". Nobody wrote a date on it.`,
  wrongCode: `interface Profile {
  email?: string;
}

const profiles: Profile[] = JSON.parse('[{"email":"ana@example.org"},{}]');

function domains(list: Profile[]): string[] {
  return list.map((profile) => profile.email!.split("@")[1]);
}

console.log(domains(profiles));`,
  compilerError: `No compiler error. At runtime:
TypeError: Cannot read properties of undefined (reading 'split')`,
  code: `interface Profile {
  email?: string;
}

const profiles: Profile[] = JSON.parse('[{"email":"ana@example.org"},{}]');

function domains(list: Profile[]): string[] {
  return list.flatMap((profile) =>
    profile.email === undefined ? [] : [profile.email.split("@")[1]],
  );
}

console.log(domains(profiles));`,
  compilerResult: `No errors.`,
  output: `[ 'example.org' ]`,
  note: `The type Profile has said email? all along. The mark overruled a correct piece of information.`,
  mistakes: [
    `Moving code with marks into another function without looking at what justified them.`,
    `Answering a new compiler error after an upgrade with a mark. New errors about undefined are often real finds.`
  ],
  edgeCases: [
    `A crash is the good outcome. The bad one is a wrong value that is saved to the database.`
  ],
  subsections: [
    {
      heading: `4.1 Quiet failures without an exception`,
      level: `intermediate`,
      paragraphs: [
        `Not each operation on undefined throws. Arithmetic gives NaN, a template string prints the word undefined, and a comparison is simply false. The program continues, and the error ends up in a report or in an email to a customer.`,
        `These cases are harder than any exception, as nothing leads you back to the source.`
      ],
      analogy: `A broken scale that shows nothing gets replaced the same day. One that shows 200 grams too little can stay in use for years.`,
      wrongCode: `const prices = new Map([["espresso", 2.4], ["mocha", 3.6]]);

function bill(items: string[]): string {
  const total = items.reduce((sum, item) => sum + prices.get(item)!, 0);
  return \`Please pay \${total.toFixed(2)}\`;
}

console.log(bill(["espresso", "moka"]));`,
      compilerError: `No compiler error. At runtime:
Please pay NaN`,
      code: `const prices = new Map([["espresso", 2.4], ["mocha", 3.6]]);

function bill(items: string[]): string {
  const unknownItems = items.filter((item) => !prices.has(item));
  if (unknownItems.length > 0) {
    return \`Not on the menu: \${unknownItems.join(", ")}\`;
  }
  const total = items.reduce((sum, item) => sum + (prices.get(item) ?? 0), 0);
  return \`Please pay \${total.toFixed(2)}\`;
}

console.log(bill(["espresso", "moka"]));
console.log(bill(["espresso", "mocha"]));`,
      compilerResult: `No errors.`,
      output: `Not on the menu: moka
Please pay 6.00`,
      note: `Be suspicious of marks in calculations. A NaN in the middle of a sum does not announce itself.`
    },
    {
      heading: `4.2 Marks that are no longer needed`,
      level: `advanced`,
      paragraphs: [
        `The opposite also happens. The type was improved, undefined is gone, and the mark stays. The compiler accepts it without a word, since asserting something obvious is allowed.`,
        `It looks harmless, but if the type becomes optional again later, the leftover mark swallows the error you would want to see. The rule no-unnecessary-type-assertion of typescript-eslint finds such leftovers with the help of type information, and can remove them automatically.`
      ],
      analogy: `A plaster on a finger that has healed. It does not hurt, but if you cut yourself there again, you will not see it at once.`,
      wrongCode: `interface Badge {
  owner?: string;
}

const print = (badge: Badge): string => badge.owner.toUpperCase();`,
      compilerError: `index.ts(5,41): error TS18048: 'badge.owner' is possibly 'undefined'.`,
      code: `interface Badge {
  owner: string;
}

const withLeftover = (badge: Badge): string => badge.owner!.toUpperCase();
const clean = (badge: Badge): string => badge.owner.toUpperCase();

const badge: Badge = { owner: "Sol" };
console.log(withLeftover(badge) === clean(badge), clean(badge));`,
      compilerResult: `No errors.`,
      output: `true SOL`,
      note: `Make owner optional in both functions in your mind: clean reports an error, withLeftover stays silent.`
    }
  ]
};
