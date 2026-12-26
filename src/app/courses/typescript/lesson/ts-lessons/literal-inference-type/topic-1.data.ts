import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. Where a literal keeps its type`,
  level: `intermediate`,
  paragraphs: [
    `Every literal starts out with its exact type. The expression "asc" has the type "asc", and 25 has the type 25. What happens next depends on the place where it is stored.`,
    `A const variable cannot be reassigned, so the exact type stays. A let variable, a property in an object literal and an element in an array literal can all be changed, and there the type is widened to string, number or boolean. An expected type overrides this. If the surroundings ask for "asc" | "desc", the literal is kept anywhere.`,
    `Internally the compiler marks the type of a fresh literal as one that may be widened. The mark is what the changeable places react to. A literal type that you wrote yourself, in an annotation or with as const, does not carry the mark and stays as it is when it is copied.`
  ],
  analogy: `Write "3 eggs" in a cookbook and it stays three. Write it on a shopping list and it means "some eggs", because someone will cross it out and change it before the shop.`,
  wrongCode: `function sortSongs(titles: string[], order: "asc" | "desc"): string[] {
  const sorted = [...titles].sort();
  return order === "asc" ? sorted : sorted.reverse();
}

const view = { order: "desc", pageSize: 25 };
console.log(sortSongs(["Ember", "Alder", "Moss"], view.order));`,
  compilerError: `index.ts(7,51): error TS2345: Argument of type 'string' is not assignable to parameter of type '"asc" | "desc"'.`,
  code: `function sortSongs(titles: string[], order: "asc" | "desc"): string[] {
  const sorted = [...titles].sort();
  return order === "asc" ? sorted : sorted.reverse();
}

const order = "desc";
const view: { order: "asc" | "desc"; pageSize: number } = { order: "desc", pageSize: 25 };

console.log(sortSongs(["Ember", "Alder", "Moss"], order));
console.log(sortSongs(["Ember", "Alder", "Moss"], view.order));`,
  compilerResult: `No errors.`,
  output: `[ 'Moss', 'Ember', 'Alder' ]
[ 'Moss', 'Ember', 'Alder' ]`,
  note: `The constant view does not help in the wrong version. const protects the variable, not the properties of the object it holds.`,
  mistakes: [
    `Expecting const on an object to freeze the types of its properties.`,
    `Repairing the call with view.order as "desc". It works until the property holds something else, and then it lies.`
  ],
  edgeCases: [
    `Widening goes only as far as the primitive type. An inferred string never becomes unknown or any on its own.`
  ],
  subsections: [
    {
      heading: `1.1 Copying a constant into a variable`,
      level: `intermediate`,
      paragraphs: [
        `The invisible mark explains a behaviour that looks random at first. Copy an unannotated const into a let and the new variable is a string. Copy a const that has a written literal type, and the let keeps the narrow type.`,
        `You rarely need this on purpose. It is good to know when a let suddenly refuses a value: look at how the source was declared.`
      ],
      analogy: `A photocopy of a pencil note may be corrected, it was only a draft. A copy of a signed contract is still the contract, clause by clause.`,
      wrongCode: `const written: "matinee" = "matinee";
let nextShow = written;
nextShow = "evening";`,
      compilerError: `index.ts(3,1): error TS2322: Type '"evening"' is not assignable to type '"matinee"'.`,
      code: `const plain = "matinee";
let nextShow = plain;
nextShow = "evening";

type Show = "matinee" | "evening";
const written: Show = "matinee";
let lateShow: Show = written;
lateShow = "evening";

console.log(nextShow, lateShow);`,
      compilerResult: `No errors.`,
      output: `evening evening`,
      note: `If a let is supposed to change among a few words, annotate it with the union. Then the origin of its first value plays no role.`
    },
    {
      heading: `1.2 Class fields and readonly`,
      level: `intermediate`,
      paragraphs: [
        `A readonly field with an initial value behaves like a const. It cannot be reassigned after construction, so the literal type is kept. An ordinary field is widened.`,
        `That makes readonly fields a natural choice for tags. A class with readonly kind = "vinyl" can be a member of a discriminated union without another annotation.`
      ],
      analogy: `The year engraved on a coin is part of the coin. The price tag stuck on it by the dealer is not.`,
      wrongCode: `class Vinyl {
  kind = "vinyl";
}
class Cassette {
  kind = "cassette";
}

const tag: "vinyl" | "cassette" = new Vinyl().kind;`,
      compilerError: `index.ts(8,7): error TS2322: Type 'string' is not assignable to type '"vinyl" | "cassette"'.`,
      code: `class Vinyl {
  readonly kind = "vinyl";
  constructor(readonly rpm: number) {}
}
class Cassette {
  readonly kind = "cassette";
  constructor(readonly minutes: number) {}
}

function describeMedium(medium: Vinyl | Cassette): string {
  return medium.kind === "vinyl" ? \`\${medium.rpm} rpm\` : \`\${medium.minutes} minutes\`;
}

console.log(describeMedium(new Vinyl(33)));
console.log(describeMedium(new Cassette(90)));`,
      compilerResult: `No errors.`,
      output: `33 rpm
90 minutes`,
      note: `The same applies to static readonly fields, which are a tidy home for constants that belong to a class.`
    }
  ]
};
